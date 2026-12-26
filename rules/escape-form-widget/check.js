const OUTCOME = { "confirmed-violation": "fail", "confirmed-satisfied": "pass", excluded: "na", insufficient: "untested" };
export function visitElement(node, { fact }) {
  if (fact) return OUTCOME[fact];
  return (node.matches("[role=dialog],[role=combobox]") && !node.matches("input,select,textarea") && node.closest("form") !== null) ? "untested" : "na";
}
