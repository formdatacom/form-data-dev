Feature: Review mixed-direction form entry

Scenario: Review mixed-direction form entry
  Given the local fixture is open in a supported right-to-left locale
  When the observer enters a fictional mixed-script address and reviews visual order punctuation caret and recorded text
  Then the field and displayed value preserve the intended readable direction and code points
