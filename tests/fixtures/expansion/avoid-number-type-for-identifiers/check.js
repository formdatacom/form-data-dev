export function visitField(field, { fact }) {
  if (field.localName !== 'input' || fact === 'quantity') return 'na';
  if (field.type === 'number') return fact === 'identifier' ? 'fail' : 'untested';
  return fact === 'identifier' ? 'pass' : 'na';
}
