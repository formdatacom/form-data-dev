const floating = /^-?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)(?:[eE][+-]?[0-9]+)?$/;

function bound(node, attribute) {
  const raw = node.getAttribute(attribute);
  if (raw === null || !floating.test(raw)) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function visitField(node) {
  if (node.localName !== 'input' || node.type !== 'number' || node.matches(':disabled') || node.readOnly) return 'na';
  const min = bound(node, 'min');
  const max = bound(node, 'max');
  if (min === null || max === null) return 'na';
  return min > max ? 'fail' : 'pass';
}
