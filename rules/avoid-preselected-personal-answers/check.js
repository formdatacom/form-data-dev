export function visitGroup(group, { fact, radios, label, isEnglish }) {
  const items = radios(group);
  if (items.length < 2 || fact === 'saved' || fact === 'meaningful-default') return 'na';
  if (!items.every((x) => x.name && x.name === items[0].name)) return 'untested';
  const checked = items.some((x) => x.hasAttribute('checked'));
  // Nothing checked is visible in the markup, whatever the context.
  if (!checked) return 'pass';
  if (fact) return 'fail';
  return isEnglish(group) && /\b(do|are|have|would|will) you\b/i.test(label(group))
    ? { status: 'fail', confidence: 'low', inferred: 'A question about the person already has an answer.' }
    : 'untested';
}
