## Why

A filename or declared media type may not describe the actual bytes. Receiving-side validation and suitable limits help prevent unacceptable files from entering the application.

## How to fix it

Validate allowed file content/type and size independently on the receiver, alongside appropriate storage and other security controls.

## Quick test

Review the authorized upload implementation and existing benign fixture tests for documented type and size constraints. Check that unsuitable fictional files are not accepted; never upload malicious files or use a public endpoint.
