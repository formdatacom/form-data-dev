Feature: Reflow ordinary controls at 320 CSS pixels

Scenario: Reflow ordinary controls at 320 CSS pixels
  Given the local form is viewed at 320 CSS pixels wide
  Then the page can be used without horizontal scrolling
