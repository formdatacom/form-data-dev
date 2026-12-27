## Why

File errors and network interruptions can happen after the user has typed other answers. A recoverable failure should identify the problem and allow retry or replacement while preserving compatible non-sensitive entries.

## How to fix it

Show a useful failure and a safe retry or replacement action; retain unrelated valid answers and explain when reselecting the file is necessary.

## Quick test

Use a benign local synthetic attachment and a mocked upload failure. Retry or replace the file, then verify that unrelated answers remain and the user can continue.
