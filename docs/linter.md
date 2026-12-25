---
title: Reference linter
description: Check local HTML from the command line, in Node.js or in a browser.
group: Use
order: 10
---
The linter reads HTML without running its scripts. It walks the document once and gives every target an honest status, including the ones it could not test.

## Run it

The package is not on npm yet. Run it from a checkout.

```sh
{{clone}}
yarn install
{{lint}} path/to/form.html
```

To try it in a browser first, paste a form into [Check a form](/check/). Your HTML stays in the page.

## Answer the open questions

HTML alone rarely proves a mistake. Ask for the open questions, fill in what you know and run the check again.

```sh
{{lint}} evidence form.html > evidence.json
{{lint}} form.html --evidence evidence.json
```

Each blank answer lists its possible values. Add your name and the date under `observer` and `observedAt`. Leave an answer as `null` if you do not know.

## Try the Continue button

The same button can be untested, failed or out of scope. It depends on what it does.

```sh
F=rules/unclear-final-button/tests
{{lint}} $F/bad.html
{{lint}} $F/bad.html --unbound-evidence --evidence examples/order.json
{{lint}} $F/bad.html --unbound-evidence --evidence examples/next-step.json
{{lint}} $F/good.html --unbound-evidence --evidence examples/order.json
```

The results are untested, fail, not applicable and pass. `--unbound-evidence` skips the snapshot check and is meant for fixtures only.

## Exit codes

| Code | Meaning |
| --- | --- |
| 0 | Nothing is blocked by your policy. Targets may still be untested. |
| 1 | At least one result is blocked by your policy |
| 2 | The tool could not finish, because of bad arguments, stale evidence or a detector error |

## Configure it

```json
{
  "failOn": ["fail"],
  "rules": ["FD006", "FD009"],
  "suppressions": [
    {
      "rule": "FD009",
      "selector": "#pay",
      "reason": "Wording is under legal review",
      "expires": "2027-03-01"
    }
  ]
}
```

Pass the file with `--config`. By default only confirmed failures block. Add `review` or `untested` to `failOn` for a stricter gate. A suppression needs a reason and an expiry date. It stops working when it expires, and accepted findings stay in the report.

## Use it in CI

```sh
{{lint}} dist/checkout.html --format github --config form-data.config.json
```

`--format json` writes the format described in [Evidence and results](/docs/evidence/). `--format github` writes annotations.

## Use it in code

```js
import { readFileSync } from 'node:fs';
import { defaultRules, lintHtml } from '@form-data-dev/linter/node';

const rules = await defaultRules();
const report = lintHtml(readFileSync('form.html', 'utf8'), { rules });
```

In a browser, pass a document you already have.

```js
import { scan } from '@form-data-dev/linter';
import { rules } from '@form-data-dev/linter/rules';

const report = scan({ document, rules });
```

The core has no dependencies and does not know about jsdom, Playwright or this website.

## Collect keyboard evidence

The Playwright adapter tabs through a page you already opened and compares pixels with and without focus. It never clicks, types or submits.

```js
import { collectFocusEvidence } from '@form-data-dev/linter/playwright';

const { html, evidence } = await collectFocusEvidence(page);
```

It reports `identical` or `changed`. Someone still has to judge whether a change is clear. Use it on local fixtures or sites you are allowed to test.

## What it does not see

- Scripts, styles and states that appear only after interaction
- Content inside frames, shadow roots and custom controls. These are listed as gaps.
- Actual visibility and computed accessible names
- Steps you did not give it
