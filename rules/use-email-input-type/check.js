const types = new Set(['text', 'email', 'search', 'tel', 'url', 'number', 'password']);
const addressLabel = /^(email|e-mail|email address|e-mail address|your email|work email|work email address|confirm email|confirm email address)$/i;

export function visitField(node, { fact, label, isEnglish }) {
  if (node.localName !== 'input' || !types.has(node.type)) return 'na';
  if (fact === 'mixed-or-other') return 'na';
  const name = label(node);
  // A nonempty ambiguous label outweighs an autocomplete hint.
  const inferred = (isEnglish(node) && addressLabel.test(name)) ||
    (!name && (node.getAttribute('autocomplete') || '').trim().toLowerCase() === 'email');
  if (fact !== 'email-only' && !inferred) return 'untested';
  if (!fact && node.type !== 'email' && node.getAttribute('inputmode')?.toLowerCase() === 'email') return 'untested';
  const status = node.type === 'email' ? 'pass' : 'fail';
  return fact ? status : { status, inferred: 'The field label or autocomplete token indicates email-only input.', confidence: 'medium' };
}
