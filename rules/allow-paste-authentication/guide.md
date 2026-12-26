## Why

People may store long passwords in password managers or copy a one-time code from another application. Blocking paste forces unnecessary retyping and can make authentication inaccessible. Accepting a pasted valid credential does not require accepting invalid data.

## How to fix it

Remove handlers that block valid pasted credentials. Allow native editing and password-manager input; keep existing validation and normalize code formatting only when appropriate.

## Quick test

In a safe local copy, copy a valid fictional password or verification code and paste it using the normal keyboard shortcut. Confirm the full value is present without submitting.
