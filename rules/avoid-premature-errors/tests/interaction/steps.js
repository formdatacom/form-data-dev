import assert from "node:assert/strict";

export default {
  "the email field is pristine": async (page) => { assert.equal(await page.locator('#target').inputValue(),''); },
  "the user types a plausible unfinished email": async (page) => { await page.locator('#target').fill('alex@'); },
  "no validation error is shown while typing": async (page) => { assert.equal(await page.locator('#error').isVisible(),false); },
};
