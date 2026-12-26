import assert from "node:assert/strict";
export default {
  "the user presses Tab from the start of the page": async (page) => { await page.keyboard.press("Tab"); },
  "Name receives focus first": async (page) => { assert.equal(await page.locator("#name").evaluate(n=>n===document.activeElement),true); },
  "the user presses Tab again": async (page) => { await page.keyboard.press("Tab"); },
  "Email receives focus next": async (page) => { assert.equal(await page.locator("#email").evaluate(n=>n===document.activeElement),true); },
};
