export function visitField(field, { fact, isTextEntry, visibleLabel }) {
  if (!isTextEntry(field) || !field.getAttribute('placeholder') || fact === 'decorative') return 'na';
  if (!fact)
    return visibleLabel(field)
      ? 'untested'
      : { status: 'fail', confidence: 'medium', inferred: 'The markup has no visible label, so the placeholder is the only question.' };
  return fact === 'persistent' ? 'pass' : 'fail';
}
