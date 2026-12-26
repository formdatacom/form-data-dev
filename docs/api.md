---
title: Data and API
description: Public rule feeds for extensions, scanners and agents, and how to pin a revision.
group: Build
order: 14
---
Every file below is generated from the rule folders. All are public, need no key and allow cross-origin requests.

| File | Contents |
| --- | --- |
| [/api/manifest.json](/api/manifest.json) | Schema version, catalog revision, each artifact with its SHA-256 digest |
| [/api/catalog.json](/api/catalog.json) | Every rule with its contract, prose, agent instructions and links |
| [/api/rules/dom.json](/api/rules/dom.json) | Rules a browser can assess |
| [/api/rules/source.json](/api/rules/source.json) | Rules that can be assessed from HTML or code |
| [/api/rules/agent.json](/api/rules/agent.json) | Rules with instructions and prompts for agents |
| [/api/conformance.json](/api/conformance.json) | Portable test cases |
| [/api/tools.json](/api/tools.json) | Listed tools |

## Exceptions and scenarios

A rule may have `exceptions`, a list of cases where its advice does not apply. A rule with behaviour scenarios also has `scenarios`, the Gherkin text, also published as `/rules/<id>/scenarios.feature`. Where the rule has example pages, `/rules/<id>/interaction.json` holds the scenarios with a `good` and a `bad` page as strings. Those pages contain scripts, so load them only in a sandbox without network access.

## Revisions

`revision` is a digest of the rules and test cases. The files at these addresses always hold the latest one. To get the same results every time, keep your own copy of the files and record the revision, or check out a commit of the repository and run `yarn generate`. Old revisions are not hosted.

`schemaVersion` changes only when a consumer written for the old shape would misread the new one. Ignore fields you do not know.

## Capability

A downloaded rule is data. It does not give your tool the logic to check it. `referenceDetector` says that the reference linter ships code for the rule. There is no declarative check format yet, so implement the `decision` and test it against the cases.

Report which rules you support. Never count an unsupported rule as a pass. Never run code fetched from these files outside a sandbox. The only code is in the example pages of `interaction.json`.

## When the data is unavailable

Keep the last copy that matched its digest. Refuse a `schemaVersion` you do not understand. Skip an entry you cannot parse and say so. Rules with `status` set to `deprecated` should not be checked.

## Identifiers

The rule ID is a slug. It does not change when a title changes.
