Feature: Edit one review answer without resetting other values

Scenario: Edit one review answer without resetting other values
  Given the review shows the fictional name and city
  When the user opens editing and corrects the city
  Then the review retains the original name and corrected city
