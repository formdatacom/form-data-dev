## Test

Inspect authorized local logging, analytics and error-reporting handlers using a synthetic canary value. Verify the relevant destinations do not contain the protected value; never inspect real credential logs.

## Repair

Avoid collecting sensitive form values in telemetry; record only necessary, appropriately sanitized diagnostic information.

## Preserve

Documented non-sensitive operational metrics can be collected without recording protected form answers. Preserve unrelated valid answers, semantics and intended actions.

## Verify

Repeat the test on the repaired local form and verify a documented exception. Record the actual outcome and any remaining inaccessible evidence.

## Escalate

If required product context, source or safe access is unavailable, record insufficient evidence. Do not guess, collect private answers, or submit a live request.
