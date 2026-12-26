## Why

A client response that accepts a value creates a reasonable expectation that it is valid. A contradictory server rule adds a rejection that could have been avoided.

## How to fix it

Share or synchronize the documented constraint, while keeping server validation authoritative and recoverable.

## Quick test

Compare client and server rules over the same synthetic boundary values on an authorized local backend; distinguish server-only checks from inconsistent rules.
