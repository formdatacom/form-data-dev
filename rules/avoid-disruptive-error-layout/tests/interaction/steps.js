import assert from "node:assert/strict";

export default {
  "the local email error appears": async (page) => { await page.locator("#email").fill("rina@");assert.equal(await page.locator("#error").isVisible(),true); },
  "the phone field remains pointer accessible and the active email keeps focus": async (page) => { assert.equal(await page.locator("#email").evaluate(n=>n===document.activeElement),true);assert.equal(await page.locator("#phone").evaluate(n=>{const r=n.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===n}),true); },
};
