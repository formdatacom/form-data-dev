Feature: Enter an address after no lookup matches

Scenario: Enter an address after no lookup matches
  When a supported fictional address has no matches
  Then manual entry accepts the address
