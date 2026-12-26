## Why

Native constraint validation may still include a field hidden using the hidden attribute. Users cannot correct a field they cannot reach.

## How to fix it

Disable inactive controls or remove their required constraint until the branch becomes active.

## Quick test

Switch away from a conditional branch in a safe copy and check whether fields hidden with the hidden attribute still fail native required validation.
