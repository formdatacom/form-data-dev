Feature: Accept realistic supported phone formats

Scenario: Enter a supported international number
  Given the telephone field is ready
  When a fictional supported international number is entered
  Then the browser accepts the number
