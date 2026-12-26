Feature: Tab through name then email

Scenario: Tab through name then email
  When the user presses Tab from the start of the page
  Then Name receives focus first
  When the user presses Tab again
  Then Email receives focus next
