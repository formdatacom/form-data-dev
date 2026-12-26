import assert from "node:assert/strict";

export default {
  "the email field has an inline error": async (page) => { assert.equal(await page.locator('#error').isVisible(),true); },
  "the user returns focus to that field": async (page) => { await page.locator('#target').focus(); },
  "the field references the visible error as its description": async (page) => { const id=await page.locator('#target').getAttribute('aria-describedby');assert.ok(id);assert.equal(await page.locator('#'+id).textContent(),'Enter a valid email address.'); },
};
