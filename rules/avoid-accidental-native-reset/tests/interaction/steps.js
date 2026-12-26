import assert from "node:assert/strict";
export default {
  "the user enters Rina": async (page) => { await page.locator("#name").fill("Rina"); },
  "the user activates Clear": async (page) => { await page.getByRole("button",{name:"Clear"}).click(); },
  "the answer remains until confirmation": async (page) => { assert.equal(await page.locator("#name").inputValue(),"Rina"); assert.equal(await page.locator("#confirm").isVisible(),true); },
};
