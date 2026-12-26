Feature: Remove errors once they are fixed

Scenario: Correct invalid email
  Given an email field shows an error
  When a valid email is entered and validation completes
  Then the error and invalid marker are cleared
