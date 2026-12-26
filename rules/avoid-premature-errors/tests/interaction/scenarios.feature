Feature: Wait until users can finish entering a value

Scenario: Start entering an email address
  Given the email field is pristine
  When the user types a plausible unfinished email
  Then no validation error is shown while typing
