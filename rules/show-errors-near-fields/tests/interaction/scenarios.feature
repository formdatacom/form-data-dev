Feature: Find feedback for rejected postcode

Scenario: Find feedback for rejected postcode
  Given the local form contains a rejected postcode and unrelated fields
  When the user inspects the error and postcode field
  Then the postcode error is visible beside the field or has an equivalent local correction path
