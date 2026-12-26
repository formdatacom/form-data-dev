// Node input adapter: reads HTML with jsdom, loads rule folders and computes snapshots.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { scan } from './engine.js';
import { applySuppressions } from './policy.js';

const here = dirname(fileURLToPath(import.meta.url));

/** Digest of the exact source. Evidence is valid only for the snapshot it names. */
export const digest = (html) => 'sha256-' + createHash('sha256').update(html).digest('hex');

/** Parse without running scripts or loading subresources. */
export function parseHtml(html) {
  const dom = new JSDOM(html, { includeNodeLocations: true });
  return {
    document: dom.window.document,
    snapshot: digest(html),
    locate: (node) => {
      const at = node.nodeType === 1 && dom.nodeLocation(node);
      return at ? { line: at.startLine, column: at.startCol } : null;
    },
    close: () => dom.window.close(),
  };
}

/** A section of guide.md or agent.md as one line of plain text. */
const prose = (markdown, title) =>
  (new RegExp(`^## ${title}\\r?\\n([^]*?)(?=^## |(?![^]))`, 'm').exec(markdown)?.[1] ?? '')
    .replace(/^\s*(?:\d+\.|-)\s+/gm, '')
    .replace(/\*\*|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** The fix and the procedure are written once, in prose, and added to the contract here. */
const compose = (rule, guide, agent) => ({
  ...rule,
  check: { ...rule.check, fix: prose(guide, 'How to fix it'), procedure: prose(agent, 'Test') },
});

/** Load every rule folder in a directory. Imports check.js, so only point this at trusted rules. */
export async function loadRules(dir) {
  const rules = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (!entry.isDirectory() || !existsSync(join(path, 'rule.json'))) continue;
    const check = resolve(path, 'check.js');
    const read = (file) => (existsSync(join(path, file)) ? readFileSync(join(path, file), 'utf8') : '');
    const agent = read('agent.md');
    rules.push({
      dir: path,
      rule: compose(JSON.parse(readFileSync(join(path, 'rule.json'), 'utf8')), read('guide.md'), agent),
      detector: existsSync(check) ? await import(`${pathToFileURL(check).href}?v=${statSync(check).mtimeMs}`) : null,
      agent,
    });
  }
  return rules.sort((a, b) => a.rule.id.localeCompare(b.rule.id, 'en'));
}

/** Rule folders in a checkout, or the bundle shipped with the package. */
export async function defaultRules() {
  const local = join(here, '../../../rules');
  if (existsSync(local) && existsSync(join(here, '../../../spec'))) return loadRules(local);
  return (await import('../dist/rules.js')).rules;
}

export const active = (rules) => rules.filter(({ rule }) => rule.status !== 'deprecated');

/** Scan an HTML string. */
export function lintHtml(html, { rules, evidence, suppressions, allowUnbound, input, today } = {}) {
  const page = parseHtml(html);
  try {
    const report = scan({ ...page, rules, evidence, allowUnbound });
    applySuppressions(report, page.document, suppressions, today);
    return input ? { input, ...report } : report;
  } finally {
    page.close();
  }
}
