import assert from "node:assert/strict";

export default {
  "the user inserts a complete fictional number into the first phone field": async (page) => { await page.locator("#phone").focus(); await page.keyboard.insertText("020 7946 0958"); },
  "the complete answer is retained in the phone field": async (page) => { assert.equal(await page.locator("#phone").inputValue(),"020 7946 0958"); },
};
