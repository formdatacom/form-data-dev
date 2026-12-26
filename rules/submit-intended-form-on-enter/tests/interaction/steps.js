import assert from "node:assert/strict";

export default {
  "the user enters a fictional email and presses Enter": async (page) => { await page.locator("#email").fill("rina@example.com");await page.keyboard.press("Enter"); },
  "the intended mock submit action occurs": async (page) => { assert.equal(await page.locator("#result").textContent(),"Sign-in requested"); },
};
