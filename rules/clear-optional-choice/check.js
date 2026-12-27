const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitGroup(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  return (isEnglish(node) && /\boptional\b/i.test(plainLabel(node)) && radios(node).length>1 && !radios(node).some(r=>/^(none|no preference|no answer|prefer not to (say|answer))$/i.test(plainLabel(r)))) ? "untested" : "na";
}
