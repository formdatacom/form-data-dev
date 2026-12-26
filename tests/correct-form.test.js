// A rule that is right about its own cases can still pester every other form.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { lintHtml, loadRules } from '../packages/linter/src/node.js';

/** Rules that need an answer even about this form. Add yours only if the answer could change its result. */
const MAY_ASK = ['describe-final-button-action', 'single-choice-use-radio', 'visible-keyboard-focus'];

const html = readFileSync(new URL('fixtures/correct-form.html', import.meta.url), 'utf8');
const rules = await loadRules(new URL('../rules', import.meta.url).pathname);
const { results } = lintHtml(html, { rules });
const where = (status) => results.filter((r) => r.status === status).map((r) => `${r.ruleId} on ${r.target.locator}`);

test('no rule fails a correct form', () => assert.deepEqual([...where('fail'), ...where('review')], []));

test('no other rule asks about a correct form', () =>
  assert.deepEqual(where('untested').filter((line) => !MAY_ASK.includes(line.split(' ')[0])), []));
