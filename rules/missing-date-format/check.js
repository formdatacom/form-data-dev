const ORDER = /day.*month|month.*day|dd.*mm|mm.*dd/i;

export function visitField(field, { fact, isText, label, description, isEnglish }) {
  if (!isText(field) || fact === 'picker') return 'na';
  if (fact) return fact === 'explained' ? 'pass' : 'fail';
  const asksForDate =
    field.getAttribute('autocomplete') === 'bday' ||
    (isEnglish(field) && /\b(date|birthday)\b/i.test(label(field)));
  return asksForDate && !ORDER.test(label(field) + ' ' + description(field)) ? 'review' : 'untested';
}
