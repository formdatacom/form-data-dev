import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open } from './setup.js';

const total = (page, name) => page.locator('.totals li', { hasText: name }).locator('strong').textContent();

test('checks pasted HTML, and an answer changes the result', async () => {
  const requests = [];
  const page = await open('/check/');
  page.on('request', (r) => requests.push(r.url()));
  await page.getByLabel('Form HTML').fill('<form><button id="pay">Continue</button></form><img src="https://tracker.test/x.png"><script>window.ran = true</script>');
  await page.getByRole('button', { name: 'Check this HTML' }).click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'results');
  assert.equal(await total(page, 'Not tested'), '1');
  await page.getByLabel('Pressing the button places an order').check();
  assert.equal(await total(page, 'Fails'), '1');
  await page.getByLabel('The button moves to another step').check();
  assert.equal(await total(page, 'Fails'), '0');
  await page.getByLabel('I don’t know.').check();
  assert.equal(await total(page, 'Not tested'), '1');
  // The site may prefetch its own scripts for the links in the report.
  assert.deepEqual(requests.filter((url) => !/^http:\/\/localhost:\d+\/_nuxt\/[\w-]+\.(js|css)$/.test(url)), [], 'nothing from the form is loaded or sent');
  assert.equal(await page.evaluate(() => window.ran), undefined);
  assert.deepEqual(page.problems, []);
});

test('explains an empty submission', async () => {
  const page = await open('/check/');
  await page.getByRole('button', { name: 'Check this HTML' }).click();
  const field = page.getByLabel('Form HTML');
  assert.equal(await field.getAttribute('aria-invalid'), 'true');
  assert.match(await field.getAttribute('aria-describedby'), /html-error/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'html');
  await page.getByText('Paste the HTML of a form first.').waitFor();
});

test('opens a test case from a lesson', async () => {
  const page = await open('/rules/vague-error-messages/');
  await page.getByRole('link', { name: 'Try the test form' }).click();
  await page.getByRole('heading', { name: 'Results' }).waitFor();
  assert.match(await page.getByLabel('Form HTML').inputValue(), /aria-invalid/);
});

test('copies the agent prompt', async () => {
  const page = await open('/rules/unclear-final-button/', { permissions: ['clipboard-read', 'clipboard-write'] });
  await page.getByRole('button', { name: 'Copy agent prompt' }).click();
  await page.getByText('Copied', { exact: true }).waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^# FD009: Name the action/);
});
