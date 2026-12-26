Feature: Ignore a stale mocked availability response

Scenario: Ignore a stale mocked availability response
  Given the old and new values each have a pending local response
  When the new response arrives before the old response
  Then only the current value determines feedback
