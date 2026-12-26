## Why

If a numeric minimum exceeds its maximum, any nonempty number fails at least one constraint. A required field in this state can make native validation impossible to complete.

## How to fix it

Set the minimum and maximum to a consistent range, and update any displayed constraints to match. If they depend on other fields, update both together.

## Quick test

Enter a value inside the intended range, including both boundary values, and verify the field no longer rejects an otherwise valid number.
