Feature: Show when a submission is in progress

Scenario: Wait for a delayed response
  Given the test submission is ready
  When the user activates Send and the mocked response stays pending
  Then a pending status is visible
