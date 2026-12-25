## Why

A label finds its field by ID. When an ID appears twice, the browser uses the first match, so people can end up typing in the wrong field.

## How to fix it

Give each field a different ID and update the `for` attribute of its label. Check repeated components first, because they often repeat IDs.

## Exception

A field inside its label does not need an ID at all.

## Quick test

Select each label with a mouse. The cursor should appear in the field next to it.
