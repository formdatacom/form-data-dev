## Why

A slow response or repeated click can result in duplicate consequential requests. A pending UI and receiving-side duplicate protection can help.

## How to fix it

Prevent repeated processing of the same intended action while pending; use receiving-side idempotency where duplicate effects matter.

## Quick test

In a mocked transaction, activate the action twice in quick succession and count committed effects, not just click events.
