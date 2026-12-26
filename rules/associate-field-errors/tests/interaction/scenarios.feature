Feature: Connect inline errors to their fields

Scenario: Inspect a validation error
  Given the email field has an inline error
  When the user returns focus to that field
  Then the field references the visible error as its description
