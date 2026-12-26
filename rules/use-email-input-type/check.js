
const types = new Set(['text', 'email', 'search', 'tel', 'url', 'number', 'password']);
const addressLabel = /^(email|e-mail|email address|e-mail address|your email|work email|work email address|confirm email|confirm email address)$/i;

export function visitField(node, { fact, plainLabel, autofill, isEnglish }) {
  if (node.localName !== 'input' || !types.has(node.type)) return 'na';
  if (fact === 'mixed-or-other') return 'na';
  const name = plainLabel(node);
  const inputmode = node.getAttribute('inputmode')?.toLowerCase();
  if (!fact) {
    // A search box or a password field does not collect an address.
    if (node.type === 'search' || node.type === 'password') return 'na';
    const hint = /e-?mail/i.test(name) || autofill(node) === 'email' || inputmode === 'email';
    // Ask only about fields that hint at email, or whose label we cannot read.
    if (!hint && (node.type === 'email' || isEnglish(node))) return 'na';
  }
  // A nonempty ambiguous label outweighs an autocomplete hint.
  const inferred = (isEnglish(node) && addressLabel.test(name)) || (!name && autofill(node) === 'email');
  if (fact !== 'email-only' && !inferred) return 'untested';
  if (!fact && node.type !== 'email' && inputmode === 'email') return 'untested';
  const status = node.type === 'email' ? 'pass' : 'fail';
  return fact ? status : { status, inferred: 'The field label or autocomplete token indicates email-only input.', confidence: 'medium' };
}
