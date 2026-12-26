Feature: Compare submit and secondary actions

Scenario: Compare submit and secondary actions
  Given the local task has a confirmed primary action and distinct secondary action
  When the observer compares the rendered prominence at supported widths
  Then the primary action is visually distinguishable and the secondary remains available
