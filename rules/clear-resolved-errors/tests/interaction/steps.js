import assert from "node:assert/strict";

export default {
  "an email field shows an error": async (page) => { assert.equal(await page.locator('#target').getAttribute('aria-invalid'),'true'); },
  "a valid email is entered and validation completes": async (page) => { await page.locator('#target').fill('alex@example.com'); await page.locator('#target').blur(); },
  "the error and invalid marker are cleared": async (page) => { assert.equal(await page.locator('#error').isVisible(),false);assert.notEqual(await page.locator('#target').getAttribute('aria-invalid'),'true'); },
};
