## Why

A keyboard user encounters controls sequentially. If focus jumps between unrelated sections, they can lose context or miss an answer needed to continue.

## How to fix it

Align DOM and focus order with the meaningful task sequence; avoid positive tabindex used to reorder unrelated controls.

## Quick test

Tab through the entire relevant form and record the sequence; compare it with the meaningful reading and task order, including conditional controls.
