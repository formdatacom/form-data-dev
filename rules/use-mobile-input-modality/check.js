const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitField(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  return (node.localName === "input" && ["text","password","search"].includes(node.type) && isEnglish(node) && /^(six-digit|6-digit) code$/i.test(plainLabel(node)) && !node.hasAttribute("inputmode")) ? "untested" : "na";
}
