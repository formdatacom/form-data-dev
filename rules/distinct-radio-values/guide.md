## Why

Native submission includes the selected radio’s name and value, not its visible label. When options have the same value, including the default `on` for an omitted value, the receiver cannot recover which distinct answer the user picked from that entry alone.

## How to fix it

Give different answers distinct, stable values within their shared radio group. Keep those values aligned with the receiving system’s mapping.

## Quick test

In a local form, select each answer in turn and inspect the corresponding FormData entry. Verify that different intended answers produce distinguishable values.
