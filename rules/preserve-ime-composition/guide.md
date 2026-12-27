## Why

An input method may build a character or word through several intermediate events. A sanitizer that rewrites those temporary values can cancel or corrupt the intended answer.

## How to fix it

Avoid destructive transformations while composition is active; apply necessary normalization after composition completes.

## Quick test

Inspect input event handlers, then enter representative fictional text using a real supported IME. Verify the committed string and distinguish synthetic event tests from actual IME behavior.
