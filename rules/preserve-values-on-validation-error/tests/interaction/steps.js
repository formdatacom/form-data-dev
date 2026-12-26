import assert from "node:assert/strict";

export default {
  "a valid name and invalid postcode are entered": async (page) => { assert.equal(await page.locator('#name').inputValue(),'Alex'); },
  "Continue returns a local validation rejection": async (page) => { await page.locator('#send').click(); },
  "the valid name remains and postcode feedback is shown": async (page) => { assert.equal(await page.locator('#name').inputValue(),'Alex');assert.match(await page.locator('#error').textContent(),/postcode/); },
};
