import assert from "node:assert/strict";

export default {
  "the local adjacent buttons are enabled": async (page) => { assert.equal(await page.locator("#plus").isEnabled(),true); assert.equal(await page.locator("#minus").isEnabled(),true); },
  "each target meets minimum size or the spacing alternative in this adjacent pair": async (page) => { const [a,b]=await Promise.all([page.locator("#plus").boundingBox(),page.locator("#minus").boundingBox()]); const full=r=>r.width>=24&&r.height>=24; if(!full(a)||!full(b)){const distance=Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2); assert.ok(!full(a)&&!full(b)&&distance>=24);} else assert.ok(full(a)&&full(b)); },
};
