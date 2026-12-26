import assert from "node:assert/strict";

export default {
  "a fictional password is entered": async (page) => { await page.locator('#target').fill('Example!42'); },
  "the reveal and hide controls are activated": async (page) => { const b=page.locator('#toggle'); if(await b.count()){await b.click(); await page.locator('#target').evaluate(n=>n.dataset.revealed=n.type); await b.click();} },
  "the value survives both changes and masking is restored": async (page) => { assert.equal(await page.locator('#target').getAttribute('data-revealed'),'text'); assert.equal(await page.locator('#target').getAttribute('type'),'password'); assert.equal(await page.locator('#target').inputValue(),'Example!42'); },
};
