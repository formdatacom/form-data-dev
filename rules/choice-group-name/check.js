export function visitGroup(node, { fact, implicit, label, radios }) {
  if(radios(node).length<2)return 'na';
  if (fact === 'violation') return 'fail';
  if (fact === 'compliant') return 'pass';
  if (fact === 'excluded') return 'na';
  if (!implicit) return label(node) ? 'na' : 'untested';
  // Without a group element the node is the first radio, so its label names one option, not the question.
  // Only text that every radio refers to can stand for the shared question.
  const refs = radios(node).map((radio) => ['aria-labelledby', 'aria-describedby']
    .flatMap((name) => (radio.getAttribute(name) || '').split(/\s+/).filter(Boolean)));
  if (refs[0].some((id) => refs.every((list) => list.includes(id)))) return 'na';
  return { status: 'fail', confidence: 'medium', inferred: 'These radios share a name but sit outside any fieldset or radiogroup, so the question is not tied to them.' };
}
