Feature: Enter a decimal in the displayed locale

Scenario: Enter a decimal in the displayed locale
  Given the local fixture displays amounts using decimal commas
  When the user enters the synthetic amount 1,25
  Then the locally recorded numeric amount is one euro and twenty-five cents
