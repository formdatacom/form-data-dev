import assert from "node:assert/strict";

export default {
  "a local order is ready": async (page) => { assert.equal(await page.locator('#count').textContent(),'0'); },
  "the user activates Place order twice quickly": async (page) => { await page.locator('#send').dblclick(); },
  "only one local order is committed": async (page) => { assert.equal(await page.locator('#count').textContent(),'1'); },
};
