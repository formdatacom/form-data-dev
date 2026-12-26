
const sends = /^(send|submit|sign (in|up)|log ?in|register|save|pay|place (your )?order|subscribe|search|book|create (an )?account)\b/i;

export function visitButton(node, { fact, caption, label, isEnglish }) {
  if (node.localName !== 'button' || !node.form || node.type === 'reset') return 'na';
  if (fact === 'submit-or-other') return 'na';
  const name = caption(node) || label(node);
  const inferred = isEnglish(node) && /^(show password|hide password)$/i.test(name);
  if (fact !== 'helper' && !inferred) {
    // A button that already cannot submit, or plainly sends the form, needs no question.
    if (node.type === 'button' || (isEnglish(node) && sends.test(name))) return 'na';
    return 'untested';
  }
  const status = node.type === 'button' ? 'pass' : 'fail';
  return fact ? status : { status, inferred: 'The password visibility caption indicates a helper action.', confidence: 'medium' };
}
