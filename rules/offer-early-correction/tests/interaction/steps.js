import assert from "node:assert/strict";

export default {
  "the user completes an invalid email and moves to the next field": async (page) => { await page.locator("#email").fill("rina"); await page.keyboard.press("Tab"); },
  "the local error is visible before final submission": async (page) => { assert.equal(await page.locator("#error").textContent(),"Enter a complete email"); },
};
