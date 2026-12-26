export function visitGroup(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  if(radios(node).length<2)return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (!label(node)) ? 'untested' : 'na';
}
