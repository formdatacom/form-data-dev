## Test

1. Load the form in a local browser fixture with animation turned off.
2. Press Tab until a field has focus. Confirm that `document.activeElement` is that field and that it matches `:focus-visible`.
3. Take a stable screenshot, remove focus, and take another at the same scroll position. Compare the whole viewport, because wrappers can draw the indicator.

## Evidence

Record `focusComparison: identical` when stable pixels match and `changed` when they differ. Use `clear-indicator` only after looking at the focused field and judging that the change is easy to see. `outline: none` in CSS is not evidence. The `collectFocusEvidence` helper in the reference linter gathers the first two values.

## Repair

Remove the rule that hides the outline, or add a strong `:focus-visible` style. An outline of at least 2px that contrasts with both the field and the page works on most designs.

## Preserve

- The tab order and any `tabindex` values.
- Error and hover styles. Focus must stay visible on top of them.
- Space around the field. Check that a parent with `overflow: hidden` does not cut off the outline.

## Verify

Tab through the whole form, forwards and backwards. Check every background the field appears on, plus forced-colors mode. Then confirm that a field with a border or background indicator is still easy to spot.

## Escalate

Ask the design system owner when the style comes from a shared component. A local override will drift.
