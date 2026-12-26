import assert from 'node:assert/strict';

async function copy(page, id) {
  await page.locator(id).selectText();
  await page.keyboard.press('ControlOrMeta+C');
}

async function paste(page, id) {
  await page.locator(id).focus();
  await page.keyboard.press('ControlOrMeta+V');
}

export default {
  'a fictional valid password has been copied': async (page) => copy(page, '#copy-password'),
  'the user pastes it into the password field': async (page) => paste(page, '#password'),
  'the password field contains the complete password': async (page) =>
    assert.equal(await page.locator('#password').inputValue(), 'Example!42'),
  'a fictional six-digit code has been copied': async (page) => copy(page, '#copy-code'),
  'the user pastes it into the verification code field': async (page) => paste(page, '#code'),
  'the code field contains all six digits': async (page) =>
    assert.equal(await page.locator('#code').inputValue(), '372915'),
};
