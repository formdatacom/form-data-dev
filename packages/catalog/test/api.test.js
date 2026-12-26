import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { generate } from '../src/build.js';
import { schemaErrors } from '../src/load.js';
import { loadProject } from '../src/project.js';

const temp = mkdtempSync(join(tmpdir(), 'form-data-api-'));
after(() => rmSync(temp, { recursive: true, force: true }));

const out = join(temp, 'out');
await generate({ outDir: out, project: loadProject({}) });
const read = (path) => readFileSync(join(out, 'public', path), 'utf8');
const json = (path) => JSON.parse(read(path));

test('the manifest lists every API file with its digest', () => {
  const manifest = json('api/manifest.json');
  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.declarativeChecks, false);
  assert.equal(manifest.artifacts.length, 6);
  for (const { url, sha256 } of manifest.artifacts)
    assert.equal(createHash('sha256').update(read(new URL(url).pathname.slice(1))).digest('hex'), sha256, url);
  for (const name of ['catalog', 'rules/dom', 'rules/source', 'rules/agent', 'tools']) assert.equal(json(`api/${name}.json`).revision, manifest.revision, name);
});

test('rule feeds list only rules their method supports', () => {
  const catalog = json('api/catalog.json');
  for (const [file, method] of [['dom', 'browser'], ['source', 'source'], ['agent', 'agent']]) {
    const expected = catalog.rules.filter((r) => r.status !== 'deprecated' && r.verification[method].support !== 'none').map((r) => r.id);
    assert.deepEqual(json(`api/rules/${file}.json`).rules.map((r) => r.id), expected, file);
  }
});

test('every listed tool matches the listing schema, the reference one included', () => {
  for (const tool of json('api/tools.json').tools) assert.deepEqual(schemaErrors('tool', tool), [], tool.id);
});

test('a new listing is published, and one that names an unknown rule is rejected', async () => {
  const toolsDir = join(temp, 'tools');
  cpSync(new URL('../../../tools', import.meta.url), toolsDir, { recursive: true });
  const listing = { id: 'example-scanner', name: 'Example Scanner', url: 'https://example.com', description: 'A test listing.', license: 'Proprietary', pricing: 'paid', integration: 'references', verification: 'self-declared', evidence: { url: 'https://example.com/report', note: 'Sample report.' }, rules: [{ id: 'keep-labels-visible', support: 'partial' }], updated: '2027-01-01' };
  const build = (tool) => {
    writeFileSync(join(toolsDir, 'example-scanner.json'), JSON.stringify(tool));
    return generate({ outDir: join(temp, 'listed'), toolsDir, project: loadProject({}) });
  };
  await build(listing);
  assert.deepEqual(JSON.parse(readFileSync(join(temp, 'listed/public/api/tools.json'), 'utf8')).tools.map((t) => t.id), ['example-scanner', 'fdd-lint']);
  await assert.rejects(build({ ...listing, rules: [{ id: 'no-such-rule', support: 'full' }] }), /unknown or retired rule/);
});
