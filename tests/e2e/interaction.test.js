// Runs every rule's Gherkin scenarios: its good page must pass them all, its bad page must not.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { loadCatalog, parseFeature, ROOT, runScenario } from '@form-data-dev/catalog';
import { launch } from '../../scripts/lib/browser.js';

const browser = await launch();
after(() => browser.close());

async function run(html, scenario, steps) {
  const context = await browser.newContext();
  // The page is set directly, so it needs no network and gets none.
  await context.route('**/*', (route) => route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(2000);
  await page.setContent(html);
  const failure = await runScenario(page, scenario, steps);
  await context.close();
  return failure;
}

const directories = [join(ROOT, 'rules'), join(ROOT, 'tests/fixtures/expansion')];
const entries = (await Promise.all(directories.map((dir) => loadCatalog(dir)))).flatMap((c) => c.entries);

for (const { rule, interaction } of entries.filter((e) => e.interaction?.steps)) {
  const { scenarios } = parseFeature(interaction.feature);
  test(`${rule.id}: the good page passes every scenario`, async () => {
    for (const s of scenarios) assert.equal(await run(interaction.good, s, interaction.steps), null, s.name);
  });
  test(`${rule.id}: the bad page fails on an expectation`, async () => {
    const failures = [];
    for (const s of scenarios) failures.push(await run(interaction.bad, s, interaction.steps));
    const found = failures.filter(Boolean);
    assert.ok(found.length, 'no scenario failed');
    // A broken setup or action would prove nothing about the rule.
    assert.deepEqual(found.filter((f) => f.kind !== 'Then'), []);
  });
}
