import assert from "node:assert/strict";

export default {
  "the local lookup populated the wrong fictional city": async (page) => { assert.equal(await page.locator("#city").inputValue(),"Oakton"); },
  "the person can correct it and the recorded value keeps the correction": async (page) => { assert.equal(await page.locator("#city").isEditable(),true); await page.locator("#city").fill("Mapleton"); await page.getByRole("button",{name:"Continue"}).click(); assert.equal(await page.locator("#result").textContent(),"Mapleton"); },
};
