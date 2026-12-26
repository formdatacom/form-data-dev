import assert from "node:assert/strict";

export default {
  "the email field is ready": async (page) => { assert.equal(await page.locator('#target').inputValue(),''); },
  "a supported plus-address is entered": async (page) => { await page.locator('#target').fill('alex+work@example.com'); },
  "the browser accepts the address": async (page) => { assert.equal(await page.locator('#target').evaluate(n=>n.validity.valid),true); },
};
