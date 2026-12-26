## Why

GET submission puts native form values in the URL; secrets should not enter URLs kept outside the form.

## How to fix it

Submit credentials in a protected body, not in query strings or paths.

## Quick test

Trace the actual submission in a safe test environment and inspect whether fictional credentials enter the URL.
