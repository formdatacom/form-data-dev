const passwordLabel = /^(password|current password|new password|confirm password|repeat password)$/i;

export function visitField(node, { fact, plainLabel, autofill, isEnglish }) {
  if (node.localName !== 'input' || !['text', 'password'].includes(node.type) || node.matches(':disabled') || node.readOnly) return 'na';
  if (fact === 'other-or-revealed' || (fact !== 'initial-password' && autofill(node) === 'one-time-code')) return 'na';
  if (node.type === 'password') return 'pass';
  if (fact === 'initial-password') return 'fail';
  const candidate = ['current-password', 'new-password'].includes(autofill(node)) ||
    (isEnglish(node) && passwordLabel.test(plainLabel(node)));
  return candidate ? 'untested' : 'na';
}
