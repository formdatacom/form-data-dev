Feature: Passwords can be pasted

Scenario: Pasting a password
  Given a password has been copied
  When the user pastes it into the password field
  Then the field holds the whole password
