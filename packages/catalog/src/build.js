// Generates every public artifact and the site's data from rules, docs and vocabulary.
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { loadCatalog, formatProblems, release } from './load.js';
import { runCases } from './conformance.js';
import { frontmatter, renderMarkdown, sections } from './markdown.js';
import { loadProject, ROOT, vocabulary } from './project.js';
import { buildPrompt } from './prompt.js';
import { buildShare, comparison, css, sharePage } from './share.js';
import { renderVisual } from './visual.js';
import { apiFiles, loadTools } from './api.js';
import { active } from '@form-data-dev/linter/node';

const require = createRequire(import.meta.url);
const stringify = (data) => JSON.stringify(data, null, 2) + '\n';

export const MODE_LABELS = {
  static: ['Automatic', 'A linter can confirm this from the HTML alone.'],
  context: ['Needs one fact', 'A linter can find candidates. Confirming the mistake takes one fact about what the form does.'],
  observation: ['Needs observation', 'Someone, or a browser tool, has to look at the rendered form. HTML alone is not enough.'],
  manual: ['Manual check', 'There is no detector yet. A person or an agent follows the test steps.'],
};

export function catalogRule(entry, project, share) {
  const { rule, guide, agent, detector, interaction } = entry;
  const { $schema, check, ...rest } = rule;
  const values = check.values || {};
  return {
    ...rest,
    status: rule.status ?? 'active',
    check: {
      ...check,
      values: Object.keys(values),
      exclude: Object.keys(values).find((v) => values[v].outcome === 'na') ?? null,
      evidence: values,
    },
    url: share.canonical,
    guide, agent,
    ...(interaction ? { scenarios: interaction.feature } : {}),
    prompt: buildPrompt(entry, project),
    referenceVisitor: !!detector,
    share: {
      alt: rule.alt, caption: share.caption, canonical: share.canonical, revision: share.revision,
      template: share.formats.og.template, width: 1200, height: 630,
      // Image URLs carry the renderer account, so they stay out of the public data files.
      formats: Object.fromEntries(Object.entries(share.formats).map(([k, { image, ...f }]) => [k, f])),
    },
    conformance: { url: `${share.canonical}conformance.json`, cases: entry.cases.length },
  };
}

export const conformanceCases = ({ rule, cases }) =>
  cases.map((c) => ({
    caseId: `${rule.id}/${c.name}`, id: rule.id,
    checkId: `${rule.id}.${rule.check.target.toLowerCase()}`, kind: rule.check.target, mode: rule.check.mode,
    name: c.name, ...(c.note ? { note: c.note } : {}), file: c.file, html: c.html,
    selector: c.selector, facts: c.facts, expected: c.expected, ...(c.also ? { also: c.also } : {}),
  }));

const exceptionSection = ({ exceptions = [] }) =>
  exceptions.length > 1 ? [['Exceptions', exceptions.map((x) => `- ${x}`).join('\n')]] : exceptions.map((x) => ['Exception', x]);
const exceptionsMarkdown = (rule) => exceptionSection(rule).map(([title, body]) => `\n## ${title}\n\n${body}\n`).join('');

function loadDocs(context) {
  const dir = join(ROOT, 'docs');
  const pages = readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => [f.slice(0, -3), join(dir, f)]);
  pages.push(['contributing', join(ROOT, 'CONTRIBUTING.md')]);
  return pages
    .map(([slug, path]) => {
      const { data, body } = frontmatter(readFileSync(path, 'utf8'));
      if (!data.title || !data.description) throw new Error(`${path} needs a title and description in its frontmatter.`);
      const filled = body.replace(/\{\{(\w+)\}\}/g, (_, name) => {
        if (!(name in context)) throw new Error(`${path} uses unknown placeholder {{${name}}}.`);
        return context[name];
      });
      return { slug, title: data.title, description: data.description, order: Number(data.order ?? 99), group: data.group ?? 'Reference', source: filled, ...renderMarkdown(filled, { headingIds: true }) };
    })
    .sort((a, b) => a.order - b.order);
}

const table = (head, rows) => [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');

/**
 * Generate into outDir/public (served files) and outDir/data (site input).
 */
export async function generate({ rulesDir, toolsDir, outDir = join(ROOT, 'generated'), project = loadProject() } = {}) {
  const { entries, problems } = await loadCatalog(rulesDir);
  if (problems.length) throw new Error(`Rules are not valid.\n${formatProblems(problems)}`);
  // Directories show the mistakes people meet most often first.
  entries.sort((a, b) => a.rule.priority - b.rule.priority || a.rule.title.localeCompare(b.rule.title, 'en'));
  rmSync(outDir, { recursive: true, force: true });
  const files = new Map();
  const put = (path, data) => files.set(path, data);

  const shares = new Map(entries.map((e) => [e.rule.id, buildShare(e, project)]));
  const rules = entries.map((e) => catalogRule(e, project, shares.get(e.rule.id)));
  const live = active(entries);
  const pack = entries.flatMap(conformanceCases);
  const revision = createHash('sha256').update(JSON.stringify([rules, pack])).digest('hex').slice(0, 12);
  const catalog = { license: 'MIT', revision, categories: vocabulary.categories, formTypes: vocabulary.formTypes, vocabulary, rules };
  const tools = loadTools({ toolsDir, entries: live, project });

  const schemas = readdirSync(join(ROOT, 'spec/schemas'));
  for (const f of schemas) put(`schemas/${f}`, readFileSync(join(ROOT, 'spec/schemas', f), 'utf8'));
  put('vocabulary.json', readFileSync(join(ROOT, 'spec/vocabulary.json'), 'utf8'));
  const outcomes = [];
  for (const e of entries) {
    await release();
    outcomes.push(...runCases(e));
  }
  put('reference-report.json', stringify({
    tool: { name: 'fddlint' }, unsupportedCapabilities: [],
    cases: outcomes.map((o) => ({ caseId: o.caseId, outcome: o.problem ? 'mismatched' : 'matched', actual: o.actual })),
  }));

  for (const e of entries) {
    const at = `rules/${e.rule.id}/`;
    const r = rules.find((x) => x.id === e.rule.id);
    put(`${at}agent.md`, `# ${r.title}\n\nRule: ${r.id}\n\n${r.agent.trim()}\n${exceptionsMarkdown(r)}`);
    put(`${at}prompt.md`, r.prompt);
    put(`${at}rule.json`, stringify(r));
    put(`${at}conformance.json`, stringify(conformanceCases(e)));
    if (e.interaction) {
      // The pages run scripts, so they travel as data for a tool to load in its own sandbox.
      const { feature, good, bad } = e.interaction;
      put(`${at}scenarios.feature`, feature);
      if (good) put(`${at}interaction.json`, stringify({ feature, good, bad }));
    }
    put(`share/${e.rule.id}/index.html`, sharePage(e, shares.get(e.rule.id), project));
  }

  for (const [path, content] of apiFiles({ catalog, entries, pack, tools, revision, project, schemas })) put(path, content);

  const lintCommand = 'node packages/linter/bin/fddlint.js';
  const modeRow = (e) => {
    const [label] = MODE_LABELS[e.rule.check.mode];
    return [`[\`${e.rule.id}\`](/rules/${e.rule.id}/)`, e.rule.title, label, e.rule.check.fact ? `\`${e.rule.check.fact}\`` : 'None', e.rule.check.capabilities.map((c) => `\`${c}\``).join(', ')];
  };
  const list = (o) => table(['Name', 'Meaning'], Object.entries(o).map(([k, v]) => [k, v]));
  const context = {
    siteUrl: project.siteUrl, lint: lintCommand,
    repository: project.repositoryUrl ? `[the source repository](${project.repositoryUrl})` : 'the source repository',
    clone: project.repositoryUrl ? `git clone ${project.repositoryUrl}` : '# Clone the repository, then run this from its root',
    coverage: table(['Rule ID', 'Instruction', 'Automation', 'Evidence', 'Capabilities'], live.map(modeRow)),
    coverageSummary: Object.entries(MODE_LABELS).map(([m, [label, text]]) => [m, label, text, live.filter((e) => e.rule.check.mode === m).length]).filter((r) => r[3]).map(([m, label, text, n]) => `- **${label}** (\`${m}\`): ${n} ${n === 1 ? 'rule' : 'rules'}. ${text}`).join('\n'),
    categories: list(vocabulary.categories), targets: list(vocabulary.targets), statuses: list(vocabulary.statuses), modes: list(vocabulary.modes), capabilities: list(vocabulary.capabilities), guidance: list(vocabulary.guidance), impact: list(vocabulary.impact), confidence: list(vocabulary.confidence), support: list(vocabulary.support),
    formTypes: vocabulary.formTypes.join(', '),
    ruleCount: String(live.length), caseCount: String(pack.length),
    downloads: table(['File', 'Contents'], [
      ['[catalog.json](/api/catalog.json)', 'Every rule with its contract, prose, agent instructions and links'],
      ['[conformance.json](/api/conformance.json)', 'Portable test cases with their HTML inline'],
      ['[vocabulary.json](/vocabulary.json)', 'Categories, targets, statuses and capabilities'],
      ['[reference-report.json](/reference-report.json)', 'How the reference linter scored on every case'],
      ...schemas.map((f) => [`[schemas/${f}](/schemas/${f})`, 'JSON Schema']),
    ]),
  };
  const docs = loadDocs(context);
  const ruleTable = table(['Rule ID', 'Instruction', 'Evidence needed', 'Prompt'], live.map(({ rule }) => [`\`${rule.id}\``, rule.title, rule.check.fact ? `\`${rule.check.fact}\`: ${Object.keys(rule.check.values).join(', ')}` : 'Markup only', `${project.siteUrl}/rules/${rule.id}/prompt.md`]));
  const template = (file) => readFileSync(join(ROOT, 'docs', file), 'utf8').replaceAll('{{ruleTable}}', ruleTable).replaceAll('{{siteUrl}}', project.siteUrl).replaceAll('{{repositoryUrl}}', project.repositoryUrl ?? '');
  const review = template('agent-skill/SKILL.md');
  const projectPrompt = template('agent-skill/project-prompt.md');
  put('agents/form-design-review/SKILL.md', review);
  put('agents/form-rule-contributor/SKILL.md', template('contributor-skill/SKILL.md'));
  put('agents/prompt.md', projectPrompt);
  put('llms.txt', `# ${project.name}\n\n> An open standard for web form design, and a shared language for evaluating form quality.\n\nEach rule has a lesson, a machine-readable contract, test cases and repair instructions.\n\n## Machine-readable\n\n- [Manifest](${project.siteUrl}/api/manifest.json): revision and every artifact\n- [Catalog](${project.siteUrl}/api/catalog.json): every rule\n- [Conformance cases](${project.siteUrl}/api/conformance.json): portable tests\n- [Review skill](${project.siteUrl}/agents/form-design-review/SKILL.md): find, fix and verify form problems\n- [Project prompt](${project.siteUrl}/agents/prompt.md): review every form in a codebase\n\n## Rules\n\n${live.map(({ rule }) => `- [${rule.title}](${project.siteUrl}/rules/${rule.id}/prompt.md): ${rule.summary}`).join('\n')}\n\n## Documentation\n\n${docs.map((d) => `- [${d.title}](${project.siteUrl}/docs/${d.slug}/): ${d.description}`).join('\n')}\n\n## Licence\n\nMIT: rules, prompts, skills, data, tests and code. [Licence details](${project.siteUrl}/docs/licence/)\n`);

  const routes = ['/', '/rules/', ...rules.map((r) => `/rules/${r.id}/`), '/agents/', '/tools/', '/playground/', '/docs/', ...docs.map((d) => `/docs/${d.slug}/`)];
  put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((r) => `  <url><loc>${project.siteUrl}${r}</loc></url>`).join('\n')}\n</urlset>\n`);
  put('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${project.siteUrl}/sitemap.xml\n`);
  put('_redirects', rules.map((r) => `/${r.id} /rules/${r.id}/ 302`).join('\n') + '\n');
  const open = '  Access-Control-Allow-Origin: *';
  put('_headers', `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: DENY\n/share/*\n  X-Robots-Tag: noindex\n/api/*\n${open}\n  Cache-Control: public, max-age=300, must-revalidate\n/schemas/*\n${open}\n/rules/*\n${open}\n/agents/*\n${open}\n/llms.txt\n${open}\n/vocabulary.json\n${open}\n/reference-report.json\n${open}\n`);

  // One image for pages that are not lessons, built from the featured comparison.
  const featured = live.find((e) => e.rule.id === project.featured) ?? live[0];
  const siteEntry = { ...featured, rule: { ...featured.rule, id: 'site', title: project.tagline, summary: project.description } };
  const siteShare = buildShare(siteEntry, project, `${project.siteUrl}/`);
  put('share/site/index.html', sharePage(siteEntry, siteShare, project));

  // Site data.
  const summary = (e) => {
    const { rule } = e;
    return {
      id: rule.id, title: rule.title, summary: rule.summary, alt: rule.alt, categories: rule.categories, topic: rule.topic, formTypes: rule.formTypes, mode: rule.check.mode,
      authority: rule.guidance.type, impact: rule.impact,
      methods: Object.entries(rule.verification).filter(([, m]) => m.support !== 'none').map(([name]) => name),
      search: [rule.title, rule.summary, rule.topic, rule.id, ...rule.categories, ...rule.formTypes, ...rule.keywords].join(' ').toLowerCase(),
      pair: comparison(e.visual),
    };
  };
  const byId = new Map(entries.map((e) => [e.rule.id, e.rule]));
  const link = (id) => (({ title, summary: s }) => ({ id, title, summary: s }))(byId.get(id));
  const data = {
    'site.json': { ...project, snap: undefined, projectPrompt, vocabulary, featured: featured.rule.id, image: siteShare.formats.og.image, ruleCount: live.length, caseCount: pack.length, categories: vocabulary.categories, formTypes: vocabulary.formTypes, statuses: vocabulary.statuses, routes, docs: docs.map(({ slug, title, description, group }) => ({ slug, title, description, group })), modes: MODE_LABELS },
    'rules.json': live.map(summary),
    'tools.json': tools,
    ...Object.fromEntries(docs.map((d) => [`docs/${d.slug}.json`, d])),
  };
  entries.forEach((e) => {
    const { rule } = e;
    const r = rules.find((x) => x.id === rule.id);
    const g = sections(e.guide);
    const i = live.indexOf(e);
    data[`rules/${rule.id}.json`] = {
      ...summary(e), search: undefined, sides: { bad: renderVisual(e.visual.bad, 'bad'), good: renderVisual(e.visual.good, 'good') }, status: r.status,
      // Exceptions come from the contract and read as part of the lesson, before the quick test.
      guide: Object.entries(g).flatMap(([title, body]) => [...(title === 'Quick test' ? exceptionSection(rule) : []), [title, body]])
        .map(([title, body]) => ({ title, html: renderMarkdown(body).html })),
      scenarios: e.interaction?.feature,
      agentHtml: renderMarkdown(e.agent).html, prompt: r.prompt,
      sources: rule.sources, guidance: rule.guidance, check: rule.check, impact: rule.impact, verification: rule.verification,
      reference: !!e.detector,
      // Only tools that list this rule. What each one covers is its own declaration.
      tools: tools.flatMap((t) => t.rules.filter((x) => x.id === rule.id).map(({ support }) => ({ name: t.name, url: t.url, support, integration: t.integration, verification: t.verification }))),
      cases: conformanceCases(e).map(({ caseId, note, expected, facts, name }) => ({ caseId, note, expected, facts, name })),
      related: rule.related.map(link), replacedBy: (rule.replacedBy || []).map(link),
      previous: i > 0 ? link(live[i - 1].rule.id) : null, next: i >= 0 && live[i + 1] ? link(live[i + 1].rule.id) : null,
      share: { caption: r.share.caption, canonical: r.share.canonical, alt: r.share.alt, formats: shares.get(rule.id).formats },
      sourceUrl: project.repositoryUrl && `${project.repositoryUrl}/tree/${project.defaultBranch}/rules/${rule.id}`,
      correctionUrl: project.repositoryUrl && `${project.repositoryUrl}/issues/new?template=correction.yml&title=${encodeURIComponent(`${rule.id}: `)}`,
    };
  });

  const write = (base, path, content) => {
    const to = join(base, path);
    mkdirSync(dirname(to), { recursive: true });
    writeFileSync(to, content);
  };
  for (const [path, content] of files) write(join(outDir, 'public'), path, content);
  for (const [path, content] of Object.entries(data)) write(join(outDir, 'data'), path, JSON.stringify(content));
  write(join(outDir, 'data'), 'fx.css', css.fx);
  for (const f of ['LICENSE', 'LICENSE-CONTENT']) cpSync(join(ROOT, f), join(outDir, `public/${f}.txt`));
  const font = (pkg, file, to) => {
    mkdirSync(join(outDir, 'public/fonts'), { recursive: true });
    const from = dirname(require.resolve(`${pkg}/package.json`, { paths: [join(ROOT, 'site')] }));
    cpSync(join(from, 'files', file), join(outDir, 'public/fonts', `${to}.woff2`));
    // The Open Font License must travel with the font.
    cpSync(join(from, 'LICENSE'), join(outDir, 'public/fonts', `${to}-LICENSE.txt`));
  };
  font('@fontsource-variable/geist', 'geist-latin-wght-normal.woff2', 'geist');
  font('@fontsource-variable/geist-mono', 'geist-mono-latin-wght-normal.woff2', 'geist-mono');
  cpSync(join(ROOT, 'site/static'), join(outDir, 'public'), { recursive: true });
  return { project, entries, rules, pack, routes, outDir };
}
