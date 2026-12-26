export function visitForm(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(node.localName!=='form')return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (node.querySelectorAll('[aria-invalid=true]').length>=2) ? 'untested' : 'na';
}
