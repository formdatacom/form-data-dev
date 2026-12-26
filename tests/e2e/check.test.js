import assert from 'node:assert/strict';
import { test } from 'node:test';
import { open } from './setup.js';

const total = (page, name) => page.locator('.totals li', { hasText: name }).locator('strong').textContent();

test('checks pasted HTML, and an answer changes the result', async () => {
  const requests = [];
  const page = await open('/playground/');
  page.on('request', (r) => requests.push(r.url()));
  await page.getByLabel('Form HTML').fill('<form><button id="pay">Continue</button></form><img src="https://tracker.test/x.png"><script>window.ran = true</script>');
  await page.getByRole('button', { name: 'Check this HTML' }).click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'results');
  // Other rules may have their own questions about this form, so count from here.
  const unanswered = Number(await total(page, 'Not tested'));
  await page.getByLabel('Pressing the button places an order').check();
  assert.equal(await total(page, 'Fails'), '1');
  assert.equal(await total(page, 'Not tested'), String(unanswered - 1));
  await page.getByLabel('The button moves to another step').check();
  assert.equal(await total(page, 'Fails'), '0');
  // The same question as the order button's, whichever place it has in the list.
  await page.locator('fieldset', { has: page.getByLabel('The button moves to another step') }).getByLabel('I don’t know.').check();
  assert.equal(await total(page, 'Not tested'), String(unanswered));
  // The site may prefetch its own scripts for the links in the report.
  assert.deepEqual(requests.filter((url) => !/^http:\/\/localhost:\d+\/_nuxt\/[\w-]+\.(js|css)$/.test(url)), [], 'nothing from the form is loaded or sent');
  assert.equal(await page.evaluate(() => window.ran), undefined);
  assert.deepEqual(page.problems, []);
});

test('explains an empty submission', async () => {
  const page = await open('/playground/');
  await page.getByRole('button', { name: 'Check this HTML' }).click();
  const field = page.getByLabel('Form HTML');
  assert.equal(await field.getAttribute('aria-invalid'), 'true');
  assert.match(await field.getAttribute('aria-describedby'), /html-error/);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'html');
  await page.getByText('Paste the HTML of a form first.').waitFor();
});

test('opens a test case from a lesson', async () => {
  const page = await open('/rules/make-error-messages-specific/');
  await page.getByText('Files and playground').click();
  await page.getByRole('link', { name: 'Open this rule’s test form' }).click();
  await page.getByRole('heading', { name: 'Results' }).waitFor();
  assert.match(await page.getByLabel('Form HTML').inputValue(), /aria-invalid/);
});

test('copies the agent prompt', async () => {
  const page = await open('/rules/describe-final-button-action/', { permissions: ['clipboard-read', 'clipboard-write'] });
  await page.getByRole('button', { name: 'Copy fix prompt' }).click();
  await page.getByText('Copied', { exact: true }).waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^# Name the action[^\n]*\n\nRule: describe-final-button-action\n/);
});

test('text that is not a form is not reported as a clean result', async () => {
  const page = await open('/playground/');
  await page.getByLabel('Form HTML').fill('just some words');
  await page.getByRole('button', { name: 'Check this HTML' }).click();
  await page.getByText('That is not form HTML.').first().waitFor();
  assert.equal(await page.locator('.totals').count(), 0);
});

test('a suppression comment is shown and counted apart from passes', async () => {
  const page = await open('/playground/');
  await page.getByLabel('Form HTML').fill('<form><!-- fddlint-disable-next keep-labels-visible --><input placeholder="Email" type="email"></form>');
  await page.getByRole('button', { name: 'Check this HTML' }).click();
  await page.getByText('Suppressed by a comment: 1.').waitFor();
  assert.equal(await total(page, 'Passes'), '0');
});
