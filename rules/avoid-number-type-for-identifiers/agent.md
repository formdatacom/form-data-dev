## Test

Identify native one-line inputs whose intended values are codes or identifiers rather than quantities.

## Evidence

Use numericFieldPurpose=identifier when requirements establish the purpose; use quantity-or-other for genuine quantities or unrelated fields.

## Repair

Replace type=number with a suitable text input and use text-oriented constraints; consider inputmode=numeric only for digit-only identifiers.

## Preserve

Keep existing field names, requiredness, accepted formats, autofill and validation; preserve leading zeros in storage and transport.

## Verify

In a safe test copy, enter a representative identifier including any valid leading zero or formatting; verify the resulting value without submitting real data.

## Escalate

Ask for the accepted formats if the field purpose or country-specific format is unclear.
