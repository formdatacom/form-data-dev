## Test

Inspect native radio choices grouped for one question and check names and form ownership.

## Evidence

Use radioGroupIntent=one-question when the choices are mutually exclusive answers to one question; use separate-questions for independent questions.

## Repair

Give options in that question the same nonempty name; use distinct option values.

## Preserve

Preserve option labels, values, initial selection and independent questions; update dependent handlers or submission mapping if needed.

## Verify

In a safe test copy, select two different options in turn and confirm only one remains selected; inspect the intended submission mapping without sending data.

## Escalate

If a fieldset contains multiple questions, identify their boundaries before editing names.
