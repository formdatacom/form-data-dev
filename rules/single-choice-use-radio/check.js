const ASKS_FOR_ONE = /\b(choose|select|pick) (only |just )?one\b(?! or more)/i;

export function visitGroup(group, { fact, label, choices, isEnglish }) {
  const items = choices(group);
  if (items.length < 2 || fact === 'many') return 'na';
  const onlyCheckboxes = items.every((x) => x.type === 'checkbox');
  const [first] = items;
  const oneRadioGroup = items.every((x) => x.type === 'radio' && x.name && x.name === first.name && x.form === first.form);
  if (!fact) {
    if (onlyCheckboxes && isEnglish(group) && ASKS_FOR_ONE.test(label(group)))
      return { status: 'fail', confidence: 'medium', inferred: 'The group’s prompt asks for one answer.' };
    // One radio group already allows one answer, so there is nothing to ask.
    return oneRadioGroup ? 'na' : 'untested';
  }
  if (onlyCheckboxes) return 'fail';
  return oneRadioGroup ? 'pass' : 'untested';
}
