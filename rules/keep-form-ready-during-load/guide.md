## Why

A fast-appearing field that loses what the person types during hydration creates a frustrating hidden failure. An editable native fallback or a clear loading state can avoid the loss.

## How to fix it

Preserve early input across initialization, or clearly indicate that the field cannot accept answers yet.

## Quick test

Simulate slow initialization in an isolated local fixture. Enter a synthetic answer before the application becomes ready and verify that it remains available afterwards.
