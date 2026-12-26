const details = new Set(('name honorific-prefix given-name additional-name family-name honorific-suffix nickname username new-password current-password one-time-code organization-title organization street-address address-line1 address-line2 address-line3 address-level4 address-level3 address-level2 address-level1 country country-name postal-code cc-name cc-given-name cc-additional-name cc-family-name cc-number cc-exp cc-exp-month cc-exp-year cc-csc cc-type transaction-currency transaction-amount language bday bday-day bday-month bday-year sex url photo').split(' '));
const contact = new Set(('tel tel-country-code tel-national tel-area-code tel-local tel-local-prefix tel-local-suffix tel-extension email impp').split(' '));
export function visitField(node) {
  if (!node.hasAttribute('autocomplete') || node.matches(':disabled') || node.readOnly) return 'na';
  const raw = node.getAttribute('autocomplete').replace(/^[\t\n\f\r ]+|[\t\n\f\r ]+$/g, '').toLowerCase();
  if (!raw) return 'fail';
  const t = raw.split(/[\t\n\f\r ]+/);
  if (t.includes('webauthn') && node.localName === 'select') return 'fail';
  if (t.length === 1 && ['on', 'off'].includes(t[0])) return 'pass';
  if (t[0]?.startsWith('section-')) t.shift();
  if (['shipping','billing'].includes(t[0])) t.shift();
  const qualified = ['home','work','mobile','fax','pager'].includes(t[0]);
  if (qualified) t.shift();
  // The optional trailing webauthn token also has a standalone variant.
  if (!qualified && t.length === 1 && t[0] === 'webauthn' && raw === 'webauthn') return 'pass';
  if (t.length > 1 && t.at(-1) === 'webauthn') t.pop();
  if (t.length !== 1) return 'fail';
  return (contact.has(t[0]) || (!qualified && details.has(t[0]))) ? 'pass' : 'fail';
}
