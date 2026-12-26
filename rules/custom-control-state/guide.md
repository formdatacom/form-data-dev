## Why

When a switch looks on but is reported as off, assistive technology users cannot know which answer will be recorded. WCAG 4.1.2 requires relevant states and values to be programmatically determinable and changes available to user agents.

## How to fix it

Use a native control or update the appropriate accessible state/value whenever the custom control changes.

## Quick test

Activate the local custom control by keyboard and pointer. Compare its actual value with its accessibility semantics before and after the change, including notification of changes.
