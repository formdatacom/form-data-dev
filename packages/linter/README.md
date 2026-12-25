# @form-data-dev/linter

Checks local HTML against the form-data.dev rules. It separates evidence from judgement, so it reports what it could not test instead of guessing.

```sh
form-data-lint page.html
form-data-lint evidence page.html > evidence.json
form-data-lint page.html --evidence evidence.json
```

| Import | Use |
| --- | --- |
| `@form-data-dev/linter` | The evaluator. No dependencies, works in browsers. |
| `@form-data-dev/linter/node` | HTML strings, rule folders and snapshots |
| `@form-data-dev/linter/rules` | The bundled rules |
| `@form-data-dev/linter/playwright` | Keyboard focus evidence from a page you opened |

The full guide is in `docs/linter.md`.

## Licence

The code is MIT. The bundled rule text is CC BY 4.0. Both licences are in `dist/`.
