Feature: Make the asynchronous saved message a status

Scenario: Make the asynchronous saved message a status
  When the user saves with focus remaining on the button
  Then the saved message appears in a status region
