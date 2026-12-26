// Public resources for extensions, scanners and agents. All of them come from the rule folders.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { schemaErrors } from './load.js';
import { readJson, ROOT, vocabulary } from './project.js';

/** Bumped only when a consumer written for the old shape would misread the new one. */
export const SCHEMA_VERSION = 1;
const stringify = (data) => JSON.stringify(data, null, 2) + '\n';

/** The reference linter is listed by the same schema as everyone else. Its coverage is read from the rules. */
function reference(entries, project) {
  return {
    id: 'fdd-lint',
    name: 'FDD Lint',
    url: project.repositoryUrl ?? project.siteUrl,
    description: 'The reference command-line linter. It checks local HTML, takes supplied evidence and supports suppressions.',
    license: 'MIT',
    pricing: 'free',
    integration: 'conformant',
    verification: 'self-declared',
    evidence: { url: `${project.siteUrl}/reference-report.json`, note: 'Result for every published conformance case.' },
    availability: 'Run it from a checkout of the repository. It is not published to a package registry.',
    rules: entries.filter((e) => e.detector).map(({ rule }) => {
      const { support } = rule.verification.source.support === 'none' ? rule.verification.browser : rule.verification.source;
      return { id: rule.id, support };
    }),
    updated: project.referenceUpdated,
  };
}

/** Listed tools, in name order. No tool is ranked, the reference one included. */
export function loadTools({ toolsDir = join(ROOT, 'tools'), entries, project }) {
  const known = new Set(entries.map((e) => e.rule.id));
  const listed = existsSync(toolsDir) ? readdirSync(toolsDir).filter((f) => f.endsWith('.json')) : [];
  const tools = [reference(entries, project), ...listed.map((file) => {
    const tool = readJson(join(toolsDir, file));
    const [problem] = schemaErrors('tool', tool);
    if (problem) throw new Error(`tools/${file} ${problem.field} ${problem.message}`);
    if (`${tool.id}.json` !== file) throw new Error(`tools/${file}: the file name must match the id.`);
    for (const { id } of tool.rules) if (!known.has(id)) throw new Error(`tools/${file}: unknown or retired rule ${id}.`);
    return tool;
  })];
  return tools.sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

/** Rules for one method. Downloading a rule does not give a consumer the logic to check it. */
function forMethod(method, entries, rules) {
  return entries.filter((e) => e.rule.status !== 'deprecated' && e.rule.verification[method].support !== 'none').map((e) => {
    const r = rules.find((x) => x.id === e.rule.id);
    const { target, mode, capabilities, applies, observe, issue, fix, procedure, decision, fact, evidence } = r.check;
    return {
      id: r.id, title: r.title, summary: r.summary, url: r.url,
      authority: r.guidance.type, impact: r.impact, weight: r.weight,
      ...(r.exceptions ? { exceptions: r.exceptions } : {}),
      ...(r.scenarios && method !== 'source' ? { scenarios: r.scenarios } : {}),
      check: { target, mode, capabilities, applies, observe, issue, fix, procedure, decision, ...(fact ? { fact, values: evidence } : {}) },
      support: r.verification[method],
      // There is no declarative check format yet. A detector is code that ships with a tool.
      referenceDetector: e.detector ? 'fddlint' : null,
      ...(method === 'agent' ? { instructions: r.agent, prompt: r.prompt } : {}),
    };
  });
}

export function apiFiles({ catalog, entries, pack, tools, revision, project, schemas }) {
  const head = { schemaVersion: SCHEMA_VERSION, revision, license: 'MIT' };
  const methods = { dom: 'browser', source: 'source', agent: 'agent' };
  const files = new Map([
    ['api/catalog.json', stringify({ ...head, ...catalog })],
    ...Object.entries(methods).map(([name, method]) => [`api/rules/${name}.json`, stringify({ ...head, method, rules: forMethod(method, entries, catalog.rules) })]),
    ['api/conformance.json', stringify(pack)],
    ['api/tools.json', stringify({ ...head, tools })],
  ]);
  files.set('api/manifest.json', stringify({
    ...head,
    ruleCount: entries.filter((e) => e.rule.status !== 'deprecated').length,
    artifacts: [...files].map(([path, body]) => ({ url: `${project.siteUrl}/${path}`, sha256: createHash('sha256').update(body).digest('hex') })),
    schemas: schemas.map((f) => `${project.siteUrl}/schemas/${f}`),
    capabilities: vocabulary.capabilities,
    methods: vocabulary.methods,
    declarativeChecks: false,
  }));
  return files;
}
