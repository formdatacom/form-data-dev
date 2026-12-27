import assert from "node:assert/strict";
export default {
  "the user chooses Vegetarian": async (page) => { await page.locator("[value=veg]").check(); },
  "the person can return to no selection": async (page) => { assert.equal(await page.locator("#clear").count(),1); await page.locator("#clear").click(); assert.equal(await page.locator("input:checked").count(),0); },
};
