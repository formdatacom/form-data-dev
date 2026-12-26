export function visitField(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(node.localName!=='input'||node.type!=='password'||node.matches(':disabled')||node.readOnly||!node.form||!node.name)return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (node.form.method==='get'||[...node.form.elements].some(e=>e.getAttribute('formmethod')?.toLowerCase()==='get')) ? 'untested' : 'na';
}
