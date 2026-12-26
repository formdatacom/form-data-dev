---
title: Browser extension requirements
description: What the planned browser extension must do. It is not built yet.
group: Build
order: 16
---
**The extension is planned. There is nothing to install yet.** These are the requirements for it.

It inspects the page you are on. It is not a place to paste HTML.

## Inspect

- Find every form on the page, and let the person choose one.
- Highlight affected fields on the real page, with a way to jump to each.
- Name fields by their labels and names. Keep raw HTML in a details view.
- Reassess after a repair, to verify it.

## Report

- Put failures and useful recommendations before unknowns.
- Group by rule, so that one missing label on three fields is one finding. Offer grouping by field.
- For each finding show the rule title, the evidence, the affected elements, confidence, impact, the repair, the rule link and a fix prompt to copy.
- Offer one prompt for the selected findings, or all of them, that names the targets and keeps behaviour unchanged.
- Show coverage, suppressed findings, and empty, loading and error states. An untested rule is never shown as passing.

## Ask

- Ask only questions that change a result, and ask each once where one answer covers several fields.
- Allow different answers per field, skipping and overrides.

## Privacy

- Do not collect what people typed, send page data or submit a real form.
- Say plainly what the extension reads and keeps.
- Test with made-up data.

The extension takes rules from [the public data](/docs/api/) and follows the [specification](/docs/specification/). Public files describe rules. They are not code to download and run.
