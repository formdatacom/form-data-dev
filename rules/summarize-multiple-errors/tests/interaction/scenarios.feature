Feature: Help users locate multiple validation errors

Scenario: Find two blocking errors
  Given a test form has two invalid answers
  When the user attempts to continue
  Then a summary links to both affected fields
