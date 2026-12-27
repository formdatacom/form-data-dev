## Why

Browsers repair nested native form markup, which can associate a field or button with an unexpected form. The wrong action or data payload may then be submitted.

## How to fix it

Use independent sibling forms or one form with correctly owned controls and distinct actions.

## Quick test

Inspect original source or rendered component composition before HTML parser repair; verify form ownership and intended data with local FormData.
