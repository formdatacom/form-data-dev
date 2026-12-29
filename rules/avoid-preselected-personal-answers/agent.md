## Test

1. Open the form in a clean session with no saved data, cookies or URL parameters.
2. List every radio group with an option already selected.
3. For each one, find out whether the organisation treats the answer as a deliberate decision.

Business defaults such as project type need their own evidence about audience and consequences. Consent is a separate decision. A saved answer may be restored.

## Evidence

Check a clean session before you record an answer. Name the code path that sets the checked state.

## Repair

Remove the default selection. If the answer is required, set `required` on the group and show a specific error when nobody has chosen.

## Preserve

- Restoring saved answers when someone returns to edit.
- Server-side handling. An untouched group now submits nothing, so the server must reject or accept that on purpose.
- Defaults that other fields depend on.

## Verify

Submit the untouched form in a test environment and confirm that it asks for an answer. Choose each option and check the stored value. Then reopen a saved record and confirm that its earlier answer is selected.

## Escalate

Ask before removing a default that carries legal, pricing or consent meaning. The owner should decide what an unanswered question means.
