import assert from "node:assert/strict";

export default {
  "the local form is viewed at 320 CSS pixels wide": async (page) => { await page.setViewportSize({width:320,height:640}); },
  "the page can be used without horizontal scrolling": async (page) => { assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true); },
};
