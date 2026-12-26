export function visitButton(button, { fact, caption, form, isEnglish }) {
  if (!['submit', 'image'].includes(button.type) || fact === 'next-step') return 'na';
  const words = isEnglish(button) ? caption(button).toLowerCase() : '';
  if (!fact)
    // Card fields suggest, but do not prove, that this button pays.
    return ['continue', 'next'].includes(words) && form?.querySelector('[autocomplete^="cc-"]')
      ? { status: 'review', confidence: 'low', inferred: 'The form asks for card details, so this button may take payment.' }
      : 'untested';
  if (['continue', 'next'].includes(words)) return 'fail';
  return ['place order', 'place your order'].includes(words) ? 'pass' : 'review';
}
