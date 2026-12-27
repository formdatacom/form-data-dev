import assert from "node:assert/strict";
export default {
  "the user selects Canada and enters a Canadian postal code": async (page) => { await page.locator("#country").selectOption({label:"Canada"}); await page.locator("#postal").fill("K1A 0B1"); await page.getByRole("button",{name:"Continue"}).click(); },
  "the valid postal code is accepted": async (page) => { assert.equal(await page.locator("#result").textContent(),"Accepted"); },
};
