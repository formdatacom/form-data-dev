---
name: form-rule-contributor
description: Add or change a form-data.dev rule as a complete, tested pull request. Use when contributing to the form-data.dev repository, not when fixing a form in another project.
license: MIT
---

# Contribute a form rule

Work in a checkout of {{repositoryUrl}}. A rule is one folder in `rules/`. Read `AGENTS.md` and `CONTRIBUTING.md` first.

1. **Search for overlap.** Read the titles, keywords and decisions in `rules/`. Extend an existing rule rather than adding a near copy.
2. **Establish the case.** Name the mistake, the better alternative and the legitimate exceptions. Find a source. Do not invent sources or statistics.
3. **Choose the ID.** A short, descriptive, lowercase slug such as `keep-labels-visible`. It never changes when the title changes.
4. **Create the folder.** `yarn new-rule <slug> --title "Use an instruction"`.
5. **Classify** in `rule.json`: `guidance` (standard, standard-related, research or recommendation), `impact`, `weight` (8, 5, 3 or 1, following impact), `priority`, `exceptions`, and what `verification` by source, browser and agent can really establish. A heuristic is not a WCAG failure.
6. **Write** `guide.md`, `agent.md` and both comparisons. The two sides use the same fictional data and differ only in the lesson, and show the mistake without relying on a caption. Write each thing once: exceptions go in `rule.json`, and `check.fix` and `check.procedure` are generated from the guide and agent text.
7. **Write the check.** `check.js` returns a status, or `{ status, confidence, inferred }` when it judges from wording or structure. It may only fail without evidence when it says what it inferred, and `decision` must describe that inference. Return `untested` only when an answer could change the result. Use `plainLabel` and `autofill` to match field names. If the mistake only shows when the form is used, add `browser-interaction` and `tests/interaction/` scenarios (`--interaction` creates them).
8. **Add cases:** pass, fail, exception, not enough evidence, and wording that must not trigger.
9. **Verify:** run your rule on a few correct forms and check that it stays quiet. Then run `yarn validate`, `yarn test`, `yarn build` and `yarn test:e2e`, and `yarn preview:share <slug>` and open the images. Read the lesson on a narrow screen.
10. **Open the pull request.** Touch only that rule's folder, except when `tests/correct-form.test.js` needs your rule in its list. Say why the advice holds, what could cause a false positive and which languages the check covers.

Submit only work you have the right to publish. Contributions are accepted under the MIT licence.
