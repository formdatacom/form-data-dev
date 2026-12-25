import assert from 'node:assert/strict';
import { test } from 'node:test';
import { digest, lintHtml } from '../src/node.js';
import { blocking } from '../src/index.js';
import { pick } from './helpers.js';

const html = '<form><button id="pay">Continue</button><button id="two">Continue</button></form>';
const rules = pick('FD009');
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

test('suppressions need a reason and an unexpired date', () => {
  const s = { rule: 'FD009', selector: '#pay', reason: 'Under review', expires: '2027-03-01' };
  const go = (change, today = '2027-01-01') => run(envelope([order]), { suppressions: [{ ...s, ...change }], today });
  assert.equal(blocking(go({})).length, 0);
  assert.equal(go({}).results[0].status, 'fail', 'the finding stays visible');
  for (const [report, code] of [[go({}, '2027-03-02'), 'suppression-expired'], [go({ selector: '#two' }), 'suppression-unused'], [go({ selector: 'button' }), 'suppression-target']]) {
    assert.equal(blocking(report).length, 1);
    assert.equal(report.diagnostics[0].code, code);
  }
  assert.throws(() => go({ reason: '' }), /needs "reason"/);
  assert.throws(() => go({ expires: 'soon' }), /YYYY-MM-DD/);
});
