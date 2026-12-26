import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadCatalog, runCases, validator } from '@form-data-dev/catalog';
import { lintHtml } from '../src/node.js';
import { pick, RULES, statuses } from './helpers.js';

const { entries, problems } = await loadCatalog();
assert.deepEqual(problems, []);
for (const entry of entries)
  for (const outcome of runCases(entry))
    test(`${outcome.caseId} is ${outcome.actual ?? 'evaluated'}`, () => assert.equal(outcome.problem, undefined));

test('results match the published schema', () => {
  const validate = validator('results');
  for (const { rule, cases } of entries)
    for (const c of cases) {
      const report = lintHtml(c.html, { rules: pick(rule.id), evidence: [{ selector: c.selector, facts: c.facts }], allowUnbound: true });
      assert.ok(validate(JSON.parse(JSON.stringify({ reports: [report] }))), JSON.stringify(validate.errors));
    }
});

test('the bundle matches the rule folders', async () => {
  const { execFileSync } = await import('node:child_process');
  execFileSync(process.execPath, [new URL('../build.js', import.meta.url).pathname]);
  const { rules } = await import('../dist/rules.js');
  assert.deepEqual(rules.map((r) => r.rule.id), RULES.map((r) => r.rule.id));
  const html = '<form><button>Continue</button></form>';
  const options = { evidence: [{ selector: 'button', facts: { effect: 'order' } }], allowUnbound: true };
  assert.deepEqual(lintHtml(html, { rules, ...options }).results, lintHtml(html, { rules: RULES, ...options }).results);
});

test('English phrase checks stay out of other languages', () => {
  const html = (lang) => `<html lang="${lang}"><form><button>Continue</button></form>`;
  const e = [{ selector: 'button', facts: { effect: 'order' } }];
  assert.deepEqual(statuses(html('en-GB'), 'describe-final-button-action', e), ['fail']);
  assert.deepEqual(statuses(html('fr'), 'describe-final-button-action', e), ['review']);
});
