import assert from "node:assert/strict";

export default {
  "the user enters a documented invalid date combination in a local mock": async (page) => { await page.locator("#start").fill("2026-07-10");await page.locator("#end").fill("2026-07-09");await page.getByRole("button",{name:"Book"}).click(); },
  "the local result identifies the dependent date error": async (page) => { assert.equal(await page.locator("#result").textContent(),"End must be on or after start"); },
  "the user corrects the end date": async (page) => { await page.locator("#end").fill("2026-07-11");await page.getByRole("button",{name:"Book"}).click(); },
  "the valid combination is accepted": async (page) => { assert.equal(await page.locator("#result").textContent(),"Accepted"); },
};
