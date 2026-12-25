## Test

1. Use an authorized test flow with fictional addresses. Stop before any step that places an order.
2. Enter a delivery address and continue to every later step that asks for an address.
3. At each one, look for values already filled in, a “same as delivery” option or a saved address list.

## Evidence

Record `reuse: repeat-required` when the same address must be typed again, and `offered` when any reuse path exists. Use `distinct` when the group asks about someone else. Name the steps you followed. If you could not reach a step, report it as untested.

## Repair

Offer to reuse the delivery address and show the address that will be used. Let people switch to a different one. Copy values from the form state you already have, not from a new request.

## Preserve

- A separate billing address. Switching the option off must not erase what someone typed.
- The submitted field names, which payment and tax code may depend on.
- Address validation and `autocomplete` tokens, such as `billing street-address`.

## Verify

Complete one personal purchase and one gift purchase up to the last safe step. Check the submitted billing address in both. Then change the delivery address after choosing reuse, and confirm that billing follows it.

## Escalate

Ask when a payment provider hosts the billing step, or when policy requires the address to be typed again.
