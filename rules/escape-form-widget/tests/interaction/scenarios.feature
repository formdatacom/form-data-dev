Feature: Leave a calendar widget using a keyboard

Scenario: Leave a calendar widget using a keyboard
  Given keyboard focus is inside the local widget
  When the user presses Escape to leave the widget
  Then the following form field receives focus
