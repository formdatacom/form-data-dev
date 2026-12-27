const OUTCOME = { "confirmed-violation": "fail", "confirmed-satisfied": "pass", excluded: "na", insufficient: "untested" };
export function visitElement(node, { fact }) {
  if (fact) return OUTCOME[fact];
  return (node.matches("[role=switch],[role=checkbox],[role=radio],[role=slider]") && !node.matches("input")) ? "untested" : "na";
}
