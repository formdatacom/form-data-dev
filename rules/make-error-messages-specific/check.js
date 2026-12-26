const GENERIC = /^(invalid( code| value)?|error)[.!]?$/i;
const LIMITS = ['minlength', 'maxlength', 'min', 'max'];

export function visitField(field, { fact, descriptions, isEnglish }) {
  if (field.getAttribute('aria-invalid') !== 'true' || fact === 'sensitive') return 'na';
  const messages = descriptions(field);
  const limits = LIMITS.map((a) => field.getAttribute(a)).filter(Boolean);
  if (isEnglish(field) && messages.some((m) => GENERIC.test(m))) {
    if (messages.length > 1) return 'review';
    if (fact) return 'fail';
    // A declared limit is a correction the message could have given.
    return limits.length && field.type !== 'password'
      ? { status: 'fail', confidence: 'medium', inferred: 'The field declares a limit that the generic message leaves out.' }
      : 'review';
  }
  const statesLimit = messages.some(
    (m) => m.split(' ').length >= 3 && limits.some((limit) => (m.match(/\d+(\.\d+)?/g) || []).includes(limit)),
  );
  return fact && statesLimit ? 'pass' : 'untested';
}
