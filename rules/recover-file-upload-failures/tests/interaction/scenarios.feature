Feature: Retry a failed local upload without losing answers

Scenario: Retry a failed local upload without losing answers
  Given the user enters a fictional name and selects a benign local file
  When the local mocked upload fails
  Then retry can recover while unrelated answers remain
