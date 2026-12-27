const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitForm(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  const captions = Array.from(node.querySelectorAll("button"), caption);
  return (isEnglish(node) && !captions.some(c=>/\bguest\b/i.test(c)) && captions.some(c=>/checkout|to buy/i.test(c)) && !!node.querySelector("input[type=password]")) ? "untested" : "na";
}
