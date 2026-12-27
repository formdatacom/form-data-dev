import assert from "node:assert/strict";

export default {
  "the local mocked session has an answer and a controllable clock": async (page) => { await page.locator("#answer").fill("A104");assert.equal(await page.evaluate(()=>remaining),60); },
  "the clock advances to 25 seconds before expiry": async (page) => { await page.evaluate(()=>tick(35)); },
  "a simple extend action is available with at least twenty seconds remaining and can be repeated ten times": async (page) => { for(let i=0;i<10;i++){assert.ok(await page.evaluate(()=>remaining)>=20);assert.equal(await page.locator("#extend").isVisible(),true);await page.locator("#extend").click();assert.equal(await page.locator("#answer").inputValue(),"A104");if(i<9)await page.evaluate(()=>tick(35));} assert.equal(await page.evaluate(()=>extensions),10); },
};
