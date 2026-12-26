export function visitField(node, { fact, autofill }) {
  if (node.localName !== 'input' || node.matches(':disabled') || node.readOnly) return 'na';
  const purpose = autofill(node);
  if (purpose === 'one-time-code' && node.maxLength === 1) return 'na';
  const password = node.type === 'password' ||
    (node.type === 'text' && ['current-password', 'new-password'].includes(purpose));
  const code = purpose === 'one-time-code' && ['text', 'tel', 'number', 'password'].includes(node.type);
  if (!password && !code) return 'na';
  if (fact === 'blocked-or-truncated') return 'fail';
  if (fact === 'accepted') return 'pass';
  if (fact === 'out-of-scope') return 'na';
  return 'untested';
}
