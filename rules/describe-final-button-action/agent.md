## Test

1. Find the submit button on each step and read its visible caption.
2. Trace the handler or form action. Follow it until you know whether it commits an order or only moves on.
3. Never press the button to find out, even in a sandbox that shares live services.

## Evidence

Record `effect: order` when the code places an order or takes a payment, and `effect: next-step` when nothing is committed. Cite the handler. A caption, a `type="submit"` or a URL is not enough.

## Repair

Change the caption to the action, such as “Place order”. Update an `aria-label` that says something else, along with any loading or disabled text.

## Preserve

- The handler, `name`, `value`, `type` and `formaction`. If the server reads the button value, keep it.
- Double-submit protection and analytics hooks.
- Translations. Update every locale, not only English.

## Verify

Render each state of the button and read it without the rest of the page. Confirm in source that the handler is unchanged. Then check that earlier steps still say Continue.

## Escalate

Ask the owner or legal team when a market requires specific wording for a paid order.
