import assert from "node:assert/strict";

export default {
  "the user enters a fictional answer while initialization is pending": async (page) => { await page.locator("#name").fill("Rina"); },
  "the local initialization completes": async (page) => { await page.locator("#ready").click(); },
  "the early answer remains available": async (page) => { assert.equal(await page.locator("#name").inputValue(),"Rina"); },
};
