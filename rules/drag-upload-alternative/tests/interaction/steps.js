import assert from "node:assert/strict";
export default {
  "the upload interface is visible": async (page) => { assert.equal(await page.locator("form").isVisible(),true); },
  "a file input can be activated without dragging": async (page) => { assert.equal(await page.locator("input[type=file]:visible").count(),1); const waiter=page.waitForEvent("filechooser"); await page.locator("input[type=file]").click(); const chooser=await waiter; await chooser.setFiles({name:"receipt.txt",mimeType:"text/plain",buffer:Buffer.from("fictional receipt")}); assert.equal(await page.locator("input[type=file]").evaluate(n=>n.files[0].name),"receipt.txt"); },
};
