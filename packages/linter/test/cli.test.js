import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../..', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'form-data-'));
after(() => rmSync(dir, { recursive: true }));
const bad = 'rules/describe-final-button-action/tests/bad.html';
const cli = (args, input) => {
  const r = spawnSync(process.execPath, ['packages/linter/bin/fddlint.js', ...args], { cwd: root, encoding: 'utf8', input });
  return { code: r.status, out: r.stdout, err: r.stderr };
};
const file = (name, data) => {
  const path = join(dir, name);
  writeFileSync(path, typeof data === 'string' ? data : JSON.stringify(data));
  return path;
};

test('exit codes: 0 not blocked, 1 blocked, 2 could not finish', () => {
  assert.equal(cli([bad]).code, 0);
  assert.equal(cli([bad, '--fail-on', 'untested']).code, 1);
  assert.equal(cli([bad, '--unbound-evidence', '--evidence', 'examples/order.json']).code, 1);
  assert.equal(cli([bad, '--unbound-evidence', '--evidence', 'examples/order.json', '--fail-on', 'none']).code, 0);
  assert.equal(cli([bad, '--evidence', 'examples/order.json']).code, 2);
  for (const args of [[], ['missing.html'], [bad, '--rule', 'FD999'], [bad, '--format', 'xml'], [bad, '--nope'], [bad, '--fail-on', 'bad']])
    assert.equal(cli(args).code, 2, args.join(' '));
});

test('the documented workflow: list questions, answer, lint again', () => {
  const template = JSON.parse(cli(['evidence', bad, '--rule', 'describe-final-button-action']).out);
  template.observer.name = 'test'; template.observedAt = '2027-01-01T00:00:00Z';
  template.observations[0].facts.effect = 'order';
  const evidence = file('e.json', template);
  assert.equal(cli([bad, '--evidence', evidence]).code, 1);
  const edited = file('edited.html', readFileSync(join(root, bad), 'utf8') + ' ');
  const stale = cli([edited, '--evidence', evidence]);
  assert.equal(stale.code, 2);
  assert.match(stale.err, /Collect it again/);
});

test('a detector error makes the run incomplete', () => {
  const rules = join(dir, 'rules');
  const source = join(root, 'rules/describe-final-button-action');
  spawnSync('mkdir', ['-p', rules]);
  spawnSync('cp', ['-R', source, rules]);
  writeFileSync(join(rules, 'describe-final-button-action/check.js'), "export const visitButton = () => { throw new Error('x') }");
  assert.equal(cli([bad, '--rules-dir', rules]).code, 2);
});

test('formats, standard input, config and explain', () => {
  const json = JSON.parse(cli([bad, '--format', 'json']).out);
  assert.equal(json.reports[0].input, bad);
  assert.match(cli([bad, '--format', 'github', '--unbound-evidence', '--evidence', 'examples/order.json']).out, /^::error file=.*line=\d+,col=\d+,title=describe-final-button-action::/m);
  assert.equal(JSON.parse(cli(['-', '--format', 'json'], '<form></form>').out).reports[0].input, '-');
  const config = file('c.json', { failOn: ['untested'], rules: ['describe-final-button-action'] });
  assert.equal(cli([bad, '--config', config]).code, 1);
  assert.match(cli(['explain', 'describe-final-button-action']).out, /## Repair/);
});
