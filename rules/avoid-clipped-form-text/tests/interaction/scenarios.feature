Feature: Keep a long label visible at 200 percent text size

Scenario: Keep a long label visible at 200 percent text size
  When the local font size is increased to twice its initial value
  Then the label has room for all of its text
