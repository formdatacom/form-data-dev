Feature: Errors clear once they are fixed

Scenario: Correcting an invalid email address
  Given a field displaying a validation error
  When the user enters a valid email address
  And validation completes
  Then the error message disappears
  And the field is no longer marked as invalid
