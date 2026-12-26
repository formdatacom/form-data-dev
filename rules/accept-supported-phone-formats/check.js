export function visitField(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(!node.matches('input,textarea,select')||node.matches(':disabled')||node.readOnly)return 'na'; if(node.localName!=='input'||!['tel','text'].includes(node.type))return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (node.hasAttribute('pattern')&&(node.type==='tel'||autofill(node)==='tel'||(isEnglish(node)&&/^(phone|phone number|telephone|telephone number)$/i.test(plainLabel(node))))) ? 'untested' : 'na';
}
