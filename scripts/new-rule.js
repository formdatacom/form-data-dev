// Creates one rule folder. Every TODO has to be replaced before validation passes.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { ROOT, vocabulary } from '@form-data-dev/catalog';

const { values: o, positionals: [slug] } = parseArgs({
  allowPositionals: true,
  options: {
    title: { type: 'string', default: 'TODO Write a direct instruction' },
    target: { type: 'string', default: 'Field' },
    mode: { type: 'string', default: 'context' },
    dir: { type: 'string', default: join(ROOT, 'rules') },
    interaction: { type: 'boolean', default: false },
  },
});
const stop = (message) => { console.error(message); process.exit(1); };
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug || ''))
  stop('Usage: yarn new-rule <slug> [--title "Use an instruction"] [--target Field] [--mode context] [--interaction]\nThe slug uses lowercase words joined by hyphens.');
if (!(o.target in vocabulary.targets)) stop(`Unknown target ${o.target}. Use ${Object.keys(vocabulary.targets).join(', ')}.`);
if (!(o.mode in vocabulary.modes)) stop(`Unknown mode ${o.mode}. Use ${Object.keys(vocabulary.modes).join(', ')}.`);
const dir = join(o.dir, slug);
if (existsSync(dir)) stop(`${dir} already exists.`);

// The slug is the rule ID, so no other rule may have it.
for (const folder of readdirSync(o.dir)) {
  const file = join(o.dir, folder, 'rule.json');
  if (!existsSync(file)) continue;
  const other = JSON.parse(readFileSync(file, 'utf8'));
  if (other.id === slug) stop(`${slug} is already used by ${other.id}.`);
}
const isStatic = o.mode === 'static';
const outcome = (value) => (o.mode === 'manual' ? { outcome: value } : {});

const rule = {
  $schema: '../../spec/schemas/rule.schema.json',
  id: slug, title: o.title,
  summary: 'TODO Describe the problem, then the change, in one or two short sentences.',
  alt: 'TODO Describe what differs between the two examples.',
  priority: 100, impact: 'medium', weight: 3,
  categories: ['Usability'], topic: 'TODO', formTypes: [], keywords: ['TODO'], related: [],
  sources: [{ title: 'TODO', url: 'https://example.com/TODO' }],
  guidance: { type: 'recommendation', note: 'TODO Say what this advice rests on and where it stops.', references: [] },
  exceptions: ['TODO Name a case where the advice does not apply.'],
  check: {
    target: o.target, mode: o.mode, capabilities: [isStatic ? 'markup' : 'owner-context', ...(o.interaction ? ['browser-interaction'] : [])],
    applies: 'TODO Which elements are in scope',
    observe: 'TODO How to find out what is true for one element',
    ...(isStatic ? {} : {
      fact: 'TODO',
      values: {
        mistake: { means: 'TODO', ...outcome('fail') },
        fine: { means: 'TODO', ...outcome('pass') },
        excluded: { means: 'TODO', outcome: 'na' },
      },
    }),
    issue: 'TODO State the confirmed problem.',
    decision: 'TODO Say when to return na, untested, fail, pass and review.',
  },
  verification: Object.fromEntries(['source', 'browser', 'agent'].map((m) => [m, { support: 'partial', note: 'TODO What this method can establish.' }])),
};
const headings = (list) => list.map((h) => `## ${h}\n\nTODO\n`).join('\n');
const fact = (value) => (isStatic || !value ? {} : { TODO: value });
const cases = [
  ['bad', 'mistake', 'fail'], ['good', 'fine', 'pass'], ['exception', 'excluded', 'na'],
  ...(isStatic ? [] : [['unknown', null, 'untested']]),
].map(([name, value, expected]) => ({ file: `tests/${name}.html`, selector: 'TODO', facts: fact(value), expected }));

const files = {
  'rule.json': JSON.stringify(rule, null, 2),
  'guide.md': headings(['Why', 'How to fix it', 'Quick test']),
  'agent.md': headings(['Test', 'Evidence', 'Repair', 'Preserve', 'Verify', 'Escalate']),
  'visual/bad.html': '<form><label for="a">TODO</label><input id="a"></form>',
  'visual/good.html': '<form><label for="a">TODO</label><input id="a"></form>',
  'tests/cases.json': JSON.stringify(cases, null, 2),
  ...Object.fromEntries(cases.map((c) => [c.file, '<form><!-- TODO --></form>'])),
  ...(o.interaction ? {
    'tests/interaction/scenarios.feature': 'Feature: TODO\n\nScenario: TODO\n  Given TODO\n  When TODO\n  Then TODO',
    'tests/interaction/steps.js': "// One Playwright action or assertion for each sentence in scenarios.feature.\nexport default {\n  TODO: async (page) => {},\n};",
    'tests/interaction/good.html': '<form><!-- TODO --></form>',
    'tests/interaction/bad.html': '<form><!-- TODO --></form>',
  } : {}),
  ...(o.mode === 'manual' ? {} : {
    'check.js': `export function visit${o.target}(node${isStatic ? '' : ', { fact }'}) {\n  // TODO Follow the decision in rule.json.\n  ${isStatic ? "return 'na';" : "return fact ? 'review' : 'untested';"}\n}`,
  }),
};
for (const [name, content] of Object.entries(files)) {
  mkdirSync(join(dir, name, '..'), { recursive: true });
  writeFileSync(join(dir, name), content.trimEnd() + '\n');
}
console.log(`Created ${slug} in ${dir}\nReplace every TODO, then run: yarn validate`);
