import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { after } from 'node:test';
import { ROOT } from '@form-data-dev/catalog';
import { launch } from '../../scripts/lib/browser.js';
import { serve } from '../../scripts/lib/server.js';

export const DIST = join(ROOT, 'site/dist');
if (!existsSync(DIST)) throw new Error('Run "yarn build" before the browser tests.');
export const server = await serve(DIST);
export const browser = await launch();
after(async () => { await browser.close(); server.close(); });

/** Open a page and fail on anything that reaches the console. Outside requests are blocked. */
export async function open(path, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
  await context.route((url) => url.origin !== server.url, (r) => r.abort());
  const page = await context.newPage();
  page.problems = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && page.problems.push(m.text()));
  page.on('pageerror', (e) => page.problems.push(e.message));
  await page.goto(server.url + path, { waitUntil: options.javaScriptEnabled === false ? 'load' : 'networkidle' });
  return page;
}
