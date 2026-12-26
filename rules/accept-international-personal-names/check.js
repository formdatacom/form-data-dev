export function visitField(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(!node.matches('input,textarea,select')||node.matches(':disabled')||node.readOnly)return 'na'; if(node.localName!=='input'||node.type!=='text')return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (node.hasAttribute('pattern')&&(['name','given-name','family-name','additional-name'].includes(autofill(node))||(isEnglish(node)&&/^(name|full name|first name|last name|surname)$/i.test(plainLabel(node))))) ? 'untested' : 'na';
}
