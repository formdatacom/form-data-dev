export function visitField(field, { fact, description }) {
  if (field.getAttribute('aria-invalid') !== 'true' || fact === 'not-error') return 'na';
  if (!fact) return description(field) ? 'untested' : 'review';
  return fact === 'written' ? 'pass' : 'fail';
}
