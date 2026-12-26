export default {
  'a field displaying a validation error': async (page) => {
    await page.getByLabel('Email').fill('sam@');
    await page.keyboard.press('Tab');
    await page.getByRole('alert').waitFor();
  },
  'the user enters a valid email address': (page) => page.getByLabel('Email').fill('sam@example.com'),
  'validation completes': (page) => page.keyboard.press('Tab'),
  'the error message disappears': (page) => page.getByRole('alert').waitFor({ state: 'hidden' }),
  'the field is no longer marked as invalid': (page) => page.locator('#email:not([aria-invalid="true"])').waitFor(),
};
