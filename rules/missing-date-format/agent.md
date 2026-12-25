## Test

1. Find free-text fields that ask for a date. Check `autocomplete="bday"`, labels, and the code that parses the value.
2. Read the parser or validation code to learn the order it really expects.
3. Look at the rendered field for a hint that people can see before they type.

## Evidence

Record `dateOrder: ambiguous` when no visible text gives the order, and `explained` when a hint or written-out month does. Use `picker` for a calendar that shows the month in words. Note the page language and locale. Never guess the order from a sample such as 04/05/2027.

## Repair

Show the order the parser accepts, as visible text next to the label, and link it with `aria-describedby`. Write out the month wherever the form repeats the date back, such as a booking summary.

## Preserve

- The parser, stored format and submitted value. This is a wording change.
- Existing `aria-describedby` IDs. Add to the list instead of replacing it.
- Translations. Each locale may need its own order.

## Verify

Enter a date that is valid both ways, such as 4 May, in a test environment. Check that the confirmation shows the date you meant. Repeat in every supported locale, then confirm that native date inputs are untouched.

## Escalate

Stop when the hint and the parser disagree, or when stored dates may already be wrong. That is a data problem and needs an owner.
