import { loadRules, lintHtml } from '../src/node.js';
import { fileURLToPath } from 'node:url';

export const RULES = await loadRules(fileURLToPath(new URL('../../../rules', import.meta.url)));
export const pick = (...ids) => RULES.filter(({ rule }) => ids.includes(rule.id));
/** Statuses for one rule. */
export const statuses = (html, id, evidence = []) =>
  lintHtml(html, { rules: pick(id), evidence, allowUnbound: true }).results.map((r) => r.status);
export const fake = (id, target, detector, check = {}) => ({
  rule: {
    id, slug: id.toLowerCase(),
    check: { target, mode: 'context', capabilities: ['source-code'], applies: 'a', observe: 'o', issue: 'i', fact: 'f', values: { yes: { means: 'y', outcome: 'pass' }, no: { means: 'n', outcome: 'fail' } }, ...check },
  },
  detector,
});
