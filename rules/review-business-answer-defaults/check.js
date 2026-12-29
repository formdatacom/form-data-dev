const outcomes = { violation: "fail", satisfied: "pass", excluded: "na", insufficient: "untested" };
export function visitForm(_node, { fact }) {
  if (fact) return outcomes[fact];
  return "na";
}
