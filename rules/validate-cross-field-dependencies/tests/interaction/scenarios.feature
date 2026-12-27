Feature: Reject a return date earlier than departure

Scenario: Reject a return date earlier than departure
  When the user enters a documented invalid date combination in a local mock
  Then the local result identifies the dependent date error
  When the user corrects the end date
  Then the valid combination is accepted
