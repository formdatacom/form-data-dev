## Test

In an isolated fixture with mock requests, type representative bursts and inspect request count, timing and response handling; decide which requests were unnecessary for the task.

## Repair

Debounce, deduplicate, cache or cancel redundant remote checks as appropriate to the task, without delaying important feedback.

## Preserve

An immediate necessary and lightweight request or an explicit search interaction may legitimately make frequent requests; no fixed debounce duration applies. Preserve unrelated valid answers, semantics and intended actions.

## Verify

Repeat the test on the repaired local form and verify a documented exception. Record the actual outcome and any remaining inaccessible evidence.

## Escalate

If required product context, source or safe access is unavailable, record insufficient evidence. Do not guess, collect private answers, or submit a live request.
