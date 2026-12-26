import assert from 'node:assert/strict';

const SECRET = 'made-up-Passw0rd';
export default {
  // Copy from a temporary box, so the paste is a real one and needs no clipboard permission.
  'a password has been copied': async (page) => {
    await page.evaluate((text) => document.body.insertAdjacentHTML('beforeend', `<textarea id="source">${text}</textarea>`), SECRET);
    await page.locator('#source').selectText();
    await page.keyboard.press('ControlOrMeta+C');
    await page.locator('#source').evaluate((n) => n.remove());
  },
  'the user pastes it into the password field': async (page) => {
    await page.getByLabel('Password').focus();
    await page.keyboard.press('ControlOrMeta+V');
  },
  'the field holds the whole password': async (page) => assert.equal(await page.getByLabel('Password').inputValue(), SECRET),
};
