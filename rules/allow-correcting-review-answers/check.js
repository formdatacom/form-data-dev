const OUTCOME = { "confirmed-violation": "fail", "confirmed-satisfied": "pass", excluded: "na", insufficient: "untested" };
export function visitForm(node, { fact }) {
  if (fact) return OUTCOME[fact];
  return (false) ? "untested" : "na";
}
