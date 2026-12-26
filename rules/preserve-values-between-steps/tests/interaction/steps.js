import assert from "node:assert/strict";

export default {
  "the user has entered a fictional name": async (page) => { await page.locator('#person').fill('Alex'); },
  "the user goes Next then Back": async (page) => { await page.locator('#next').click();await page.locator('#back').click(); },
  "the name is still present": async (page) => { assert.equal(await page.locator('#person').inputValue(),'Alex'); },
};
