import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { czechTitle, describe, isForeign, namesAnother, plan, raiseLimit, versionsOf } from './propagate.mjs';
import { writeText } from './sync.mjs';

const difference = (text, current, state = 'different') => ({
  file: { path: 'rule.md', text, mode: 0o644 },
  target: '/clone/rule.md',
  current,
  state,
});
const versions = () => [
  { subject: 'Third (#3)', text: 'three\n' },
  { subject: 'Second (#2)', text: 'two\n' },
  { subject: 'First (#1)', text: 'one\n' },
];

test('a copy of an earlier version is written and brings every change since', () => {
  const { files, own, subjects } = plan([difference('three\n', 'one\n')], versions);
  assert.equal(files[0].text, 'three\n');
  assert.deepEqual(own, []);
  assert.deepEqual(subjects, ['Third (#3)', 'Second (#2)']);
});

test('a copy with a change of its own is never written', () => {
  const { files, own } = plan([difference('three\n', 'one and more\n')], versions);
  assert.deepEqual(files, []);
  assert.deepEqual(own, ['rule.md']);
});

test('a missing file is written with its last change', () => {
  const { files, subjects } = plan([difference('three\n', null, 'missing')], versions);
  assert.equal(files.length, 1);
  assert.deepEqual(subjects, ['Third (#3)']);
});

test('the versions come from the history, rendered for the repository', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'versions-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args]);
  const commit = (subject, files) => {
    for (const [path, text] of Object.entries(files)) writeText(join(root, path), text, 0o644);
    git('add', '--all');
    git('commit', '--quiet', '--no-gpg-sign', '-m', subject);
  };
  git('init', '--quiet');
  commit('Add', {
    'manifest.json': JSON.stringify({ sharedPart: {}, repositories: { Demo: { groups: ['a'] } } }),
    'base/a/rule.md': '@@APP@@ one\n',
  });
  commit('Unrelated', { 'base/a/other.md': 'x\n' });
  git('rm', '--quiet', 'base/a/rule.md');
  commit('Move and change', {
    'manifest.json': JSON.stringify({ sharedPart: {}, repositories: { Demo: { groups: ['a', 'b'] } } }),
    'base/b/rule.md': '@@APP@@ two\n',
  });
  assert.deepEqual(
    versionsOf(root, 'Demo', 'rule.md').map(({ subject, text }) => [subject, text]),
    [['Move and change', 'demo two\n'], ['Add', 'demo one\n']],
  );
});

test('only a new instruction file raises the total limit', () => {
  const limits = '{\n  "maxLinesPerFile": 80,\n  "maxLinesTotal": 100\n}\n';
  const files = [
    { path: '.claude/rules/new.md', current: null, text: 'a\nb\n' },
    { path: '.claude/rules/longer.md', current: 'a\n', text: 'a\nb\n' },
    { path: 'docs/new.md', current: null, text: 'a\n' },
  ];
  assert.equal(raiseLimit(limits, files), limits.replace('100', '102'));
});

test('an amended commit is foreign, a rebase in the browser is not', () => {
  assert.equal(isForeign(['bot@example.com', 'someone@example.com'], 'bot@example.com'), true);
  assert.equal(isForeign(['bot@example.com', 'noreply@github.com'], 'bot@example.com'), false);
});

test('a text naming another repository is recognised', () => {
  const all = ['Base', 'One', 'Two', 'docker-home'];
  assert.equal(namesAnother('Fix one', 'One', all), false);
  assert.equal(namesAnother('Fix two', 'One', all), true);
  assert.equal(namesAnother('Start docker-home', 'One', all), false);
});

test('the Czech title is the heading below the separator', () => {
  assert.equal(czechTitle('## Summary\r\n\r\nx\r\n\r\n---\r\n\r\n# Český název\r\n\r\n## Shrnutí\r\n'), 'Český název');
  assert.equal(czechTitle('## Summary\n'), null);
});

test('the description lists the files left out in both languages', () => {
  const body = describe({ files: [{ path: 'a.md' }], own: ['b.md'] }, { en: 'T', cs: 'Č' }, false);
  assert.equal(body.split('- `b.md`').length, 3);
  assert.ok(!body.includes('Effect of the merge'));
});
