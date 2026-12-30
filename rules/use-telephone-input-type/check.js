export function visitField(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(node.localName!=='input'||!['text','tel'].includes(node.type)||node.matches(':disabled')||node.readOnly)return 'na'; if(!fact&&(node.type==='tel'||node.inputMode==='tel'))return 'pass';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  // aria-labelledby can join the label with a format hint, so also match the first referenced text alone.
  const first = (node.getAttribute('aria-labelledby') || '').trim().split(/\s+/)[0];
  const lead = (first && node.ownerDocument.getElementById(first)?.textContent || '')
    .replace(/\s+/g, ' ').trim().replace(/(\s*(\*|\(required\)|:))+$/i, '');
  const phoneName = /^(phone|phone number|telephone|telephone number|mobile number)$/i;
  return (node.type==='text'&&(autofill(node)==='tel'||autofill(node).startsWith('tel-')||(isEnglish(node)&&[plainLabel(node),lead].some((name)=>phoneName.test(name))))) ? 'untested' : 'na';
}
