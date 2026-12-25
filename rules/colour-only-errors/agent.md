## Test

1. Render the field in its valid and invalid states inside a local fixture.
2. Compare the two. Note every difference: border, icon, text, summary and programmatic state.
3. View both in greyscale and check whether you can still find the error.

## Evidence

Record `errorCues: colour-only` when colour is the only difference, or `written` when visible text names the field and the problem. Include error summaries at the top of the form. Use `not-error` when the red border is only styling.

## Repair

Add a written message next to the field. Link it with `aria-describedby` and set `aria-invalid="true"` while the error stands. Keep the colour as a second cue.

## Preserve

- Hint IDs already listed in `aria-describedby`.
- The moment validation runs. Do not start showing errors earlier than before.
- Focus. New text must not move it unexpectedly.

## Verify

Repeat the greyscale check. Confirm that a screen reader announces the message with the field, and that the message and `aria-invalid` both clear once the value is fixed. Then check a form that uses an error summary.

## Escalate

Ask when the server returns an error without saying which field or rule failed. The message cannot be written until that is known.
