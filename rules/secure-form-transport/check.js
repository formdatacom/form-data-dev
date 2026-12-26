const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitForm(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  return (!!node.querySelector("input[type=password]") && /^http:\/\//i.test(node.getAttribute("action") || "")) ? "untested" : "na";
}
