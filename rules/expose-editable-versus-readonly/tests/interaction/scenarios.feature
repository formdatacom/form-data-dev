Feature: Inspect a locked account identifier

Scenario: Inspect a locked account identifier
  Given the local form presents a locked account identifier
  When the user attempts an edit and inspects the accessibility state
  Then the actual editing behavior and exposed state agree
