import assert from "node:assert/strict";

export default {
  "the user inserts a longer fictional message in one operation": async (page) => { await page.locator("#message").focus(); await page.keyboard.insertText("Meet at the north entrance"); },
  "either all text is retained or the user is told about the limit": async (page) => { const entered=await page.locator("#message").inputValue();const notice=await page.locator("#feedback").textContent();assert.ok(entered==="Meet at the north entrance"||notice.includes("18 character limit")); },
};
