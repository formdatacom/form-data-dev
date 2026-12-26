export function visitField(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(node.localName!=='input'||!['text','tel'].includes(node.type)||node.matches(':disabled')||node.readOnly)return 'na'; if(!fact&&(node.type==='tel'||node.inputMode==='tel'))return 'pass';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (node.type==='text'&&(autofill(node)==='tel'||autofill(node).startsWith('tel-')||(isEnglish(node)&&/^(phone|phone number|telephone|telephone number|mobile number)$/i.test(plainLabel(node))))) ? 'untested' : 'na';
}
