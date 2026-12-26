Feature: Avoid redundant mock checks during a typing burst

Scenario: Avoid redundant mock checks during a typing burst
  When the user types a fictional username then completes entry
  Then the mocked task makes only the necessary completed-value check
