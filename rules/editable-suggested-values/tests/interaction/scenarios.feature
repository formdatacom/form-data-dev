Feature: Retain a corrected suggested city

Scenario: Retain a corrected suggested city
  Given the local lookup populated the wrong fictional city
  Then the person can correct it and the recorded value keeps the correction
