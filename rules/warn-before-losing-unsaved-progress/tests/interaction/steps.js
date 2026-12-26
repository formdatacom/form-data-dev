import assert from "node:assert/strict";

export default {
  "the user enters a substantial fictional application answer": async (page) => { await page.locator("#answer").fill("I can volunteer each Tuesday and help with event setup."); },
  "the user attempts to leave the local form": async (page) => { await page.locator("#leave").click(); },
  "the answer is still present while the user has a choice": async (page) => { assert.equal(await page.locator("#answer").inputValue(),"I can volunteer each Tuesday and help with event setup."); assert.equal(await page.locator("#notice").textContent(),"Leave without saving?"); },
};
