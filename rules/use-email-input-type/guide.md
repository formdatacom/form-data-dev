## Why

The email input state gives browsers a standardized way to recognize ordinary email addresses, offer suitable input assistance and perform basic format checks. It does not prove that an address exists.

## How to fix it

Use `type="email"` for ordinary email-only fields, keeping appropriate autocomplete and server-side validation.

## Quick test

In a safe local copy, enter a valid address and then an invalid format. Check that the field handles both as intended.
