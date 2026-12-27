import assert from "node:assert/strict";
export default {
  "the user selects the United Kingdom and continues without a US state": async (page) => { await page.locator("#country").selectOption({label:"United Kingdom"}); await page.getByRole("button",{name:"Continue"}).click(); },
  "the supported UK address can proceed": async (page) => { assert.equal(await page.locator("#result").textContent(),"Accepted"); },
};
