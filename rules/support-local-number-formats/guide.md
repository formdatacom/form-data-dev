## Why

A number such as 1,25 can mean a decimal value in one locale. The displayed convention and the parser should agree so the receiving system gets the intended quantity.

## How to fix it

Parse numbers using the intended locale and make any necessary machine-format requirement explicit.

## Quick test

Use documented decimal and grouping examples for the displayed locale; compare the visible value and local receiving-system interpretation.
