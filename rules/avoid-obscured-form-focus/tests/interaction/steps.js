import assert from "node:assert/strict";

export default {
  "a narrow local viewport with sticky controls": async (page) => { await page.setViewportSize({width:320,height:240}); },
  "the user tabs to Email": async (page) => { await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); assert.equal(await page.locator("#target").evaluate(n=>n===document.activeElement),true); },
  "at least part of Email is not covered": async (page) => { assert.equal(await page.locator("#target").evaluate(n=>{const r=n.getBoundingClientRect();return [[.1,.1],[.9,.1],[.1,.9],[.9,.9],[.5,.5]].some(([x,y])=>{const hit=document.elementFromPoint(r.x+r.width*x,r.y+r.height*y);return hit===n||n.contains(hit)})}),true); },
};
