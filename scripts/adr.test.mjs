import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { applicationsOf, differences, lint, lintIndex, load, main, parseTags, renderIndex, sharedFor, writeShared } from './adr.mjs';

// Numbers are built here: written out, the reference check of this repository would look for them.
const id = (prefix, number) => `${prefix}-${String(number).padStart(4, '0')}`;
const shr = (number) => id('SHR', number);
const NOTE = '> Společné ADR. Needituje se tady, mění se ve společném základu.';

const adr = (number, { tags = 'all', state = 'Platí', text = '', title = shr(number) } = {}) =>
  `# ${title}: Rozhodnutí ${number}\n\n${NOTE}\n\n- **Stav:** ${state}\n- **Datum rozhodnutí:** 2026-01-01\n`
  + `- **Oblast:** Data\n- **Důvod:** odvozený\n- **Platí pro:** ${tags.split(' ').map((tag) => `\`${tag}\``).join(', ')}\n\n`
  + `## Rozhodnutí\n\n${text}\n`;

function directory(files) {
  const root = mkdtempSync(join(tmpdir(), 'adr-'));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  return root;
}

const file = (number) => `${shr(number)}-a.md`;
const source = () => directory({
  [file(1)]: adr(1),
  [file(2)]: adr(2, { tags: 'dotnet web-ui' }),
  [`superseded/${file(3)}`]: adr(3, { tags: 'web-ui', state: `Nahrazeno ${shr(1)}` }),
});
const lintOf = (files) => lint(directory(files), ['EvilQuiz', 'vdolek/EvilBrains']).join('\n');

test('a repository takes the ADRs of its tags, byte for byte, with their index', () => {
  const adrs = load(source());
  const files = sharedFor(adrs, ['all', 'web-ui']);
  assert.deepEqual([...files.keys()].sort(), ['README.md', file(1), file(2), `superseded/${file(3)}`]);
  assert.deepEqual([...sharedFor(adrs, ['all']).keys()], [file(1), 'README.md']);
  assert.equal(files.get(file(2)).toString(), adr(2, { tags: 'dotnet web-ui' }));
  assert.ok(!sharedFor(adrs, ['all']).get('README.md').toString().includes(shr(2)));
  assert.equal(renderIndex(adrs), renderIndex([...adrs].reverse()), 'the index does not depend on the order');
});

test('write rebuilds the folder and removes what does not belong there', () => {
  const files = sharedFor(load(source()), ['all']);
  const target = directory({
    [`docs/adr/shared/${file(1)}`]: 'edited by hand',
    [`docs/adr/shared/superseded/${file(3)}`]: 'stale',
    'docs/adr/own.md': 'own',
  });
  assert.deepEqual(differences(target, files).map((d) => d.state), ['extra', 'different', 'missing']);
  writeShared(target, files);
  assert.deepEqual(differences(target, files), []);
  assert.ok(!existsSync(join(target, 'docs/adr/shared/superseded')));
  assert.equal(readFileSync(join(target, 'docs/adr/own.md'), 'utf8'), 'own');
});

test('write does not follow a link out of the checkout', { skip: process.platform === 'win32' }, () => {
  const files = sharedFor(load(source()), ['all']);
  const outside = directory({ keep: 'x' });
  const target = directory({ 'docs/adr/tags.json': '[]' });
  symlinkSync(outside, join(target, 'docs/adr/shared'));
  assert.throws(() => writeShared(target, files), /not a directory/);
  const linked = directory({ 'docs/adr/shared/other': '' });
  symlinkSync(join(outside, 'keep'), join(linked, 'docs/adr/shared', file(1)));
  writeShared(linked, files);
  assert.equal(readFileSync(join(outside, 'keep'), 'utf8'), 'x');
});

test('write refuses a broken source, which would remove files from the target', () => {
  const root = directory({
    'manifest.json': '{"repositories":{"EvilQuiz":{}}}',
    [`docs/adr/shared/${file(1)}`]: '# broken',
  });
  const target = directory({ 'docs/adr/tags.json': '["all"]', [`docs/adr/shared/${file(1)}`]: 'kept' });
  assert.equal(main(['write', target], root), 2);
  assert.equal(readFileSync(join(target, 'docs/adr/shared', file(1)), 'utf8'), 'kept');
});

test('tags.json is a list of known tags', () => {
  assert.throws(() => parseTags('["web"]'), /unknown tag/);
  assert.throws(() => parseTags('[]'), /non-empty/);
  assert.throws(() => parseTags('["typescript"]'), /lacks a required tag: all$/);
  assert.throws(() => parseTags('["all","react"]'), /lacks a required tag: web-ui$/);
  assert.throws(() => parseTags('["all","dotnet","web-api"]'), /lacks a required tag: deployed-app$/);
  assert.deepEqual(parseTags('["all","react","web-ui"]'), ['all', 'react', 'web-ui']);
});

test('lint passes a correct source and notices a stale index', () => {
  const root = source();
  assert.deepEqual(lint(root, ['EvilQuiz']), []);
  assert.equal(lintIndex(root).length, 1);
  writeFileSync(join(root, 'README.md'), renderIndex(load(root)));
  assert.deepEqual(lintIndex(root), []);
});

test('lint reports each broken rule', () => {
  assert.match(lintOf({ [file(1)]: adr(1, { title: shr(9) }) }), /title does not start/);
  assert.match(lintOf({ [file(1)]: adr(1).replace(NOTE, '') }), /note/);
  assert.match(lintOf({ [file(1)]: adr(1).replace('- **Oblast:** Data\n', '') }), /no field Oblast/);
  assert.match(lintOf({ [file(1)]: adr(1, { tags: 'web' }) }), /unknown tag web/);
  assert.match(lintOf({ [file(1)]: adr(1), [`${shr(1)}-b.md`]: adr(1) }), /is also/);
  assert.match(lintOf({ [file(1)]: adr(1, { text: 'V evilquiz.' }) }), /names evilquiz/);
  assert.match(lintOf({ [file(1)]: adr(1, { text: 'V vdolek/EvilBrains.' }) }), /names vdolek/);
  assert.match(lintOf({ [file(1)]: adr(1, { text: id('EQ', 1) }) }), /not a shared ADR/);
  assert.match(lintOf({ [file(1)]: adr(1, { state: 'Zrušeno' }) }), /not in superseded/);
  assert.match(lintOf({ [`superseded/${file(1)}`]: adr(1) }), /not Nahrazeno/);
  assert.match(lintOf({ [file(1)]: adr(1, { text: '[x](../0000-sablona.md)' }) }), /links/);
  assert.match(lintOf({ [file(1)]: adr(1, { text: shr(7) }) }), /does not exist/);
});

test('a shared ADR may name EvilBrains and docker-home, no application', () => {
  const root = directory({ 'manifest.json': '{"repositories":{"EvilBrains":{},"EvilQuiz":{},"docker-home":{}}}' });
  assert.deepEqual(applicationsOf(root), ['vdolek/EvilBrains', 'EvilQuiz']);
  assert.equal(lintOf({ [file(1)]: adr(1, { text: 'EvilBrains a docker-home.' }) }), '');
});

test('an ADR refers only to one that every repository with it takes', () => {
  const pair = (from, to) => lintOf({ [file(1)]: adr(1, { tags: from, text: `[x](${file(2)})` }), [file(2)]: adr(2, { tags: to }) });
  assert.equal(pair('react', 'web-ui'), '');
  assert.equal(pair('dotnet web-api', 'deployed-app'), '');
  assert.equal(pair('typescript', 'all'), '');
  assert.match(pair('web-ui', 'react'), /not every repository/);
  assert.match(pair('deployed-app typescript', 'deployed-app'), /not every repository/);
  assert.match(pair('all', 'deployed-app'), /not every repository/);
});
