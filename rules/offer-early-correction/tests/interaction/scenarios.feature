Feature: Give feedback after completing an invalid email

Scenario: Give feedback after completing an invalid email
  When the user completes an invalid email and moves to the next field
  Then the local error is visible before final submission
