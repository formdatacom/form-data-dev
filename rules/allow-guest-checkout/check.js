const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitForm(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  return (isEnglish(node) && Array.from(node.querySelectorAll("button")).some(n=>/checkout|to buy/i.test(caption(n))) && !!node.querySelector("input[type=password]")) ? "untested" : "na";
}
