import assert from "node:assert/strict";

export default {
  "the name field is ready": async (page) => { assert.equal(await page.locator('#target').inputValue(),''); },
  "the user enters a fictional accented name with an apostrophe": async (page) => { await page.locator('#target').fill('José O’Connor'); },
  "native validation accepts the name": async (page) => { assert.equal(await page.locator('#target').evaluate(n=>n.validity.valid),true); },
};
