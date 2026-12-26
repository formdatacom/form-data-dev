Feature: Let users fill a segmented code in one operation

Scenario: Paste a complete segmented code
  Given a fictional code is copied
  When the code is pasted in the first box
  Then the six boxes contain the whole code
