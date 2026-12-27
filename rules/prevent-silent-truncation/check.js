const OUTCOME = { "confirmed-violation": "fail", "confirmed-satisfied": "pass", excluded: "na", insufficient: "untested" };
export function visitField(node, { fact }) {
  if (fact) return OUTCOME[fact];
  return (node.localName === "textarea" && node.hasAttribute("maxlength") && !node.hasAttribute("aria-describedby")) ? "untested" : "na";
}
