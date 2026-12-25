// Share templates and image URLs. Jolly Snap opens /share/<slug>/?jolly-snap=<id>, replaces the
// body with that template and takes the screenshot. Local tests follow the same contract.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { escapeHtml as esc, sections } from './markdown.js';
import { glyphSvg } from './pixels.js';
import { ROOT } from './project.js';
import { renderVisual } from './visual.js';

export const FORMATS = {
  og: { width: 1200, height: 630, label: 'Link preview' },
  instagram: { width: 1080, height: 1350, label: 'Instagram' },
  pinterest: { width: 1000, height: 1500, label: 'Pinterest' },
};
const asset = (name) => readFileSync(join(ROOT, 'packages/catalog/assets', name), 'utf8');
export const css = { fx: asset('fx.css'), share: asset('share.css') };
const FONT = `@font-face{font-family:'Geist Variable';font-weight:100 900;font-display:block;src:url(/fonts/geist.woff2) format('woff2')}`;

/** The comparison used everywhere. */
export const comparison = (visual) =>
  ['bad', 'good']
    .map((side) => {
      const better = side === 'good';
      return `<div class="fx-side ${better ? 'is-better' : 'is-avoid'}"><div class="fx-tag">${glyphSvg(better ? 'better' : 'avoid')}${better ? 'Better' : 'Avoid'}</div><div class="fx-stage">${renderVisual(visual[side], side)}</div></div>`;
    })
    .join('');

export const plain = (markdown) => markdown.replace(/\n\n/g, ' ').replace(/[`*_]/g, '').trim();

function layout({ rule, guide, visual }, format, project) {
  const g = sections(guide);
  const { width, height } = FORMATS[format];
  const extra =
    format === 'og' ? '' :
    `<footer>${format === 'pinterest' ? `<p><b>How to fix it</b>${esc(plain(g['How to fix it']))}</p>` : ''}<p><b>Quick test</b>${esc(plain(g['Quick test']))}</p></footer>`;
  return `<div class="sh sh-${format}${format === 'og' ? '' : ' sh-tall'}" style="width:${width}px;height:${height}px"><header><div class="sh-top"><span class="sh-brand">${glyphSvg('better')}${esc(project.name)}</span><span>${esc(rule.id)}</span></div><h1>${esc(rule.title)}</h1><p>${esc(rule.summary)}</p></header><div class="fx-pair">${comparison(visual)}</div>${extra}</div>`;
}

/** Everything needed to share one rule: templates, a content hash, caption and image URLs. */
export function buildShare(entry, project, canonical = `${project.siteUrl}/rules/${entry.rule.slug}/`) {
  const { rule } = entry;
  const templates = Object.fromEntries(Object.keys(FORMATS).map((f) => [f, layout(entry, f, project)]));
  const revision = createHash('sha256').update(JSON.stringify([templates, css, FONT])).digest('hex').slice(0, 12);
  const page = `${project.siteUrl}/share/${rule.slug}/?v=${revision}`;
  const { base, account, key } = project.snap;
  const image = (format) => {
    if (!account || !key) return null;
    const { width, height } = FORMATS[format];
    const url = new URL(`${base}/img/${encodeURIComponent(account)}/${encodeURIComponent(key)}/${rule.slug}-${format}.png`);
    url.search = new URLSearchParams({ url: page, templateId: format, width, height });
    return url.href;
  };
  return {
    revision, canonical, templates,
    alt: rule.alt,
    caption: `${rule.title}. ${rule.summary}\n\n${plain(sections(entry.guide)['Quick test'])}\n\n${canonical}`,
    formats: Object.fromEntries(Object.entries(FORMATS).map(([f, size]) => [f, { ...size, template: `${page}#${f}`, image: image(f) }])),
  };
}

/** A standalone page. It loads the snap script, so lesson pages never have to. */
export const sharePage = ({ rule }, share, project) => {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width"><title>${esc(rule.title)}: share templates</title><link rel="canonical" href="${esc(share.canonical)}"><link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossorigin><style>${FONT}${css.fx}${css.share}</style></head><body><p style="font:16px/1.5 system-ui;padding:24px">Image templates for <a href="${esc(share.canonical)}">${esc(rule.title)}</a>.</p>${Object.entries(share.templates).map(([id, t]) => `<template id="${id}" data-jolly-snap>${t}</template>`).join('')}<script src="${esc(project.snap.base)}/js/snap.v1.js" defer></script></body></html>\n`;
  if (/\{\{/.test(html)) throw new Error(`${rule.id}: "{{" would be read as a template variable by Jolly Snap.`);
  return html;
};
