export function visitField(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(node.localName!=='input'||node.type!=='number'||node.matches(':disabled')||node.readOnly)return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (isEnglish(node)&&/^(weight|height|length|distance|temperature|volume)$/i.test(plainLabel(node))) ? 'untested' : 'na';
}
