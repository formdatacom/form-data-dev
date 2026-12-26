Feature: Choose delivery by keyboard

Scenario: Choose delivery by keyboard
  Given the delivery action has keyboard focus
  When the user presses Enter
  Then Standard is selected
