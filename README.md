# form-data.dev

**[form-data.dev](https://form-data.dev)** is an open standard for web form design, and a shared language for evaluating form quality: a visual directory of form mistakes, with rules that people, linters and coding agents can use.

Each rule is one folder. It holds the lesson, the comparison, the contract, the test cases, the detector and the instructions for coding agents. The website, catalog, linter, conformance tests and share images are all generated from those folders.

## Run it

You need Node.js 24.15 or newer (or 22.22.3 or newer in version 22) and Yarn 1.

```sh
yarn install
yarn dev
```

| Command | What it does |
| --- | --- |
| `yarn dev` | Starts the site and regenerates it when a rule or doc changes |
| `yarn validate` | Checks every rule and its test cases |
| `yarn test` | Tests the linter, the generator and the contributor tools |
| `yarn build` | Builds the static site in `site/dist` |
| `yarn preview` | Serves that build at http://localhost:4173 |
| `yarn test:e2e` | Tests the build in a real browser. Needs Chrome, or set `CHROME_PATH`. |
| `yarn test:python` | Runs the independent Python example against the test cases |
| `yarn prove:one-folder` | Adds a sample rule, checks every output and removes it again |
| `yarn fddlint page.html` | Lints a local file with FDD Lint |
| `yarn preview:share [slug]` | Writes share images to `.previews/` |
| `yarn new-rule <slug>` | Creates a rule folder |

If your network cannot reach the public npm registry, run `node scripts/lockfile.js --install`. It installs from the registry you configured and leaves `yarn.lock` pointing at the public one.

## Add a rule

```sh
yarn new-rule my-rule --title "Use an instruction"
yarn validate
```

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the details. Coding agents should start with [AGENTS.md](AGENTS.md).

## Find your way around

| Path | Contents |
| --- | --- |
| `rules/` | The rules. This is the source for everything else. |
| `tools/` | Listed third-party scanners |
| `spec/` | JSON Schemas and the shared vocabulary |
| `docs/` | Documentation shown on the site, and the agent skill |
| `packages/linter/` | Evaluator, evidence handling, CLI and browser adapter |
| `packages/catalog/` | Validation and generation |
| `site/` | The Nuxt site |
| `examples/` | A Python consumer and sample evidence |
| `tests/` | Browser tests and the sample rule |

`generated/` and `site/dist/` are build output. Do not edit them.

## Configure it

Copy `.env.example` to `.env`. Every setting is optional.

| Setting | Purpose |
| --- | --- |
| `JOLLY_SNAP_ACCOUNT`, `JOLLY_SNAP_KEY` | Turn on share images. Without them, pages have no image metadata. |
| `JOLLY_SNAP_URL` | Use another renderer with the same interface |
| `SITE_URL` | Override the address in `project.json` |
| `REPOSITORY_URL` | Override the repository address. Source and correction links appear when it is set. |

The renderer key appears in public image addresses, so restrict it to your domain in the renderer's settings.

## Deploy it

The build is static and made for Cloudflare Pages.

1. Create a Pages project with the build command `yarn build` and the output folder `site/dist`.
2. Set `NODE_VERSION` to `24`, plus the settings above.
3. Deploy, then open a few share images. The renderer visits the live site, so images work only after the domain is online.

Images are cached by address. Each address includes a hash of the text, example, template and styles, so a change produces a new image.

## How it changes

This is a living specification. There are no versions or releases. Review happens in the pull request, and whatever is on the main branch is the current text.

## Contribute

- **Suggest a rule:** open an issue. No code needed.
- **Contribute a rule:** open a pull request with a complete rule folder. [CONTRIBUTING.md](CONTRIBUTING.md) and the [contributor skill](docs/contributor-skill/SKILL.md) show how.
- **List a scanner:** commercial and open-source tools are both welcome. See [docs/list-a-scanner.md](docs/list-a-scanner.md).

## Licence

The specification and implementations are [MIT](LICENSE). Original artwork and editorial that is not part of the specification is [CC BY 4.0](LICENSE-CONTENT). The project's name and logo are reserved. [docs/licence.md](docs/licence.md) has the full table.
