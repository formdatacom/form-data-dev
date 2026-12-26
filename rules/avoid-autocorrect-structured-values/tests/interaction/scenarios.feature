Feature: Enter a case-sensitive username

Scenario: Enter a case-sensitive username
  Given the supported keyboard is operating on a local username fixture
  When the user types the synthetic identifier rina99
  Then the visible and recorded identifier remains rina99 unless the person deliberately changes it
