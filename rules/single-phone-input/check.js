const OUTCOME = { "confirmed-violation": "fail", "confirmed-satisfied": "pass", excluded: "na", insufficient: "untested" };
export function visitForm(node, { fact }) {
  if (fact) return OUTCOME[fact];
  return (!!node.querySelector("input[autocomplete$=tel-area-code]") && !!node.querySelector("input[autocomplete$=tel-local]")) ? "untested" : "na";
}
