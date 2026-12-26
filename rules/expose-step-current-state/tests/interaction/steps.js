import assert from "node:assert/strict";
export default {
  "the user advances from Address to Review": async (page) => { await page.locator("#next").click(); },
  "the current stage is named in text": async (page) => { assert.match(await page.locator("#step").textContent(),/Review/); },
};
