## Test

1. Render the page and collect every `id`.
2. Look for repeated values, including those created by loops and shared components.

## Evidence

The rendered HTML is enough. Cite both elements.

## Repair

Generate a unique ID for each field. Update `for`, `aria-describedby` and `aria-labelledby` where they refer to it.

## Preserve

- Field names and submitted values
- Test selectors and scripts that look up the old ID. Update them together.

## Verify

Select each label and confirm that its own field receives focus. Lint the rendered page again.

## Escalate

Ask the owner before changing an ID that an outside script or analytics tool relies on.
