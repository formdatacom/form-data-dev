// The copyable test-and-fix prompt. Assembled from the contract and agent.md, never written by hand.
const REPLY = 'Finish with a short report: targets checked, status of each one, evidence and where it came from, files changed, and anything still untested.';

export function buildPrompt({ rule, agent }, project) {
  const c = rule.check;
  const evidence = c.fact
    ? `## Evidence values\n\nThe rule needs one fact per ${c.target.toLowerCase()}, named \`${c.fact}\`.\n\n${Object.entries(c.values).map(([v, d]) => `- \`${v}\`: ${d.means}${d.outcome ? ` Result: ${d.outcome}.` : ' The markup decides the result.'}`).join('\n')}\n- \`not-applicable\`: The rule does not apply to this target. Result: na.\n`
    : '## Evidence values\n\nNone. The markup alone decides this rule.\n';
  return `# ${rule.id}: ${rule.title}

${rule.summary}

Applies to: ${c.applies}.
Decision: ${c.decision}
Lesson: ${project.siteUrl}/rules/${rule.slug}/

Check this project for the mistake above. Report what you find first. Change code only if I asked you to fix it.
Never submit a live form, place an order or enter real personal data. If you cannot get the evidence, report the target as untested instead of guessing.

${evidence}
${agent.trim()}

## Report

${REPLY}
`;
}
