## Why

Someone who cannot tell whether a value is locked may try to change it or skip an answer they can edit. Visual and programmatic state should reflect the real behavior.

## How to fix it

Use appropriate native read-only or disabled semantics, or expose the equivalent custom state and behavior.

## Quick test

Compare the rendered presentation, accessibility tree and safe editing behavior; inspect whether the state is accurate.
