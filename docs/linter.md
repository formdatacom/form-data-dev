---
title: FDD Lint
description: Check local HTML from the command line, in Node.js or in a browser.
group: Use
order: 10
---
FDD Lint is the reference linter. It reads HTML without running its scripts. It walks the document once and gives every target an honest status, including the ones it could not test.

## Run it

The command is `fddlint`. The package is not on npm yet, so run it from a checkout.

```sh
{{clone}}
yarn install
{{lint}} path/to/form.html
```

To try it in a browser, paste a form into the [playground](/playground/). Your HTML stays in the page.

## Judgement and confidence

The linter fails what the markup makes clear, and says what it inferred. A checkbox group that asks you to “choose one” fails with medium confidence. A group of checkboxes with no such sign stays untested. Evidence replaces inference with high confidence.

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
F=rules/describe-final-button-action/tests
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

FDD Lint reads `fddlint.config.js` in the working folder, or the file you pass with `--config`. A JavaScript config runs as code.

```js
export default {
  rules: {
    "single-choice-use-radio": "error",
    "keep-labels-visible": "warn",
    "show-date-format": "off"
  },
  failOn: ["fail"],
  suppressions: [
    { rule: "describe-final-button-action", selector: "#pay", reason: "Wording is under legal review", expires: "2027-03-01" }
  ]
};
```

Rules that you do not name stay on `error`. A `warn` result is shown and does not block. An `off` rule is not run and is listed under `coverage.disabled`. A JSON file with the same keys also works. An array under `rules` runs only those rules.

## Suppress a finding

Put a comment before the element.

```html
<!-- fddlint-disable-next single-choice-use-radio -- Custom accessible selector -->
<fieldset>…</fieldset>
```

- “Next” is the next element after the comment at the same level. The override covers it and everything inside it, and nothing beside it.
- Name one or more rule IDs, separated by commas. There is no “all rules” form.
- The reason after `--` is optional.
- Delete the comment to restore the finding.

A suppressed result keeps its status, gains `suppressed`, and is counted only as suppressed. It never counts as a pass. It does not block.

The linter reads HTML comments, including in a browser while they are still in the document. It does not read JSX or other source languages. A tool that does should treat `{/* fddlint-disable-next rule-id -- reason */}` the same way, applied to the next element. Where a build or a framework strips comments, use `suppressions` in the config. Each one names a rule and a selector that matches one element, and may have a reason and an expiry date.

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
