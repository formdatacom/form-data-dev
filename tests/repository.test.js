import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ROOT } from '@form-data-dev/catalog';

const text = (f) => readFileSync(join(ROOT, f), 'utf8');

test('the lockfile points at the public registry', () => {
  execFileSync(process.execPath, ['scripts/lockfile.js', '--check'], { cwd: ROOT });
});

test('workflows are read-only and use no secrets', () => {
  for (const f of readdirSync(join(ROOT, '.github/workflows'))) {
    const yml = text(`.github/workflows/${f}`);
    assert.match(yml, /permissions:\n {2}contents: read/);
    assert.doesNotMatch(yml, /secrets\.|pull_request_target|: write/);
  }
});

test('documented commands and paths exist', () => {
  const { scripts } = JSON.parse(text('package.json'));
  const docs = ['README.md', 'CONTRIBUTING.md', 'AGENTS.md', ...readdirSync(join(ROOT, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`)];
  for (const f of docs)
    for (const [, name] of text(f).matchAll(/yarn ([a-z][a-z0-9:-]+)/g)) assert.ok(name === 'install' || name in scripts, `${f}: yarn ${name}`);
  for (const [, path] of text('README.md').matchAll(/\| `([a-z]+\/[a-z/]*)` \|/g)) assert.ok(existsSync(join(ROOT, path)), path);
  for (const f of ['examples/order.json', 'examples/next-step.json', 'examples/python/order_button.py']) assert.ok(existsSync(join(ROOT, f)));
});

test('licences are present, declared and published with the package', () => {
  assert.match(text('LICENSE'), /^MIT License\n/);
  assert.match(text('LICENSE-CONTENT'), /^Attribution 4\.0 International\n/);
  for (const f of ['package.json', 'packages/linter/package.json']) assert.equal(JSON.parse(text(f)).license, 'MIT AND CC-BY-4.0');
  for (const f of ['site/package.json', 'packages/catalog/package.json']) assert.equal(JSON.parse(text(f)).license, 'MIT');
});
