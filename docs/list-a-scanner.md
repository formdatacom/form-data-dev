---
title: List a scanner
description: How an independent commercial or open-source tool gets listed, and what each level means.
group: Contribute
order: 21
---
A listing is a short description of your tool and its compatibility. The tool stays yours: you develop, run and distribute it. Its code does not come into this repository.

Commercial and open-source tools are equally welcome, free or paid, including competitors of any product affiliated with this project. Listing is free. Tools are shown in name order and none is ranked.

## What qualifies

Your tool's real results must do at least one of these:

- implement form-data.dev rules,
- map findings to rule IDs, or
- link findings to the matching rule pages.

A link on a marketing page is not enough. Covering a few rules is fine.

## Levels

| Level | Meaning |
| --- | --- |
| Conformant | Implements the listed rules and passes their published conformance cases. It says nothing about other rules. |
| Compatible | Maps findings to rules with the same meaning, and documents any differences. |
| References | Links findings to rule pages. Claims no conformance. |

Every listing says whether it is **self-declared** or **independently verified**. A listing is not a certification or an endorsement.

## Add your listing

Add `tools/your-tool.json` in a pull request, following [the schema](/schemas/tool.schema.json).

```json
{
  "id": "your-tool",
  "name": "Your Tool",
  "url": "https://example.com/",
  "description": "What it inspects, in a sentence.",
  "license": "Proprietary",
  "pricing": "paid",
  "integration": "references",
  "verification": "self-declared",
  "evidence": { "url": "https://example.com/sample-report", "note": "A report that shows findings linking to rules." },
  "availability": "Where to get it today.",
  "rules": [{ "id": "keep-labels-visible", "support": "partial" }],
  "updated": "2027-01-01"
}
```

List only what has shipped. For a conformant listing, link a report in the [conformance format](/docs/conformance/).

The listing text is contributed under the MIT licence. Your tool keeps its own licence.
