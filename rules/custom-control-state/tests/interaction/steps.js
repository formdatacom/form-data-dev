import assert from "node:assert/strict";

export default {
  "the custom switch begins off": async (page) => { await page.keyboard.press("Tab"); assert.equal(await page.locator("#switch").getAttribute("aria-checked"),"false"); },
  "the user toggles the switch with Space": async (page) => { await page.keyboard.press("Space"); assert.equal(await page.locator("#switch").textContent(),"Updates on"); },
  "the exposed checked state is on": async (page) => { assert.equal(await page.getByRole("switch",{checked:true}).count(),1); },
};
