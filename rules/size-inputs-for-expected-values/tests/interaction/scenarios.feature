Feature: Review typical values in their fields

Scenario: Review typical values in their fields
  Given the supported expected answer formats are known
  When the observer enters normal synthetic values at supported widths and edits them
  Then the fields support review and editing without undue effort
