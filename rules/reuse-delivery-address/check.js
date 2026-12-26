const legend = (n) => [...n.children].find((c) => c.localName === 'legend')?.textContent ?? '';

export function visitGroup(group, { fact, isTextEntry, form, label, isEnglish }) {
  if (fact === 'distinct') return 'na';
  if (fact) return fact === 'offered' ? 'pass' : 'fail';
  const typed = (n) => [...n.querySelectorAll('input,textarea')].filter(isTextEntry);
  if (typed(group).length < 2) return 'na';
  if (!form || !isEnglish(group) || !/\bbilling\b/i.test(legend(group))) return 'untested';
  const delivery = [...form.querySelectorAll('fieldset')].some(
    (n) => n !== group && /\b(delivery|shipping)\b/i.test(legend(n)) && typed(n).length >= 2,
  );
  const offered = [...form.querySelectorAll('input[type=checkbox],input[type=radio]')].some((n) => /\bsame\b/i.test(label(n)));
  return delivery && !offered
    ? { status: 'fail', confidence: 'medium', inferred: 'Delivery and billing addresses are both typed, with no option to reuse one.' }
    : 'untested';
}
