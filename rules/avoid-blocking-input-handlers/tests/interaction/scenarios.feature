Feature: Measure typing performance on a representative device

Scenario: Measure typing performance on a representative device
  Given a local form can be profiled on a representative device
  When the observer records a typing burst and inspects attributable handler and paint work
  Then avoidable input-handler work does not materially delay typing or rendering
