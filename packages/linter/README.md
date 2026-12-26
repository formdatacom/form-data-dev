# FDD Lint

Checks local HTML against the form-data.dev rules. It separates evidence from judgement, so it reports what it could not test instead of guessing.

```sh
npx fddlint page.html

# or, after npm install --save-dev fddlint
fddlint page.html
fddlint evidence page.html > evidence.json
fddlint page.html --evidence evidence.json
```

| Import | Use |
| --- | --- |
| `fddlint` | The evaluator. No dependencies, works in browsers. |
| `fddlint/node` | HTML strings, rule folders and snapshots |
| `fddlint/rules` | The bundled rules |
| `fddlint/playwright` | Keyboard focus evidence from a page you opened |

The full guide is at [form-data.dev/docs/linter](https://form-data.dev/docs/linter/). The rules in a release are the rules as they were when it was published.

## Licence

MIT, for the code and the bundled rules. The licence is in `dist/LICENSE`.
