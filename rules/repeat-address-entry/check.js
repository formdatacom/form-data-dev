export function visitGroup(group, { fact, isTextEntry }) {
  if (fact === 'distinct') return 'na';
  if (fact) return fact === 'offered' ? 'pass' : 'fail';
  const typed = [...group.querySelectorAll('input,textarea')].filter(isTextEntry);
  return typed.length < 2 ? 'na' : 'untested';
}
