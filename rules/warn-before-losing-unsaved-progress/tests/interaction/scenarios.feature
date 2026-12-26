Feature: Protect substantial unsaved answers before leaving

Scenario: Protect substantial unsaved answers before leaving
  Given the user enters a substantial fictional application answer
  When the user attempts to leave the local form
  Then the answer is still present while the user has a choice
