Feature: Prevent duplicate consequential submissions

Scenario: Activate an order twice
  Given a local order is ready
  When the user activates Place order twice quickly
  Then only one local order is committed
