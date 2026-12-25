## Test

1. Find every text-entry control with a placeholder, including email, phone, search and password fields.
2. Load the form locally and fill each field with fictional data. Repeat with browser autofill if you can.
3. Look at the filled form. Check whether each question is still readable without clearing the answer.

## Evidence

Record `filledLabel: absent` or `filledLabel: persistent` from the rendered, filled form. Use `decorative` only when the question is asked elsewhere in view. An `aria-label` is not visible and does not count. Note the viewport, because floating labels often fail on narrow screens.

## Repair

Add a visible label above or beside the control and associate it with `for` and `id`, or wrap the control. Keep the placeholder only if it adds an example. Remove an `aria-label` that repeats or contradicts the new label.

## Preserve

- The accessible name that tests, analytics or scripts depend on.
- The `name`, value, validation and error associations.
- The layout at narrow widths. Labels need room to wrap.

## Verify

Fill every field again and check that each question stays visible. Test 200% zoom and a narrow screen. Click each label and confirm that it focuses its field. Then retest any floating label with autofill.

## Escalate

Ask the design owner when a design system component hides its label on purpose. Fix the component once rather than patching each form.
