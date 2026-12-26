## Why

A field labelled optional should not unexpectedly stop the form when left blank. The visible requirement must agree with the active validation rule.

## How to fix it

Align the visible marker and the client and server requirement; update both when conditions change.

## Quick test

Use a valid synthetic form with only the target empty, attempt safe local submission, and compare the result with the displayed requirement.
