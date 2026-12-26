import assert from "node:assert/strict";

export default {
  "a fictional message is ready to send": async (page) => { assert.equal(await page.locator('#email').inputValue(),'alex@example.com'); },
  "the user sends it and the local mock accepts it": async (page) => { await page.locator('#send').click(); },
  "a success confirmation appears": async (page) => { assert.match(await page.locator('#status').textContent(),/Message sent/); },
};
