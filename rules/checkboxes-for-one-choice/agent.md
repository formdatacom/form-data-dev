## Test

1. Find groups of two or more checkboxes, including same-name checkboxes without a fieldset.
2. Read the handler and validation code. Look for scripts that untick siblings, or a server that keeps only one value.
3. Confirm how many answers the business allows.

## Evidence

Record `cardinality: one` or `cardinality: many` and cite the code or the person who confirmed it. Wording such as “choose one” is a hint, not evidence.

## Repair

Change the group to radio buttons that share one `name` inside one form. Wrap them in a fieldset with a legend that asks the question. Remove scripts that imitated radio behavior.

## Preserve

- Option values, and the field name if the server allows it. Checkboxes may submit a list where radios submit one value.
- The checked state of a saved answer.
- A way to answer “none” if leaving every box empty was valid before. A radio cannot be cleared once chosen.

## Verify

Select the second option and confirm that the first clears. Move through the group with the arrow keys. Submit to a test endpoint and check the received shape. Then confirm that groups allowing several answers still use checkboxes.

## Escalate

Ask when the API expects an array, or when product and code disagree about how many answers are allowed.
