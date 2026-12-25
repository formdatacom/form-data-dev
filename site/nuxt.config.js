import { watch } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { generate } from '@form-data-dev/catalog';
import { bundleRules } from '../packages/linter/build.js';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));

// Everything the site shows comes from the shared rules and docs. Nothing is registered here.
const [{ routes }] = await Promise.all([generate(), bundleRules()]);

/** Generate again and restart when a rule, doc or schema changes. An invalid rule is reported and the last good version stays up. */
function watchSources(nuxt) {
  let timer;
  const changed = () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        await generate();
        await nuxt.callHook('restart');
      } catch (error) {
        console.error(error.message);
      }
    }, 150);
  };
  const watchers = ['../rules', '../docs', '../spec', '../CONTRIBUTING.md', '../project.json'].map((path) => watch(at(path), { recursive: true }, changed));
  nuxt.hook('close', () => { clearTimeout(timer); watchers.forEach((w) => w.close()); });
}

export default defineNuxtConfig({
  compatibilityDate: '2025-10-01',
  devtools: { enabled: false },
  telemetry: false,
  srcDir: '.',
  dir: { public: at('../generated/public') },
  alias: { '#fd': at('../generated/data') },
  css: ['#fd/fx.css', '~/assets/site.css'],
  hooks: { ready: (nuxt) => { if (nuxt.options.dev) watchSources(nuxt); } },
  experimental: { payloadExtraction: false, appManifest: false },
  features: { inlineStyles: false },
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [{ name: 'theme-color', content: '#ffffff' }],
      link: [
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'preload', href: '/fonts/geist.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'alternate', type: 'text/plain', href: '/llms.txt', title: 'Overview for language models' },
      ],
    },
  },
  nitro: {
    preset: 'cloudflare_pages_static',
    output: { dir: at('./dist'), publicDir: at('./dist') },
    prerender: { crawlLinks: false, failOnError: true, routes: [...routes, '/not-found/'] },
  },
});
