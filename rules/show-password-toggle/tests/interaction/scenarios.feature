Feature: Let people reveal a password while typing

Scenario: Reveal and hide a typed password
  Given a fictional password is entered
  When the reveal and hide controls are activated
  Then the value survives both changes and masking is restored
