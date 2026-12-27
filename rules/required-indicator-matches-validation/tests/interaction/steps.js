import assert from "node:assert/strict";
export default {
  "the optional phone is blank": async (page) => { assert.equal(await page.locator("#phone").inputValue(),""); },
  "the user continues": async (page) => { await page.getByRole("button",{name:"Continue"}).click(); },
  "the form accepts the blank optional value": async (page) => { assert.equal(await page.locator("#result").textContent(),"Accepted"); },
};
