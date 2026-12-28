import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { check } from '../base/common/.github/scripts/check-adr-references.mjs';

// Numbers are built here: written out, the reference check of this repository would look for them.
const id = (prefix, number) => `${prefix}-${String(number).padStart(4, '0')}`;
const shr = (number) => id('SHR', number);
const old = 'ADR';
const file = (number) => `${shr(number)}-a.md`;

function repository(files) {
  const root = mkdtempSync(join(tmpdir(), 'adr-'));
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  execFileSync('git', ['init', '-q'], { cwd: root });
  return root;
}

const own = id('EC', 1);
const ownFile = `${own}-a.md`;

test('the reference check passes a consistent repository', () => {
  const root = repository({
    [`docs/adr/${ownFile}`]: `# ${own}\n[shared](shared/${file(1)})`,
    'docs/adr/README.md': `[${own}](${ownFile}) [shared](shared/README.md)`,
    [`docs/adr/shared/${file(1)}`]: '',
    'docs/adr/shared/README.md': `[x](${file(1)})`,
    'src/a.cs': `// ${own}, ${shr(1)}, EC0001`,
  });
  assert.deepEqual(check(root), []);
});

test('the reference check reports each broken rule', () => {
  const root = repository({
    [`docs/adr/${ownFile}`]: '',
    [`docs/adr/superseded/${own}-b.md`]: '',
    'docs/adr/0002-old.md': '',
    'docs/adr/README.md': `[a](${ownFile})`,
    'src/a.sh': `# ${id('EC', 4)} ${old}-0012 ${old} 0013`,
    'docs/x.md': '[gone](adr/nothing.md)\n`[example](adr/nothing.md)`\n',
  });
  const findings = check(root).join('\n');
  for (const expected of [
    `${own} is also`, `does not list docs/adr/superseded/${own}-b.md`, '0002-old.md: is not named',
    `${id('EC', 4)} does not exist`, `${old}-0012 is the old form`, `${old} 0013 is the old form`, 'docs/x.md: link adr/nothing.md',
  ]) assert.ok(findings.includes(expected), expected);
  assert.equal(check(root).length, 7);
});
