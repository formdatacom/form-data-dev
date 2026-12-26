Feature: Allow repeated extension before a mock expiry

Scenario: Allow repeated extension before a mock expiry
  Given the local mocked session has an answer and a controllable clock
  When the clock advances to 25 seconds before expiry
  Then a simple extend action is available with at least twenty seconds remaining and can be repeated ten times
