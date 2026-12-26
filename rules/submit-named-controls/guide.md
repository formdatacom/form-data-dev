## Why

Native serialization uses names as keys. Unnamed fields are omitted; some applications intentionally serialize values separately.

## How to fix it

Give the control a stable name matching the receiving contract, or verify its intentional custom serialization.

## Quick test

Inspect the intended native submission path and compare expected answers with synthetic FormData.
