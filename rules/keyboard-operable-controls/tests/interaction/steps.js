import assert from "node:assert/strict";
export default {
  "the delivery action has keyboard focus": async (page) => { await page.keyboard.press("Tab"); assert.equal(await page.locator("#choose").evaluate(n=>n===document.activeElement),true); },
  "the user presses Enter": async (page) => { await page.keyboard.press("Enter"); },
  "Standard is selected": async (page) => { assert.equal(await page.locator("#result").textContent(),"Standard"); },
};
