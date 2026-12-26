import assert from "node:assert/strict";
export default {
  "the user fills the shipping address": async (page) => { await page.locator("#street").fill("12 Elm Lane"); },
  "the user changes to Pickup and continues": async (page) => { await page.locator("#pickup").check(); await page.getByRole("button",{name:"Continue"}).click(); },
  "the mocked payload has pickup and no street": async (page) => { const payload=JSON.parse(await page.locator("#result").textContent()); assert.equal(payload.delivery,"pickup"); assert.equal("street" in payload,false); },
};
