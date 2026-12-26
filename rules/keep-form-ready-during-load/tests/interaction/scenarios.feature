Feature: Preserve an answer entered before initialization

Scenario: Preserve an answer entered before initialization
  Given the user enters a fictional answer while initialization is pending
  When the local initialization completes
  Then the early answer remains available
