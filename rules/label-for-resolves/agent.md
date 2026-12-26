## Test

Inspect each native label with a for attribute; resolve the exact ID in the same rendered tree.

## Evidence

Record the label’s for value and whether the resolved element is its associated control.

## Repair

Correct the association using a stable, unique ID on the intended control.

## Preserve

Preserve visible label text, field names and submission semantics.

## Verify

Render the form and check the association with the DOM label control property; click a text-field label in a safe copy.

## Escalate

If a custom control or generated ID cannot be evaluated in the snapshot, inspect the rendered component before deciding.
