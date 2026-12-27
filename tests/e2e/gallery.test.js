import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadCatalog } from '../../packages/catalog/src/index.js';
import { test } from 'node:test';
import { open } from './setup.js';

const cards = (page) => page.locator('.card').evaluateAll((all) => all.map((n) => n.dataset.rule));
const moreFilters = (page) => page.getByText('More filters').click();
const settle = (page) => page.waitForTimeout(350);
const { entries } = await loadCatalog();
const vocabulary = JSON.parse(await readFile(new URL('../../spec/vocabulary.json', import.meta.url), 'utf8'));
const usabilityButtons = entries.map((e) => e.rule).filter((r) => r.categories.includes('Usability') && r.topic === 'Buttons').map((r) => r.id).sort();

test('search finds a rule by instruction, synonym, ID, topic and category', async () => {
  const page = await open('/rules/');
  const all = await cards(page);
  assert.equal(new Set(all).size, all.length, 'each rule is listed once');
  for (const [text, id] of [['textarea', 'long-answer-use-textarea'], ['feedback', 'long-answer-use-textarea'], ['message', 'long-answer-use-textarea'], ['comments', 'long-answer-use-textarea'], ['describe-final', 'describe-final-button-action'], ['Buttons', 'describe-final-button-action'], ['Internationalization', 'show-date-format'], ['keep field labels', 'keep-labels-visible']]) {
    await page.getByLabel('Search rules').fill(text);
    assert.ok((await cards(page)).includes(id), text);
  }
  assert.deepEqual(page.problems, []);
});

test('filters combine, are announced, can be shared and can be cleared', async () => {
  const page = await open('/rules/');
  await page.getByRole('radio', { name: /Usability/ }).check();
  await moreFilters(page);
  await page.getByLabel('Topic').selectOption('Buttons');
  await settle(page);
  assert.deepEqual((await cards(page)).sort(), usabilityButtons);
  assert.match(await page.locator('.result-bar [role=status]').textContent(), new RegExp(`^${usabilityButtons.length} of \\d+ rules$`));
  const url = new URL(page.url());
  assert.deepEqual(Object.fromEntries(url.searchParams), { category: 'Usability', topic: 'Buttons' });
  const shared = await open(url.pathname + url.search);
  assert.deepEqual((await cards(shared)).sort(), usabilityButtons);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await settle(page);
  assert.ok((await cards(page)).length > 1);
  assert.equal(new URL(page.url()).search, '');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'q');
});

test('empty categories are hidden and no results explains what to do', async () => {
  const page = await open('/rules/');
  const used = new Set(entries.flatMap((e) => e.rule.categories));
  for (const name of Object.keys(vocabulary.categories)) {
    assert.equal(await page.getByRole('radio', { name: new RegExp(`^${name}`) }).count(), used.has(name) ? 1 : 0, name);
  }
  await page.getByLabel('Search rules').fill('zzzz');
  await page.getByRole('heading', { name: 'No rules match' }).waitFor();
});

test('going back restores the filters and the scroll position', async () => {
  const page = await open('/rules/');
  await page.getByRole('radio', { name: /Usability/ }).check();
  await settle(page);
  const link = page.locator('.card-title a').last();
  await link.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  assert.ok(before > 100);
  await link.click();
  await page.waitForURL(/\/rules\/[a-z-]+\/$/);
  await page.locator('.crumbs').waitFor();
  assert.equal(await page.evaluate(() => scrollY), 0, 'a lesson opens at the top');
  await page.goBack();
  await page.locator('.card').first().waitFor();
  await settle(page);
  assert.ok(await page.getByRole('radio', { name: /Usability/ }).isChecked());
  assert.ok(Math.abs((await page.evaluate(() => scrollY)) - before) < 5);
});

test('works with the keyboard alone', async () => {
  const page = await open('/rules/');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Skip to content');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'q');
  await page.keyboard.type('radio');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.name), 'category');
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await page.evaluate(() => document.activeElement.value), '');
  // Example forms are pictures. Nothing in them can take focus.
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    assert.ok(!(await page.evaluate(() => document.activeElement.closest('.fx'))));
  }
});

test('lists every rule without JavaScript', async () => {
  const page = await open('/rules/', { javaScriptEnabled: false });
  assert.ok((await cards(page)).length >= 10);
  assert.equal(await page.locator('.filters').isVisible(), false);
});

test('authority and method filters are in the address and open with it', async () => {
  const page = await open('/rules/?authority=standard-related&method=browser');
  await settle(page);
  assert.ok(await page.getByLabel('Evidence behind the rule').isVisible());
  assert.equal(await page.getByLabel('Can be checked from').inputValue(), 'browser');
});

test('the whole card opens the rule', async () => {
  const page = await open('/rules/');
  await page.locator('.card .fx-pair').first().click({ force: true });
  await page.waitForURL(/\/rules\/[a-z-]+\/$/);
});
