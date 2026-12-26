// Adds one rule folder, builds everything, checks every output and removes the folder again.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { ROOT } from '@form-data-dev/catalog';

const SLUG = 'duplicate-field-ids', ID = SLUG, TITLE = 'Give every field its own ID';
const target = join(ROOT, 'rules', SLUG);
const run = (...args) => execFileSync('yarn', ['-s', ...args], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const SKIP = new Set(['node_modules', '.git', '.nuxt', '.output', 'dist', 'generated', '.previews']);
const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (SKIP.has(e.name) ? [] : e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
/** Fingerprint of every source file outside the new folder. */
const fingerprint = () => {
  const hash = createHash('sha256');
  for (const f of files(ROOT).filter((f) => !f.startsWith(target)).sort()) hash.update(relative(ROOT, f)).update(readFileSync(f));
  return hash.digest('hex');
};
if (existsSync(target)) throw new Error(`${target} already exists. Remove it first.`);

const checks = [];
const check = (name, ok) => { checks.push(ok); console.log(`${ok ? '✓' : '✕'} ${name}`); };
const before = fingerprint();
try {
  cpSync(join(ROOT, 'tests/fixtures/one-folder', SLUG), target, { recursive: true });
  console.log(`Added rules/${SLUG}`);
  run('validate');
  run('build');
  const dist = (path) => readFileSync(join(ROOT, 'site/dist', path), 'utf8');
  const has = (name, path, ...texts) => check(`${name}: /${path.replace(/index\.html$/, '')}`, existsSync(join(ROOT, 'site/dist', path)) && texts.every((t) => dist(path).includes(t)));
  has('Lesson page', `rules/${SLUG}/index.html`, `<h1>${TITLE}</h1>`, 'Automatic', 'Copy fix prompt');
  has('Gallery card', 'rules/index.html', TITLE, `${readdirSync(join(ROOT, 'rules')).length} rules`);
  has('Rules for the project prompt', 'api/rules/agent.json', `"${ID}"`);
  has('Coverage table in the docs', 'docs/specification/index.html', ID);
  has('Catalog', 'api/catalog.json', `"${ID}"`);
  has('Conformance cases', 'api/conformance.json', `"${ID}/bad"`);
  has('Reference report', 'reference-report.json', `"${ID}/bad"`);
  has('Agent prompt', `rules/${SLUG}/prompt.md`, TITLE);
  has('Agent skill', 'agents/form-design-review/SKILL.md', TITLE);
  has('Overview for language models', 'llms.txt', TITLE);
  has('Share templates', `share/${SLUG}/index.html`, 'id="og"', 'id="instagram"', 'id="pinterest"', TITLE);
  has('Sitemap', 'sitemap.xml', `/rules/${SLUG}/`);
  has('Short address', '_redirects', `/${ID} /rules/${SLUG}/`);
  has('Scanner feeds', 'api/rules/source.json', `"${ID}"`);
  check('Browser checker', readdirSync(join(ROOT, 'site/dist/_nuxt')).some((f) => f.endsWith('.js') && dist(`_nuxt/${f}`).includes('Another element uses this field')));
  const lint = () => {
    try { return run('fddlint', `rules/${SLUG}/tests/bad.html`, '--format', 'json'); } catch (error) { return error.stdout; }
  };
  check('Linter confirms the mistake', JSON.parse(lint()).reports[0].results.filter((r) => r.ruleId === ID && r.status === 'fail').length === 2);
  check('No other source file changed', fingerprint() === before);
} finally {
  rmSync(target, { recursive: true, force: true });
  console.log(`Removed rules/${SLUG}. Building again without it.`);
  run('build');
}
check('The repository is back to its original state', fingerprint() === before && !existsSync(join(ROOT, 'site/dist/rules', SLUG)));
if (checks.includes(false)) process.exitCode = 1;
