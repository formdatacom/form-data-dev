export function visitButton(node, { fact, plainLabel, autofill, isEnglish, label, radios }) {
  function captionFor(n){return n.localName==='button'?n.textContent.trim():n.getAttribute('value');} if(node.matches(':disabled'))return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  return (!!captionFor(node)&&!!(node.getAttribute('aria-label')||node.getAttribute('aria-labelledby'))) ? 'untested' : 'na';
}
