Feature: Authentication fields accept pasted credentials

Scenario: Paste a complete password
  Given a fictional valid password has been copied
  When the user pastes it into the password field
  Then the password field contains the complete password

Scenario: Paste a complete verification code
  Given a fictional six-digit code has been copied
  When the user pastes it into the verification code field
  Then the code field contains all six digits
