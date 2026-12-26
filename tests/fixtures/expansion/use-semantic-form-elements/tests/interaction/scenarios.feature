Feature: Forms submit the native way

Scenario: Pressing Enter in a field
  Given a filled sign-up form
  When the user presses Enter in the email field
  Then the form is sent
