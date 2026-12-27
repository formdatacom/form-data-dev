import assert from "node:assert/strict";
export default {
  "the user saves with focus remaining on the button": async (page) => { await page.locator("#save").click(); assert.equal(await page.locator("#save").evaluate(n=>n===document.activeElement),true); },
  "the saved message appears in a status region": async (page) => { assert.equal(await page.getByRole("status").count(),1); assert.equal(await page.getByRole("status").textContent(),"Saved"); },
};
