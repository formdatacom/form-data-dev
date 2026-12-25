export function visitButton(button, { fact, caption, isEnglish }) {
  if (!['submit', 'image'].includes(button.type) || fact === 'next-step') return 'na';
  if (!fact) return 'untested';
  const words = isEnglish(button) ? caption(button).toLowerCase() : '';
  if (['continue', 'next'].includes(words)) return 'fail';
  return ['place order', 'place your order'].includes(words) ? 'pass' : 'review';
}
