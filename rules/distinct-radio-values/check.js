export function visitGroup(node, { choices, fact }) {
  const members = choices(node);
  if (members.some((n) => n.type !== 'radio')) return 'na';
  const radios = members.filter((n) => !n.matches(':disabled'));
  if (radios.length < 2) return 'na';
  const { name, form } = radios[0];
  if (!name || !form || radios.some((n) => n.name !== name || n.form !== form)) return 'na';
  if (fact === 'equivalent-or-mapped') return 'na';
  if (new Set(radios.map((n) => n.value)).size === radios.length) return 'pass';
  return fact === 'native-distinct' ? 'fail' : 'untested';
}
