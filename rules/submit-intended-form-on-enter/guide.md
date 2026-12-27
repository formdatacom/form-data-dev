## Why

People commonly press Enter after typing a single-line login or search field. Routing that key to an unrelated action can interfere with the intended task.

## How to fix it

Keep native implicit submission when appropriate, or provide equivalent keyboard activation of the intended action.

## Quick test

In an isolated valid form, focus a single-line field and press Enter. Observe the mocked submission action, including its submitter, without sending a live request.
