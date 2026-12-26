// Builds the site with 300 rules and checks that the directory still works, then builds the real site again.
// The extra rules are copies of the real ones, with their own IDs, long titles and many topics.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '@form-data-dev/catalog';
import { launch } from './lib/browser.js';
import { serve } from './lib/server.js';

const SIZE = 300;
const TOPICS = 40;
const PAGE = 30;
const MARKER = 'zebrafish';
// Inside the repository, so that detectors resolve their imports as real rules do.
const temp = join(ROOT, '.large-rules');
const real = readdirSync(join(ROOT, 'rules'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
const build = (env) => execFileSync('yarn', ['-s', 'build'], { cwd: ROOT, env: { ...process.env, ...env }, stdio: ['ignore', 'ignore', 'inherit'] });
const edit = (slug, change) => {
  const file = join(temp, slug, 'rule.json');
  const rule = JSON.parse(readFileSync(file, 'utf8'));
  change(rule);
  writeFileSync(file, JSON.stringify(rule, null, 2));
};

/** A title of up to 60 characters that ends on a whole word. */
const longTitle = (title, n) => `${title} ${n} on every long application and booking form`.slice(0, 61).replace(/\s+\S*$/, '');

function makeRules() {
  cpSync(join(ROOT, 'rules'), temp, { recursive: true });
  for (let n = real.length; n < SIZE; n++) {
    const source = real[n % real.length];
    const id = `${source}-copy-${n}`;
    cpSync(join(ROOT, 'rules', source), join(temp, id), { recursive: true });
    edit(id, (rule) => {
      rule.id = id;
      rule.title = longTitle(rule.title, n);
      rule.topic = `Topic ${n % TOPICS}`;
      if (n === SIZE - 1) rule.keywords.push(MARKER);
    });
  }
}

const checks = [];
const check = (name, ok, detail = '') => { checks.push(ok); console.log(`${ok ? '✓' : '✕'} ${name}${detail ? ` (${detail})` : ''}`); };

async function inspect() {
  const server = await serve(join(ROOT, 'site/dist'));
  const browser = await launch();
  const problems = [];
  const open = async (path, options = {}) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
    await context.route((url) => url.origin !== server.url, (r) => r.abort());
    const page = await context.newPage();
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.text()));
    page.on('pageerror', (e) => problems.push(e.message));
    await page.goto(server.url + path, { waitUntil: options.javaScriptEnabled === false ? 'load' : 'networkidle' });
    return page;
  };
  const cards = (page) => page.locator('.card').count();
  const heading = (page) => page.locator('.result-bar h2').textContent();
  const until = async (page, text) => {
    const start = Date.now();
    await page.locator('.result-bar h2', { hasText: new RegExp(`^${text}$`) }).waitFor();
    return Date.now() - start;
  };
  const settle = (page) => page.waitForTimeout(400);
  try {
    check('Every rule is listed without JavaScript', (await cards(await open('/rules/', { javaScriptEnabled: false }))) === SIZE);

    const page = await open('/rules/');
    check('The first screen shows one page of rules', (await cards(page)) === PAGE && (await heading(page)) === `${SIZE} rules`);
    await page.getByRole('button', { name: `Show more rules (${SIZE - PAGE} left)` }).click();
    await settle(page);
    check('“Show more” adds a page and keeps it in the address', (await cards(page)) === PAGE * 2 && new URL(page.url()).searchParams.get('page') === '2');
    await page.reload({ waitUntil: 'networkidle' });
    check('A reload restores that page', (await cards(page)) === PAGE * 2);

    await page.getByLabel('Search rules').fill(MARKER);
    const took = await until(page, `1 of ${SIZE} rules`);
    check('Search finds one rule among them', (await cards(page)) === 1, `${took} ms`);
    check('Search stays responsive', took < 2000);
    await page.getByLabel('Search rules').fill('zzzz');
    await until(page, `0 of ${SIZE} rules`);
    check('No results says what to do', await page.getByRole('heading', { name: 'No rules match' }).isVisible());
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await until(page, `${SIZE} rules`);

    await page.getByRole('radio', { name: /Usability/ }).check();
    await page.getByText('More filters').click();
    const topics = await page.getByLabel('Topic').locator('option').count();
    check('Many topics are offered', topics > TOPICS / 2, `${topics - 1} topics`);
    const topic = await page.getByLabel('Topic').locator('option').evaluateAll((all) => all.map((o) => o.value).find((v) => v.startsWith('Topic ') && !all.find((o) => o.value === v).textContent.endsWith('(0)')));
    await page.getByLabel('Topic').selectOption(topic);
    await settle(page);
    const combined = await heading(page);
    const shared = await open(new URL(page.url()).pathname + new URL(page.url()).search);
    await settle(shared);
    check('Combined filters can be shared', (await heading(shared)) === combined && (await cards(shared)) > 0, combined);

    const phone = await open('/rules/', { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    const fits = () => phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    check('Long titles fit a phone screen', await fits());
    await phone.getByText('More filters').click();
    check('The filters fit a phone screen', await fits());
    await phone.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Tools' }).click();
    await phone.getByRole('heading', { level: 1, name: 'Tools' }).waitFor();
    check('Navigation works on a phone', true);
    check('Nothing is reported in the console', !problems.length, problems.slice(0, 3).join(' | '));
  } finally {
    await browser.close();
    server.close();
  }
}

if (existsSync(temp)) throw new Error(`${temp} already exists. Remove it first.`);
try {
  makeRules();
  console.log(`Building with ${SIZE} rules`);
  build({ RULES_DIR: temp });
  await inspect();
} finally {
  rmSync(temp, { recursive: true, force: true });
  console.log('Building the real site again');
  build();
}
if (checks.includes(false)) process.exitCode = 1;
