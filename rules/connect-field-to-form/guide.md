## Why

A native field outside a form can use the form attribute. A broken reference disconnects the field even if it appears inside a form.

## How to fix it

Set the form attribute to the intended form ID, or remove it when ordinary form nesting supplies the owner.

## Quick test

Inspect native fields with explicit form attributes and compare their effective form owners.
