## Test

Inspect the explicit autocomplete attribute and compare its token order and allowed qualifiers with the HTML autofill grammar.

## Repair

Use the HTML autofill token grammar, with optional section and address/contact qualifiers in the correct order.

## Preserve

A control without an explicit autocomplete declaration is outside this syntax check; hidden autofill anchors have a separate grammar. Keep unrelated field names, values and behavior intact.

## Verify

Repeat the test in the same applicable state, then check an excluded case. Do not treat a visual example as runtime evidence.

## Escalate

If required context or safe access is missing, record insufficient evidence. Do not guess or exercise a live submission.
