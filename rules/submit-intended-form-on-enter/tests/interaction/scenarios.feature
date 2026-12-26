Feature: Activate the intended local sign-in with Enter

Scenario: Activate the intended local sign-in with Enter
  When the user enters a fictional email and presses Enter
  Then the intended mock submit action occurs
