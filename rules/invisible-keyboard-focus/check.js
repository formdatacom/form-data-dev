const OUTCOME = { identical: 'fail', changed: 'review', 'clear-indicator': 'pass', unreachable: 'na' };

export function visitField(field, { fact }) {
  if (field.matches(':disabled') || field.tabIndex < 0) return 'na';
  return fact ? OUTCOME[fact] : 'untested';
}
