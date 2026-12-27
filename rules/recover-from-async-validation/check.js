const OUTCOME = { "confirmed-violation": "fail", "confirmed-satisfied": "pass", excluded: "na", insufficient: "untested" };
export function visitField(node, { fact }) {
  if (fact) return OUTCOME[fact];
  return (false) ? "untested" : "na";
}
