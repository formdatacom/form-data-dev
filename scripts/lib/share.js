// Renders share templates the way Jolly Snap does, without calling the service.
import { FORMATS } from '@form-data-dev/catalog';

/** The parts of the Jolly Snap page script that our templates rely on. */
const double = () => {
  const id = new URLSearchParams(location.search).get('jolly-snap');
  const template = id && document.querySelector(`template#${CSS.escape(id)}[data-jolly-snap]`);
  if (!template) return;
  document.body.innerHTML = template.innerHTML;
  document.fonts.ready.then(() => {
    const ready = document.createElement('div');
    ready.id = 'jolly-snap-ready';
    ready.hidden = true;
    document.body.append(ready);
  });
};

/** @returns {Promise<{png: Buffer, problems: string[]}>} */
export async function renderShare(browser, base, slug, format, { liveScript = false } = {}) {
  const { width, height } = FORMATS[format];
  const page = await browser.newPage({ viewport: { width, height } });
  try {
    if (!liveScript)
      await page.route('**/js/snap.v1.js', (r) => r.fulfill({ contentType: 'text/javascript', body: `(${double})()` }));
    await page.goto(`${base}/share/${slug}/?jolly-snap=${format}`);
    await page.waitForSelector('#jolly-snap-ready', { state: 'attached', timeout: 5000 });
    await page.evaluate(() => document.fonts.ready);
    const problems = await page.evaluate(({ width, height }) => {
      const out = [];
      const root = document.querySelector('.sh');
      if (!root) return ['The template did not replace the page.'];
      if (!document.fonts.check("600 40px 'Geist Variable'")) out.push('The font did not load.');
      if (root.scrollWidth > width || root.scrollHeight > height) out.push(`Content is ${root.scrollWidth}×${root.scrollHeight}.`);
      const inside = (n, box, name) => {
        const r = n.getBoundingClientRect(), b = box.getBoundingClientRect();
        if (r.left < b.left - 1 || r.top < b.top - 1 || r.right > b.right + 1 || r.bottom > b.bottom + 1) out.push(`${name} leaves its box.`);
      };
      for (const n of root.querySelectorAll('h1, header p, footer p, .sh-top')) inside(n, root, `<${n.localName}>`);
      const sides = [...root.querySelectorAll('.fx-side')];
      for (const side of sides) {
        inside(side, root, 'A comparison side');
        const form = side.querySelector('.fx'), tag = side.querySelector('.fx-tag svg').getBoundingClientRect(), f = form.getBoundingClientRect();
        inside(form, side, 'An example');
        if (tag.bottom > f.top && tag.right > f.left && tag.top < f.bottom) out.push('An example covers its label.');
      }
      const small = [...root.querySelectorAll('*')].filter((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.data.trim()) && parseFloat(getComputedStyle(n).fontSize) < 18);
      if (small.length) out.push(`Text under 18px: ${small.map((n) => n.textContent.trim().slice(0, 30)).join('; ')}`);
      return out;
    }, { width, height });
    return { png: await page.screenshot(), problems };
  } finally {
    await page.close();
  }
}
