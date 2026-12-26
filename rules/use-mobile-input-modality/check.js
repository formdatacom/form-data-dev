const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitField(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  return (isEnglish(node) && /^(six-digit|6-digit) code$/i.test(plainLabel(node)) && !node.hasAttribute("inputmode")) ? "untested" : "na";
}
