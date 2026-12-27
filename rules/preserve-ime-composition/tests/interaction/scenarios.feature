Feature: Use a real supported input method editor

Scenario: Use a real supported input method editor
  Given the local transforming field is open with a supported IME
  When the observer composes and commits a fictional multi-character answer
  Then the committed value matches the intended text and composition is not interrupted
