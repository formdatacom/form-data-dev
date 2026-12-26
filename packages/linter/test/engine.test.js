import assert from 'node:assert/strict';
import { test } from 'node:test';
import { digest, lintHtml } from '../src/node.js';
import { evidenceTemplate } from '../src/index.js';
import { fake, pick, RULES, statuses } from './helpers.js';

const PAGE = `<!doctype html><html lang="en"><body><form id="f"><fieldset id="g"><legend>Size</legend>
<input id="a" type="radio" name="s"><input id="b" type="radio" name="s"></fieldset>
<textarea id="t"></textarea><select id="s"><option>1</option></select>
<button id="go">Go</button><input id="old" type="submit" value="Send"><input type="hidden" id="h"></form><p>Text</p></body></html>`;

test('dispatches every visitor kind, in document order, with specialized visitors after visitElement', () => {
  const calls = [];
  const log = (kind) => (node) => { calls.push(`${kind}:${node.id || node.nodeName.toLowerCase()}`); return 'na'; };
  const report = lintHtml(PAGE, {
    rules: [fake('FD900', 'Field', Object.fromEntries(['Page', 'Element', 'Form', 'Group', 'Field', 'Button'].map((k) => [`visit${k}`, log(k)])))],
  });
  assert.equal(calls[0], 'Page:#document');
  const of = (kind) => calls.filter((c) => c.startsWith(`${kind}:`)).map((c) => c.split(':')[1]);
  assert.deepEqual(of('Form'), ['f']);
  assert.deepEqual(of('Group'), ['g']);
  assert.deepEqual(of('Field'), ['a', 'b', 't', 's']);
  assert.deepEqual(of('Button'), ['go', 'old']);
  assert.ok(of('Element').includes('p') && of('Element').includes('h'));
  assert.equal(calls.indexOf('Field:t'), calls.indexOf('Element:t') + 1);
  assert.equal(report.results.length, calls.length);
  assert.deepEqual([...new Set(report.results.map((r) => r.checkId))].sort(), ['button', 'element', 'field', 'form', 'group', 'page'].map((k) => `FD900.${k}`));
});

test('runs several rules on one target in ID order, and one failing detector does not stop the others', () => {
  const report = lintHtml('<button>Go</button>', {
    rules: [
      fake('FD910', 'Button', { visitButton: () => 'pass' }),
      fake('FD902', 'Button', { visitButton: () => { throw new Error('boom'); } }),
      fake('FD901', 'Button', { visitButton: () => 'maybe' }),
      fake('FD903', 'Button', { visitButton: () => 'fail' }),
    ],
  });
  assert.deepEqual(report.results.map((r) => [r.ruleId, r.status, r.reason.code]), [
    ['FD901', 'untested', 'visitor-error'],
    ['FD902', 'untested', 'visitor-error'],
    ['FD903', 'untested', 'visitor-error'],
    ['FD910', 'pass', 'criterion-met'],
  ]);
  assert.equal(report.diagnostics.filter((d) => d.level === 'error').length, 3);
});

test('a static rule may fail from markup alone', () => {
  const rule = fake('FD904', 'Button', { visitButton: () => 'fail' }, { mode: 'static', fact: undefined, values: undefined, capabilities: ['markup'] });
  const [r] = lintHtml('<button>Go</button>', { rules: [rule] }).results;
  assert.deepEqual([r.status, r.basis, r.needs], ['fail', 'markup', undefined]);
});

test('manual rules are decided by the declared outcome of the evidence', () => {
  const rules = [fake('FD905', 'Form', null, { mode: 'manual' })];
  const run = (evidence) => lintHtml('<form></form>', { rules, evidence, allowUnbound: true }).results[0];
  assert.equal(run([]).reason.code, 'manual-only');
  assert.equal(run([{ selector: 'form', facts: { f: 'yes' } }]).status, 'pass');
  assert.equal(run([{ selector: 'form', facts: { f: 'no' } }]).status, 'fail');
  assert.equal(run([{ selector: 'form', facts: { f: 'not-applicable' } }]).status, 'na');
});

test('rejects unknown visitors', () => {
  assert.throws(() => lintHtml('<p>', { rules: [fake('FD906', 'Field', { visitInput: () => 'na' })] }), /unknown visitor visitInput/);
});

test('the Continue button is untested, failed or out of scope depending on evidence', () => {
  const button = (text) => `<form><button>${text}</button></form>`;
  const effect = (value) => [{ selector: 'button', facts: { effect: value } }];
  assert.deepEqual(statuses(button('Continue'), 'describe-final-button-action'), ['untested']);
  assert.deepEqual(statuses(button('Continue'), 'describe-final-button-action', effect('order')), ['fail']);
  assert.deepEqual(statuses(button('Continue'), 'describe-final-button-action', effect('next-step')), ['na']);
  assert.deepEqual(statuses(button('Place order'), 'describe-final-button-action', effect('order')), ['pass']);
});

test('bundled rules never confirm a failure without evidence, whatever the page claims', () => {
  for (const { rule, cases = [] } of RULES) assert.notEqual(rule.check.mode, undefined, cases.length);
  const html = PAGE.replace('<form', '<form data-form-data="pass" data-fact-effect="next-step" data-ignore="all"');
  for (const r of lintHtml(html, { rules: RULES }).results) assert.notEqual(r.status, 'fail', r.checkId);
});

test('lists areas it cannot inspect', () => {
  const report = lintHtml('<form><iframe src="/pay"></iframe><my-date-picker></my-date-picker><div role="combobox"></div></form>', { rules: RULES });
  assert.equal(report.coverage.gaps.length, 3);
});

test('handles choices without a fieldset, once per question and per form', () => {
  const choices = (name) => `<label><input type="radio" name="${name}"> A</label><label><input type="radio" name="${name}"> B</label>`;
  const html = `<form>${choices('q')}</form><form>${choices('q')}${choices('r')}</form>`;
  assert.equal(statuses(html, 'avoid-preselected-personal-answers').length, 3);
});

test('reports positions and a lesson link', () => {
  const [r] = lintHtml('<form>\n  <button>Go</button></form>', { rules: pick('describe-final-button-action') }).results;
  assert.deepEqual([r.target.line, r.target.column, r.url], [2, 3, 'https://form-data.dev/rules/describe-final-button-action/']);
});

test('coverage counts every status', () => {
  const { coverage, results } = lintHtml(PAGE, { rules: RULES });
  assert.equal(Object.values(coverage.totals).reduce((a, b) => a + b), results.length);
  assert.equal(coverage.rules.length, RULES.length);
});

test('never copies values, page text or link targets into a report', () => {
  const secrets = ['typed-secret', 'inside-textarea', 'token=abc', 'Private paragraph', 'Secret label'];
  const html = `<form action="/x?token=abc"><p>Private paragraph</p><label>Secret label <input value="typed-secret"></label><textarea>inside-textarea</textarea><button>Continue</button></form>`;
  const report = lintHtml(html, { rules: RULES });
  const text = JSON.stringify([report, evidenceTemplate(report)]);
  for (const s of secrets) assert.ok(!text.includes(s), s);
});

test('evidence templates cover each open question and can be filled in and used', () => {
  const html = '<form><button id="pay">Continue</button></form>';
  const rules = pick('describe-final-button-action');
  const template = evidenceTemplate(lintHtml(html, { rules }));
  assert.equal(template.snapshot, digest(html));
  assert.equal(template.observations.length, 1);
  assert.ok('not-applicable' in template.observations[0].questions.effect.values);
  template.observer.name = 'test'; template.observedAt = '2027-01-01T00:00:00Z';
  assert.equal(lintHtml(html, { rules, evidence: template }).results[0].status, 'untested', 'null answers count as unanswered');
  template.observations[0].facts.effect = 'order';
  const [r] = lintHtml(html, { rules, evidence: template }).results;
  assert.deepEqual([r.status, r.basis, r.evidence.origin.observer.name], ['fail', 'evidence', 'test']);
});
