## Test

Find native buttons with a form owner and identify which actions are helpers rather than submissions or resets.

## Evidence

Use buttonIntent=helper when the handler or product requirements confirm the purpose; use submit-or-other for genuine submit, reset or unrelated actions.

## Repair

Add type=button to the non-submit helper.

## Preserve

Preserve the handler, button text, keyboard operation and actual submit button.

## Verify

Use a safe local or mocked form to activate the helper and observe that it performs its own action without submission.

## Escalate

If an action has ambiguous wording or a workflow-dependent role, inspect its handler or ask before changing it.
