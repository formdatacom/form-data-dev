const ORDER = /day.*month|month.*day|dd.*mm|mm.*dd/i;
const DATE_WORDS = /\b(date|birthday|born|dob|expiry|expires|arrival|departure|check[- ]?(in|out)|when)\b/i;
const DATE_VALUE = /\b\d{1,4}[/.-]\d{1,2}[/.-]\d{1,4}\b/;

export function visitField(field, { fact, isText, label, description, isEnglish }) {
  if (!isText(field) || fact === 'picker') return 'na';
  if (fact) return fact === 'explained' ? 'pass' : 'fail';
  const autocomplete = field.getAttribute('autocomplete') || '';
  const name = label(field);
  const english = isEnglish(field);
  const stated = ORDER.test(name + ' ' + description(field));
  if (autocomplete === 'bday' || (english && /\b(date|birthday)\b/i.test(name)))
    return stated
      ? 'untested'
      : { status: 'fail', confidence: 'medium', inferred: 'The field asks for a typed date and states no order.' };
  // A labelled field with no sign of a date is not a date entry.
  const example = `${field.getAttribute('value') || ''} ${field.getAttribute('placeholder') || ''}`;
  if (english && name && !DATE_WORDS.test(name) && !DATE_VALUE.test(example) && !autocomplete.startsWith('bday'))
    return { status: 'na', confidence: 'medium', inferred: 'The label does not ask for a date.' };
  return 'untested';
}
