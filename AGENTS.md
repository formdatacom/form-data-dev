# Working in this repository

- `rules/` is the source of truth. Never edit `generated/` or `site/dist/`.
- To add or change a rule, follow `CONTRIBUTING.md`. Touch only that rule's folder, plus the list in `tests/correct-form.test.js` if the rule has to ask about a correct form.
- Run `yarn validate` after each change and `yarn test` before you finish. For site changes, also run `yarn build` and `yarn test:e2e`.
- When a case and a detector disagree, read `check.decision`. Do not change an expected result just to make a test pass.
- A detector may return `fail` without evidence in `static` mode, or with a stated `inferred` reason and a confidence. If it cannot tell, it returns `untested` or `review`.
- The rule ID is its slug. Do not change it when a title changes.
- Do not invent sources or statistics.
- This is a living spec. Do not add versions, changelogs, releases or review status. Merging a pull request is the review.
- Site styles use classes. Global styles for inputs, labels or buttons would leak into the examples.
- Keep credentials in `.env`. Keep `yarn.lock` on the public registry: `yarn check:public`.
- To check someone else's form with these rules, use `docs/agent-skill/SKILL.md`. To add a rule, follow `docs/contributor-skill/SKILL.md`.
