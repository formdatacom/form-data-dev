// Local policy: which results block a build, and which are accepted for now.
// Exceptions live with the project being checked, never in the shared rules.
import { locator } from './dom.js';

export class ConfigError extends Error {
  name = 'ConfigError';
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Mark matching results as suppressed. Expired entries are reported, not applied. */
export function applySuppressions(report, doc, suppressions = [], today = new Date().toISOString().slice(0, 10)) {
  for (const s of suppressions) {
    for (const key of ['rule', 'selector', 'reason', 'expires'])
      if (typeof s[key] !== 'string' || !s[key].trim())
        throw new ConfigError(`Suppression for ${s.rule || 'an unnamed rule'} needs "${key}".`);
    if (!DAY.test(s.expires)) throw new ConfigError(`Suppression expiry "${s.expires}" must be YYYY-MM-DD.`);
    const warn = (code, message) => report.diagnostics.push({ level: 'warning', code, ruleId: s.rule, message });
    const matches = doc.querySelectorAll(s.selector);
    if (matches.length !== 1) {
      warn('suppression-target', `Suppression selector "${s.selector}" matches ${matches.length} elements.`);
      continue;
    }
    const target = locator(matches[0]);
    const hits = report.results.filter(
      (r) => r.ruleId === s.rule && r.target.locator === target && (r.status === 'fail' || r.status === 'review'),
    );
    if (!hits.length) warn('suppression-unused', `Suppression for ${s.rule} on "${s.selector}" matches no finding.`);
    for (const hit of hits) {
      if (s.expires < today) warn('suppression-expired', `Suppression for ${s.rule} expired on ${s.expires}.`);
      else hit.suppressed = { reason: s.reason, expires: s.expires };
    }
  }
  return report;
}

/** Results that should stop the build. The default policy blocks confirmed failures only. */
export const blocking = (report, failOn = ['fail']) =>
  report.results.filter((r) => failOn.includes(r.status) && !r.suppressed);
