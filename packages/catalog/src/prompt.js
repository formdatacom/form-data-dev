// The copyable test-and-fix prompt. Assembled from the contract and agent.md, never written by hand.
const REPLY = 'Finish with a short report: targets checked, status of each one, evidence and where it came from, files changed, and anything still untested.';

export function buildPrompt({ rule, agent, interaction }, project) {
  const c = rule.check;
  const evidence = c.fact
    ? `## Evidence values\n\nThe rule needs one fact per ${c.target.toLowerCase()}, named \`${c.fact}\`.\n\n${Object.entries(c.values).map(([v, d]) => `- \`${v}\`: ${d.means}${d.outcome ? ` Result: ${d.outcome}.` : ' The markup decides the result.'}`).join('\n')}\n- \`not-applicable\`: The rule does not apply to this target. Result: na.\n`
    : '## Evidence values\n\nNone. The markup alone decides this rule.\n';
  return `# ${rule.title}

Rule: ${rule.id}

${rule.summary}

Applies to: ${c.applies}.
Decision: ${c.decision}${rule.exceptions ? `\nExceptions, which are not mistakes:\n${rule.exceptions.map((e) => `- ${e}`).join('\n')}` : ''}
Recommended fix: ${c.fix}
Lesson: ${project.siteUrl}/rules/${rule.id}/

Check this project for the mistake above. Report what you find first. Change code only if I asked you to fix it.
Never submit a live form, place an order or enter real personal data. Give your best judgement from the evidence you have, and say what you observed and what you inferred. If there is not enough to judge, report the target as untested.
Respect \`fddlint-disable-next ${rule.id}\` comments: report those targets as suppressed, not as passing.

${evidence}
${agent.trim()}
${interaction ? `\n## Behaviour scenarios\n\nRun these against a safe copy of the form, with made-up data.\n\n\`\`\`gherkin\n${interaction.feature.trim()}\n\`\`\`\n` : ''}
## Report

${REPLY}
`;
}
