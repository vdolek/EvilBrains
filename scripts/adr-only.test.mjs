import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const SCRIPT = join(import.meta.dirname, '../base/app/.github/scripts/adr-only.sh');

// The output of the script on the merge commit of a pull request that makes the change.
function run(t, change, { merge = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'adr-only-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args], { cwd: root, stdio: 'pipe' });
  const write = (path, content = path) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  };
  git('init', '-q', '-b', 'master');
  write('docs/adr/a.md');
  write('src/code.md');
  git('add', '.');
  git('commit', '-qm', 'base');
  git('checkout', '-qb', 'change');
  change({ git, write });
  git('add', '.');
  git('commit', '-qm', 'change', '--allow-empty');
  if (merge) {
    git('checkout', '-q', 'master');
    // The target branch moved on: its own changes are not the pull request's
    write('lib/other.md');
    git('add', '.');
    git('commit', '-qm', 'other');
    git('merge', '-q', '--no-ff', '-m', 'merge', 'change');
  }
  return execFileSync(SCRIPT, { cwd: root, encoding: 'utf8', stdio: 'pipe' }).trim();
}

test('only ADRs', (t) => {
  assert.equal(run(t, ({ write }) => { write('docs/adr/a.md', 'new'); write('docs/adr/shared/b.md'); }), 'adr_only=true');
});

test('anything else runs everything', (t) => {
  assert.equal(run(t, ({ write }) => { write('docs/adr/a.md', 'new'); write('src/code.md', 'new'); }), 'adr_only=false');
  assert.equal(run(t, ({ write }) => write('docs/adrs.md')), 'adr_only=false');
  assert.equal(run(t, ({ write }) => write('src/docs/adr/a.md')), 'adr_only=false');
  assert.equal(run(t, () => {}), 'adr_only=false');
});

test('a file moved into docs/adr/ counts as a change of its old path', (t) => {
  assert.equal(run(t, ({ git }) => git('mv', 'src/code.md', 'docs/adr/code.md')), 'adr_only=false');
});

test('fails outside a merge commit', (t) => {
  assert.throws(() => run(t, ({ write }) => write('docs/adr/b.md'), { merge: false }), /not a merge commit/);
});
