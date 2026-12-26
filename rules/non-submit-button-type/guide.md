## Why

The default type of a native button can trigger form submission when the user is only trying to reveal a password or use another helper. Explicit types make that distinction reliable.

## How to fix it

Set `type="button"` on non-submit helpers. Keep genuine submit and reset actions at their appropriate types.

## Quick test

In a safe local copy, activate a helper and confirm that it performs its intended action without triggering form submission.
