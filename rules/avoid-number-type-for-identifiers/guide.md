## Why

Identifiers may contain leading zeros, letters or meaningful formatting. Native number inputs implement numeric entry and numeric constraints, which can be inappropriate for values such as postal codes.

## How to fix it

Use a text input for identifiers. Add an appropriate inputmode only when the accepted format warrants it; preserve the value as a string end to end.

## Quick test

Enter an identifier with a leading zero and, where permitted, letters or spaces. Confirm that its exact value is preserved.
