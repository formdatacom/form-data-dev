
export function visitGroup(node, { fact, choices, label, isEnglish }) {
  const members = choices(node);
  if (members.length < 2 || members.some((n) => n.type !== 'radio')) return 'na';
  if (members.some((n) => n.form !== members[0].form)) return 'na';
  if (fact === 'separate-questions') return 'na';
  // Two or more names that each repeat look like separate questions in one container.
  const names = members.map((n) => n.name);
  const repeated = new Set(names.filter((name, i) => name && names.indexOf(name) !== i));
  const inferred = repeated.size < 2 && isEnglish(node) && /^(choose one|select one|pick one)$/i.test(label(node));
  const shared = Boolean(names[0]) && names.every((name) => name === names[0]);
  // Radios that already share a name leave nothing to fix, so there is nothing to ask.
  if (fact !== 'one-question' && !inferred) return shared ? 'na' : 'untested';
  const status = shared ? 'pass' : 'fail';
  return fact ? status : { status, inferred: 'The group label explicitly asks the user to choose one.', confidence: 'medium' };
}
