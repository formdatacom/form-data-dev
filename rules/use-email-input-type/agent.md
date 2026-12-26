## Test

Identify native one-line controls intended for ordinary email addresses and inspect their effective input type.

## Evidence

Use emailFieldPurpose=email-only when the accepted format is ordinary email; use mixed-or-other for username-or-email or deliberately different formats.

## Repair

Change the field to type=email when that matches the accepted format; keep appropriate autocomplete.

## Preserve

Keep requiredness, field names, accepted address format, existing validation and accessible labels.

## Verify

In a safe test copy, confirm a valid example is accepted and malformed input gets the intended feedback without submitting real data.

## Escalate

If the application accepts a special address format or combined identifiers, confirm requirements before changing the type.
