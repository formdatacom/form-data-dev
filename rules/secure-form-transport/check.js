const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
const plainHttp = (url) => /^\s*http:\/\//i.test(url || "");
export function visitForm(node, { fact }) {
  if (fact) return OUTCOME[fact];
  const destinations = [node.getAttribute("action"), ...[...node.querySelectorAll("[formaction]")].map((n) => n.getAttribute("formaction"))];
  return node.querySelector("input[type=password]") && destinations.some(plainHttp) ? "untested" : "na";
}
