Feature: Synchronize custom switch state after keyboard activation

Scenario: Synchronize custom switch state after keyboard activation
  Given the custom switch begins off
  When the user toggles the switch with Space
  Then the exposed checked state is on
