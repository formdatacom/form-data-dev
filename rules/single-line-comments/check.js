export function visitField(field, { fact, isText, label, isEnglish }) {
  if (!isText(field) || fact === 'short') return 'na';
  if (field.localName === 'textarea') return 'pass';
  if (fact === 'long') return 'fail';
  const prompt = isEnglish(field) ? label(field) : '';
  const invitesProse = /\b(instructions|comments|feedback|description|message)\b/i.test(prompt);
  return invitesProse && !/\b(short|subject|code)\b/i.test(prompt) ? 'review' : 'untested';
}
