import assert from "node:assert/strict";

export default {
  "keyboard focus is inside the local widget": async (page) => { await page.keyboard.press("Tab"); assert.equal(await page.locator("#choose").evaluate(n=>n===document.activeElement),true); },
  "the user presses Escape to leave the widget": async (page) => { await page.keyboard.press("Escape"); },
  "the following form field receives focus": async (page) => { assert.equal(await page.locator("#next").evaluate(n=>n===document.activeElement),true); },
};
