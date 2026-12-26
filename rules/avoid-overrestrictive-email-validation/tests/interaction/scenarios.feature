Feature: Accept supported valid email formats

Scenario: Enter a supported plus-address
  Given the email field is ready
  When a supported plus-address is entered
  Then the browser accepts the address
