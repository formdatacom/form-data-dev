export function visitField(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(node.localName!=='input'||node.type!=='file'||node.matches(':disabled')||!node.name||!node.form)return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (true) ? 'untested' : 'na';
}
