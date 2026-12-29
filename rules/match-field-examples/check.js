const outcomes = { violation: "fail", satisfied: "pass", excluded: "na", insufficient: "untested" };
export function visitField(node, { fact, plainLabel, isEnglish }) {
  if (fact) return outcomes[fact];
  const personalName = /^(your (full |given |first |family |last )?name|(full|given|first|family|last) name)$/i.test(plainLabel(node));
  const projectExample = /\b(redesign|development|migration|project|website)\b/i.test(node.getAttribute("placeholder") || "");
  return isEnglish(node) && personalName && projectExample ? "untested" : "na";
}
