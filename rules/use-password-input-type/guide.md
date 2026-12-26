## Why

A plain text field exposes a secret password to anyone who can see the screen. The browser’s password control masks the entered characters and supports established password-entry behavior. A user-controlled reveal can help people check their typing.

## How to fix it

Use `type="password"` before any user-requested reveal. If offering a reveal action, change visibility only when the user chooses it.

## Quick test

Open the form in its initial state and type a fictional password. Confirm it is masked until the user deliberately reveals it.
