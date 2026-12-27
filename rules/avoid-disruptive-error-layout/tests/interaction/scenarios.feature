Feature: Keep the next correction target unobstructed

Scenario: Keep the next correction target unobstructed
  When the local email error appears
  Then the phone field remains pointer accessible and the active email keeps focus
