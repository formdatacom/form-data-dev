Feature: Inspect which label belongs to which field

Scenario: Inspect which label belongs to which field
  Given the local form is displayed at supported widths
  When the observer compares alignment and proximity with actual field associations
  Then each visible label clearly belongs to its intended field
