// Brings docs/adr/shared/ of every target repository up to date through a pull request and merges it.
//
//   node scripts/adr-sync.mjs           synchronize
//   node scripts/adr-sync.mjs targets   print the repositories= output of the targets for the App token
//
// Targets are the repositories of manifest.json with a requiredCheck. Environment: GH_TOKEN (token of
// the GitHub App for the targets), APP_SLUG, GITHUB_REPOSITORY (this repository), SOURCE_TOKEN (read
// access to it). A target without docs/adr/tags.json is skipped. A pull request that fails a merge
// condition stays open, and a branch with a commit the App did not create is left alone. Exit 1 is a
// pull request left open, a branch waiting for the owner or a failed target, exit 2 a wrong call, shared ADRs that do not pass the
// lint or, for targets, a manifest without a usable target.
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applicationsOf, lint, load, parseTags, SHARED, sharedFor } from './adr.mjs';

const ROOT = join(import.meta.dirname, '..');
const BRANCH = 'adr-sync';
const BASE = 'master';
const ACTIONS_APP_ID = 15368;
const TITLE = 'docs: update the shared ADRs';
const WAIT_MS = 30 * 60_000;
const POLL_MS = 10_000;

export const blobSha = (content) => createHash('sha1').update(`blob ${content.length}\0`).update(content).digest('hex');

export function client(token, request = fetch) {
  return async (method, path, body) => {
    const response = await request(`https://api.github.com/${path}`, {
      method,
      headers: {
        accept: 'application/vnd.github+json',
        authorization: `Bearer ${token}`,
        'x-github-api-version': '2022-11-28',
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    if (response.ok) return response.status === 204 ? null : response.json();
    const error = new Error(`${method} ${path}: ${response.status} ${(await response.text()).slice(0, 300)}`);
    error.status = response.status;
    error.rateLimited = response.headers.has('retry-after') || response.headers.get('x-ratelimit-remaining') === '0';
    throw error;
  };
}

// Path to entry of every file of a commit.
async function treeOf(api, repository, ref) {
  const tree = await api('GET', `repos/${repository}/git/trees/${ref}?recursive=1`);
  if (tree.truncated) throw new Error(`the tree of ${repository} is truncated`);
  return new Map(tree.tree.filter((entry) => entry.type !== 'tree').map((entry) => [entry.path, entry]));
}

const isShared = (path) => path.startsWith(`${SHARED}/`);

// Every path that differs between the two states of docs/adr/shared/, a mode included.
export function sharedChanges(tree, expected) {
  const paths = new Set([...[...tree.keys()].filter(isShared), ...expected.keys()]);
  return [...paths].filter((path) => {
    const entry = tree.get(path);
    const content = expected.get(path);
    return !entry || !content || entry.mode !== '100644' || entry.sha !== blobSha(content);
  }).sort();
}

export function changedPaths(before, after) {
  return [...new Set([...before.keys(), ...after.keys()])]
    .filter((path) => before.get(path)?.sha !== after.get(path)?.sha || before.get(path)?.mode !== after.get(path)?.mode)
    .sort();
}

export function checkState(checkRuns) {
  const runs = checkRuns.filter((run) => run.app?.id === ACTIONS_APP_ID);
  if (runs.length === 0 || runs.some((run) => run.status !== 'completed')) return 'pending';
  return runs.every((run) => run.conclusion === 'success') ? 'success' : 'failure';
}

// Why the pull request must wait for the owner; none means it may be merged.
export function mergeBlockers({
  pr, repository, commit, appSlug, changed, contentDiffers, sourceCurrent, check, reviews, comments,
}) {
  const blockers = [];
  if (pr.state !== 'open' || pr.draft) blockers.push('it is not an open pull request ready for review');
  if (pr.base.ref !== BASE || pr.head.repo?.full_name !== repository) blockers.push('its branches are not the expected ones');
  if (pr.user.login !== `${appSlug}[bot]` || pr.user.type !== 'Bot') blockers.push('its author is not the App');
  if (pr.head.sha !== commit) blockers.push('its head is not the commit of this run');
  if (changed.length === 0 || changed.some((path) => !isShared(path))) blockers.push(`it changes files outside ${SHARED}/`);
  if (contentDiffers.length) blockers.push(`${SHARED}/ differs from what the shared ADRs yield`);
  if (!sourceCurrent) blockers.push('the shared ADRs changed during the run');
  if (check !== 'success') blockers.push(`the required check is ${check}`);
  const byPerson = (item) => item.user?.type === 'User';
  const objects = (review) => byPerson(review) && !['APPROVED', 'DISMISSED'].includes(review.state);
  if (comments.some(byPerson) || reviews.some(objects)) blockers.push('a person commented on it or reviewed it without approving');
  return blockers;
}

export function body(repository, paths) {
  const list = paths.map((path) => `- \`${path}\``).join('\n');
  const nas = repository.endsWith('/docker-home');
  return [
    '## Summary', 'Updates the copies of the shared ADRs.', '',
    '## Changes', list,
    ...(nas ? ['', 'The merge redeploys no stack and needs no manual step.'] : []),
    '', '---', '',
    '# Aktualizace společných ADR', '',
    '## Shrnutí', 'Aktualizuje kopie společných ADR.', '',
    '## Změny', list,
    ...(nas ? ['', 'Sloučení žádný stack znovu nenasadí a nevyžaduje ruční krok.'] : []),
  ].join('\n');
}

const NOT_FOUND = (error) => {
  if (error.status === 404) return null;
  throw error;
};

async function expectedAt(api, repository, ref, adrs) {
  const file = await api('GET', `repos/${repository}/contents/docs/adr/tags.json?ref=${ref}`).catch(NOT_FOUND);
  if (!file) return null;
  const tags = parseTags(Buffer.from(file.content, 'base64').toString('utf8'));
  return new Map([...sharedFor(adrs, tags)].map(([path, content]) => [`${SHARED}/${path}`, content]));
}

const openPulls = (api, repository) =>
  api('GET', `repos/${repository}/pulls?state=open&base=${BASE}&head=${repository.split('/')[0]}:${BRANCH}`);

// Anyone can write the author and committer of a commit. A verified signature of GitHub (web-flow)
// on a commit authored by the App's bot is given only to what the App creates through the API.
const byApp = (item, appSlug) => item.commit.verification?.verified === true && item.committer?.login === 'web-flow'
  && item.author?.login === `${appSlug}[bot]` && item.author.type === 'Bot';

const branchSha = async (api, repository) =>
  (await api('GET', `repos/${repository}/git/ref/heads/${BRANCH}`).catch(NOT_FOUND))?.object.sha ?? null;

// The sync branch against master: its head (null when absent) and whether it holds somebody else's commit.
async function inspectBranch(api, repository, base, appSlug) {
  const sha = await branchSha(api, repository);
  if (!sha) return { sha };
  const compared = await api('GET', `repos/${repository}/compare/${base}...${sha}?per_page=250`);
  const foreign = compared.total_commits > compared.commits.length || !compared.commits.every((item) => byApp(item, appSlug));
  return { sha, foreign, mergeBase: compared.merge_base_commit.sha };
}

// Whether the branch already is the current base with the expected shared ADRs.
async function isReusable(api, repository, branch, base, tree, expected) {
  if (branch.mergeBase !== base) return false;
  const head = await treeOf(api, repository, branch.sha);
  return sharedChanges(head, expected).length === 0 && changedPaths(tree, head).every(isShared);
}

// Puts a commit with the expected shared ADRs on the branch; null when the branch is not the inspected one.
async function push(api, repository, base, tree, expected, paths, inspected) {
  const entries = paths.map((path) => {
    const content = expected.get(path);
    if (content) return { path, mode: '100644', type: 'blob', content: content.toString('utf8') };
    const { mode, type } = tree.get(path);
    return { path, mode, type, sha: null };
  });
  const parent = await api('GET', `repos/${repository}/git/commits/${base}`);
  const newTree = await api('POST', `repos/${repository}/git/trees`, { base_tree: parent.tree.sha, tree: entries });
  const commit = await api('POST', `repos/${repository}/git/commits`, { message: TITLE, tree: newTree.sha, parents: [base] });
  // REST has no compare-and-swap: a push between this read and the forced write is still overwritten.
  if (await branchSha(api, repository) !== inspected) return null;
  if (inspected) await api('PATCH', `repos/${repository}/git/refs/heads/${BRANCH}`, { sha: commit.sha, force: true });
  else await api('POST', `repos/${repository}/git/refs`, { ref: `refs/heads/${BRANCH}`, sha: commit.sha });
  return commit.sha;
}

// Opens or updates the pull request of the branch, on a new commit unless the open one can be reused.
async function propose(api, repository, base, tree, expected, paths, branch) {
  const [open] = await openPulls(api, repository);
  const commit = open && await isReusable(api, repository, branch, base, tree, expected)
    ? branch.sha
    : await push(api, repository, base, tree, expected, paths, branch.sha);
  if (!commit) return {};

  const text = { title: TITLE, body: body(repository, paths) };
  const pr = open
    ? await api('PATCH', `repos/${repository}/pulls/${open.number}`, text)
    : await api('POST', `repos/${repository}/pulls`, { ...text, head: BRANCH, base: BASE });
  return { number: pr.number, commit };
}

// Server errors, rate limits, network errors and timeouts of fetch.
const isTransient = (error) => error.status === undefined
  ? ['TypeError', 'TimeoutError', 'AbortError'].includes(error.name)
  : error.status >= 500 || error.status === 429 || (error.status === 403 && error.rateLimited);

async function waitForCheck(api, repository, commit, name, { deadline, now, sleep }) {
  const path = `repos/${repository}/commits/${commit}/check-runs?filter=latest&per_page=100&check_name=${encodeURIComponent(name)}`;
  for (;;) {
    const state = await api('GET', path).then((result) => checkState(result.check_runs), (error) => {
      if (isTransient(error)) return 'pending';
      throw error;
    });
    if (state !== 'pending' || now() >= deadline) return state;
    await sleep(POLL_MS);
  }
}

async function listAll(api, path) {
  const items = [];
  for (let page = 1; ; page++) {
    const batch = await api('GET', `${path}?per_page=100&page=${page}`);
    items.push(...batch);
    if (batch.length < 100) return items;
  }
}

export async function syncRepository({ api, repository, requiredCheck, adrs, appSlug, sourceIsCurrent, clock }) {
  const base = (await api('GET', `repos/${repository}/git/ref/heads/${BASE}`)).object.sha;
  const expected = await expectedAt(api, repository, base, adrs);
  if (!expected) return { ok: true, message: 'skipped, it has no docs/adr/tags.json' };
  const waits = (reason) => ({ ok: false, message: `${BRANCH} waits for the owner: ${reason}` });
  const branch = await inspectBranch(api, repository, base, appSlug);
  if (branch.foreign) return waits('it has a commit the App did not create');
  const tree = await treeOf(api, repository, base);
  const paths = sharedChanges(tree, expected);
  if (paths.length === 0) {
    // An older pull request would bring back an older state.
    for (const pr of await openPulls(api, repository)) {
      if (pr.user.login === `${appSlug}[bot]`) await api('PATCH', `repos/${repository}/pulls/${pr.number}`, { state: 'closed' });
    }
    return { ok: true, message: 'up to date' };
  }

  const { number, commit } = await propose(api, repository, base, tree, expected, paths, branch);
  if (!commit) return waits('it moved during the run');
  const check = await waitForCheck(api, repository, commit, requiredCheck, clock);

  // Everything the decision rests on is read again after the wait.
  const pr = await api('GET', `repos/${repository}/pulls/${number}`);
  const head = await treeOf(api, repository, commit);
  const master = (await api('GET', `repos/${repository}/git/ref/heads/${BASE}`)).object.sha;
  const wanted = await expectedAt(api, repository, master, adrs);
  const blockers = mergeBlockers({
    pr,
    repository,
    commit,
    appSlug,
    changed: changedPaths(tree, head),
    contentDiffers: wanted ? sharedChanges(head, wanted) : ['docs/adr/tags.json'],
    sourceCurrent: await sourceIsCurrent(),
    check,
    reviews: await listAll(api, `repos/${repository}/pulls/${number}/reviews`),
    comments: await listAll(api, `repos/${repository}/issues/${number}/comments`),
  });
  if (blockers.length) return { ok: false, message: `#${number} left open: ${blockers.join('; ')}` };
  // GitHub refuses the merge when the branch has moved from this commit.
  await api('PUT', `repos/${repository}/pulls/${number}/merge`, {
    sha: commit, merge_method: 'squash', commit_title: `${TITLE} (#${number})`, commit_message: '',
  });
  return { ok: true, message: `#${number} merged` };
}

export function targetsOf(manifest, owner) {
  return Object.entries(manifest.repositories)
    .filter(([, settings]) => settings.requiredCheck)
    .map(([name, settings]) => ({ repository: `${owner}/${name}`, requiredCheck: settings.requiredCheck }));
}

// The line for GITHUB_OUTPUT. An empty list would give the token every repository of the installation.
export function targetsOutput(manifest) {
  const names = targetsOf(manifest, 'owner').map(({ repository }) => repository.slice('owner/'.length));
  if (names.length === 0 || !names.every((name) => /^[\w.-]+$/.test(name))) {
    throw new Error('manifest.json has no usable target repository');
  }
  return `repositories=${names.join(',')}`;
}

const readManifest = () => JSON.parse(readFileSync(join(ROOT, 'manifest.json'), 'utf8'));

async function main([command]) {
  if (command === 'targets') {
    try {
      console.log(targetsOutput(readManifest()));
      return 0;
    } catch (error) {
      console.error(error.message);
      return 2;
    }
  }
  if (command) {
    console.error('usage: node scripts/adr-sync.mjs [targets]');
    return 2;
  }
  const { GH_TOKEN, SOURCE_TOKEN, APP_SLUG, GITHUB_REPOSITORY } = process.env;
  if (!GH_TOKEN || !SOURCE_TOKEN || !APP_SLUG || !GITHUB_REPOSITORY) {
    console.error('GH_TOKEN, SOURCE_TOKEN, APP_SLUG and GITHUB_REPOSITORY must be set');
    return 2;
  }
  const source = join(ROOT, SHARED);
  const findings = lint(source, applicationsOf(ROOT));
  if (findings.length) {
    findings.forEach((finding) => console.error(finding));
    return 2;
  }
  const adrs = load(source);
  const own = new Map(adrs.map((adr) => [adr.path, blobSha(adr.content)]));
  const sourceApi = client(SOURCE_TOKEN);
  const sourceIsCurrent = async () => {
    const tree = await treeOf(sourceApi, GITHUB_REPOSITORY, BASE);
    const current = [...tree.values()].filter((entry) => isShared(entry.path) && entry.path !== `${SHARED}/README.md`);
    return current.length === own.size && current.every((entry) => own.get(entry.path.slice(SHARED.length + 1)) === entry.sha);
  };

  const targets = targetsOf(readManifest(), GITHUB_REPOSITORY.split('/')[0]);
  const api = client(GH_TOKEN);
  const clock = { deadline: Date.now() + WAIT_MS, now: Date.now, sleep: (ms) => new Promise((done) => setTimeout(done, ms)) };
  const results = await Promise.all(targets.map((target) =>
    syncRepository({ ...target, api, adrs, appSlug: APP_SLUG, sourceIsCurrent, clock })
      .catch((error) => ({ ok: false, message: error.message }))
      .then((result) => ({ ...target, ...result }))));
  results.forEach(({ repository, ok, message }) => console.log(`${ok ? 'ok  ' : 'FAIL'} ${repository}: ${message}`));
  return results.every((result) => result.ok) ? 0 : 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await main(process.argv.slice(2));
