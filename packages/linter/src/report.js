// Human-readable and CI output. Nothing here prints field values or page text.
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const where = (r) => (r.target.line ? `${r.target.line}:${r.target.column}` : (r.target.locator ?? 'document'));

export function formatText(reports) {
  const lines = [];
  for (const report of reports) {
    lines.push(report.input ?? 'document', '');
    const show = (status, mark, title) => {
      const list = report.results.filter((r) => r.status === status && !r.suppressed);
      if (!list.length) return;
      lines.push(`  ${title}`);
      for (const r of list)
        lines.push(
          `    ${mark} ${r.ruleId}  ${where(r)}  ${r.reason.message}${r.level === 'warn' ? '  (warning)' : ''}`,
          `      ${r.target.locator ?? ''}`,
          ...(r.inferred ? [`      Inferred, ${r.confidence} confidence: ${r.inferred}`] : []),
          ...(r.fix ? [`      Fix: ${r.fix}`] : []),
          `      ${r.url}`,
        );
      lines.push('');
    };
    show('fail', '✕', 'Failures');
    show('review', '?', 'Suggestions to review');

    const open = report.coverage.rules.filter((c) => c.untested);
    if (open.length) {
      lines.push('  Not tested: evidence is missing');
      for (const c of open) {
        const r = report.results.find((x) => x.ruleId === c.ruleId && x.status === 'untested' && !x.suppressed);
        lines.push(`    · ${c.ruleId}  ${plural(c.untested, 'target')}  ${r.needs ? `needs ${r.needs.fact}. ${r.needs.observe}` : r.reason.message}`);
      }
      lines.push('');
    }
    const accepted = report.results.filter((r) => r.suppressed);
    for (const r of accepted) {
      const { source, expires, reason } = r.suppressed;
      lines.push(`  Suppressed by ${source}: ${r.ruleId} at ${where(r)}${expires ? ` until ${expires}` : ''}.${reason ? ` ${reason}` : ''}`);
    }
    for (const g of report.coverage.gaps) lines.push(`  Not inspected: ${g.reason} at ${g.locator}`);
    for (const d of report.diagnostics) lines.push(`  ${d.level === 'error' ? 'Error' : 'Warning'}: ${d.message}`);
    const t = report.coverage.totals;
    lines.push(`  ${t.fail} failed, ${t.review} to review, ${t.pass} passed, ${t.untested} not tested, ${t.na} not applicable, ${t.suppressed} suppressed`, '');
  }
  return lines.join('\n');
}

const escape = (s) => s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const property = (s) => escape(s).replace(/:/g, '%3A').replace(/,/g, '%2C');

/** GitHub Actions annotations. */
export function formatGithub(reports) {
  const lines = [];
  for (const report of reports)
    for (const r of report.results) {
      if (r.suppressed || !['fail', 'review'].includes(r.status)) continue;
      const at = r.target.line ? `,line=${r.target.line},col=${r.target.column}` : '';
      lines.push(
        `::${r.status !== 'fail' ? 'notice' : r.level === 'warn' ? 'warning' : 'error'} file=${property(report.input ?? '')}${at},title=${property(r.ruleId)}::${escape(`${r.reason.message} ${r.url}`)}`,
      );
    }
  return lines.join('\n');
}

export const formatJson = (reports) =>
  JSON.stringify({ reports }, null, 2);
