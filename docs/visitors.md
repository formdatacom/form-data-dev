---
title: Visitor API
description: Write a detector for a rule with a few small functions.
group: Use
order: 11
---
A detector is the optional `check.js` in a rule folder. It exports one or more visitors. It evaluates targets. It does not collect evidence, change the page or load anything.

## Example

```js
export function visitButton(button, { fact, caption }) {
  if (button.type !== 'submit' || fact === 'next-step') return 'na';
  if (!fact) return 'untested';
  return caption(button) === 'Place order' ? 'pass' : 'review';
}
```

## Visitors

| Function | First argument |
| --- | --- |
| `visitPage` | The document |
| `visitElement` | Every element |
| `visitForm` | A form |
| `visitGroup` | A group, or the first of several same-name choices without one |
| `visitField` | An input, textarea or select |
| `visitButton` | A button or button-like input |

The document is walked once, in order. For one element, `visitElement` runs first, then the specialized visitor. Several rules on the same target run in ID order. A rule must export the visitor for its `check.target`. If it exports more than one, each produces its own result, such as `keep-labels-visible.field` and `keep-labels-visible.group`.

## Context

| Helper | Returns |
| --- | --- |
| `fact` | The evidence for this rule and target, or undefined |
| `form`, `group` | The form owner and the nearest group |
| `implicit` | True when a group has no group element |
| `label(n)` | Name candidate from ARIA, labels or a legend |
| `plainLabel(n)` | `label(n)` without a required marker or closing colon. Use it to match words |
| `autofill(n)` | The field named by `autocomplete`, without `shipping`, `work` and similar prefixes |
| `visibleLabel(n)` | The same as `label(n)`, without `aria-label` |
| `description(n)`, `descriptions(n)` | Linked messages, joined or as a list |
| `caption(n)` | Written text on a button |
| `choices(n)`, `radios(n)` | Checkboxes and radios that belong to a group |
| `isText(n)`, `isTextEntry(n)` | Free text only, or any typed input |
| `language(n)`, `isEnglish(n)` | Declared language, and whether English phrases may be checked |
| `text(n)` | Text content without field values |

These read markup. They do not compute visibility or a full accessible name.

## Rules the engine enforces

- Return `pass`, `fail`, `review`, `untested` or `na`. Anything else counts as an error.
- Outside `static` mode, a detector can return `fail` without evidence only as `{ status: 'fail', confidence, inferred }`.
- Any judgement may be returned that way, to say what was inferred.
- An exception turns that target into `untested` and adds a diagnostic. Other rules carry on.
- `not-applicable` evidence becomes `na` before the detector runs.

## No detector

Leave `check.js` out and set `mode` to `manual`. Give every evidence value an `outcome`. The rule then works everywhere, including the linter and the conformance pack, with no code.

## Trust

A detector is code. Review it before you run it. The linter loads detectors only from the bundled rules or from a directory you name with `--rules-dir`.
