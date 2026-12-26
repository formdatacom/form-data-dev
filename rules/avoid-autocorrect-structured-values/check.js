const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitField(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  return (isEnglish(node) && /^case-sensitive username$/i.test(plainLabel(node))) ? "untested" : "na";
}
