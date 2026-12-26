Feature: Leave a visibly optional phone blank

Scenario: Leave a visibly optional phone blank
  Given the optional phone is blank
  When the user continues
  Then the form accepts the blank optional value
