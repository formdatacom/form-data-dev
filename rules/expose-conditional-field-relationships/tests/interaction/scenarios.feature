Feature: Reveal the Other delivery field

Scenario: Reveal the Other delivery field
  Given the local form offers delivery options including Other
  When the user selects Other
  Then the revealed field has a clear visible and programmatically understandable relationship to Other
