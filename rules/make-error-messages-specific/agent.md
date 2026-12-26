## Test

1. Find the error copy in source: validation schema, message files and server responses.
2. For each generic message, trace the rules that can trigger it.
3. Decide whether the code knows which rule failed and whether saying so is safe.

## Evidence

Record `constraint: safe-known` when the failed rule is known and harmless to reveal. Record `sensitive` for sign-in, account recovery, payment and fraud checks. Produce error states only in a local fixture. Never submit a live form to trigger one.

## Repair

Write one message per failed rule. Say what to change, using the real limit from the code. Put it next to the field and link it with `aria-describedby` or `aria-errormessage`.

## Preserve

- The validation rules. Change the words, not what is accepted.
- What the person typed. Do not clear the field.
- Error codes, translation keys and tests that other code reads.

## Verify

Trigger each rule in a test environment and read only the message. You should know what to do next. Then check that sign-in still gives the same response for unknown accounts and wrong passwords.

## Escalate

Ask a security owner before making any authentication, payment or eligibility message more specific.
