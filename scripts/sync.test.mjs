import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compare, keepPins, merge, render, splitAt, unpinnedActions } from './sync.mjs';

const OLD = 'a'.repeat(40);
const NEW = 'b'.repeat(40);

test('render fills the variables and refuses an unknown one', () => {
  assert.equal(render('APP: @@APP@@, ${{ x }}, {{version}}', { APP: 'demo' }), 'APP: demo, ${{ x }}, {{version}}');
  assert.throws(() => render('@@NOPE@@', {}), /NOPE/);
});

test('only the part above the heading is shared', () => {
  const file = { text: '# A\n\nnew\n\n## Index\n\n| empty |\n', heading: '## Index' };
  const current = '# A\n\nold\n\n## Index\n\n| own row |\n';
  assert.equal(compare(file, '# A\n\nnew\n\n## Index\n\n| own row |\n'), 'same');
  assert.equal(compare(file, current), 'different');
  assert.equal(merge(file, current), '# A\n\nnew\n\n## Index\n\n| own row |\n');
  assert.equal(compare(file, '# A\n\n## Index of A\n'), 'heading', 'without the heading a write would lose the index');
});

test('a longer heading does not split', () => {
  assert.equal(splitAt('x\n## Index of y\n', '## Index').own, '');
});

test('a pin is not a difference and a write keeps it', () => {
  const file = { text: `- uses: actions/checkout@${NEW} # v2.0.0\n- run: b\n` };
  assert.equal(compare(file, `- uses: actions/checkout@${OLD} # v2.1.0\n- run: b\n`), 'same');
  assert.equal(
    merge(file, `- uses: actions/checkout@${OLD} # v2.1.0\n- run: a\n`),
    `- uses: actions/checkout@${OLD} # v2.1.0\n- run: b\n`,
  );
  assert.equal(
    merge(file, `- uses: actions/checkout@${OLD} # v1.9.0\n- run: a\n`),
    file.text,
    'an older major version is replaced',
  );
  assert.equal(keepPins(file.text, '- uses: actions/checkout@v1\n'), file.text, 'a tag is never kept');
});

test('the version of a .NET tool is not a difference and a write keeps it', () => {
  const tools = (ef, command) => `"dotnet-ef": {\n  "version": "${ef}",\n  "commands": ["${command}"]\n}\n`;
  assert.equal(compare({ text: tools('11.0.1', 'a') }, tools('11.0.2', 'a')), 'same');
  assert.equal(merge({ text: tools('11.0.1', 'b') }, tools('11.0.2', 'a')), tools('11.0.2', 'b'));
});

test('an action is pinned by a commit or a digest', () => {
  const text = `- uses: a/b@v1\n  uses: "a/c@main"\n- uses: a/d@${OLD} # v1\n- uses: ./.github/workflows/CI.yml\n- { uses: a/e@v1 }\n  "uses": a/f@v1\n`;
  assert.deepEqual(unpinnedActions(text), ['a/b@v1', 'a/c@main', 'a/e@v1', 'a/f@v1']);
});
