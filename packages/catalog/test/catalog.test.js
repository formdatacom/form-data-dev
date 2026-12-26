import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { FORMATS, generate, loadCatalog, loadProject, parseFeature, ROOT, validator } from '../src/index.js';

const temp = mkdtempSync(join(tmpdir(), 'form-data-catalog-'));
after(() => rmSync(temp, { recursive: true, force: true }));
const example = join(ROOT, 'tests/fixtures/one-folder/duplicate-field-ids');
const env = { JOLLY_SNAP_ACCOUNT: 'demo', JOLLY_SNAP_KEY: 'demo-key' };
const out = join(temp, 'out');
const result = await generate({ outDir: out, project: loadProject(env) });
const read = (path, base = out) => readFileSync(join(base, path), 'utf8');
const json = (path, base) => JSON.parse(read(path, base));

let n = 0;
/** Copy one valid rule, break it and return the problems. */
async function broken(change) {
  const dir = join(temp, `case-${n++}`);
  cpSync(example, join(dir, 'duplicate-field-ids'), { recursive: true });
  const at = (f) => join(dir, 'duplicate-field-ids', f);
  const edit = (f, fn) => writeFileSync(at(f), fn(readFileSync(at(f), 'utf8')));
  // A copy in its own directory has no keep-labels-visible to relate to.
  edit('rule.json', (s) => JSON.stringify({ ...JSON.parse(s), related: [] }));
  change({ dir, at, edit, rule: (fn) => edit('rule.json', (s) => { const r = JSON.parse(s); fn(r); return JSON.stringify(r); }) });
  return (await loadCatalog(dir)).problems.map((p) => `${p.file} ${p.field} ${p.message}`).join('\n');
}

test('a complete example rule is valid on its own', async () => assert.equal(await broken(() => {}), ''));

const RULES = {
  'a missing file': [({ at }) => rmSync(at('guide.md')), /guide\.md {2}Required file is missing/],
  'an unexpected file': [({ at }) => writeFileSync(at('image.png'), ''), /image\.png {2}Unexpected/],
  'a leftover placeholder': [({ edit }) => edit('guide.md', (s) => s + '\nTODO'), /TODO/],
  'invalid JSON': [({ edit }) => edit('rule.json', () => '{'), /Invalid JSON/],
  'an unknown property': [({ rule }) => rule((r) => { r.score = 1; }), /score/],
  'an unknown category': [({ rule }) => rule((r) => { r.categories = ['Fun']; }), /Unknown category Fun|allowed/],
  'a slug that differs from the folder': [({ rule }) => rule((r) => { r.id = 'other'; }), /Must match the folder name/],
  'a question as a title': [({ rule }) => rule((r) => { r.title = 'Is every ID unique?'; }), /not a question/],
  'an unknown related rule': [({ rule }) => rule((r) => { r.related = ['no-such-rule']; }), /Unknown rule no-such-rule/],
  'a rule version': [({ rule }) => rule((r) => { r.version = '0.2.0'; }), /additional properties \(version\)/],
  'a review status': [({ rule }) => rule((r) => { r.review = { status: 'reviewed' }; }), /additional properties \(review\)/],
  'a visitor for the wrong target': [({ edit }) => edit('check.js', (s) => s.replace('visitField', 'visitForm')), /Export visitField/],
  'a missing guide section': [({ edit }) => edit('guide.md', (s) => s.replace('## Quick test', '## Other')), /exactly these headings/],
  'raw HTML in prose': [({ edit }) => edit('guide.md', (s) => s + '\n<img src=x onerror=alert(1)>'), /without raw HTML/],
  'a script in a visual': [({ edit }) => edit('visual/bad.html', (s) => s + '<script>1</script>'), /<script> is not allowed/],
  'a handler in a visual': [({ edit }) => edit('visual/bad.html', (s) => s.replace('<form', '<form onclick="x"')), /onclick is not allowed/],
  'a script in a fixture': [({ edit }) => edit('tests/bad.html', (s) => s + '<script src="https://x.test/a.js"></script>'), /not allowed in a fixture/],
  'an outside address in a fixture': [({ edit }) => edit('tests/bad.html', (s) => s.replace('<form', '<form action="https://x.test"')), /points outside/],
  'an ambiguous selector': [({ edit }) => edit('tests/cases.json', (s) => s.replace('"[name=work]", "facts": {}, "expected": "pass"', '"input", "facts": {}, "expected": "pass"')), /matches 2 elements/],
  'an unused fixture': [({ at }) => writeFileSync(at('tests/extra.html'), '<form></form>'), /No case uses this file/],
  'a wrong expectation': [({ edit }) => edit('tests/cases.json', (s) => s.replace('"pass"', '"review"')), /expects? pass|expected review/],
  'a duplicate ID': [({ dir, at }) => { cpSync(at('.'), join(dir, 'copy'), { recursive: true }); }, /already used/],
};
for (const [name, [change, expected]] of Object.entries(RULES))
  test(`rejects ${name}`, async () => assert.match(await broken(change), expected));

test('public files match their schemas', () => {
  for (const [file, schema] of [['api/catalog.json', 'catalog'], ['api/conformance.json', 'conformance'], ['reference-report.json', 'conformance-report']]) {
    const validate = validator(schema);
    assert.ok(validate(json(`public/${file}`)), JSON.stringify(validate.errors?.slice(0, 3)));
  }
});

test('the reference report matches every case', () => {
  const report = json('public/reference-report.json');
  assert.equal(report.cases.length, result.pack.length);
  assert.ok(report.cases.every((c) => c.outcome === 'matched'));
});

test('the catalog has the fields that consumers read', () => {
  for (const r of json('public/api/catalog.json').rules) {
    assert.ok(Array.isArray(r.check.values));
    for (const key of ['id', 'title', 'summary', 'guide', 'agent', 'referenceVisitor', 'url']) assert.ok(key in r, key);
    for (const key of ['alt', 'template', 'width', 'height']) assert.ok(key in r.share, key);
  }
});

test('renderer credentials never reach public data files', () => {
  for (const f of ['api/catalog.json', 'api/conformance.json', 'llms.txt', ...result.rules.map((r) => `rules/${r.id}/rule.json`), ...result.rules.map((r) => `share/${r.id}/index.html`)])
    assert.ok(!read(`public/${f}`).includes('demo-key'), f);
});

test('share images use the configured account and a content revision', () => {
  const { share } = json('data/rules/describe-final-button-action.json');
  assert.deepEqual(Object.keys(share.formats), Object.keys(FORMATS));
  const url = new URL(share.formats.og.image);
  assert.equal(url.pathname, '/img/demo/demo-key/describe-final-button-action-og.png');
  assert.equal(url.searchParams.get('templateId'), 'og');
  assert.match(url.searchParams.get('url'), /\/share\/describe-final-button-action\/\?v=[0-9a-f]{12}$/);
});

test('without credentials there is no image URL, and a copy change gives a new revision', async () => {
  const dir = join(temp, 'plain');
  const rules = join(temp, 'plain-rules');
  cpSync(join(ROOT, 'rules'), rules, { recursive: true });
  const file = join(rules, 'describe-final-button-action/rule.json');
  writeFileSync(file, readFileSync(file, 'utf8').replace('Name the action on the final button', 'Name the action on the last button'));
  await generate({ outDir: dir, rulesDir: rules, project: loadProject({}) });
  const before = json('data/rules/describe-final-button-action.json').share.formats.og;
  const after = json('data/rules/describe-final-button-action.json', dir).share.formats.og;
  assert.equal(after.image, null);
  assert.notEqual(after.template, before.template);
  assert.equal(json('data/rules/make-error-messages-specific.json', dir).share.formats.og.template, json('data/rules/make-error-messages-specific.json').share.formats.og.template);
});

test('generation is repeatable', async () => {
  const again = join(temp, 'again');
  await generate({ outDir: again, project: loadProject(env) });
  for (const f of readdirSync(join(out, 'public'), { recursive: true, withFileTypes: true }).filter((e) => e.isFile())) {
    const path = join(f.parentPath, f.name);
    assert.ok(readFileSync(path).equals(readFileSync(path.replace(out, again))), path);
  }
});

test('one new folder reaches every generated output', async () => {
  const rules = join(temp, 'one-rules');
  const dir = join(temp, 'one');
  cpSync(join(ROOT, 'rules'), rules, { recursive: true });
  cpSync(example, join(rules, 'duplicate-field-ids'), { recursive: true });
  const { routes } = await generate({ outDir: dir, rulesDir: rules, project: loadProject({}) });
  assert.ok(routes.includes('/rules/duplicate-field-ids/'));
  for (const f of ['public/api/catalog.json', 'public/api/conformance.json', 'public/llms.txt', 'public/agents/form-design-review/SKILL.md', 'public/_redirects', 'data/rules.json', 'data/docs/specification.json'])
    assert.ok(read(f, dir).includes('duplicate-field-ids'), f);
  for (const f of ['public/sitemap.xml']) assert.ok(read(f, dir).includes('duplicate-field-ids'), f);
  for (const f of ['share/duplicate-field-ids/index.html', 'rules/duplicate-field-ids/prompt.md', 'rules/duplicate-field-ids/conformance.json']) assert.ok(existsSync(join(dir, 'public', f)), f);
});

test('the scaffolder creates a folder that validation rejects until it is finished', async () => {
  const rules = join(temp, 'scaffold');
  for (const mode of ['static', 'context', 'observation', 'manual']) {
    cpSync(join(ROOT, 'rules'), join(rules, mode), { recursive: true });
    const extra = mode === 'manual' ? ['--interaction'] : [];
    const text = execFileSync(process.execPath, ['scripts/new-rule.js', 'my-new-rule', '--mode', mode, ...extra, '--dir', join(rules, mode)], { cwd: ROOT, encoding: 'utf8' });
    assert.match(text, /Created my-new-rule/);
    const { problems } = await loadCatalog(join(rules, mode));
    assert.ok(problems.length && problems.every((p) => p.rule === 'my-new-rule'), JSON.stringify(problems));
  }
  assert.equal(spawnSync(process.execPath, ['scripts/new-rule.js', 'Bad Name'], { cwd: ROOT }).status, 1);
});


test('exceptions and the generated procedure and fix reach consumers', () => {
  const rule = json('public/api/catalog.json').rules.find((r) => r.id === 'reuse-delivery-address');
  assert.ok(rule.exceptions.length && rule.check.procedure && rule.check.fix);
  for (const f of ['prompt.md', 'agent.md']) assert.ok(read(`public/rules/${rule.id}/${f}`).includes(rule.exceptions[0]), f);
  assert.ok(json(`data/rules/${rule.id}.json`).guide.some((s) => s.title === 'Exception'));
});

const SAMPLES = join(ROOT, 'tests/fixtures/expansion');

test('the sample rules are valid and their scenarios are published', async () => {
  const dir = join(temp, 'samples');
  await generate({ outDir: dir, rulesDir: SAMPLES, project: loadProject({}) });
  const base = 'public/rules/clear-resolved-errors';
  assert.match(read(`${base}/scenarios.feature`, dir), /Scenario: Correcting/);
  assert.match(read(`${base}/prompt.md`, dir), /## Behaviour scenarios/);
  assert.ok(json(`${base}/interaction.json`, dir).bad.includes('<script>'));
  assert.ok(json('public/api/catalog.json', dir).rules.find((r) => r.id === 'allow-paste-authentication').scenarios);
});

test('a scenario file needs steps that end in an expectation', () => {
  assert.throws(() => parseFeature('Feature: x'), /at least one Scenario/);
  assert.throws(() => parseFeature('Scenario: x\n  Given a'), /needs a Then/);
  assert.throws(() => parseFeature('Scenario: x\n  Click the button'), /Line 2/);
  assert.equal(parseFeature('Scenario: x\n  Then a\n  And b').scenarios[0].steps[1].kind, 'Then');
});

const INTERACTIONS = {
  'a step with no definition': [(edit) => edit('tests/interaction/scenarios.feature', (s) => s + '  And nothing defines this\n'), /nothing defines this/],
  'an outside script in a scenario page': [(edit) => edit('tests/interaction/good.html', (s) => s + '<script src="https://x.test/a.js"></script>'), /good\.html/],
  'scenarios without the capability': [(edit) => edit('rule.json', (s) => s.replace('"browser-interaction",', '"markup",')), /browser-interaction/],
};
for (const [name, [change, expected]] of Object.entries(INTERACTIONS))
  test(`rejects ${name}`, async () => {
    const dir = join(temp, `case-${n++}`);
    cpSync(join(SAMPLES, 'clear-resolved-errors'), join(dir, 'clear-resolved-errors'), { recursive: true });
    change((f, fn) => { const at = join(dir, 'clear-resolved-errors', f); writeFileSync(at, fn(readFileSync(at, 'utf8'))); });
    const { problems } = await loadCatalog(dir);
    assert.match(problems.map((p) => `${p.file} ${p.message}`).join('\n'), expected);
  });
