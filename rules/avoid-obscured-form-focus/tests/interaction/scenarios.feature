Feature: Keep the focused email at least partly visible

Scenario: Keep the focused email at least partly visible
  Given a narrow local viewport with sticky controls
  When the user tabs to Email
  Then at least part of Email is not covered
