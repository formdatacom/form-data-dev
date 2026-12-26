export function visitField(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(node.matches(':disabled')||node.readOnly||node.closest('[hidden]'))return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (!label(node)&&!node.getAttribute('title')&&!node.getAttribute('placeholder')) ? 'untested' : 'na';
}
