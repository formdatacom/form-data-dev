const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitField(node, { fact, isEnglish, plainLabel }) {
  if (fact) return OUTCOME[fact];
  if (!isEnglish(node)) return "na";
  const label = plainLabel(node);
  const token = (node.getAttribute("autocomplete") || "").trim().toLowerCase();
  const offName = token === "off" && /^your (given|first|family|last) name$/i.test(label);
  const missingContact = !token && /^(your (full |first |last |given |family )?name|your (email|email address|phone|phone number|telephone|telephone number)|what.s your email\??|phone number|company name)$/i.test(label);
  return offName || missingContact ? "untested" : "na";
}
