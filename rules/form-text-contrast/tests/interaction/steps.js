import assert from "node:assert/strict";
function lum(rgb){const v=rgb.match(/\d+(?:\.\d+)?/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4); return 0.2126*v[0]+0.7152*v[1]+0.0722*v[2];}
function ratio(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}

export default {
  "the reference label is ordinary sized enabled text": async (page) => { assert.equal(await page.locator("#target").evaluate(n=>getComputedStyle(n).fontSize),"16px"); },
  "the label contrast against white is at least 4.5 to 1": async (page) => { const [a,b]=await page.locator("#target").evaluate(n=>[getComputedStyle(n).color,getComputedStyle(document.body).backgroundColor]); assert.ok(ratio(a,b)>=4.5); },
};
