
const types = new Set(['text', 'number', 'tel', 'search', 'password']);
const identifiers = /^(postal code|zip code|postcode|card number|credit card number|account number|membership number|employee id)$/i;

export function visitField(node, { fact, plainLabel, autofill, isEnglish }) {
  if (node.localName !== 'input' || !types.has(node.type)) return 'na';
  if (fact === 'quantity-or-other') return 'na';
  const inferred = ['postal-code', 'cc-number'].includes(autofill(node)) ||
    (isEnglish(node) && identifiers.test(plainLabel(node)));
  // Only a number input can be wrong here, so there is nothing to ask about the others.
  if (fact !== 'identifier' && !inferred) return node.type === 'number' ? 'untested' : 'na';
  const status = node.type === 'number' ? 'fail' : 'pass';
  return fact ? status : { status, inferred: 'Explicit identifier label or autocomplete token.', confidence: 'medium' };
}
