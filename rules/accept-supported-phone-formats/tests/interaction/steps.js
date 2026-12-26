import assert from "node:assert/strict";

export default {
  "the telephone field is ready": async (page) => { assert.equal(await page.locator('#target').inputValue(),''); },
  "a fictional supported international number is entered": async (page) => { await page.locator('#target').fill('+44 7700 900123'); },
  "the browser accepts the number": async (page) => { assert.equal(await page.locator('#target').evaluate(n=>n.validity.valid),true); },
};
