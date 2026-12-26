---
title: Conformance tests
description: Test your own scanner against portable cases, in any language.
group: Implement
order: 3
---
[conformance.json](/api/conformance.json) is a list of {{caseCount}} cases. Each one carries its own HTML. You do not need Node.js, this website or an account.

## Case format

```json
{
  "caseId": "describe-final-button-action/bad",
  "id": "describe-final-button-action",
  "checkId": "describe-final-button-action.button",
  "kind": "Button",
  "mode": "context",
  "name": "bad",
  "file": "tests/bad.html",
  "html": "<form>…<button>Continue</button></form>",
  "selector": "button",
  "facts": { "effect": "order" },
  "expected": "fail"
}
```

## Run a case

1. Parse `html`. Do not run scripts.
2. Find the one element that matches `selector`.
3. Attach `facts` to it, as if your own collector had observed them.
4. Do the same for each entry in `also`, if there is one.
5. Evaluate the rule with that `id`.
6. Compare the result for each target with its `expected` status.
7. Check that no other target failed.

Skip a case if your scanner cannot do something it needs. Report it as skipped, never as passed.

## What a match proves

The cases supply the facts. A match shows that your scanner interprets evidence correctly. It does not show that your scanner can collect that evidence. Test collection separately, as the reference project does with real keyboard focus in a browser.

## An independent example

`examples/python/order_button.py` implements `describe-final-button-action` with only the Python standard library. It shares no code with the linter. It matches the cases it supports and lists the ones it skips.

```sh
yarn generate
python3 examples/python/order_button.py
```

## Publish your results

Write a report that follows [conformance-report.schema.json](/schemas/conformance-report.schema.json). Include the date you tested, unsupported capabilities and every skipped case. Compare it with the [reference report](/reference-report.json).

There is no certification program. Describe your result as “matches the form-data.dev cases”, give the date and link to the report.
