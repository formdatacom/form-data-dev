---
title: Contribute a rule
description: Add one folder. The site, linter, catalog, tests and share images pick it up.
group: Contribute
order: 20
---
A rule is one folder. You do not need to register it, add a route or edit a list.

## Before you start

Pick one mistake that people can see and act on. Check [the rules](/rules/) for something similar. Find a source for the advice, preferably a standard, public design guidance or published research.

Good rules have clear exceptions. If you cannot name a case where the advice does not apply, the rule may be too broad.

## Create the folder

```sh
yarn install
yarn new-rule label-without-field --title "Connect every label to its field"
```

The slug is the rule's permanent ID, so choose a descriptive one. The command creates every file with prompts inside. Validation fails until you replace them all.

| File | What you write |
| --- | --- |
| `rule.json` | The title, summary, categories, sources, exceptions and contract |
| `guide.md` | Why it matters, how to fix it and a quick test |
| `agent.md` | How an agent tests, fixes and verifies it |
| `visual/bad.html`, `visual/good.html` | The comparison |
| `tests/cases.json`, `tests/*.html` | Expected results |
| `check.js` | A detector, if code can do part of the check |
| `tests/interaction/` | Scenarios, only for rules about behaviour |

Write each thing once. The catalog copies the rest to where it is needed:

| You write it in | It also becomes |
| --- | --- |
| `exceptions` in `rule.json` | The exception on the rule page, in `agent.md` downloads and in agent prompts |
| “How to fix it” in `guide.md` | `check.fix`, so keep it under 200 characters |
| “Test” in `agent.md` | `check.procedure` |

In `agent.md`, the Test, Repair, Preserve, Verify and Escalate sections are required. Add Evidence only if there is something to say beyond the meaning of each value in `rule.json`.

## Write the title and summary

Use a direct instruction, such as “Keep field labels visible”. Then use one or two short sentences: the problem, then the change. Avoid questions, slogans and unsupported numbers.

## Classify the rule

- `guidance.type`: `standard`, `standard-related`, `research` or `recommendation`. Label what the sources really support.
- `impact`: what happens when the rule is broken. This is separate from how strong the evidence is. `weight` follows it: 8 for critical, 5 for high, 3 for medium and 1 for low.
- `priority`: lower numbers appear first in directories.
- `verification`: what source, browser and agent methods can establish, as `full`, `partial`, `detection` or `none`.
- `exceptions`: legitimate cases where the advice does not apply, one plain sentence each.

## Draw the comparison

Write plain form HTML. The shared stylesheet does the rest. Both sides use the same fictional data and differ only in the lesson. Show the mistake itself: a lost zero, a missing error, two radios selected at once. A `<small>` caption outside a label can explain it, but cannot be the only difference. Scripts, custom styles and images are not allowed.

Three classes help with states that HTML cannot show: `ring` draws a focus outline, `silent` marks a focused field with no outline, and `end` shows the end of a long value.

## Define the check

Choose a `mode`.

- `static`: the HTML proves the mistake. Leave out `fact` and `values`.
- `context`: the HTML plus one fact about the form.
- `observation`: someone has to look at the rendered form.
- `manual`: no detector. Leave out `check.js`.

A detector may judge from clear wording or structure. It then returns `{ status, confidence, inferred }` and says what it inferred. Add cases for wording that must not trigger.

Say what each evidence value means. Add an `outcome` when the value alone decides. Write `decision` so that someone can implement it without reading your code. It must explain every expected result in your cases, including what you infer from a label or an `autocomplete` value.

Ask only when the answer could change what someone should do. Return `untested` for a number input that might hold a code, but `na` for a text input that is already right. To match what a field is called, use the [`plainLabel` and `autofill` helpers](/docs/visitors/#context), which handle required markers and prefixes such as `shipping`.

## Test behaviour

Some mistakes only show when you use the form: paste is blocked, or an error stays after you fix it. Add `browser-interaction` to `capabilities` and describe the behaviour in `tests/interaction/scenarios.feature`:

```gherkin
Feature: Errors clear once they are fixed

Scenario: Correcting an invalid email address
  Given a field displaying a validation error
  When the user enters a valid email address
  And validation completes
  Then the error message disappears
  And the field is no longer marked as invalid
```

The scenarios are optional. They use `Feature`, `Scenario`, `Given`, `When`, `Then`, `And`, `But` and `#` comments, and each scenario needs a `Then`. Write sentences that someone can follow by hand.

To make them run, add all three of these:

- `steps.js`: a default export that maps each sentence to a [Playwright](https://playwright.dev/) action or assertion.
- `good.html`: a small page that passes every scenario.
- `bad.html`: the same page with the mistake. It must fail on a `Then` step.

These pages may contain inline scripts, but cannot load anything from outside. `yarn new-rule <slug> --interaction` creates the four files. Run them with `yarn test:e2e`. The folders in `tests/fixtures/expansion/` are complete examples.

## Add test cases

Cover a pass, a fail, an exception and missing evidence. A static rule can skip the last one. Add cases for other languages, several targets or unusual markup when they matter. When a detector reads labels, include a label ending in `*`. Each selector must match one element. These fixtures cannot contain scripts or links to other sites.

## Check your work

```sh
yarn validate
yarn test
yarn dev
```

Errors name the rule, file and field. `yarn test` also runs every rule on a correct form, `tests/fixtures/correct-form.html`,, which no rule may fail or ask about. If your rule has to ask, and the answer could change its result, add it to the list in `tests/correct-form.test.js` and say why in the pull request. In the browser, check your lesson on a narrow screen. To see the share images, run `yarn preview:share your-slug`.

## Open a pull request

Say why the advice holds, what could cause a false positive and which languages your check covers.

The pull request is the review. Once it is merged, the rule counts as reviewed and goes live. There is no status to set, version to raise or changelog to write.

By contributing, you agree to publish your work under the project's [licences](/docs/licence/): MIT for rules, checks, tests, prompts, docs and code; CC BY 4.0 for original artwork and editorial that is not part of the specification. Only submit work you have the right to share.

Workflows for pull requests run without secrets. Maintainers read `check.js` and `steps.js` as code before running them.

## Three ways to contribute

| Path | How |
| --- | --- |
| Suggest a rule | Open an issue with the mistake, a better alternative, why, and exceptions. No code needed. |
| Contribute a rule | Open a pull request with a complete rule folder. The [contributor skill](/agents/form-rule-contributor/SKILL.md) walks a coding agent through it. |
| List a scanner | [Add a listing](/docs/list-a-scanner/) for your independent tool. |

## Correct a mistake

Open a correction or a pull request with the rule ID, what is wrong and a source. If a decision was wrong, add a test case that would have caught it. [How the project is run](/docs/governance/) covers review and disagreements.

## Rename or retire a rule

The ID does not change when a title changes. If an ID truly must change, rename the folder and `id` together, and expect links and settings that use the old ID to stop working. A materially different rule needs a new ID.

To retire one, keep the folder and set `status` to `deprecated`. Name successors in `replacedBy`. The page stays online with a notice, and the linter stops checking it.

## Propose a category

Categories live in `spec/vocabulary.json`. A new one needs several distinct rules that would not fit anywhere else. Send it as a separate pull request.
