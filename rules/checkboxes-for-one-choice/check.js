export function visitGroup(group, { fact, label, choices, form, isEnglish }) {
  const items = choices(group);
  if (items.length < 2 || fact === 'many') return 'na';
  const onlyCheckboxes = items.every((x) => x.type === 'checkbox');
  if (!fact)
    return onlyCheckboxes && isEnglish(group) && /\b(choose|select) one\b/i.test(label(group)) ? 'review' : 'untested';
  if (onlyCheckboxes) return 'fail';
  const [first] = items;
  const oneRadioGroup = items.every((x) => x.type === 'radio' && x.name && x.name === first.name && x.form === first.form);
  return oneRadioGroup ? 'pass' : 'untested';
}
