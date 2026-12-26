Feature: Keep valid answers between form steps

Scenario: Return to a completed step
  Given the user has entered a fictional name
  When the user goes Next then Back
  Then the name is still present
