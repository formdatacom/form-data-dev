Feature: Accept supported name characters

Scenario: Enter a valid supported personal name
  Given the name field is ready
  When the user enters a fictional accented name with an apostrophe
  Then native validation accepts the name
