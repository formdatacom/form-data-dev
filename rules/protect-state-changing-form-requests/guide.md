## Why

A user’s browser may attach ambient credentials without the user intending the mutation. The receiving application needs to distinguish an authorized request from an unwanted cross-site one.

## How to fix it

Apply a suitable CSRF defense for the architecture, such as framework-provided request verification or a documented equivalent.

## Quick test

Review the authorized local authentication, mutation handler and CSRF middleware or unit tests. Verify that the documented cross-site defense protects the relevant mutation; do not exercise production endpoints.
