import assert from "node:assert/strict";

export default {
  "the old and new values each have a pending local response": async (page) => { await page.locator("#name").fill("rina_old");await page.locator("#name").fill("rina_new");assert.equal(await page.evaluate(()=>pending.length),2); },
  "the new response arrives before the old response": async (page) => { await page.evaluate(()=>{pending[1]();pending[0]()}); },
  "only the current value determines feedback": async (page) => { assert.equal(await page.locator("#result").textContent(),"rina_new is available"); },
};
