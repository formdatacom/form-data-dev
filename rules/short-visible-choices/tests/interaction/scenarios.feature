Feature: Compare meaningful delivery options

Scenario: Compare meaningful delivery options
  Given the local task asks users to compare different delivery choices
  When the person attempts comparison before selecting
  Then the meaningful alternatives and differences can be compared without needless interactions
