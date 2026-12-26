// The small part of Gherkin that rule scenarios use, and a runner for them on a Playwright page.
const HEADER = /^(Feature|Scenario):\s*(.+)$/;
const STEP = /^(Given|When|Then|And|But)\s+(.+)$/;

/** @returns {{name: string, scenarios: {name: string, steps: {keyword: string, kind: string, text: string}[]}[]}} */
export function parseFeature(source) {
  const feature = { name: '', scenarios: [] };
  source.split('\n').forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const fail = (why) => { throw new Error(`Line ${i + 1}: ${why}`); };
    const header = HEADER.exec(line);
    if (header?.[1] === 'Feature') return void (feature.name = header[2]);
    if (header) return void feature.scenarios.push({ name: header[2], steps: [] });
    const step = STEP.exec(line);
    const scenario = feature.scenarios.at(-1);
    if (!step) {
      // Free text may describe the feature, before the first scenario.
      if (!scenario) return;
      fail('Use Given, When, Then, And or But.');
    }
    if (!scenario) fail('A step needs a Scenario above it.');
    const kind = /And|But/.test(step[1]) ? scenario.steps.at(-1)?.kind : step[1];
    if (!kind) fail('Start a scenario with Given, When or Then.');
    scenario.steps.push({ keyword: step[1], kind, text: step[2] });
  });
  if (!feature.scenarios.length) throw new Error('Add at least one Scenario.');
  for (const s of feature.scenarios)
    if (!s.steps.some((t) => t.kind === 'Then')) throw new Error(`Scenario "${s.name}" needs a Then step.`);
  return feature;
}

export const stepTexts = (feature) => [...new Set(feature.scenarios.flatMap((s) => s.steps.map((t) => t.text)))];

/**
 * Run one scenario on a page that holds the form. The steps map each sentence to a Playwright action.
 * @returns {Promise<null | {step: string, kind: string, message: string}>} null when every step passed.
 */
export async function runScenario(page, scenario, steps) {
  for (const { keyword, kind, text } of scenario.steps) {
    try {
      await steps[text](page);
    } catch (error) {
      return { step: `${keyword} ${text}`, kind, message: error.message };
    }
  }
  return null;
}
