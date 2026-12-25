// Evidence is collected elsewhere (a person, an agent, a browser adapter) and handed in here.
// This module only decides whether it may be trusted for this document.

/** Every rule accepts this value. It records that the rule does not apply to the target. */
export const NOT_APPLICABLE = 'not-applicable';

export class EvidenceError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'EvidenceError';
    this.code = code;
  }
}

/**
 * Resolve evidence to nodes.
 * @returns {Map<Element|Document, Map<string, {value: string, origin: object, used: boolean}>>}
 */
export function bindEvidence(doc, evidence, { rules, snapshot, allowUnbound = false }) {
  const vocabulary = new Map();
  for (const { rule } of rules)
    if (rule.check.fact) vocabulary.set(rule.check.fact, Object.keys(rule.check.values));

  const envelopes = Array.isArray(evidence)
    ? evidence.length && evidence.every((e) => e && 'observations' in e)
      ? evidence
      : evidence.length
        ? [{ unbound: true, observations: evidence }]
        : []
    : evidence
      ? [evidence]
      : [];

  const bound = new Map();
  for (const envelope of envelopes) {
    if (envelope.unbound) {
      if (!allowUnbound)
        throw new EvidenceError(
          'unbound',
          'A bare list of observations is not tied to a snapshot. Wrap it in an evidence envelope, or allow unbound evidence for fixtures.',
        );
    } else {
      if (!envelope.observer?.name || !envelope.observedAt)
        throw new EvidenceError('schema', 'Evidence needs observer.name and observedAt.');
      if (!snapshot || envelope.snapshot !== snapshot)
        throw new EvidenceError(
          'stale',
          `Evidence was collected for ${envelope.snapshot || 'an unknown snapshot'}, but this document is ${snapshot || 'unidentified'}. Collect it again.`,
        );
    }
    const { observer, observedAt, step, locale, viewport } = envelope;
    for (const item of envelope.observations) {
      const facts = Object.entries(item.facts || {}).filter(([, value]) => value !== null);
      if (!facts.length) continue;
      let matches;
      try {
        matches = item.selector === ':document' ? [doc] : doc.querySelectorAll(item.selector);
      } catch {
        throw new EvidenceError('selector', `Invalid selector "${item.selector}".`);
      }
      if (matches.length !== 1)
        throw new EvidenceError(
          matches.length ? 'ambiguous-target' : 'missing-target',
          `Selector "${item.selector}" matches ${matches.length} elements. Evidence needs exactly one.`,
        );
      const node = matches[0];
      if (!bound.has(node)) bound.set(node, new Map());
      for (const [fact, value] of facts) {
        const allowed = vocabulary.get(fact);
        if (allowed && value !== NOT_APPLICABLE && !allowed.includes(value))
          throw new EvidenceError(
            'invalid-value',
            `"${value}" is not a value of ${fact}. Use ${[...allowed, NOT_APPLICABLE].join(', ')}.`,
          );
        if (bound.get(node).has(fact))
          throw new EvidenceError('conflict', `${fact} was supplied twice for "${item.selector}".`);
        bound.get(node).set(fact, {
          value,
          known: !!allowed,
          selector: item.selector,
          used: false,
          origin: Object.fromEntries(
            Object.entries({ observer, observedAt, step, locale, viewport }).filter(([, v]) => v !== undefined),
          ),
        });
      }
    }
  }
  return bound;
}

/** Build an envelope with one blank answer for every target that still needs evidence. */
export function evidenceTemplate(report) {
  const byTarget = new Map();
  for (const r of report.results) {
    if (!r.needs?.fact || !r.target) continue;
    const selector = r.target.locator ?? ':document';
    if (!byTarget.has(selector)) byTarget.set(selector, { selector, facts: {}, questions: {} });
    const entry = byTarget.get(selector);
    entry.facts[r.needs.fact] = null;
    entry.questions[r.needs.fact] = {
      rule: r.ruleId,
      status: r.status,
      observe: r.needs.observe,
      values: { ...r.needs.values, [NOT_APPLICABLE]: 'The rule does not apply to this target.' },
    };
  }
  return {
    snapshot: report.snapshot,
    observer: { name: '', type: 'agent' },
    observedAt: '',
    observations: [...byTarget.values()],
  };
}
