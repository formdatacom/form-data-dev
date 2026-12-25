import site from '#fd/site.json';

export { site };
const lessons = import.meta.glob('#fd/rules/*.json', { import: 'default' });
const docs = import.meta.glob('#fd/docs/*.json', { import: 'default' });
const pick = (files, name) => files[Object.keys(files).find((path) => path.endsWith(`/${name}.json`))]?.();
export const loadLesson = (slug) => pick(lessons, slug);
export const loadDoc = (slug) => pick(docs, slug);
export const loadRules = () => import('#fd/rules.json').then((m) => m.default);

export const STATUS = {
  fail: { label: 'Fails', mark: 'avoid' },
  review: { label: 'Needs review', mark: null },
  untested: { label: 'Not tested', mark: null },
  pass: { label: 'Passes', mark: 'better' },
  na: { label: 'Not applicable', mark: null },
};

/** Title, description, canonical address and social metadata for one page. */
export function usePage({ title, description, path, image = site.image, alt, type = 'website', noindex = false }) {
  const full = title ? `${title} | ${site.name}` : `${site.name}: ${site.tagline}`;
  const url = site.siteUrl + path;
  useHead({ title: full, link: noindex ? [] : [{ rel: 'canonical', href: url }] });
  useSeoMeta({
    description, robots: noindex ? 'noindex' : undefined,
    ogType: type, ogSiteName: site.name, ogTitle: title || site.tagline, ogDescription: description, ogUrl: url,
    ...(image ? { ogImage: image, ogImageWidth: 1200, ogImageHeight: 630, ogImageAlt: alt || site.tagline, twitterCard: 'summary_large_image' } : { twitterCard: 'summary' }),
  });
}
