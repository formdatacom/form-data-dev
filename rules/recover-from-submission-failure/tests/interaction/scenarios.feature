Feature: Offer recovery after a failed submission

Scenario: Recover from a rejected send
  Given the submission is ready
  When the user sends it and the local mock rejects it
  Then the failure is explained and Send can be retried
