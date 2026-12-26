import assert from "node:assert/strict";

export default {
  "the review shows the fictional name and city": async (page) => { assert.equal(await page.locator("#name").inputValue(),"Rina");assert.equal(await page.locator("#city").inputValue(),"Oakton"); },
  "the user opens editing and corrects the city": async (page) => { await page.locator("#change").click(); await page.locator("#city").fill("Mapleton");await page.locator("#save").click(); },
  "the review retains the original name and corrected city": async (page) => { assert.equal(await page.locator("#name").inputValue(),"Rina");assert.equal(await page.locator("#city").inputValue(),"Mapleton"); },
};
