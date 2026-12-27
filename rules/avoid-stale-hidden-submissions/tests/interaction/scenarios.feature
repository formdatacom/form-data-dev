Feature: Submit pickup without the old shipping address

Scenario: Submit pickup without the old shipping address
  Given the user fills the shipping address
  When the user changes to Pickup and continues
  Then the mocked payload has pickup and no street
