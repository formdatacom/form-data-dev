Feature: Accept a Canadian postal code in supported Canada

Scenario: Accept a Canadian postal code in supported Canada
  When the user selects Canada and enters a Canadian postal code
  Then the valid postal code is accepted
