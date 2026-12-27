// Compares a repository with the shared base, or writes the base into it.
//
//   node scripts/sync.mjs check <repository> <directory>   report every difference
//   node scripts/sync.mjs write <repository> <directory>   write the shared files that differ
//   node scripts/sync.mjs init  <repository> <directory>   write, and add the missing templates
//   node scripts/sync.mjs lint                             check base/ and templates/ themselves
//
// <repository> is a key of manifest.json, <directory> its checkout. Exit 1 is a difference, a lint
// finding or a file write skipped, exit 2 a wrong call. A file with its own part is skipped when it
// lacks the heading that starts that part: writing it would lose the part.
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(import.meta.dirname, '..');
const PINNED_ACTION = /(uses:\s*)([\w.-]+\/[\w./-]+)@([0-9a-f]{40}(?:[ \t]+#[^\n]*)?)/g;
const TOOL_VERSION = /(")([\w.-]+)(":\s*\{\s*"version":\s*")[^"]+(")/g;
const ANY_ACTION = /(?:^|[\s{,])['"]?uses['"]?\s*:\s*['"]?([^\s'",}]+)/gm;

export function filesUnder(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => relative(directory, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .sort();
}

export function variablesOf(repository, settings) {
  return {
    NAME: repository,
    APP: repository.toLowerCase(),
    ENV: repository.toUpperCase().replaceAll('-', '_'),
    ...settings.variables,
  };
}

export function render(text, variables) {
  return text.replace(/@@([A-Z_]+)@@/g, (_, name) => {
    if (!(name in variables)) throw new Error(`no value for @@${name}@@`);
    return variables[name];
  });
}

// The part above the heading is shared, the rest belongs to the repository.
export function splitAt(text, heading) {
  const index = heading ? `\n${text}`.indexOf(`\n${heading}\n`) : -1;
  return index < 0 ? { shared: text, own: '' } : { shared: text.slice(0, index), own: text.slice(index) };
}

// Dependabot moves the pins and the versions of the .NET tools in every repository on its own, so they are
// never a difference.
export function withoutPins(text) {
  return text.replace(PINNED_ACTION, '$1$2@pin').replace(TOOL_VERSION, '$1$2$3version$4');
}

const majorOf = (pin) => Number(/#\s*v(\d+)/.exec(pin)?.[1] ?? 0);

// A pin of an older major version is not kept: the shared step may already use what the newer one takes.
export function keepPins(text, current) {
  const pins = new Map([...current.matchAll(PINNED_ACTION)].map((match) => [match[2], match[3]]));
  const tools = new Map([...current.matchAll(TOOL_VERSION)].map((match) => [match[2], match[0]]));
  return text
    .replace(PINNED_ACTION, (_, uses, action, pin) => {
      const own = pins.get(action);
      return `${uses}${action}@${own && majorOf(own) >= majorOf(pin) ? own : pin}`;
    })
    .replace(TOOL_VERSION, (entry, _, tool) => tools.get(tool) ?? entry);
}

export function unpinnedActions(text) {
  return [...text.matchAll(ANY_ACTION)]
    .map((match) => match[1])
    .filter((action) => !action.startsWith('./') && !/@(sha256:)?[0-9a-f]{40,64}$/.test(action));
}

const readText = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n');

// Windows keeps no executable bit, so nothing is compared there.
const modeDiffers = (path, mode) =>
  process.platform !== 'win32' && (statSync(path).mode & 0o111) !== 0 !== ((mode & 0o111) !== 0);

function writeText(path, text, mode) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  chmodSync(path, mode);
}

// Every shared file the repository should hold, with its rendered text.
function sharedFiles(root, manifest, repository) {
  const settings = manifest.repositories[repository];
  const variables = variablesOf(repository, settings);
  return settings.groups.flatMap((group) => {
    const directory = join(root, 'base', group);
    if (!existsSync(directory)) throw new Error(`manifest.json names an unknown group ${group}`);
    return filesUnder(directory)
      .filter((path) => !(path in (settings.deviations ?? {})))
      .map((path) => ({
        path,
        text: render(readText(join(directory, path)), variables),
        mode: statSync(join(directory, path)).mode & 0o777,
        heading: manifest.sharedPart[path],
      }));
  });
}

export function compare(file, current) {
  if (current === null) return 'missing';
  if (file.heading && !splitAt(current, file.heading).own) return 'heading';
  const expected = withoutPins(splitAt(file.text, file.heading).shared);
  return expected === withoutPins(splitAt(current, file.heading).shared) ? 'same' : 'different';
}

export function merge(file, current) {
  if (current === null) return file.text;
  const text = keepPins(file.text, current);
  const { shared, own } = splitAt(text, file.heading);
  return shared + (splitAt(current, file.heading).own || own);
}

function differences(files, directory) {
  return files.flatMap((file) => {
    const target = join(directory, file.path);
    const current = existsSync(target) ? readText(target) : null;
    const textState = compare(file, current);
    const state = textState === 'same' && modeDiffers(target, file.mode) ? 'mode' : textState;
    return state === 'same' ? [] : [{ file, target, current, state }];
  });
}

function check(root, manifest, repository, directory) {
  const files = sharedFiles(root, manifest, repository);
  const findings = differences(files, directory).map(({ file, state }) => `${state.padEnd(9)} ${file.path}`);
  const workflows = join(directory, '.github/workflows');
  for (const name of filesUnder(workflows)) {
    for (const action of unpinnedActions(readText(join(workflows, name)))) {
      findings.push(`unpinned  .github/workflows/${name}: ${action}`);
    }
  }
  for (const [path, reason] of Object.entries(manifest.repositories[repository].deviations ?? {})) {
    console.log(`deviation ${path}: ${reason}`);
  }
  findings.forEach((finding) => console.log(finding));
  console.log(`${repository}: ${files.length} shared files, ${findings.length} findings`);
  return findings.length === 0;
}

function write(root, manifest, repository, directory) {
  let complete = true;
  for (const { file, target, current, state } of differences(sharedFiles(root, manifest, repository), directory)) {
    if (state === 'heading') {
      console.log(`skipped   ${file.path}: has no heading "${file.heading}"`);
      complete = false;
      continue;
    }
    writeText(target, merge(file, current), file.mode);
    console.log(`written   ${file.path}`);
    if (process.platform === 'win32' && file.path.endsWith('.sh')) {
      console.log(`run       git update-index --add --chmod=+x ${file.path}`);
    }
  }
  return complete;
}

function addTemplates(root, manifest, repository, directory) {
  const settings = manifest.repositories[repository];
  const variables = variablesOf(repository, settings);
  for (const group of settings.groups) {
    const templates = join(root, 'templates', group);
    for (const path of filesUnder(templates)) {
      const name = path.replace(/\.template\.md$/, '.md');
      const target = join(directory, name);
      if (existsSync(target)) continue;
      writeText(target, render(readText(join(templates, path)), variables), 0o644);
      console.log(`template  ${name}`);
    }
  }
}

function lint(root, manifest) {
  const findings = [];
  const names = Object.keys(manifest.repositories).filter((name) => name.startsWith('Evil') && name !== 'EvilBrains');
  const foreign = new RegExp(`${names.join('|')}|vdolek/EvilBrains`, 'i');
  for (const area of ['base', 'templates']) {
    for (const path of filesUnder(join(root, area))) {
      const text = readText(join(root, area, path));
      const found = text.match(foreign);
      if (found) findings.push(`${area}/${path} names ${found[0]}`);
      if (path.includes('.github/workflows/')) {
        unpinnedActions(text).forEach((action) => findings.push(`${area}/${path}: ${action} is not pinned to a commit`));
      }
    }
  }
  for (const [path, heading] of Object.entries(manifest.sharedPart)) {
    const sources = readdirSync(join(root, 'base')).map((group) => join(root, 'base', group, path)).filter(existsSync);
    if (sources.length === 0) findings.push(`sharedPart names ${path}, which no group holds`);
    sources
      .filter((source) => !splitAt(readText(source), heading).own)
      .forEach(() => findings.push(`${path} has no heading "${heading}" in the base`));
  }
  for (const [repository, settings] of Object.entries(manifest.repositories)) {
    const paths = sharedFiles(root, manifest, repository).map((file) => file.path);
    paths
      .filter((path, index) => paths.indexOf(path) !== index)
      .forEach((path) => findings.push(`${repository} gets ${path} from two groups`));
    const known = new Set(settings.groups.flatMap((group) => filesUnder(join(root, 'base', group))));
    Object.keys(settings.deviations ?? {})
      .filter((path) => !known.has(path))
      .forEach((path) => findings.push(`${repository} deviates in ${path}, which no group of it holds`));
  }
  findings.forEach((finding) => console.log(finding));
  console.log(`base and templates: ${findings.length} findings`);
  return findings.length === 0;
}

function main([command, repository, directory]) {
  const manifest = JSON.parse(readText(join(ROOT, 'manifest.json')));
  if (command === 'lint') return lint(ROOT, manifest) ? 0 : 1;
  if (!['check', 'write', 'init'].includes(command) || !(repository in manifest.repositories) || !directory) {
    console.error('usage: node scripts/sync.mjs check|write|init <repository> <directory>, or lint');
    console.error(`repositories: ${Object.keys(manifest.repositories).join(', ')}`);
    return 2;
  }
  if (!existsSync(directory)) {
    console.error(`${directory} does not exist`);
    return 2;
  }
  if (command === 'check') return check(ROOT, manifest, repository, directory) ? 0 : 1;
  const complete = write(ROOT, manifest, repository, directory);
  if (command === 'init') addTemplates(ROOT, manifest, repository, directory);
  return complete ? 0 : 1;
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
