Feature: Make over-limit one-operation entry apparent

Scenario: Make over-limit one-operation entry apparent
  When the user inserts a longer fictional message in one operation
  Then either all text is retained or the user is told about the limit
