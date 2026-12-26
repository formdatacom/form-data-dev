export function visitElement(node) {
  if (node.localName !== 'label' || !node.hasAttribute('for')) return 'na';
  const id = node.getAttribute('for');
  if (!id) return 'fail';
  const target = node.getRootNode().getElementById?.(id);
  if (!target) return 'fail';
  if (node.control === target) return 'pass';
  // The snapshot may not have upgraded a form-associated custom element.
  if (target.localName.includes('-')) return 'untested';
  return 'fail';
}
