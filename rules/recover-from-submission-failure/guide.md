## Why

When an operation fails, users need to know what happened and whether and how they can recover.

## How to fix it

End the pending state on failure and provide a clear recovery action, such as a safe retry that avoids duplicate commitments.

## Quick test

Force a mocked network or server rejection; inspect feedback, pending state and recovery action without making a real submission.
