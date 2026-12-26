export function visitGroup(node, { fact, choices, label, isEnglish }) {
  const members = choices(node);
  if (members.length < 2 || members.some((n) => n.type !== 'radio')) return 'na';
  if (members.some((n) => n.form !== members[0].form)) return 'na';
  if (fact === 'separate-questions') return 'na';
  const inferred = isEnglish(node) && /^(choose one|select one|pick one)$/i.test(label(node));
  if (fact !== 'one-question' && !inferred) return 'untested';
  const name = members[0].name;
  const status = name && members.every((n) => n.name === name) ? 'pass' : 'fail';
  return fact ? status : { status, inferred: 'The group label explicitly asks the user to choose one.', confidence: 'medium' };
}
