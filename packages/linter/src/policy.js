// Local policy: which results block a build, and which are accepted for now.
// Exceptions live with the project being checked, never in the shared rules.
import { locator } from './dom.js';

export class ConfigError extends Error {
  name = 'ConfigError';
}

const STATUSES = ['pass', 'fail', 'review', 'untested', 'na'];
const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** An override hides a finding or an open question. It never touches a pass. */
const OVERRIDABLE = ['fail', 'review', 'untested'];
const MARKER = /^\s*fddlint-disable-next\s+([^]*?)\s*$/;

/** Counts per status. A suppressed result is counted only as suppressed, never as its status. */
export function summarize(rules, results, gaps) {
  const count = (list) => ({
    ...Object.fromEntries(STATUSES.map((s) => [s, list.filter((r) => r.status === s && !r.suppressed).length])),
    suppressed: list.filter((r) => r.suppressed).length,
  });
  return {
    totals: count(results),
    rules: rules.map(({ rule }) => {
      const own = results.filter((r) => r.ruleId === rule.id);
      return { ruleId: rule.id, targets: own.length, ...count(own) };
    }),
    gaps,
  };
}

const recount = (report) => {
  if (!report.coverage?.rules) return;
  const rules = report.coverage.rules.map((r) => ({ rule: { id: r.ruleId } }));
  Object.assign(report.coverage, summarize(rules, report.results, report.coverage.gaps));
};

/**
 * Apply `<!-- fddlint-disable-next <rule>[, <rule>] -- reason -->` comments. "Next" is the next
 * sibling element of the comment. The override covers that element and everything inside it.
 */
export function applyComments(report, doc, rules) {
  const ids = new Set(rules.map(({ rule }) => rule.id));
  const walker = doc.createTreeWalker(doc, 128 /* comments */);
  const warn = (code, message, ruleId) => report.diagnostics.push({ level: 'warning', code, message, ...(ruleId ? { ruleId } : {}) });
  for (let comment; (comment = walker.nextNode()); ) {
    const found = MARKER.exec(comment.data);
    if (!found) continue;
    const [list, ...why] = found[1].split(/\s--(?:\s|$)/);
    const reason = why.join(' -- ').trim();
    let next = comment.nextSibling;
    while (next && next.nodeType !== 1) next = next.nextSibling;
    if (!next) {
      warn('suppression-target', 'A fddlint-disable-next comment has no element after it.');
      continue;
    }
    const covered = new Set([next, ...next.querySelectorAll('*')].map(locator));
    for (const id of list.split(/[\s,]+/).filter(Boolean)) {
      if (!ids.has(id)) {
        warn('suppression-unknown-rule', 'A fddlint-disable-next comment names a rule that is not loaded.');
        continue;
      }
      for (const r of report.results)
        if (r.ruleId === id && covered.has(r.target.locator) && OVERRIDABLE.includes(r.status))
          r.suppressed = { source: 'comment', ...(reason ? { reason } : {}) };
    }
  }
}

/** Mark matching results as suppressed. Expired entries are reported, not applied. */
export function applySuppressions(report, doc, suppressions = [], today = new Date().toISOString().slice(0, 10)) {
  for (const s of suppressions) {
    for (const key of ['rule', 'selector'])
      if (typeof s[key] !== 'string' || !s[key].trim())
        throw new ConfigError(`Suppression for ${s.rule || 'an unnamed rule'} needs "${key}".`);
    if (s.expires !== undefined && !DAY.test(s.expires)) throw new ConfigError(`Suppression expiry "${s.expires}" must be YYYY-MM-DD.`);
    const rule = s.rule;
    const warn = (code, message) => report.diagnostics.push({ level: 'warning', code, ruleId: rule, message });
    const matches = doc.querySelectorAll(s.selector);
    if (matches.length !== 1) {
      warn('suppression-target', `Suppression selector "${s.selector}" matches ${matches.length} elements.`);
      continue;
    }
    const target = locator(matches[0]);
    const hits = report.results.filter((r) => r.ruleId === rule && r.target.locator === target && OVERRIDABLE.includes(r.status));
    if (!hits.length) warn('suppression-unused', `Suppression for ${rule} on "${s.selector}" matches no finding.`);
    for (const hit of hits) {
      if (s.expires && s.expires < today) warn('suppression-expired', `Suppression for ${rule} expired on ${s.expires}.`);
      else hit.suppressed = { source: 'config', ...(s.reason ? { reason: s.reason } : {}), ...(s.expires ? { expires: s.expires } : {}) };
    }
  }
  recount(report);
  return report;
}

/**
 * Read the rules setting. An array keeps only those rules. An object sets each rule to
 * "error", "warn" or "off"; rules that are not named stay on "error".
 */
export function rulePolicy(setting, rules) {
  const ids = new Set(rules.map(({ rule }) => rule.id));
  const resolve = (id) => {
    if (!ids.has(id)) throw new ConfigError(`Unknown rule ${id}.`);
    return id;
  };
  if (setting === undefined) return { enabled: rules, disabled: [], warnings: new Set() };
  if (Array.isArray(setting)) {
    const wanted = new Set(setting.map(resolve));
    return { enabled: rules.filter(({ rule }) => wanted.has(rule.id)), disabled: [], warnings: new Set() };
  }
  const levels = new Map();
  for (const [name, level] of Object.entries(setting)) {
    if (!['error', 'warn', 'off'].includes(level)) throw new ConfigError(`${name} must be "error", "warn" or "off".`);
    levels.set(resolve(name), level);
  }
  return {
    enabled: rules.filter(({ rule }) => levels.get(rule.id) !== 'off'),
    disabled: [...levels].filter(([, level]) => level === 'off').map(([id]) => id),
    warnings: new Set([...levels].filter(([, level]) => level === 'warn').map(([id]) => id)),
  };
}

/** Results that should stop the build. Suppressed and warn-level results never do. */
export const blocking = (report, failOn = ['fail']) =>
  report.results.filter((r) => failOn.includes(r.status) && !r.suppressed && r.level !== 'warn');
