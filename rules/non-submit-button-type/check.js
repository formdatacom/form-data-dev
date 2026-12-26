export function visitButton(node, { fact, caption, isEnglish }) {
  if (node.localName !== 'button' || !node.form || node.type === 'reset') return 'na';
  if (fact === 'submit-or-other') return 'na';
  const inferred = isEnglish(node) && /^(show password|hide password)$/i.test(caption(node));
  if (fact !== 'helper' && !inferred) return 'untested';
  const status = node.type === 'button' ? 'pass' : 'fail';
  return fact ? status : { status, inferred: 'The password visibility caption indicates a helper action.', confidence: 'medium' };
}
