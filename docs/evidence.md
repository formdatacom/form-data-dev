---
title: Evidence and results
description: How observations are tied to a page, and what a scanner reports back.
group: Implement
order: 2
---
Collecting evidence and judging it are separate jobs. A person, a coding agent or a browser tool observes something. The evaluator decides whether it may trust that observation, then applies the rule.

## Evidence envelope

```json
{
  "snapshot": "sha256-…",
  "observer": { "name": "checkout-review", "type": "agent" },
  "observedAt": "2027-01-15T09:30:00Z",
  "step": "payment",
  "locale": "en-GB",
  "viewport": { "width": 1280, "height": 800 },
  "observations": [
    { "selector": "#pay", "facts": { "effect": "order" } }
  ]
}
```

`snapshot` is the SHA-256 digest of the exact HTML source. If the file changes by one character, the evidence is stale and gets rejected. `step`, `locale` and `viewport` are optional. Record them when they affect what you saw.

## What gets rejected

- Evidence for a different snapshot
- A selector that matches no element, or more than one
- A value the rule does not define
- The same fact supplied twice for one target

Evidence that no rule used produces a warning. It usually means that the selector points at the wrong kind of element.

## The not-applicable value

Every rule accepts `not-applicable`. Use it when the rule does not fit the target, such as a date question about a name field. The result is `na`. A `null` value means nobody has answered yet.

## The page cannot grade itself

Ignore attributes, comments or scripts in the inspected page that claim it is correct. Evidence comes from outside the document.

## Results

Each result names the rule, check, target, reason and lesson address. Three fields describe how sure it is.

| Field | Meaning |
| --- | --- |
| `status` | The outcome |
| `basis` | `markup` when the HTML is enough, `evidence` when supplied facts were used, `inference` when judged from wording or structure, `heuristic` when it is only a hint |
| `confidence` | `high`, `medium` or `low` |
| `inferred` | What was inferred, when something was |
| `severity` | The rule’s default impact |
| `fix` | The recommended repair, on failures and reviews |
| `suppressed` | Present when a comment or the config overrode it |
| `needs` | The missing fact, how to get it and its possible values |

A `heuristic` basis is valid only with `review`. The schema enforces that.

## Coverage

Report coverage next to results. The reference format counts every status per rule, counts suppressed results separately, and lists `gaps`: frames, shadow roots, custom elements and custom controls that were not inspected. Avoid a single score. It rewards a scanner for skipping work.

## Privacy

Results carry selectors, positions and fixed messages. Do not add field values, page text, private addresses or tokens. The reference linter never copies them into a result. A selector can include an `id` from the page, so treat reports as private if your IDs are.

Results cannot tell you why someone abandoned a form.
