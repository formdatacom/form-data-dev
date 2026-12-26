import assert from "node:assert/strict";

export default {
  "a fictional code is copied": async (page) => { await page.locator('#copy').selectText(); await page.keyboard.press('ControlOrMeta+C'); },
  "the code is pasted in the first box": async (page) => { await page.locator('#d1').focus(); await page.keyboard.press('ControlOrMeta+V'); },
  "the six boxes contain the whole code": async (page) => { let s='';for(let i=1;i<=6;i++)s+=await page.locator('#d'+i).inputValue();assert.equal(s,'372915'); },
};
