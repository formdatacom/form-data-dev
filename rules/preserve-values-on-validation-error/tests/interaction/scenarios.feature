Feature: Keep valid answers after a rejected submission

Scenario: Reject one field without clearing another
  Given a valid name and invalid postcode are entered
  When Continue returns a local validation rejection
  Then the valid name remains and postcode feedback is shown
