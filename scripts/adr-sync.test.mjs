import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blobSha, body, checkState, client, mergeBlockers, sharedChanges, syncRepository, targetsOf, targetsOutput } from './adr-sync.mjs';
import { parse } from './adr.mjs';

const number = String(1).padStart(4, '0');
const REPOSITORY = 'owner/app';
const good = {
  pr: {
    state: 'open',
    draft: false,
    base: { ref: 'master' },
    head: { sha: 'new', repo: { full_name: REPOSITORY } },
    user: { login: 'sync[bot]', type: 'Bot' },
  },
  repository: REPOSITORY,
  commit: 'new',
  appSlug: 'sync',
  changed: [`docs/adr/shared/SHR-${number}-a.md`],
  contentDiffers: [],
  sourceCurrent: true,
  check: 'success',
  reviews: [{ user: { type: 'User' }, state: 'APPROVED' }, { user: { type: 'Bot' }, state: 'COMMENTED' }],
  comments: [{ user: { type: 'Bot' } }],
};

test('a pull request merges only when every condition holds', () => {
  assert.deepEqual(mergeBlockers(good), []);
  const broken = {
    'another author': { pr: { ...good.pr, user: { login: 'someone', type: 'User' } } },
    'a user named like the App': { pr: { ...good.pr, user: { login: 'sync[bot]', type: 'User' } } },
    'another head': { pr: { ...good.pr, head: { ...good.pr.head, sha: 'pushed' } } },
    'a fork': { pr: { ...good.pr, head: { sha: 'new', repo: { full_name: 'x/app' } } } },
    'another base': { pr: { ...good.pr, base: { ref: 'other' } } },
    'a draft': { pr: { ...good.pr, draft: true } },
    'a file outside': { changed: [...good.changed, '.github/workflows/CI.yml'] },
    'no change': { changed: [] },
    'other content': { contentDiffers: good.changed },
    'a changed source': { sourceCurrent: false },
    'a failed check': { check: 'failure' },
    'a check that did not finish': { check: 'pending' },
    'a comment of a person': { comments: [{ user: { type: 'User' } }] },
    'requested changes': { reviews: [{ user: { type: 'User' }, state: 'CHANGES_REQUESTED' }] },
    'a review comment of a person': { reviews: [{ user: { type: 'User' }, state: 'COMMENTED' }] },
  };
  for (const [name, change] of Object.entries(broken)) {
    assert.equal(mergeBlockers({ ...good, ...change }).length, 1, `${name} blocks the merge`);
  }
});

test('only a finished check of GitHub Actions counts', () => {
  const run = (conclusion, id = 15368, status = 'completed') => ({ app: { id }, status, conclusion });
  assert.equal(checkState([]), 'pending');
  assert.equal(checkState([run('success', 1)]), 'pending');
  assert.equal(checkState([run('success'), run(null, 15368, 'in_progress')]), 'pending');
  assert.equal(checkState([run('success')]), 'success');
  assert.equal(checkState([run('success'), run('skipped')]), 'failure');
});

test('a changed mode or a missing file is a difference', () => {
  const content = Buffer.from('a\n');
  const path = 'docs/adr/shared/x';
  const expected = new Map([[path, content]]);
  const tree = (entry) => new Map([[path, entry]]);
  assert.equal(blobSha(content), '78981922613b2afb6025042ff6bd878ac1994e85');
  assert.deepEqual(sharedChanges(tree({ mode: '100644', sha: blobSha(content) }), expected), []);
  assert.deepEqual(sharedChanges(tree({ mode: '120000', sha: blobSha(content) }), expected), [path]);
  assert.deepEqual(sharedChanges(new Map(), expected), [path]);
});

test('the body names no file beyond the repository and targets come from the manifest', () => {
  assert.doesNotMatch(body('owner/EvilQuiz', good.changed), /Evil/);
  assert.match(body('owner/docker-home', good.changed), /redeploys no stack/);
  assert.deepEqual(targetsOf({ repositories: { a: {}, b: { requiredCheck: 'c' } } }, 'o'), [{ repository: 'o/b', requiredCheck: 'c' }]);
});

test('the App token covers exactly the targets and never an empty or a malformed list', () => {
  const manifest = (...names) => ({ repositories: Object.fromEntries(names.map((name) => [name, { requiredCheck: 'c' }])) });
  assert.equal(targetsOutput(manifest('a', 'b-c')), 'repositories=a,b-c');
  assert.throws(() => targetsOutput({ repositories: { a: {} } }), /no usable target/);
  assert.throws(() => targetsOutput(manifest('a\nb=c')), /no usable target/);
});

// A GitHub with one repository: trees are maps of path to content.
function github({
  conclusion = 'success', tags = '["all"]', onCheck = () => {}, failures = [], master, branch, pull = Boolean(branch),
  movedTo, comments = [],
} = {}) {
  const trees = { base: master ?? new Map([['README.md', 'x'], ['docs/adr/shared/old.md', 'old']]) };
  const calls = [];
  let head;
  let reads = 0;
  const entry = (content) => ({ mode: '100644', type: 'blob', sha: blobSha(Buffer.from(content)) });
  const api = async (method, path, data) => {
    const route = `${method} ${path.replace(`repos/${REPOSITORY}/`, '').split('?')[0]}`;
    calls.push(route);
    if (route === 'GET git/ref/heads/master') return { object: { sha: 'base' } };
    if (route === 'GET contents/docs/adr/tags.json') {
      if (tags === null) throw Object.assign(new Error('404'), { status: 404 });
      return { content: Buffer.from(tags).toString('base64') };
    }
    if (route.startsWith('GET git/trees/')) {
      const tree = trees[route.split('/').pop()];
      return { tree: [...tree].map(([p, content]) => ({ path: p, ...entry(content) })) };
    }
    if (route === 'GET git/ref/heads/adr-sync') {
      // The first read is the inspection, a later one precedes the write.
      const sha = reads++ && movedTo ? movedTo : branch && 'old';
      if (!sha) throw Object.assign(new Error('404'), { status: 404 });
      return { object: { sha } };
    }
    if (route === 'GET git/commits/base') return { tree: { sha: 'base' } };
    if (route === 'POST git/trees') {
      trees.new = new Map(trees.base);
      for (const change of data.tree) {
        if (change.sha === null) trees.new.delete(change.path);
        else trees.new.set(change.path, change.content);
      }
      return { sha: 'tree' };
    }
    if (route === 'POST git/commits') {
      head = 'new';
      return { sha: 'new' };
    }
    if (route === 'POST git/refs') return {};
    if (route === 'GET pulls') return pull ? [{ number: 5, head: { sha: 'old' }, user: good.pr.user }] : [];
    if (route === `GET compare/base...old`) {
      head = 'old';
      trees.old = new Map(branch.tree ?? trees.base);
      return { total_commits: branch.commits.length, commits: branch.commits, merge_base_commit: { sha: branch.mergeBase ?? 'base' } };
    }
    if (route === 'GET pulls/5/reviews') return [];
    if (route === 'GET issues/5/comments') {
      const page = Number(/&page=(\d+)/.exec(path)[1]);
      return comments.slice((page - 1) * 100, page * 100);
    }
    if (route === 'PATCH git/refs/heads/adr-sync') return {};
    if (route === 'PATCH pulls/5') {
      head ??= 'new';
      return { number: 5 };
    }
    if (route === 'POST pulls') {
      head = 'new';
      return { number: 5 };
    }
    if (route === 'GET commits/new/check-runs' || route === 'GET commits/old/check-runs') {
      if (failures.length) throw failures.shift();
      onCheck(trees);
      return { check_runs: [{ app: { id: 15368 }, status: 'completed', conclusion }] };
    }
    if (route === 'GET pulls/5') return { ...good.pr, head: { ...good.pr.head, sha: head } };
    if (route === 'PUT pulls/5/merge') {
      assert.equal(data.sha, head, 'the merge names the commit of the run');
      return {};
    }
    throw new Error(`unexpected ${route}`);
  };
  return { api, calls, trees };
}

const sync = (fake, clock = { deadline: 1, now: () => 0, sleep: async () => {} }) => syncRepository({
  api: fake.api,
  repository: REPOSITORY,
  requiredCheck: 'ci',
  adrs: [parse(`SHR-${number}-a.md`, Buffer.from(
    `# SHR-${number}: A\n\n- **Stav:** Platí\n- **Datum rozhodnutí:** 2026-01-01\n- **Oblast:** Data\n- **Platí pro:** \`all\`\n`,
  ))],
  appSlug: 'sync',
  sourceIsCurrent: async () => true,
  clock,
});

test('a run proposes the shared folder and merges it after the check', async () => {
  const fake = github();
  assert.deepEqual(await sync(fake), { ok: true, message: '#5 merged' });
  assert.deepEqual([...fake.trees.new.keys()].sort(), ['README.md', 'docs/adr/shared/README.md', `docs/adr/shared/SHR-${number}-a.md`]);
});

test('a run leaves the pull request open on a failed check and skips a repository without tags', async () => {
  const failed = github({ conclusion: 'failure' });
  assert.match((await sync(failed)).message, /left open: the required check is failure/);
  assert.ok(!failed.calls.includes('PUT pulls/5/merge'));
  const skipped = github({ tags: null });
  assert.match((await sync(skipped)).message, /skipped/);
  assert.ok(skipped.calls.every((call) => call.startsWith('GET ')));
});

const commitBy = ({ login = 'sync[bot]', type = 'Bot', committer = 'web-flow', verified = true } = {}) => ({
  author: { login, type }, committer: { login: committer }, commit: { message: 'docs: update the shared ADRs', verification: { verified } },
});

test('a branch with a commit the App did not create is left alone, with or without a pull request', async () => {
  const foreign = {
    'the owner': commitBy({ login: 'owner', type: 'User' }),
    'an unsigned commit in the name of the App': commitBy({ verified: false }),
    'a commit signed by somebody else in the name of the App': commitBy({ committer: 'owner' }),
  };
  const proposed = github();
  await sync(proposed);
  const states = { 'with a pull request': {}, 'without one': { pull: false }, 'up to date': { master: proposed.trees.new } };
  for (const [name, commit] of Object.entries(foreign)) {
    for (const [state, options] of Object.entries(states)) {
      const fake = github({ branch: { commits: [commit, commitBy()] }, ...options });
      const result = await sync(fake);
      assert.equal(result.ok, false);
      assert.match(result.message, /waits for the owner/, `${name} keeps the branch, ${state}`);
      assert.ok(fake.calls.every((call) => call.startsWith('GET ')), `${name}, ${state}: nothing is written or closed`);
    }
  }
  const free = github({ branch: { commits: [commitBy()] }, pull: false });
  assert.equal((await sync(free)).ok, true);
  assert.ok(free.calls.includes('PATCH git/refs/heads/adr-sync'), 'a branch of the App is overwritten');
});

test('a branch that moves or appears during the run is not written', async () => {
  for (const options of [{ branch: { commits: [commitBy()] }, movedTo: 'pushed' }, { movedTo: 'pushed' }]) {
    const fake = github(options);
    assert.deepEqual(await sync(fake), { ok: false, message: 'adr-sync waits for the owner: it moved during the run' });
    assert.ok(fake.calls.every((call) => !/^(PATCH|PUT|POST (git\/refs|pulls))/.test(call)));
  }
});

test('a head with the expected tree on the current base is reused, any other is replaced', async () => {
  const proposed = github();
  await sync(proposed);
  const branch = { commits: [commitBy()], tree: proposed.trees.new };

  const reused = github({ branch });
  assert.deepEqual(await sync(reused), { ok: true, message: '#5 merged' });
  assert.ok(!reused.calls.includes('POST git/commits'), 'no new commit');

  const stale = {
    'an older base': { ...branch, mergeBase: 'older' },
    'other content': { ...branch, tree: undefined },
    'a file outside': { ...branch, tree: new Map([...branch.tree, ['CI.yml', 'x']]) },
  };
  for (const [name, state] of Object.entries(stale)) {
    const fake = github({ branch: state });
    await sync(fake);
    assert.ok(fake.calls.includes('POST git/commits'), `${name} gets a new commit`);
  }
});

test('a comment of a person on any page leaves the pull request open', async () => {
  const comments = [...Array(100).fill({ user: { type: 'Bot' } }), { user: { type: 'User' } }];
  const fake = github({ comments });
  assert.match((await sync(fake)).message, /#5 left open: a person commented/);
  assert.ok(!fake.calls.includes('PUT pulls/5/merge'));
});

test('a refused request carries its rate limit signal', async () => {
  const refused = (headers) => client('token', async () => new Response('', { status: 403, headers }))('GET', 'x');
  await assert.rejects(refused({ 'retry-after': '60' }), { rateLimited: true });
  await assert.rejects(refused({ 'x-ratelimit-remaining': '0' }), { rateLimited: true });
  await assert.rejects(refused({ 'x-ratelimit-remaining': '10' }), { rateLimited: false });
});

test('a transient failure of the check polling is pending until the deadline', async () => {
  const failure = (status, name = 'Error') => Object.assign(new Error(name), { status, name });
  const transient = [
    failure(502), failure(429), Object.assign(failure(403), { rateLimited: true }),
    failure(undefined, 'TypeError'), failure(undefined, 'TimeoutError'),
  ];
  assert.deepEqual(await sync(github({ failures: transient })), { ok: true, message: '#5 merged' });
  const down = github({ failures: [failure(503)] });
  assert.match((await sync(down, { deadline: 0, now: () => 0, sleep: async () => {} })).message, /required check is pending/);
  assert.ok(!down.calls.includes('PUT pulls/5/merge'));
  await assert.rejects(sync(github({ failures: [failure(403)] })), { status: 403 });
});
