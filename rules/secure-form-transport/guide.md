## Why

Confidential answers can be exposed when an actual submission travels over an unprotected connection. The entire receiving path, not just the form page, matters.

## How to fix it

Send confidential data only over an appropriately protected connection, including all redirects and upload endpoints.

## Quick test

Read the actual resolved request and redirect destinations using a mock or source inspection; never transmit sensitive test data to a public service.
