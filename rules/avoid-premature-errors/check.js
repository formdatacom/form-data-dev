export function visitField(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(!node.matches('input,textarea,select')||node.matches(':disabled')||node.readOnly)return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (node.type==='email'&&node.getAttribute('aria-invalid')==='true') ? 'untested' : 'na';
}
