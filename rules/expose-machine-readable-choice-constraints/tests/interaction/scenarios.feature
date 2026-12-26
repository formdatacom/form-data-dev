Feature: Choose up to two topics

Scenario: Choose up to two topics
  Given a local topic group enforces a two-choice limit
  When the user inspects the instructions and selects topics up to the limit
  Then the selection limit is clear before the third attempt and associated with the group
