// Opens or updates a pull request with the current shared files in every other repository of manifest.json.
//
//   node scripts/propagate.mjs             write to GitHub
//   node scripts/propagate.mjs --dry-run   print what would be written
//
// Needs the full history of this repository, gh and git signed in through it (gh auth setup-git).
//   GH_TOKEN    writes contents, pull requests and workflows of the other repositories
//   BASE_TOKEN  reads pull requests and writes issues of this repository
//   APP_SLUG    the GitHub App behind GH_TOKEN, the author of the commits
//   GITHUB_REPOSITORY   this repository, set by GitHub Actions
//
// A copy that matches no earlier version of the base carries a change of its own. It is left as it is
// and listed in an issue here, as is a branch somebody else committed to. Exit 1 is a repository that
// could not be processed; the others are processed all the same.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compare, differences, merge, readText, render, sharedFiles, variablesOf, writeText } from './sync.mjs';

const ROOT = join(import.meta.dirname, '..');
const BRANCH = 'claude/shared-files';
const LIMITS = '.claude/instruction-limits.json';
const GENERIC = { en: 'Update the shared rules and workflows', cs: 'Aktualizovat společná pravidla a workflow' };
const ISSUE_TITLE = 'Shared files differ from the base';

const run = (command, args, options = {}) =>
  execFileSync(command, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['pipe', 'pipe', 'pipe'], ...options });
const gitIn = (directory) => (...args) => run('git', ['-C', directory, ...args]).trimEnd();

function api(token, path, { method = 'GET', body } = {}) {
  const input = body ? ['--input', '-'] : [];
  const output = run('gh', ['api', '--method', method, path, ...input], {
    input: body && JSON.stringify(body),
    env: { ...process.env, GH_TOKEN: token },
  });
  return output ? JSON.parse(output) : null;
}

// The versions a repository could have taken a file in, the newest first.
export function versionsOf(root, repository, path) {
  const git = gitIn(root);
  const show = (commit, file) => {
    try {
      return run('git', ['-C', root, 'show', `${commit}:${file}`]).replaceAll('\r\n', '\n');
    } catch {
      return null;
    }
  };
  const versions = [];
  for (const line of git('log', '--first-parent', '--format=%H %s', '--', 'base', 'manifest.json').split('\n')) {
    const [, commit, subject] = /^(\S+) (.*)$/.exec(line);
    const manifest = JSON.parse(show(commit, 'manifest.json') ?? '{}');
    const settings = manifest.repositories?.[repository];
    if (!settings) continue;
    const source = settings.groups.map((group) => show(commit, `base/${group}/${path}`)).find((text) => text !== null);
    if (source === undefined) continue;
    const version = {
      subject,
      text: render(source, variablesOf(repository, settings)),
      heading: manifest.sharedPart?.[path],
    };
    // The commit that brought a text is the oldest one that has it
    if (versions.at(-1)?.text === version.text) versions.pop();
    versions.push(version);
  }
  return versions;
}

// Which of the differing files can be written, and the subjects of the changes they bring.
export function plan(differing, versions) {
  const result = { files: [], own: [], subjects: [] };
  for (const { file, target, current, state } of differing) {
    const known = versions(file.path);
    const taken = current === null ? 1 : known.findIndex((version) => compare(version, current) === 'same');
    if (state === 'heading' || taken < 0) {
      result.own.push(file.path);
      continue;
    }
    result.files.push({ path: file.path, target, current, text: merge(file, current), mode: file.mode });
    result.subjects.push(...known.slice(0, taken).map((version) => version.subject));
  }
  result.subjects = [...new Set(result.subjects)];
  return result;
}

// A new instruction file raises the total by its own length; a longer one has to be shortened by hand.
export function raiseLimit(limits, files) {
  const added = files
    .filter(({ path, current }) => current === null && /^\.claude\/.*\.md$/.test(path))
    .reduce((sum, { text }) => sum + text.trimEnd().split('\n').length, 0);
  return limits.replace(/("maxLinesTotal":\s*)(\d+)/, (_, key, total) => `${key}${Number(total) + added}`);
}

// An amended commit keeps its author, so the committer counts too. GitHub commits a rebase in the browser.
export function isForeign(people, email) {
  return people.some((person) => person !== email && person !== 'noreply@github.com');
}

// The texts of a repository name no other one.
export function namesAnother(text, repository, repositories) {
  return repositories
    .filter((name) => name !== repository && name !== 'docker-home')
    .some((name) => text.toLowerCase().includes(name.toLowerCase()));
}

// The Czech title is the first heading below the separator.
export function czechTitle(body) {
  return /^---\s*$[\s\S]*?^# +(.+?)\s*$/m.exec((body ?? '').replaceAll('\r\n', '\n'))?.[1] ?? null;
}

export function describe({ files, own }, title, hasEffect) {
  const list = (paths) => paths.map((path) => `- \`${path}\``).join('\n');
  const part = (text) => [
    `## ${text.summary}\n\n${text.about}`,
    `## ${text.changes}\n\n${list(files.map((file) => file.path))}`,
    ...(hasEffect ? [`## ${text.effect}\n\n${text.none}`, `## ${text.steps}\n\n${text.none}`] : []),
    ...(own.length ? [`## ${text.risks}\n\n${text.left}\n\n${list(own)}`] : []),
  ].join('\n\n');
  const english = part({
    summary: 'Summary',
    about: 'A workflow updates the shared files of this repository. Their content was reviewed before; the pinned versions of the actions stay.',
    changes: 'Changes',
    effect: 'Effect of the merge',
    steps: 'Manual steps',
    none: 'None.',
    risks: 'Risks',
    left: 'These files carry a change of their own and are left as they are:',
  });
  const czech = part({
    summary: 'Shrnutí',
    about: 'Workflow aktualizuje společné soubory tohoto repozitáře. Jejich obsah už prošel review; připnuté verze akcí zůstávají.',
    changes: 'Změny',
    effect: 'Dopad sloučení',
    steps: 'Ruční kroky',
    none: 'Žádné.',
    risks: 'Rizika',
    left: 'Tyto soubory nesou vlastní změnu a zůstávají, jak jsou:',
  });
  return `${english}\n\n---\n\n# ${title.cs}\n\n${czech}\n`;
}

// One change keeps its title, more of them share a general one.
function titleOf(subjects, repository, repositories, base) {
  const [, en, number] = /^(.*) \(#(\d+)\)$/.exec(subjects.length === 1 ? subjects[0] : '') ?? [];
  if (!number) return GENERIC;
  const cs = czechTitle(api(base.token, `repos/${base.repository}/pulls/${number}`).body);
  return !cs || namesAnother(`${en}\n${cs}`, repository, repositories) ? GENERIC : { en, cs };
}

function identity(token, slug) {
  const { id, login } = api(token, `users/${encodeURIComponent(`${slug}[bot]`)}`);
  return { name: login, email: `${id}+${login}@users.noreply.github.com` };
}

// Returns what the owner has to decide by hand.
function propagate(repository, { manifest, owner, token, base, author, dryRun, directory }) {
  const full = `${owner}/${repository}`;
  run('git', ['clone', '--quiet', '--no-tags', '--single-branch', `https://github.com/${full}.git`, directory]);
  const git = gitIn(directory);
  const master = git('rev-parse', 'HEAD');
  const changes = plan(
    differences(sharedFiles(ROOT, manifest, repository), directory),
    (path) => versionsOf(ROOT, repository, path),
  );
  const pending = [...changes.own];
  const handOver = (number) =>
    api(token, `repos/${full}/issues/${number}/labels`, { method: 'POST', body: { labels: ['agent-done'] } });
  const report = (text) => console.log(`${repository}: ${text}`);
  changes.own.forEach((path) => report(`own change in ${path}`));

  const [pull] = api(token, `repos/${full}/pulls?state=open&head=${owner}:${BRANCH}`);
  const remote = git('ls-remote', 'origin', `refs/heads/${BRANCH}`).split('\t')[0];
  if (remote) {
    git('fetch', '--quiet', 'origin', remote);
    const people = git('log', '--no-merges', '--format=%ae%n%ce', `${master}..${remote}`).split('\n').filter(Boolean);
    // A merge of master is nobody's work unless it resolved a conflict or changed something on the way
    const merges = git('rev-list', '--merges', `${master}..${remote}`).split('\n').filter(Boolean);
    const edited = merges.some((merge) => git('show', '--remerge-diff', '--format=', merge) !== '');
    if (edited || isForeign(people, author.email)) {
      report(`${BRANCH} has a commit of somebody else`);
      return [...pending, pull ? `#${pull.number}` : BRANCH];
    }
  }

  if (changes.files.length === 0) {
    report('nothing to write');
    if (pull && !dryRun) {
      api(token, `repos/${full}/pulls/${pull.number}`, { method: 'PATCH', body: { state: 'closed' } });
      git('push', '--quiet', 'origin', '--delete', BRANCH);
      report(`closed ${pull.html_url}`);
    }
    return pending;
  }

  const limits = join(directory, LIMITS);
  if (existsSync(limits)) {
    const current = readText(limits);
    const text = raiseLimit(current, changes.files);
    if (text !== current) changes.files.push({ path: LIMITS, target: limits, current, text, mode: 0o644 });
  }

  const title = titleOf(changes.subjects, repository, Object.keys(manifest.repositories), base);
  const hasEffect = readFileSync(join(directory, '.github/pull_request_template.md'), 'utf8').includes('## Effect of the merge');
  const body = describe(changes, title, hasEffect);
  git('switch', '--quiet', '--create', BRANCH);
  for (const file of changes.files) writeText(file.target, file.text, file.mode);
  git('add', '--', ...changes.files.map((file) => file.path));
  git('-c', `user.name=${author.name}`, '-c', `user.email=${author.email}`, 'commit', '--quiet', '-m', title.en);
  if (dryRun) {
    console.log(`${git('show', '--stat', '--format=%an <%ae>%n%s', 'HEAD')}\n\n${body}`);
    return pending;
  }

  // A push would dismiss an approval, so an unchanged content is not pushed again
  const contentOf = (commit) => git('diff', git('merge-base', master, commit), commit);
  const isNew = !pull || contentOf(remote) !== contentOf('HEAD');
  if (isNew) {
    git('push', '--quiet', `--force-with-lease=${BRANCH}:${remote}`, 'origin', `HEAD:refs/heads/${BRANCH}`);
  }
  if (pull) {
    api(token, `repos/${full}/pulls/${pull.number}`, { method: 'PATCH', body: { title: title.en, body } });
    // New content answers a red CI. Without either label an earlier run ended before the handover.
    const labels = pull.labels.map((label) => label.name);
    const waits = labels.includes('agent-done') || labels.includes('waiting-for-agent');
    if (!waits || (isNew && labels.includes('ci-failed'))) handOver(pull.number);
    report(`updated ${pull.html_url}`);
    return pending;
  }
  const created = api(token, `repos/${full}/pulls`, {
    method: 'POST',
    body: { title: title.en, body, head: BRANCH, base: 'master' },
  });
  handOver(created.number);
  report(`opened ${created.html_url}`);
  return pending;
}

// One issue holds everything to decide by hand and closes once there is nothing left.
function updateIssue(pending, owner, base) {
  const issues = `repos/${base.repository}/issues`;
  const open = api(base.token, `${issues}?state=open&creator=${encodeURIComponent('github-actions[bot]')}&per_page=100`)
    .find((issue) => issue.title === ISSUE_TITLE);
  if (pending.length === 0) {
    if (open) api(base.token, `${issues}/${open.number}`, { method: 'PATCH', body: { state: 'closed' } });
    return;
  }
  const list = pending
    .map(({ repository, items }) => {
      const names = items.map((item) => (item.startsWith('#') ? `${owner}/${repository}${item}` : `\`${item}\``));
      return `- ${repository}: ${names.join(', ')}`;
    })
    .join('\n');
  const body = `These files or pull requests carry a change made in the repository, so the workflow left them as they are. Take the change into the base, drop it, or permit it in \`manifest.json\`.\n\n${list}\n\n---\n\nTyto soubory nebo pull requesty nesou změnu z repozitáře, proto je workflow nechalo, jak jsou. Změnu převezměte do základu, zrušte, nebo povolte v \`manifest.json\`.\n\n${list}\n`;
  if (!open) api(base.token, issues, { method: 'POST', body: { title: ISSUE_TITLE, body } });
  else if (open.body.replaceAll('\r\n', '\n').trim() !== body.trim()) {
    api(base.token, `${issues}/${open.number}`, { method: 'PATCH', body: { body } });
  }
}

function main(args) {
  const dryRun = args.includes('--dry-run');
  const { GH_TOKEN: token, BASE_TOKEN, APP_SLUG, GITHUB_REPOSITORY } = process.env;
  const base = { token: BASE_TOKEN, repository: GITHUB_REPOSITORY };
  const [owner, self] = GITHUB_REPOSITORY.split('/');
  const manifest = JSON.parse(readText(join(ROOT, 'manifest.json')));
  const author = identity(token, APP_SLUG);
  const work = mkdtempSync(join(tmpdir(), 'propagate-'));
  const pending = [];
  let complete = true;
  for (const repository of Object.keys(manifest.repositories).filter((name) => name !== self)) {
    try {
      const items = propagate(repository, {
        manifest, owner, token, base, author, dryRun, directory: join(work, repository),
      });
      if (items.length) pending.push({ repository, items });
    } catch (error) {
      complete = false;
      console.log(`::error::${repository}: ${`${error.message}\n${error.stderr ?? ''}`.trim().replaceAll('\n', '%0A')}`);
    }
  }
  rmSync(work, { recursive: true, force: true });
  if (complete && !dryRun) updateIssue(pending, owner, base);
  return complete ? 0 : 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
