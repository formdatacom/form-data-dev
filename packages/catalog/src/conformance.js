// Runs portable cases against the reference linter, one rule at a time.
import { scan, locator } from '@form-data-dev/linter';
import { parseHtml } from '@form-data-dev/linter/node';

export function runCases(entry) {
  const { rule } = entry;
  return entry.cases.map((c) => {
    const targets = [c, ...(c.also || [])];
    const page = parseHtml(c.html);
    try {
      const { results, diagnostics } = scan({
        document: page.document,
        rules: [entry],
        evidence: targets.filter((t) => Object.keys(t.facts).length).map(({ selector, facts }) => ({ selector, facts })),
        allowUnbound: true,
      });
      const listed = new Set();
      let problem = diagnostics.find((d) => d.level === 'error')?.message;
      let actual;
      targets.forEach((t, i) => {
        const at = t.selector === ':document' ? null : locator(page.document.querySelector(t.selector));
        const found = results.find((r) => r.target.kind === rule.check.target && r.target.locator === at);
        if (found) listed.add(found);
        if (!i) actual = found?.status;
        if (found?.status !== t.expected) problem ??= `${t.selector} expected ${t.expected}, got ${found?.status ?? 'no result'}.`;
      });
      const extra = results.find((r) => r.status === 'fail' && !listed.has(r));
      if (extra) problem ??= `Unexpected failure at ${extra.target.locator}.`;
      return { caseId: `${rule.id}/${c.name}`, name: c.name, file: c.file, expected: c.expected, actual, problem };
    } finally {
      page.close();
    }
  });
}
