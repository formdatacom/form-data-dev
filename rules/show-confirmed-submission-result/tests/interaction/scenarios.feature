Feature: Confirm when a submission succeeds

Scenario: Complete a successful send
  Given a fictional message is ready to send
  When the user sends it and the local mock accepts it
  Then a success confirmation appears
