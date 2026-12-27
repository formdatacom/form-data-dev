## Why

When a person corrects a username quickly, an older availability response can arrive last. Showing it against the new username misleads the user and may block a valid entry.

## How to fix it

Cancel or disregard stale validation responses, and apply results only to the value or revision that requested them.

## Quick test

In a local fixture issue validation for one value, change it and complete the two responses out of order. Check that only the current value controls the validation state.
