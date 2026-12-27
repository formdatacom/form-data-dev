import assert from "node:assert/strict";

export default {
  "the local font size is increased to twice its initial value": async (page) => { await page.evaluate(()=>{document.documentElement.style.fontSize="32px"}); },
  "the label has room for all of its text": async (page) => { assert.equal(await page.locator("#label").evaluate(n=>n.scrollHeight<=n.clientHeight+1),true); },
};
