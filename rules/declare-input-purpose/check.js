const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitField(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  return (node.hasAttribute("autocomplete") && node.getAttribute("autocomplete").trim().toLowerCase() === "off" && isEnglish(node) && /^your (given|first|family|last) name$/i.test(plainLabel(node))) ? "untested" : "na";
}
