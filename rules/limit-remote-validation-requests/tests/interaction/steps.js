import assert from "node:assert/strict";

export default {
  "the user types a fictional username then completes entry": async (page) => { await page.locator("#name").pressSequentially("rina");await page.locator("#settle").click(); },
  "the mocked task makes only the necessary completed-value check": async (page) => { assert.deepEqual(await page.evaluate(()=>requests),["rina"]); },
};
