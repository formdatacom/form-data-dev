export function visitGroup(group, { fact, radios }) {
  const items = radios(group);
  if (items.length < 2 || fact === 'saved' || fact === 'meaningful-default') return 'na';
  if (!fact || !items.every((x) => x.name && x.name === items[0].name)) return 'untested';
  return items.some((x) => x.checked) ? 'fail' : 'pass';
}
