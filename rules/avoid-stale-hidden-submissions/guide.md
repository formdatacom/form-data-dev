## Why

Hiding a field does not necessarily remove its successful value from a native submission. A previous shipping address must not remain the active address after switching to pickup.

## How to fix it

Exclude inactive branch values from the actual payload while retaining only intentional history or draft data.

## Quick test

Fill a conditional branch, change the controlling answer, and inspect the actual mocked payload for stale values.
