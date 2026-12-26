## Why

A form’s visible controls and browser validation are useful for feedback, but the receiving system must remain responsible for data integrity. A valid client interface does not establish that the receiver checks the same constraint.

## How to fix it

Validate essential input and business constraints independently on the authorized receiving system; keep client-side feedback as a usability aid.

## Quick test

Inspect the local receiving handler or schema and use existing authorized synthetic invalid-input unit tests. Verify that essential invalid values are rejected before data is committed.
