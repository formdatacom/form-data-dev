## Why

A person using a screen reader may be waiting on the same button after a status message appears visually. Without an announcement they may not learn that anything changed.

## How to fix it

Expose status changes with suitable live status semantics, without moving focus solely to announce the update.

## Quick test

Mock a delayed response, keep focus on the form, and inspect live status semantics and announcement on the progress or result update.
