import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { test } from 'node:test';
import { defaultRules, lintHtml } from '@form-data-dev/linter/node';
import { collectFocusEvidence } from '@form-data-dev/linter/playwright';
import { parseHtml } from '@form-data-dev/linter/node';
import { DIST, open } from './setup.js';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const routes = [...readFileSync(join(DIST, 'sitemap.xml'), 'utf8').matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]);
const html = Object.fromEntries(routes.map((r) => [r, readFileSync(join(DIST, r, 'index.html'), 'utf8')]));
const SAMPLE = ['/', '/rules/', '/rules/long-answer-use-textarea/', '/rules/describe-final-button-action/', '/agents/', '/tools/', '/playground/?case=reuse-delivery-address/bad', '/docs/', '/docs/specification/', '/docs/linter/'];

test('every page has its own title, description and canonical address', () => {
  const seen = new Set();
  for (const [route, source] of Object.entries(html)) {
    const page = parseHtml(source);
    const doc = page.document;
    const get = (s, a) => doc.querySelector(s)?.getAttribute(a);
    for (const value of [doc.title, get('meta[name=description]', 'content')]) {
      assert.ok(value && !seen.has(value), `${route}: ${value}`);
      seen.add(value);
    }
    assert.ok(get('link[rel=canonical]', 'href').endsWith(route), route);
    assert.equal(doc.querySelectorAll('h1').length, 1, route);
    assert.equal(get('html', 'lang'), 'en');
    const ids = [...doc.querySelectorAll('[id]')].map((n) => n.id);
    assert.equal(new Set(ids).size, ids.length, `${route} repeats an ID`);
    page.close();
  }
});

test('internal links and fragments lead somewhere', () => {
  const missing = new Set();
  for (const [route, source] of Object.entries(html)) {
    const page = parseHtml(source);
    for (const a of page.document.querySelectorAll('a[href]')) {
      const url = new URL(a.getAttribute('href'), `http://x${route}`);
      if (url.host !== 'x') continue;
      const file = join(DIST, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
      if (!existsSync(file.replace(/\/$/, ''))) missing.add(`${route} → ${url.pathname}`);
      else if (url.hash && !readFileSync(file, 'utf8').includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)) missing.add(`${route} → ${url.pathname}${url.hash}`);
    }
    page.close();
  }
  assert.deepEqual([...missing], []);
});

test('the header stays on one line on a phone', async () => {
  const page = await open('/', { viewport: { width: 375, height: 812 } });
  assert.ok((await page.locator('.top').boundingBox()).height < 80);
});

test('render-only pages are not indexed, and unknown addresses return 404', async () => {
  assert.match(readFileSync(join(DIST, 'share/describe-final-button-action/index.html'), 'utf8'), /name="robots" content="noindex"/);
  assert.ok(!routes.some((r) => r.startsWith('/share/')));
  const page = await open('/rules/no-such-rule/');
  assert.equal(await page.locator('h1').textContent(), 'Page not found');
});

for (const path of SAMPLE)
  test(`${path} is accessible, fits small screens and logs nothing`, async () => {
    const page = await open(path, { reducedMotion: 'reduce' });
    await page.addScriptTag({ content: axe });
    for (const [width, height] of [[1280, 800], [375, 812], [320, 640]]) {
      await page.setViewportSize({ width, height });
      assert.ok((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `scrolls sideways at ${width}px`);
      const { violations } = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
      assert.deepEqual(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`), [], `${width}px`);
    }
    assert.deepEqual(page.problems, []);
  });

test('lessons can be read without JavaScript', async () => {
  const page = await open('/rules/describe-final-button-action/', { javaScriptEnabled: false });
  for (const name of ['Why', 'How to fix it', 'Exception', 'Quick test', 'Sources']) assert.ok(await page.getByRole('heading', { name, exact: true }).isVisible(), name);
  assert.equal(await page.locator('.fx').count(), 2);
});

test('the site follows its own rules', async () => {
  const rules = await defaultRules();
  for (const path of ['/rules/', '/playground/']) {
    const page = await open(path);
    // The example pictures show mistakes on purpose, so only the real controls are checked.
    await page.evaluate(() => document.querySelectorAll('.cards').forEach((n) => n.remove()));
    const { html: source, evidence } = await collectFocusEvidence(page);
    assert.ok(evidence.observations.length >= 2);
    const { results } = lintHtml(source, { rules, evidence });
    assert.deepEqual(results.filter((r) => ['fail', 'review'].includes(r.status) && r.basis !== 'evidence').map((r) => `${r.ruleId} ${r.target.locator}`), []);
    assert.ok(evidence.observations.every((o) => o.facts.focusComparison === 'changed'), 'focus is visible on every field');
  }
});

test('a rule page names the listed tools that check it', async () => {
  const page = await open('/rules/keep-labels-visible/');
  const section = page.locator('#checked-by + ul');
  assert.match(await section.textContent(), /FDD Lint: .* support, conformant, self-declared/);
  assert.deepEqual(page.problems, []);
});
