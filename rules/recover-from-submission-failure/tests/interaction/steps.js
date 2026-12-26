import assert from "node:assert/strict";

export default {
  "the submission is ready": async (page) => { assert.equal(await page.locator('#send').isEnabled(),true); },
  "the user sends it and the local mock rejects it": async (page) => { await page.locator('#send').click(); },
  "the failure is explained and Send can be retried": async (page) => { assert.equal(await page.locator('#send').isEnabled(),true);assert.match(await page.locator('#status').textContent(),/Could not send/); },
};
