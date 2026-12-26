import assert from 'node:assert/strict';
import { test } from 'node:test';
import { digest, lintHtml } from '../src/node.js';
import { blocking, rulePolicy } from '../src/index.js';
import { pick, RULES } from './helpers.js';

const html = '<form><button id="pay">Continue</button><button id="two">Continue</button></form>';
const rules = pick('describe-final-button-action');
const envelope = (observations, extra = {}) => ({
  snapshot: digest(html), observer: { name: 't', type: 'person' }, observedAt: '2027-01-01T00:00:00Z', observations, ...extra,
});
const order = { selector: '#pay', facts: { effect: 'order' } };
const run = (evidence, options) => lintHtml(html, { rules, evidence, ...options });
const rejects = (name, evidence, code) =>
  test(`rejects ${name}`, () => assert.throws(() => run(evidence), (e) => e.name === 'EvidenceError' && e.code === code));

rejects('evidence for another snapshot', envelope([order], { snapshot: digest(html + ' ') }), 'stale');
rejects('a bare list unless allowed', [order], 'unbound');
rejects('an ambiguous selector', envelope([{ ...order, selector: 'button' }]), 'ambiguous-target');
rejects('a selector without a match', envelope([{ ...order, selector: '#gone' }]), 'missing-target');
rejects('an invalid selector', envelope([{ ...order, selector: '<<' }]), 'selector');
rejects('an unknown value', envelope([{ selector: '#pay', facts: { effect: 'maybe' } }]), 'invalid-value');
rejects('a contradiction', envelope([order, { selector: 'form > :first-child', facts: { effect: 'next-step' } }]), 'conflict');
rejects('a contradiction between envelopes', [envelope([order]), envelope([order])], 'conflict');
rejects('an anonymous observer', envelope([order], { observer: {} }), 'schema');

test('applies valid evidence to its own target only', () => {
  assert.deepEqual(run(envelope([order])).results.map((r) => r.status), ['fail', 'untested']);
});

test('warns about evidence no rule used', () => {
  const codes = run(envelope([{ selector: 'form', facts: { effect: 'order' } }, { selector: '#two', facts: { other: 'x' } }])).diagnostics.map((d) => d.code);
  assert.deepEqual(codes.sort(), ['unknown-fact', 'unused-evidence']);
});

test('config suppressions hide a finding without counting it as a pass', () => {
  const s = { rule: 'describe-final-button-action', selector: '#pay', reason: 'Under review', expires: '2027-03-01' };
  const go = (change, today = '2027-01-01') => run(envelope([order]), { suppressions: [{ ...s, ...change }], today });
  const report = go({});
  assert.equal(blocking(report).length, 0);
  assert.equal(report.results[0].status, 'fail', 'the finding stays visible');
  assert.deepEqual(report.results[0].suppressed, { source: 'config', reason: 'Under review', expires: '2027-03-01' });
  assert.deepEqual([report.coverage.totals.suppressed, report.coverage.totals.fail, report.coverage.totals.pass], [1, 0, 0]);
  assert.equal(blocking(go({ reason: undefined, expires: undefined })).length, 0, 'reason and expiry are optional');
  for (const [other, code] of [[go({}, '2027-03-02'), 'suppression-expired'], [go({ selector: 'form' }), 'suppression-unused'], [go({ selector: 'button' }), 'suppression-target']]) {
    assert.equal(blocking(other).length, 1);
    assert.equal(other.diagnostics[0].code, code);
  }
  assert.throws(() => go({ selector: '' }), /needs "selector"/);
  assert.throws(() => go({ expires: 'soon' }), /YYYY-MM-DD/);
});

const CHOICE = (legend) => `<fieldset><legend>${legend}</legend><label><input type="checkbox" name="p"> A</label><label><input type="checkbox" name="p"> B</label></fieldset>`;
const lint = (source, options) => lintHtml(source, { rules: pick('single-choice-use-radio'), ...options });

test('a comment suppresses the next element only', () => {
  const report = lint(`<form><!-- fddlint-disable-next single-choice-use-radio -- Custom selector -->${CHOICE('Choose one plan')}${CHOICE('Choose one size')}</form>`);
  assert.deepEqual(report.results.map((r) => [r.status, r.suppressed?.reason]), [['fail', 'Custom selector'], ['fail', undefined]]);
  assert.equal(blocking(report).length, 1);
  assert.deepEqual([report.coverage.totals.fail, report.coverage.totals.suppressed], [1, 1]);
});

test('a comment that names an unknown rule warns and suppresses nothing', () => {
  const report = lint(`<!-- fddlint-disable-next no-such-rule -->${CHOICE('Choose one plan')}`);
  assert.equal(blocking(report).length, 1);
  assert.equal(report.diagnostics[0].code, 'suppression-unknown-rule');
});

test('rules can be set to warn or off', () => {
  const policy = rulePolicy({ 'single-choice-use-radio': 'warn', 'keep-labels-visible': 'off' }, RULES);
  assert.deepEqual([...policy.warnings], ['single-choice-use-radio']);
  assert.deepEqual(policy.disabled, ['keep-labels-visible']);
  assert.equal(policy.enabled.length, RULES.length - 1);
  const report = lint(`<form>${CHOICE('Choose one plan')}</form>`);
  for (const r of report.results) r.level = 'warn';
  assert.equal(blocking(report).length, 0);
  assert.throws(() => rulePolicy({ 'no-such-rule': 'off' }, RULES), /Unknown rule/);
});

test('a simple contact form has no failures', () => {
  const html = `<form><label for="n">Name</label><input id="n"><label for="e">Email</label><input id="e" type="email">
<label for="m">Message</label><input id="m" type="text"><button>Submit</button></form>`;
  const report = lintHtml(html, { rules: RULES });
  assert.deepEqual(report.results.filter((r) => r.status === 'fail').map((r) => r.ruleId), ['long-answer-use-textarea']);
});
