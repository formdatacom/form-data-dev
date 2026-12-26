const types = new Set(['text', 'number', 'tel', 'search', 'password']);
const identifiers = /^(postal code|zip code|postcode|card number|credit card number|account number|membership number|employee id)$/i;

export function visitField(node, { fact, label, isEnglish }) {
  if (node.localName !== 'input' || !types.has(node.type)) return 'na';
  if (fact === 'quantity-or-other') return 'na';
  const inferred = ['postal-code', 'cc-number'].includes((node.getAttribute('autocomplete') || '').trim().toLowerCase()) ||
    (isEnglish(node) && identifiers.test(label(node)));
  if (fact !== 'identifier' && !inferred) return 'untested';
  const status = node.type === 'number' ? 'fail' : 'pass';
  return fact ? status : { status, inferred: 'Explicit identifier label or autocomplete token.', confidence: 'medium' };
}
