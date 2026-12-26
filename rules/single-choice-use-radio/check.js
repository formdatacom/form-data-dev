const ASKS_FOR_ONE = /\b(choose|select|pick) (only |just )?one\b(?! or more)/i;

export function visitGroup(group, { fact, label, choices, isEnglish }) {
  const items = choices(group);
  if (items.length < 2 || fact === 'many') return 'na';
  const onlyCheckboxes = items.every((x) => x.type === 'checkbox');
  if (!fact)
    return onlyCheckboxes && isEnglish(group) && ASKS_FOR_ONE.test(label(group))
      ? { status: 'fail', confidence: 'medium', inferred: 'The group’s prompt asks for one answer.' }
      : 'untested';
  if (onlyCheckboxes) return 'fail';
  const [first] = items;
  const oneRadioGroup = items.every((x) => x.type === 'radio' && x.name && x.name === first.name && x.form === first.form);
  return oneRadioGroup ? 'pass' : 'untested';
}
