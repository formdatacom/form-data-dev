Feature: Measure adjacent add and remove targets

Scenario: Measure adjacent add and remove targets
  Given the local adjacent buttons are enabled
  Then each target meets minimum size or the spacing alternative in this adjacent pair
