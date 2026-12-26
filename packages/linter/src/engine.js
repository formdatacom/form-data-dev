// The evaluator. It walks a document once, dispatches registered visitors and records
// one result per rule, target kind and target. It never collects evidence itself.
import * as dom from './dom.js';
import { bindEvidence, NOT_APPLICABLE } from './evidence.js';
import { applyComments, summarize } from './policy.js';

export const STATUSES = ['pass', 'fail', 'review', 'untested', 'na'];
export const KINDS = ['Page', 'Element', 'Form', 'Group', 'Field', 'Button'];

const REASONS = {
  pass: ['criterion-met', () => 'The tested criterion is met.'],
  fail: ['violation', (c) => c.issue],
  review: ['needs-review', (c) => c.observe],
  untested: ['missing-evidence', (c) => c.observe],
  na: ['out-of-scope', (c) => `Outside scope. Applies to: ${c.applies}`],
};

/** Rules without a detector are decided by the outcome each evidence value declares. */
const declaredOutcome = (check) => (node, { fact }) =>
  fact === undefined ? 'untested' : (check.values?.[fact]?.outcome ?? 'review');

/**
 * @param {object} options
 * @param {Document} options.document
 * @param {{rule: object, detector?: object|null}[]} options.rules
 * @param {object|object[]} [options.evidence] Envelope, list of envelopes, or bare list when allowUnbound is set.
 * @param {string} [options.snapshot] Digest of the exact source, supplied by the input adapter.
 * @param {(node: Element) => ({line: number, column: number}|null)} [options.locate]
 * @param {boolean} [options.allowUnbound]
 */
export function scan({ document: doc, rules, evidence = [], snapshot = null, locate, allowUnbound = false }) {
  const ordered = [...rules].sort((a, b) => a.rule.id.localeCompare(b.rule.id, 'en', { numeric: true }));
  const facts = bindEvidence(doc, evidence, { rules: ordered, snapshot, allowUnbound });
  const results = [];
  const diagnostics = [];
  const gaps = [];

  const listeners = new Map(KINDS.map((kind) => [kind, []]));
  for (const { rule, detector } of ordered) {
    const visitors = Object.entries(detector || {}).filter(([name]) => name.startsWith('visit'));
    for (const [name, visit] of visitors) {
      const kind = name.slice(5);
      if (!listeners.has(kind)) throw new Error(`${rule.id} exports unknown visitor ${name}.`);
      listeners.get(kind).push({ rule, visit });
    }
    if (!visitors.length)
      listeners.get(rule.check.target).push({ rule, visit: declaredOutcome(rule.check), manual: true });
  }

  const implicit = dom.implicitGroups(doc);
  const choices = (n) => implicit.get(n) ?? dom.choicesIn(n);
  const helpers = {
    ...dom.helpers,
    choices,
    radios: (n) => choices(n).filter((x) => x.type === 'radio'),
  };

  function record(rule, kind, node, index, status, extra = {}) {
    const [code, message] = REASONS[status];
    const c = rule.check;
    const basis = extra.evidence ? 'evidence' : extra.inferred ? 'inference' : status === 'review' ? 'heuristic' : 'markup';
    const result = {
      ruleId: rule.id,
      checkId: `${rule.id}.${kind.toLowerCase()}`,
      status,
      basis,
      // How sure the scanner is about this target, separate from how much the mistake matters.
      confidence: extra.confidence ?? (basis === 'heuristic' ? 'low' : 'high'),
      ...(extra.inferred ? { inferred: extra.inferred } : {}),
      ...(rule.impact ? { severity: rule.impact } : {}),
      ...((status === 'fail' || status === 'review') && c.fix ? { fix: c.fix } : {}),
      target: { kind, index, locator: dom.locator(node), ...(locate?.(node) ?? {}) },
      reason: { code: extra.code ?? code, message: extra.message ?? message(c) },
      evidence: extra.evidence ?? null,
      capabilities: c.capabilities,
      url: `https://form-data.dev/rules/${rule.id}/`,
    };
    if ((status === 'untested' || status === 'review') && c.fact)
      result.needs = {
        fact: c.fact,
        observe: c.observe,
        values: Object.fromEntries(Object.entries(c.values).map(([k, v]) => [k, v.means])),
      };
    results.push(result);
  }

  function dispatch(kind, node, index) {
    for (const { rule, visit, manual } of listeners.get(kind)) {
      const supplied = rule.check.fact ? facts.get(node)?.get(rule.check.fact) : undefined;
      if (supplied) supplied.used = true;
      // An element-level manual rule would otherwise report every node in the document.
      if (manual && kind === 'Element' && !supplied) continue;
      const extra = {
        evidence: supplied && { fact: rule.check.fact, value: supplied.value, origin: supplied.origin },
      };
      let status;
      if (supplied?.value === NOT_APPLICABLE) status = 'na';
      else
        try {
          const verdict = visit(node, {
            ...helpers,
            fact: supplied?.value,
            form: dom.form(node),
            group: dom.group(node),
            implicit: implicit.has(node) && kind === 'Group',
          });
          // A detector answers with a status, or with a judgement that says what it inferred.
          const judged = typeof verdict === 'object' && verdict !== null ? verdict : { status: verdict };
          status = judged.status;
          if (!STATUSES.includes(status)) throw new Error(`returned ${JSON.stringify(status)}`);
          if (judged.inferred) Object.assign(extra, { inferred: judged.inferred, confidence: judged.confidence ?? 'medium' });
          if (status === 'fail' && !supplied && !judged.inferred && rule.check.mode !== 'static')
            throw new Error('returned fail without evidence or a stated inference');
        } catch (error) {
          status = 'untested';
          extra.code = 'visitor-error';
          extra.message = 'The detector could not evaluate this target.';
          diagnostics.push({
            level: 'error',
            code: 'visitor-error',
            ruleId: rule.id,
            locator: dom.locator(node),
            message: `${rule.id} visit${kind} ${error.message}`,
          });
        }
      if (manual && status === 'untested') extra.code = 'manual-only';
      record(rule, kind, node, index, status, extra);
    }
  }

  dispatch('Page', doc, -1);
  Array.from(doc.querySelectorAll('*')).forEach((node, index) => {
    dispatch('Element', node, index);
    if (node.matches(dom.TARGETS.Form)) dispatch('Form', node, index);
    if (node.matches(dom.TARGETS.Group) || implicit.has(node)) dispatch('Group', node, index);
    if (node.matches(dom.TARGETS.Field)) dispatch('Field', node, index);
    if (node.matches(dom.TARGETS.Button)) dispatch('Button', node, index);
    const reason = dom.gapReason(node);
    if (reason) gaps.push({ reason, index, locator: dom.locator(node), ...(locate?.(node) ?? {}) });
  });

  for (const [node, supplied] of facts)
    for (const [fact, item] of supplied)
      if (!item.used)
        diagnostics.push({
          level: 'warning',
          code: item.known ? 'unused-evidence' : 'unknown-fact',
          locator: dom.locator(node),
          message: item.known
            ? `No rule uses ${fact} on this kind of target.`
            : `No loaded rule defines the fact ${fact}.`,
        });

  const report = {
    tool: { name: 'fddlint' },
    scope: 'One light-DOM snapshot. Scripts were not executed.',
    snapshot,
    results,
    coverage: { gaps },
    diagnostics,
  };
  applyComments(report, doc, ordered);
  report.coverage = summarize(ordered, results, gaps);
  return report;
}
