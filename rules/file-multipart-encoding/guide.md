## Why

A native URL-encoded request does not transfer the selected file bytes as a multipart file.

## How to fix it

For native file upload, use POST and multipart/form-data on the effective form or submitter.

## Quick test

Trace the selected-file request, including submitter overrides, and inspect its synthetic payload.
