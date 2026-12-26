import assert from "node:assert/strict";

export default {
  "a test form has two invalid answers": async (page) => { assert.equal(await page.locator('[aria-invalid=true]').count(),2); },
  "the user attempts to continue": async (page) => { await page.locator('#go').click(); },
  "a summary links to both affected fields": async (page) => { for(const id of ['email','postcode']){assert.equal(await page.locator('#errors a[href="#'+id+'"]').count(),1);} },
};
