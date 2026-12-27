import assert from "node:assert/strict";
export default {
  "a supported fictional address has no matches": async (page) => { await page.locator("#query").fill("12 Elm Lane"); await page.locator("#find").click(); assert.equal(await page.locator("#message").textContent(),"No matches"); },
  "manual entry accepts the address": async (page) => { assert.equal(await page.locator("#street:visible").count(),1); await page.locator("#street").fill("12 Elm Lane"); assert.equal(await page.locator("#street").inputValue(),"12 Elm Lane"); },
};
