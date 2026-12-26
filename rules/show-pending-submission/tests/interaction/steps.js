import assert from "node:assert/strict";

export default {
  "the test submission is ready": async (page) => { assert.equal(await page.locator('#send').isEnabled(),true); },
  "the user activates Send and the mocked response stays pending": async (page) => { await page.locator('#send').click(); },
  "a pending status is visible": async (page) => { assert.match(await page.locator('#status').textContent(),/Sending/); },
};
