## Why

A broken association prevents the label from providing its intended native behavior, including moving focus to a text field when clicked. It can also deprive assistive technology of a useful name.

## How to fix it

Make the label’s `for` exactly match the ID of its intended labelable control in the same tree.

## Quick test

Click the label for a text field. Check that focus moves to the intended field and that its accessible name contains the visible label.
