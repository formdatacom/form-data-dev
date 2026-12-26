## Why

Even when the intended submission is secure, a logging or analytics path can retain confidential answers in a second system. Presence of analytics alone does not establish a leak.

## How to fix it

Avoid collecting sensitive form values in telemetry; record only necessary, appropriately sanitized diagnostic information.

## Quick test

Inspect authorized local logging, analytics and error-reporting handlers using a synthetic canary value. Verify the relevant destinations do not contain the protected value; never inspect real credential logs.
