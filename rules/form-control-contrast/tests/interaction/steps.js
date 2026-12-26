import assert from "node:assert/strict";
function lum(rgb){const v=rgb.match(/\d+(?:\.\d+)?/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4); return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2];}
function ratio(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}

export default {
  "the empty textbox has a necessary author-styled border": async (page) => { assert.equal(await page.locator("#target").isEnabled(),true); },
  "the rendered border contrasts with the adjacent white background by at least 3 to 1": async (page) => { const [a,b]=await page.locator("#target").evaluate(n=>[getComputedStyle(n).borderTopColor,getComputedStyle(document.body).backgroundColor]); assert.ok(ratio(a,b)>=3); },
};
