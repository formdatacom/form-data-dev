Feature: Enter a numeric code on a supported phone

Scenario: Enter a numeric code on a supported phone
  Given a local six-digit code field is open on a supported mobile device
  When the user focuses the code field and enters a synthetic six-digit value
  Then the effective keyboard or equivalent input mechanism makes all required digits easy to enter
