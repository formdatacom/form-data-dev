---
title: Contribute a rule
description: Add one folder. The site, linter, catalog, tests and share images pick it up.
group: Contribute
order: 20
---
A rule is one folder. You do not need to register it, add a route or edit a list.

## Before you start

Pick one mistake that people can see and act on. Check [the rules](/rules/) for something similar. Find a source for the advice, preferably a standard, public design guidance or published research.

Good rules have a clear exception. If you cannot name a case where the advice does not apply, the rule may be too broad.

## Create the folder

```sh
yarn install
yarn new-rule label-without-field --title "Connect every label to its field"
```

The command picks the next ID and creates every file with prompts inside. Validation fails until you replace them all.

| File | What you write |
| --- | --- |
| `rule.json` | The title, summary, categories, sources and contract |
| `guide.md` | Why it matters, the fix, an exception and a quick test |
| `agent.md` | How an agent tests, fixes and verifies it |
| `visual/bad.html`, `visual/good.html` | The comparison |
| `tests/cases.json`, `tests/*.html` | Expected results |
| `check.js` | A detector, if code can do part of the check |

## Write the title and summary

Use a direct instruction, such as “Keep field labels visible”. Then use one or two short sentences: the problem, then the change. Avoid questions, slogans and unsupported numbers.

## Draw the comparison

Write plain form HTML. The shared stylesheet does the rest. Both sides use the same fictional data and differ only in the lesson. Scripts, custom styles and images are not allowed.

Three classes help with states that HTML cannot show: `ring` draws a focus outline, `silent` marks a focused field with no outline, and `end` shows the end of a long value.

## Define the check

Choose a `mode`.

- `static`: the HTML proves the mistake. Leave out `fact` and `values`.
- `context`: the HTML plus one fact about the form.
- `observation`: someone has to look at the rendered form.
- `manual`: no detector. Leave out `check.js`.

Say what each evidence value means. Add an `outcome` when the value alone decides. Write `decision` so that someone can implement it without reading your code.

## Add test cases

Cover a pass, a fail, an exception and missing evidence. A static rule can skip the last one. Add cases for other languages, several targets or unusual markup when they matter. Each selector must match one element. Fixtures cannot contain scripts or links to other sites.

## Check your work

```sh
yarn validate
yarn test
yarn dev
```

Errors name the rule, file and field. In the browser, check your lesson on a narrow screen. To see the share images, run `yarn preview:share your-slug`.

## Open a pull request

Say why the advice holds, what could cause a false positive and which languages your check covers.

The pull request is the review. Once it is merged, the rule counts as reviewed and goes live. There is no status to set, version to raise or changelog to write.

By contributing, you agree to publish your work under the project's [licences](/docs/licence/): MIT for code and test cases, CC BY 4.0 for writing and visuals. Only submit work you have the right to share.

Workflows for pull requests run without secrets. Maintainers read `check.js` as code before running it.

## Correct a mistake

Open a correction or a pull request with the rule ID, what is wrong and a source. If a decision was wrong, add a test case that would have caught it.

## Rename or retire a rule

To rename a rule, change the slug and the folder name, then add the old slug to `aliases`. The site redirects it. The ID stays.

To retire one, keep the folder and set `status` to `deprecated`. Name successors in `replacedBy`. The page stays online with a notice, and the linter stops checking it.

If two pull requests use the same new ID, the first to merge keeps it. Validation blocks duplicates.

## Propose a category

Categories live in `spec/vocabulary.json`. A new one needs several distinct rules that would not fit anywhere else. Send it as a separate pull request.
