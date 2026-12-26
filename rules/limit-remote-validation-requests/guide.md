## Why

An availability check may be useful, but a rapid typing burst can trigger several obsolete requests. Coordinating these requests reduces avoidable load and late results.

## How to fix it

Debounce, deduplicate, cache or cancel redundant remote checks as appropriate to the task, without delaying important feedback.

## Quick test

In an isolated fixture with mock requests, type representative bursts and inspect request count, timing and response handling; decide which requests were unnecessary for the task.
