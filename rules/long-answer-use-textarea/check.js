const PROSE = /\b(instructions|comments?|feedback|description|describe|message|tell us|notes|details)\b/i;
const SHORT = /\b(short|subject|code|name|e-?mail|phone|telephone|city|town|postcode|zip|company|username|password|search|number|title)\b/i;

export function visitField(field, { fact, isText, label, isEnglish }) {
  if (!isText(field) || fact === 'short') return 'na';
  if (field.localName === 'textarea') return 'pass';
  if (fact === 'long') return 'fail';
  if (!isEnglish(field)) return 'untested';
  const prompt = label(field);
  if (SHORT.test(prompt)) return { status: 'na', confidence: 'medium', inferred: 'The label asks for a short answer.' };
  return PROSE.test(prompt)
    ? { status: 'fail', confidence: 'medium', inferred: 'The label invites a written answer of unknown length.' }
    : 'untested';
}
