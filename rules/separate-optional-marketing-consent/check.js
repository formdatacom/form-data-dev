const marketing = /\b(?:newsletter|marketing emails?|promotional emails?|promotional messages?)\b/i;

export function visitField(node, { fact, plainLabel, isEnglish }) {
  if (node.localName !== 'input' || node.type !== 'checkbox' || node.matches(':disabled')) return 'na';
  if (fact === 'subscription-or-other') return 'na';
  if (fact === 'optional-marketing') return node.required ? 'fail' : 'pass';
  return node.required && isEnglish(node) && marketing.test(plainLabel(node)) ? 'untested' : 'na';
}
