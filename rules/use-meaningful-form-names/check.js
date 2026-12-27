const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitForm(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  return (node.ownerDocument.querySelectorAll("form").length>1 && !node.getAttribute("aria-label") && !node.getAttribute("aria-labelledby") && !node.getAttribute("title")) ? "untested" : "na";
}
