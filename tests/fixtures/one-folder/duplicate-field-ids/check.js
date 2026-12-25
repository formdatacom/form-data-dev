export function visitField(field) {
  if (!field.id) return 'na';
  const twins = [...field.ownerDocument.querySelectorAll('[id]')].filter((n) => n.id === field.id);
  return twins.length > 1 ? 'fail' : 'pass';
}
