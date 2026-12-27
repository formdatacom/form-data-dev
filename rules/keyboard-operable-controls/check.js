const OUTCOME = {"violation-confirmed":"fail","criterion-met":"pass",excluded:"na",insufficient:"untested"};
export function visitElement(node, { fact, isEnglish, plainLabel, caption, radios }) {
  if (fact) return OUTCOME[fact];
  return (node.matches("[role=button],[role=checkbox],[role=radio],[role=combobox]") && !node.matches("button,input,select,textarea")) ? "untested" : "na";
}
