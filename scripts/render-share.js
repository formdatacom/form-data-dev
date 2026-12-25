// Writes share image previews to .previews/. Usage: yarn preview:share [slug...] [--live-script]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { FORMATS, generate, ROOT } from '@form-data-dev/catalog';
import { launch } from './lib/browser.js';
import { serve } from './lib/server.js';
import { renderShare } from './lib/share.js';

const { values, positionals } = parseArgs({ allowPositionals: true, options: { 'live-script': { type: 'boolean', default: false } } });
const { entries, outDir } = await generate();
const slugs = entries.map((e) => e.rule.slug).filter((s) => !positionals.length || positionals.includes(s));
const out = join(ROOT, '.previews');
mkdirSync(out, { recursive: true });
const [server, browser] = await Promise.all([serve(join(outDir, 'public')), launch()]);
try {
  const jobs = slugs.flatMap((slug) => Object.keys(FORMATS).map((format) => [slug, format]));
  const worker = async () => {
    for (let job; (job = jobs.shift()); ) {
      const { png, problems } = await renderShare(browser, server.url, ...job, { liveScript: values['live-script'] });
      writeFileSync(join(out, `${job.join('-')}.png`), png);
      for (const p of problems) { console.error(`${job.join(' ')}: ${p}`); process.exitCode = 1; }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  console.log(`Wrote ${slugs.length * 3} images to .previews/`);
} finally {
  await browser.close();
  server.close();
}
