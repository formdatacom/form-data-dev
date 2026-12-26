import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { ROOT } from '@form-data-dev/catalog';
import { defaultRules, lintHtml } from '@form-data-dev/linter/node';
import { collectFocusEvidence } from '@form-data-dev/linter/playwright';
import { browser } from './setup.js';

const rules = (await defaultRules()).filter(({ rule }) => rule.id === 'visible-keyboard-focus');
async function check(source) {
  const page = await browser.newPage();
  await (source.startsWith('/') ? page.goto(pathToFileURL(source).href) : page.setContent(source));
  const { html, evidence } = await collectFocusEvidence(page);
  await page.close();
  return { evidence, results: lintHtml(html, { rules, evidence }).results };
}

test('real Tab presses find a field without a focus indicator', async () => {
  const { results } = await check(join(ROOT, 'rules/visible-keyboard-focus/tests/bad.html'));
  assert.ok(results.some((r) => r.status === 'fail' && r.basis === 'evidence' && r.evidence.origin.observer.type === 'browser'));
});

test('a visible change still needs a person to judge it', async () => {
  const { evidence, results } = await check('<form><label>Name <input></label></form>');
  assert.equal(evidence.observations[0].facts.focusComparison, 'changed');
  assert.deepEqual(results.map((r) => r.status), ['review']);
});

test('mixed forms are judged one field at a time', async () => {
  const { results } = await check('<style>#b{outline:0}</style><form><label>A <input id="a"></label><label>B <input id="b" style="caret-color:transparent"></label></form>');
  assert.deepEqual(results.map((r) => r.status), ['review', 'fail']);
});
