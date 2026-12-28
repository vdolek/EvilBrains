// Copies the shared ADRs of docs/adr/shared/ into a repository, by the tags of its docs/adr/tags.json.
//
//   node scripts/adr.mjs write <directory>   rebuild docs/adr/shared/ of the checkout
//   node scripts/adr.mjs check <directory>   report every difference
//   node scripts/adr.mjs lint                check the shared ADRs of this repository
//   node scripts/adr.mjs index               regenerate docs/adr/shared/README.md of this repository
//
// Exit 1 is a difference or a lint finding, exit 2 a wrong call or a source or target that write and
// check refuse. write removes every file of the target's docs/adr/shared/ that does not belong there.
import {
  existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmdirSync, rmSync, writeFileSync,
} from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(import.meta.dirname, '..');
export const SHARED = 'docs/adr/shared';
export const TAGS = ['all', 'deployed-app', 'typescript', 'web-ui', 'dotnet', 'web-api', 'react', 'angular', 'blazor'];
// A repository that takes the key tag takes these too.
const IMPLIES = {
  react: ['web-ui'],
  angular: ['web-ui'],
  blazor: ['web-ui'],
  'web-api': ['deployed-app'],
  dotnet: ['deployed-app'],
};
const NOTE = '> Společné ADR. Needituje se tady, mění se ve společném základu.';
const FIELDS = ['Stav', 'Datum rozhodnutí', 'Oblast', 'Důvod', 'Platí pro'];
const FILE_NAME = /^(superseded\/)?SHR-(\d{4})-[a-z0-9-]+\.md$/;

// Paths under the directory, symbolic links and other special entries included but never followed.
function entriesUnder(directory, prefix = '') {
  if (!existsSync(join(directory, prefix))) return [];
  return readdirSync(join(directory, prefix), { withFileTypes: true }).flatMap((entry) => {
    const path = posix.join(prefix, entry.name);
    return entry.isDirectory() ? entriesUnder(directory, path) : [{ path, file: entry.isFile() }];
  }).sort((a, b) => (a.path < b.path ? -1 : 1));
}

export function parse(path, content) {
  const text = content.toString('utf8');
  const lines = text.split('\n').map((line) => line.trimEnd());
  const title = /^# SHR-(\d{4}): (.+)$/.exec(lines[0]);
  const fields = {};
  for (const line of lines) {
    if (line.startsWith('## ')) break;
    const field = /^- \*\*(.+?):\*\* *(.*)$/.exec(line);
    if (field) fields[field[1]] = field[2];
  }
  const tags = /^`[^`]+`(, *`[^`]+`)*$/.test(fields['Platí pro'] ?? '')
    ? [...fields['Platí pro'].matchAll(/`([^`]+)`/g)].map((match) => match[1])
    : [];
  return {
    path,
    content,
    text,
    number: FILE_NAME.exec(path)?.[2],
    titleNumber: title?.[1],
    title: title?.[2],
    note: lines.slice(1).find((line) => line !== ''),
    fields,
    tags,
    superseded: path.startsWith('superseded/'),
  };
}

// Every file of the source except its index.
export function load(source) {
  return entriesUnder(source)
    .filter((entry) => entry.path !== 'README.md')
    .map((entry) => parse(entry.path, entry.file ? readFileSync(join(source, entry.path)) : Buffer.alloc(0)));
}

export function renderIndex(adrs) {
  const sorted = [...adrs].sort((a, b) => a.number.localeCompare(b.number));
  const table = (rows) => [
    '| ADR | Rozhodnutí | Oblast | Datum | Stav | Platí pro |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows.map((adr) => `| [SHR-${adr.number}](${adr.path}) | ${[
      adr.title, adr.fields['Oblast'], adr.fields['Datum rozhodnutí'], adr.fields['Stav'], adr.fields['Platí pro'],
    ].map((cell) => cell.replaceAll('|', '\\|')).join(' | ')} |`),
  ];
  const superseded = sorted.filter((adr) => adr.superseded);
  return [
    '# Společná ADR',
    '',
    'Rejstřík generuje skript. Společná ADR se needitují tady, mění se ve společném základu.',
    '',
    '## Platná',
    '',
    ...table(sorted.filter((adr) => !adr.superseded)),
    ...(superseded.length ? ['', '## Zrušená a nahrazená', '', ...table(superseded)] : []),
    '',
  ].join('\n');
}

export function parseTags(text) {
  const tags = JSON.parse(text);
  if (!Array.isArray(tags) || tags.length === 0) throw new Error('tags.json is not a non-empty JSON array');
  const unknown = tags.filter((tag) => !TAGS.includes(tag));
  if (unknown.length) throw new Error(`tags.json has an unknown tag: ${unknown.join(', ')}`);
  const implied = ['all', ...tags.flatMap((tag) => IMPLIES[tag] ?? [])];
  const missing = [...new Set(implied)].filter((tag) => !tags.includes(tag));
  if (missing.length) throw new Error(`tags.json lacks a required tag: ${missing.join(', ')}`);
  return tags;
}

// The files a repository with these tags holds in docs/adr/shared/.
export function sharedFor(adrs, tags) {
  const taken = adrs.filter((adr) => adr.tags.some((tag) => tags.includes(tag)));
  return new Map([
    ...taken.map((adr) => [adr.path, adr.content]),
    ['README.md', Buffer.from(renderIndex(taken))],
  ]);
}

const covers = (target, tag) => target.includes('all') || [tag, ...(IMPLIES[tag] ?? [])].some((t) => target.includes(t));

export function lint(source, applications) {
  const adrs = load(source);
  if (adrs.length === 0) return ['no shared ADR'];
  const findings = [];
  const foreign = new RegExp(applications.join('|'), 'i');
  const numbers = new Map(adrs.filter((adr) => adr.number).map((adr) => [adr.number, adr]));
  const paths = new Set(adrs.map((adr) => adr.path));
  for (const adr of adrs) {
    const report = (finding) => findings.push(`${adr.path}: ${finding}`);
    if (!adr.number) {
      report('is not named SHR-NNNN-slug.md');
      continue;
    }
    if (numbers.get(adr.number) !== adr) report(`SHR-${adr.number} is also ${numbers.get(adr.number).path}`);
    if (adr.titleNumber !== adr.number) report(`title does not start with "# SHR-${adr.number}: "`);
    if (adr.note !== NOTE) report('the line under the title is not the note of a shared ADR');
    FIELDS.filter((field) => !adr.fields[field]).forEach((field) => report(`has no field ${field}`));
    if (adr.fields['Platí pro'] && adr.tags.length === 0) report('Platí pro is not a list of tags in backticks');
    adr.tags.filter((tag) => !TAGS.includes(tag)).forEach((tag) => report(`unknown tag ${tag}`));

    const state = adr.fields['Stav'] ?? '';
    if (adr.superseded && !/^(Nahrazeno|Zrušeno)/.test(state)) report('is in superseded/ but is not Nahrazeno or Zrušeno');
    if (!adr.superseded && state && state !== 'Platí') report('is not Platí and is not in superseded/');

    const name = foreign.exec(adr.text);
    if (name) report(`names ${name[0]}`);
    const own = /\b(EC|EQ|ES|DH|EB)-\d{4}\b|\bADR[- \u00a0]\d{4}\b/.exec(adr.text);
    if (own) report(`refers to ${own[0]}, which is not a shared ADR`);

    for (const [, link] of adr.text.matchAll(/\]\(\s*<?([^)\s>]+)/g)) {
      if (/^(https?:|mailto:|#)/.test(link)) continue;
      const target = posix.join(posix.dirname(adr.path), link.split('#')[0]);
      if (!paths.has(target)) report(`links ${link}, which is not a shared ADR`);
    }
    for (const number of new Set([...adr.text.matchAll(/\bSHR-(\d{4})\b/g)].map((match) => match[1]))) {
      if (number === adr.number) continue;
      const target = numbers.get(number);
      if (!target) report(`refers to SHR-${number}, which does not exist`);
      else if (!adr.tags.every((tag) => covers(target.tags, tag))) {
        report(`refers to SHR-${number}, which not every repository with this ADR takes`);
      }
    }
  }
  return findings;
}

export function lintIndex(source) {
  const index = join(source, 'README.md');
  const adrs = load(source).filter((adr) => adr.number && adr.title && FIELDS.every((field) => adr.fields[field]));
  return existsSync(index) && readFileSync(index, 'utf8') === renderIndex(adrs)
    ? []
    : ['README.md: is not current, run node scripts/adr.mjs index'];
}

// A link on the way would take the writes and removals out of the checkout.
function sharedDirectory(repository) {
  let path = repository;
  for (const part of SHARED.split('/')) {
    path = join(path, part);
    const stats = lstatSync(path, { throwIfNoEntry: false });
    if (stats && !stats.isDirectory()) throw new Error(`${path} is not a directory`);
  }
  return path;
}

export function differences(repository, files) {
  const directory = sharedDirectory(repository);
  const current = new Map(entriesUnder(directory).map((entry) => [entry.path, entry.file]));
  const expected = [...files].flatMap(([path, content]) => {
    if (!current.has(path)) return [{ state: 'missing', path }];
    return current.get(path) && readFileSync(join(directory, path)).equals(content) ? [] : [{ state: 'different', path }];
  });
  const extra = [...current.keys()].filter((path) => !files.has(path)).map((path) => ({ state: 'extra', path }));
  return [...extra, ...expected];
}

export function writeShared(repository, files) {
  const directory = sharedDirectory(repository);
  const changes = differences(repository, files);
  // Removals first; a changed entry is removed too, so that a link is never written through.
  for (const { state, path } of changes) {
    if (state !== 'missing') rmSync(join(directory, path), { force: true });
    if (state !== 'extra') continue;
    for (let parent = dirname(path); parent !== '.'; parent = dirname(parent)) {
      if (readdirSync(join(directory, parent)).length) break;
      rmdirSync(join(directory, parent));
    }
  }
  for (const { state, path } of changes) {
    if (state === 'extra') continue;
    mkdirSync(dirname(join(directory, path)), { recursive: true });
    writeFileSync(join(directory, path), files.get(path));
  }
  return changes;
}

// EvilBrains may be named as the parent project, its private repository may not.
export function applicationsOf(root) {
  const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
  return Object.keys(manifest.repositories)
    .filter((name) => name !== 'docker-home')
    .map((name) => (name === 'EvilBrains' ? 'vdolek/EvilBrains' : name));
}

export function main([command, repository], root = ROOT) {
  const source = join(root, SHARED);
  if (command === 'index') {
    const findings = lint(source, applicationsOf(root));
    if (findings.length === 0) writeFileSync(join(source, 'README.md'), renderIndex(load(source)));
    findings.forEach((finding) => console.log(finding));
    return findings.length ? 1 : 0;
  }
  if (command === 'lint') {
    const findings = [...lint(source, applicationsOf(root)), ...lintIndex(source)];
    findings.forEach((finding) => console.log(finding));
    console.log(`shared ADRs: ${findings.length} findings`);
    return findings.length ? 1 : 0;
  }
  if (!['write', 'check'].includes(command) || !repository) {
    console.error('usage: node scripts/adr.mjs write|check <directory>, lint or index');
    return 2;
  }
  // An ADR with a broken header would be left out and so removed from the target.
  const findings = lint(source, applicationsOf(root));
  if (findings.length) {
    findings.forEach((finding) => console.error(finding));
    return 2;
  }
  try {
    const files = sharedFor(load(source), parseTags(readFileSync(join(repository, 'docs/adr/tags.json'), 'utf8')));
    const changes = command === 'write' ? writeShared(repository, files) : differences(repository, files);
    const done = { missing: 'written', different: 'written', extra: 'removed' };
    for (const { state, path } of changes) {
      console.log(`${(command === 'write' ? done[state] : state).padEnd(9)} ${SHARED}/${path}`);
    }
    console.log(`${files.size - 1} shared ADRs, ${changes.length} ${command === 'write' ? 'changes' : 'findings'}`);
    return command === 'check' && changes.length ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    return 2;
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
