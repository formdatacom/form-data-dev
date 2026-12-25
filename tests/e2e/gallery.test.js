import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open } from './setup.js';

const cards = (page) => page.locator('.card .mono').allTextContents();
const settle = (page) => page.waitForTimeout(350);

test('search finds a rule by instruction, synonym, ID, topic and category', async () => {
  const page = await open('/rules/');
  const all = await cards(page);
  assert.equal(new Set(all).size, all.length, 'each rule is listed once');
  for (const [text, id] of [['textarea', 'FD001'], ['feedback', 'FD001'], ['message', 'FD001'], ['comments', 'FD001'], ['fd009', 'FD009'], ['Buttons', 'FD009'], ['Internationalization', 'FD003'], ['keep field labels', 'FD002']]) {
    await page.getByLabel('Search').fill(text);
    assert.ok((await cards(page)).includes(id), text);
  }
  assert.deepEqual(page.problems, []);
});

test('filters combine, are announced, can be shared and can be cleared', async () => {
  const page = await open('/rules/');
  await page.getByRole('radio', { name: /Usability/ }).check();
  await page.getByLabel('Topic').selectOption('Buttons');
  await settle(page);
  assert.deepEqual(await cards(page), ['FD009']);
  assert.match(await page.locator('.result-bar [role=status]').textContent(), /^1 of \d+ rules$/);
  const url = new URL(page.url());
  assert.deepEqual(Object.fromEntries(url.searchParams), { category: 'Usability', topic: 'Buttons' });
  const shared = await open(url.pathname + url.search);
  assert.deepEqual(await cards(shared), ['FD009']);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await settle(page);
  assert.ok((await cards(page)).length > 1);
  assert.equal(new URL(page.url()).search, '');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'q');
});

test('empty categories are hidden and no results explains what to do', async () => {
  const page = await open('/rules/');
  assert.equal(await page.getByRole('radio', { name: /Performance/ }).count(), 0);
  await page.getByLabel('Search').fill('zzzz');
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
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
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
