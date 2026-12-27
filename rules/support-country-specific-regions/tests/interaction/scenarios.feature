Feature: Do not require a US state for a UK address

Scenario: Do not require a US state for a UK address
  When the user selects the United Kingdom and continues without a US state
  Then the supported UK address can proceed
