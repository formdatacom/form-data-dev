// Discovers rule folders and checks everything a maintainer would otherwise check by hand.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import Ajv from 'ajv';
import { KINDS } from '@form-data-dev/linter';
import { loadRules, parseHtml } from '@form-data-dev/linter/node';
import { runCases } from './conformance.js';
import { sections } from './markdown.js';
import { parseFeature, stepTexts } from './scenarios.js';
import { readJson, ROOT, vocabulary } from './project.js';
import { visualProblems } from './visual.js';

const ajv = new Ajv({ allErrors: true, strict: false });
const schemas = {};
export function validator(name) {
  return (schemas[name] ??= ajv.compile(readJson(join(ROOT, `spec/schemas/${name}.schema.json`))));
}
export const schemaErrors = (name, data) => {
  const validate = validator(name);
  if (validate(data)) return [];
  return validate.errors
    .filter((e) => e.keyword !== 'if')
    .map((e) => ({
      field: e.instancePath || '/',
      message: `${e.message}${e.params.additionalProperty ? ` (${e.params.additionalProperty})` : ''}${e.params.allowedValues ? `: ${e.params.allowedValues.join(', ')}` : ''}`,
    }));
};

const GUIDE = ['Why', 'How to fix it', 'Quick test'];
/** Scenarios for behaviour. The feature can stand alone; the other three make it executable and come together. */
const FEATURE = 'tests/interaction/scenarios.feature';
const RUNNABLE = ['tests/interaction/steps.js', 'tests/interaction/good.html', 'tests/interaction/bad.html'];
const AGENT = ['Test', 'Evidence', 'Repair', 'Preserve', 'Verify', 'Escalate'];
/** Only needed when there is something to record beyond the values in rule.json. */
const OPTIONAL = ['Evidence'];
/** The fix is shown in one line by linters and prompts. */
const FIX_LENGTH = 200;
const REQUIRED = ['rule.json', 'guide.md', 'agent.md', 'tests/cases.json', 'visual/bad.html', 'visual/good.html'];

const walk = (dir, base = dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name), base) : [relative(base, join(dir, e.name)).replaceAll('\\', '/')],
  );

function fixtureProblems(html, { scripted = false } = {}) {
  const out = [];
  const page = parseHtml(html);
  for (const n of page.document.querySelectorAll('*')) {
    if (/^(script|link|object|embed|base)$/.test(n.localName) && !(scripted && n.localName === 'script' && !n.hasAttribute('src'))) out.push(`<${n.localName}> is not allowed in a fixture.`);
    for (const a of n.attributes) {
      if (!scripted && a.name.startsWith('on')) out.push(`Inline handler ${a.name} is not allowed in a fixture.`);
      if (/^(src|href|action|formaction|srcset|poster|data)$/.test(a.name) && !/^(#|about:|data:text\/html)/.test(a.value) && a.value)
        out.push(`${a.name}="${a.value}" points outside the fixture.`);
    }
  }
  if (/url\(|@import/i.test(html)) out.push('CSS in a fixture cannot load resources.');
  page.close();
  return out;
}

function interactionProblems({ rule, dir, interaction }) {
  const present = RUNNABLE.filter((f) => existsSync(join(dir, f)));
  if (!interaction) return present.map((f) => [f, '', `Add ${FEATURE} beside it.`]);
  const out = [];
  if (!rule.check.capabilities.includes('browser-interaction'))
    out.push(['rule.json', '/check/capabilities', 'A rule with scenarios needs browser-interaction.']);
  if (present.length && present.length < RUNNABLE.length)
    for (const f of RUNNABLE.filter((f) => !present.includes(f))) out.push([f, '', 'Required to run the scenarios.']);
  try {
    const texts = stepTexts(parseFeature(interaction.feature));
    if (interaction.steps)
      for (const text of texts) if (typeof interaction.steps[text] !== 'function') out.push([RUNNABLE[0], '', `No step for "${text}".`]);
  } catch (error) {
    out.push([FEATURE, '', error.message]);
  }
  for (const side of ['good', 'bad'])
    if (interaction[side]) for (const m of fixtureProblems(interaction[side], { scripted: true })) out.push([`tests/interaction/${side}.html`, '', m]);
  return out;
}

/** A closed window is freed only on the next turn of the event loop. Without this, a few hundred rules run out of memory. */
export const release = () => new Promise((resolve) => setImmediate(resolve));

/**
 * Load and validate a directory of rules.
 * @returns {Promise<{entries: object[], problems: {rule: string, file: string, field: string, message: string}[]}>}
 */
export async function loadCatalog(dir = process.env.RULES_DIR || join(ROOT, 'rules')) {
  const problems = [];
  const report = (rule, file, field, message) => problems.push({ rule, file, field, message });
  const folders = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  const broken = new Set();

  for (const slug of folders) {
    const files = walk(join(dir, slug)).filter((f) => !f.endsWith('.DS_Store'));
    for (const file of REQUIRED)
      if (!files.includes(file)) {
        report(slug, file, '', 'Required file is missing.');
        broken.add(slug);
      }
    for (const file of files) {
      if (![...REQUIRED, 'check.js', FEATURE, ...RUNNABLE].includes(file) && !/^tests\/[a-z0-9-]+\.html$/.test(file) && !/^i18n\//.test(file))
        report(slug, file, '', 'Unexpected file.');
      if (/\bTODO\b/.test(readFileSync(join(dir, slug, file), 'utf8'))) report(slug, file, '', 'Replace the TODO placeholder.');
    }
    if (broken.has(slug)) continue;
    for (const [file, schema] of [['rule.json', 'rule'], ['tests/cases.json', 'cases']]) {
      try {
        for (const e of schemaErrors(schema, readJson(join(dir, slug, file)))) {
          report(slug, file, e.field, e.message);
          broken.add(slug);
        }
      } catch (error) {
        report(slug, file, '', `Invalid JSON: ${error.message}`);
        broken.add(slug);
      }
    }
  }
  // A structurally broken rule cannot be loaded, so stop with the errors that explain why.
  if (broken.size) return { entries: [], problems };

  const entries = await Promise.all((await loadRules(dir)).map(async (e) => {
    const read = (file) => readFileSync(join(e.dir, file), 'utf8');
    const optional = (file) => (existsSync(join(e.dir, file)) ? read(file) : null);
    const interaction = optional(FEATURE) && { feature: optional(FEATURE), good: optional(RUNNABLE[1]), bad: optional(RUNNABLE[2]) };
    if (interaction && existsSync(join(e.dir, RUNNABLE[0]))) {
      const file = pathToFileURL(resolve(e.dir, RUNNABLE[0]));
      interaction.steps = (await import(`${file.href}?v=${statSync(file).mtimeMs}`)).default;
    }
    return {
      ...e,
      interaction,
      slug: relative(dir, e.dir),
      guide: read('guide.md'),
      visual: { bad: read('visual/bad.html'), good: read('visual/good.html') },
      cases: JSON.parse(read('tests/cases.json')).map((c) => ({
        ...c, name: c.name ?? c.file.slice(6, -5), html: read.call(null, existsSync(join(e.dir, c.file)) ? c.file : 'tests/cases.json'), missing: !existsSync(join(e.dir, c.file)),
      })),
    };
  }));

  const names = new Map(), ids = new Set(entries.map((e) => e.rule.id)), facts = new Map();
  for (const { rule, slug } of entries) {
    if (names.has(rule.id)) report(slug, 'rule.json', '/id', `${rule.id} is already used by ${names.get(rule.id)}.`);
    names.set(rule.id, slug);
    const { fact, values } = rule.check;
    if (!fact) continue;
    const list = Object.keys(values).join();
    if (facts.has(fact) && facts.get(fact).list !== list)
      report(slug, 'rule.json', '/check/fact', `${fact} has different values in ${facts.get(fact).slug}.`);
    facts.set(fact, { slug, list });
  }

  for (const entry of entries) {
    await release();
    const { rule, detector, slug, guide, agent, visual, cases } = entry;
    const at = (file, field, message) => report(slug, file, field, message);
    if (rule.id !== slug) at('rule.json', '/id', `Must match the folder name ${slug}.`);
    if (/\?/.test(rule.title)) at('rule.json', '/title', 'Use an instruction, not a question.');
    if (/[.!]$/.test(rule.title)) at('rule.json', '/title', 'Leave out the final punctuation.');
    rule.categories.forEach((c, i) => c in vocabulary.categories || at('rule.json', `/categories/${i}`, `Unknown category ${c}.`));
    rule.formTypes.forEach((c, i) => vocabulary.formTypes.includes(c) || at('rule.json', `/formTypes/${i}`, `Unknown form type ${c}.`));
    for (const key of ['related', 'replacedBy'])
      (rule[key] || []).forEach((id, i) => (ids.has(id) && id !== rule.id) || at('rule.json', `/${key}/${i}`, `Unknown rule ${id}.`));
    const weight = vocabulary.weights[rule.impact];
    if (rule.weight !== weight) at('rule.json', '/weight', `Use ${weight} for ${rule.impact} impact.`);
    if (rule.guidance.type !== 'recommendation' && !rule.guidance.references?.length)
      at('rule.json', '/guidance/references', 'Name the standard this guidance relies on.');

    for (const [file, text, wanted] of [['guide.md', guide, GUIDE], ['agent.md', agent, AGENT]]) {
      const found = sections(text);
      const expected = wanted.filter((h) => h in found || !OPTIONAL.includes(h));
      if (Object.keys(found).join() !== expected.join()) at(file, '', `Use exactly these headings in order: ${wanted.join(', ')}.${file === 'agent.md' ? ' Evidence is optional.' : ''}`);
      for (const [title, body] of Object.entries(found)) if (!body) at(file, title, 'Section is empty.');
      if (/^---$|<[a-z]+[ >]/im.test(text.replace(/`[^`]*`/g, ''))) at(file, '', 'Use Markdown only, without raw HTML.');
    }

    if (rule.check.fix.length > FIX_LENGTH) at('guide.md', 'How to fix it', `Keep it under ${FIX_LENGTH} characters.`);

    for (const side of ['bad', 'good']) for (const m of visualProblems(visual[side])) at(`visual/${side}.html`, '', m);
    // Small text outside a label is a caption. Inside a label it is a hint, and part of the form.
    const shown = (html) => html.replace(/(<label\b[^]*?<\/label>)|<small\b[^>]*>[^]*?<\/small>/g, (_, label) => label ?? '').replace(/\s+/g, ' ').trim();
    if (shown(visual.bad) === shown(visual.good)) at('visual/good.html', '', 'Both sides look the same without their captions. Show the mistake.');

    if (detector) {
      if (typeof detector[`visit${rule.check.target}`] !== 'function') at('check.js', '', `Export visit${rule.check.target} to match check.target.`);
      for (const name of Object.keys(detector))
        if (name.startsWith('visit') && !KINDS.includes(name.slice(5))) at('check.js', name, 'Unknown visitor.');
      if (rule.check.mode === 'manual') at('check.js', '', 'A manual rule has no detector. Change check.mode or remove this file.');
    } else if (rule.check.mode !== 'manual') at('check.js', '', `Mode ${rule.check.mode} needs a detector. Use manual if there is none.`);
    if (!detector) for (const [v, d] of Object.entries(rule.check.values || {})) if (!d.outcome) at('rule.json', `/check/values/${v}/outcome`, 'A manual rule needs an outcome for every value.');

    for (const m of interactionProblems(entry)) at(...m);

    const seen = new Set();
    const wanted = new Set(['pass', 'fail', 'na']);
    let uncertain = rule.check.mode === 'static';
    cases.forEach((c, i) => {
      const field = `/${i}`;
      if (c.missing) return at('tests/cases.json', `${field}/file`, `${c.file} does not exist.`);
      if (seen.has(c.name)) at('tests/cases.json', `${field}/name`, `Case name ${c.name} is taken. Add a unique name.`);
      seen.add(c.name);
      wanted.delete(c.expected);
      uncertain ||= ['review', 'untested'].includes(c.expected);
      const page = parseHtml(c.html);
      for (const [j, t] of [c, ...(c.also || [])].entries()) {
        const where = j ? `${field}/also/${j - 1}` : field;
        let count = 0;
        try {
          count = t.selector === ':document' ? 1 : page.document.querySelectorAll(t.selector).length;
        } catch { /* reported below */ }
        if (count !== 1) at('tests/cases.json', `${where}/selector`, `${t.selector} matches ${count} elements in ${c.file}. It must match one.`);
        for (const [fact, value] of Object.entries(t.facts)) {
          if (fact !== rule.check.fact) at('tests/cases.json', `${where}/facts/${fact}`, `Unknown fact. This rule uses ${rule.check.fact ?? 'none'}.`);
          else if (value !== 'not-applicable' && !(value in rule.check.values)) at('tests/cases.json', `${where}/facts/${fact}`, `Unknown value ${value}.`);
          // An excluded target stays excluded even when someone supplies evidence for it.
          else if (rule.check.values[value]?.outcome && ![rule.check.values[value].outcome, 'na'].includes(t.expected))
            at('tests/cases.json', `${where}/expected`, `${value} declares the outcome ${rule.check.values[value].outcome} in rule.json.`);
        }
      }
      page.close();
      for (const m of fixtureProblems(c.html)) at(c.file, '', m);
    });
    for (const status of wanted) at('tests/cases.json', '', `Add a case that expects ${status}.`);
    if (!uncertain) at('tests/cases.json', '', 'Add a case with missing or ambiguous evidence.');
    const used = new Set(cases.map((c) => c.file));
    for (const f of readdirSync(join(entry.dir, 'tests'))) if (f.endsWith('.html') && !used.has(`tests/${f}`)) at(`tests/${f}`, '', 'No case uses this file.');
  }

  if (!problems.length)
    for (const entry of entries) {
      await release();
      for (const r of runCases(entry)) if (r.problem) report(entry.slug, r.file, r.name, r.problem);
    }
  return { entries, problems };
}

export const formatProblems = (problems) =>
  problems.map((p) => `rules/${p.rule}/${p.file}${p.field ? `  ${p.field}` : ''}\n    ${p.message}`).join('\n');
