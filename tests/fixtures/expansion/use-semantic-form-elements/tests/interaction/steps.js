export default {
  'a filled sign-up form': (page) => page.getByLabel('Email').fill('sam@example.com'),
  'the user presses Enter in the email field': (page) => page.getByLabel('Email').press('Enter'),
  'the form is sent': (page) => page.getByText('Sent').waitFor(),
};
