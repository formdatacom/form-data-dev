Feature: Identify the current stage after navigation

Scenario: Identify the current stage after navigation
  When the user advances from Address to Review
  Then the current stage is named in text
