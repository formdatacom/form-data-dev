const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitForm(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  return (!!node.querySelector('[tabindex]:not([tabindex="0"]):not([tabindex="-1"])')) ? "untested" : "na";
}
