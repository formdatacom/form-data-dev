Feature: Review independent field order

Scenario: Review independent field order
  Given a local form has independent fields across multiple columns
  When the observer follows the reading and completion sequence at narrow and wide widths
  Then the intended sequence and group relationships are unambiguous
