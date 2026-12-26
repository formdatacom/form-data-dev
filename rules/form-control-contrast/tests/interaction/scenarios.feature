Feature: Measure necessary textbox boundary contrast

Scenario: Measure necessary textbox boundary contrast
  Given the empty textbox has a necessary author-styled border
  Then the rendered border contrasts with the adjacent white background by at least 3 to 1
