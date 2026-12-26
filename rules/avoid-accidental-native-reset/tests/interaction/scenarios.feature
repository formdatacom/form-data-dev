Feature: Keep answers until deliberate clearing

Scenario: Keep answers until deliberate clearing
  Given the user enters Rina
  When the user activates Clear
  Then the answer remains until confirmation
