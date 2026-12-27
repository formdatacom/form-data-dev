Feature: Locate known items in a lengthy list

Scenario: Locate known items in a lengthy list
  Given the local choice list represents the documented long dataset
  When the user attempts to find representative known items by keyboard and pointer or touch
  Then the intended item can be located without exhaustive scanning using an accessible method
