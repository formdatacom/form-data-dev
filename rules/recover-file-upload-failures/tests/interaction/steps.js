import assert from "node:assert/strict";

export default {
  "the user enters a fictional name and selects a benign local file": async (page) => { await page.locator("#name").fill("Rina");await page.locator("#file").setInputFiles({name:"receipt.txt",mimeType:"text/plain",buffer:Buffer.from("fixture receipt")}); },
  "the local mocked upload fails": async (page) => { await page.locator("#upload").click();assert.equal(await page.locator("#result").textContent(),"Upload failed"); },
  "retry can recover while unrelated answers remain": async (page) => { assert.equal(await page.locator("#name").inputValue(),"Rina");assert.equal(await page.locator("#retry").isVisible(),true);await page.locator("#retry").click();assert.equal(await page.locator("#result").textContent(),"Upload complete"); },
};
