const GENERIC = /^(invalid( code| value)?|error)[.!]?$/i;

export function visitField(field, { fact, descriptions, isEnglish }) {
  if (field.getAttribute('aria-invalid') !== 'true' || fact === 'sensitive') return 'na';
  const messages = descriptions(field);
  if (isEnglish(field) && messages.some((m) => GENERIC.test(m)))
    return fact && messages.length === 1 ? 'fail' : 'review';
  const limits = ['minlength', 'maxlength', 'min', 'max'].map((a) => field.getAttribute(a)).filter(Boolean);
  const statesLimit = messages.some(
    (m) => m.split(' ').length >= 3 && limits.some((limit) => (m.match(/\d+(\.\d+)?/g) || []).includes(limit)),
  );
  return fact && statesLimit ? 'pass' : 'untested';
}
