export function visitField(field, { fact, isTextEntry, visibleLabel }) {
  if (!isTextEntry(field) || !field.getAttribute('placeholder') || fact === 'decorative') return 'na';
  if (!fact) return visibleLabel(field) ? 'untested' : 'review';
  return fact === 'persistent' ? 'pass' : 'fail';
}
