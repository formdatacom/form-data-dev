Feature: Measure required ordinary label text contrast

Scenario: Measure required ordinary label text contrast
  Given the reference label is ordinary sized enabled text
  Then the label contrast against white is at least 4.5 to 1
