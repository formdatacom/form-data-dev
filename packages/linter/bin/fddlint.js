#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { blocking, evidenceTemplate, formatGithub, formatJson, formatText, rulePolicy, STATUSES } from '../src/index.js';
import { active, defaultRules, digest, lintHtml, loadRules } from '../src/node.js';

const HELP = `FDD Lint: check local HTML against the form-data.dev rules

  fddlint <file.html...> [options]     Lint files. Use - for standard input.
  fddlint evidence <file.html>         Print an evidence file with the open questions.
  fddlint explain <rule id>            Print the test and repair instructions for a rule.
  fddlint digest <file.html>           Print the snapshot digest of a file.

Options
  --evidence <file>     Evidence envelope collected for this exact file. Repeatable.
  --config <file>       fddlint.config.js or JSON. Defaults to fddlint.config.js here.
  --fail-on <list>      Statuses that block: fail (default), review, untested, or none.
  --rule <id>           Run only this rule. Repeatable.
  --rules-dir <dir>     Load rule folders from here. Their check.js files run as code.
  --format <name>       text (default), json or github.
  --unbound-evidence    Accept a bare list of observations. For fixtures only.
  --help

Exit codes
  0  Nothing blocked by policy. Read the report for untested targets.
  1  At least one result is blocked by policy.
  2  The tool could not finish: bad arguments, stale evidence or a detector error.
`;

const read = (path) => readFileSync(path === '-' ? 0 : path, 'utf8');
const fail = (message) => {
  console.error(`fddlint: ${message}`);
  process.exitCode = 2;
};

/** The project's settings. A .js config is code and runs, as with other linters. */
async function loadConfig(path) {
  const file = path ?? (existsSync('fddlint.config.js') ? 'fddlint.config.js' : null);
  if (!file) return {};
  if (!/\.[cm]?js$/.test(file)) return JSON.parse(read(file));
  return (await import(pathToFileURL(resolve(file)).href)).default ?? {};
}

async function main() {
  const { values: o, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      evidence: { type: 'string', multiple: true, default: [] },
      config: { type: 'string' },
      'fail-on': { type: 'string' },
      rule: { type: 'string', multiple: true },
      'rules-dir': { type: 'string' },
      format: { type: 'string', default: 'text' },
      'unbound-evidence': { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
  });
  if (o.help || !positionals.length) {
    console.log(HELP);
    if (!o.help) process.exitCode = 2;
    return;
  }
  const command = ['evidence', 'explain', 'digest'].includes(positionals[0]) ? positionals.shift() : 'lint';
  if (!positionals.length) throw new Error(`"${command}" needs an argument. Run --help for usage.`);
  if (command === 'digest') return console.log(digest(read(positionals[0])));

  const all = o['rules-dir'] ? await loadRules(o['rules-dir']) : await defaultRules();
  if (command === 'explain') {
    const entry = all.find(({ rule }) => rule.id === positionals[0]);
    if (!entry) throw new Error(`Unknown rule ${positionals[0]}.`);
    const { rule, agent } = entry;
    return console.log(`# ${rule.title}\n\nRule: ${rule.id}\n\n${rule.summary}\n\nDecision: ${rule.check.decision}\n\n${agent}`);
  }

  const config = await loadConfig(o.config);
  const policy = rulePolicy(o.rule ?? config.rules, all);
  const rules = active(policy.enabled);

  const failOn = o['fail-on'] ? (o['fail-on'] === 'none' ? [] : o['fail-on'].split(',')) : (config.failOn ?? ['fail']);
  const invalid = failOn.filter((s) => !STATUSES.includes(s));
  if (invalid.length) throw new Error(`Unknown status ${invalid.join(', ')} in the failure policy.`);

  const formats = { text: formatText, json: formatJson, github: formatGithub };
  if (!formats[o.format]) throw new Error(`Unknown format ${o.format}.`);
  if (o.evidence.length && positionals.length > 1) throw new Error('Evidence belongs to one file. Lint files separately.');
  const evidence = o.evidence.flatMap((path) => JSON.parse(read(path)));

  const reports = positionals.map((input) => {
    const report = lintHtml(read(input), {
      input, rules, evidence,
      suppressions: config.suppressions,
      allowUnbound: o['unbound-evidence'],
    });
    for (const r of report.results) if (policy.warnings.has(r.ruleId)) r.level = 'warn';
    if (policy.disabled.length) report.coverage.disabled = policy.disabled;
    return report;
  });
  if (command === 'evidence') return console.log(JSON.stringify(evidenceTemplate(reports[0]), null, 2));

  console.log(formats[o.format](reports));
  if (reports.some((r) => r.diagnostics.some((d) => d.level === 'error'))) fail('a detector failed, so this report is incomplete.');
  else if (reports.some((r) => blocking(r, failOn).length)) process.exitCode = 1;
}

main().catch((error) => fail(error.message));
