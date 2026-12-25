// Browser evidence adapter. It drives a page you already opened and are allowed to test,
// using only the Tab key. It never types, clicks or submits.
import { digest } from './node.js';
import { locator, TARGETS } from './dom.js';

// Playwright's own caret hiding edits style attributes, which would change the snapshot.
const shot = (page) => page.screenshot({ caret: 'initial', animations: 'disabled' });
const hideCaret = (page) => page.evaluate(() => {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync('* { caret-color: transparent !important }');
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
});
const showCaret = (page) => page.evaluate(() => { document.adoptedStyleSheets = document.adoptedStyleSheets.slice(0, -1); });
async function stable(page) {
  let last = await shot(page);
  for (let i = 0; i < 4; i++) {
    const next = await shot(page);
    if (next.equals(last)) return next;
    last = next;
  }
  return null;
}

/** Serialize the current DOM so it can be linted and matched with evidence. */
export async function capture(page) {
  const html = await page.content();
  return { html, snapshot: digest(html) };
}

/**
 * Compare each field with and without verified keyboard focus.
 * Emits focusComparison = identical | changed. It never claims an indicator is clear enough.
 * @returns {Promise<{html: string, evidence: object, skipped: {selector: string|null, reason: string}[]}>}
 */
export async function collectFocusEvidence(page, { observer = 'playwright-focus', maxTabs = 200 } = {}) {
  const { html, snapshot } = await capture(page);
  const observations = [];
  const skipped = [];
  const seen = new Set();
  const describe = `(() => { const n = document.activeElement; if (!n || n === document.body) return null;
    return { selector: (${locator.toString()})(n), field: n.matches(${JSON.stringify(TARGETS.Field)}),
      visible: n.matches(':focus-visible'), x: scrollX, y: scrollY } })()`;

  await page.evaluate(() => document.activeElement?.blur());
  await hideCaret(page);
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate(describe);
    if (!at || seen.has(at.selector)) break;
    seen.add(at.selector);
    if (!at.field) continue;
    if (!at.visible) {
      skipped.push({ selector: at.selector, reason: 'focus-visible did not match' });
      continue;
    }
    const focused = await stable(page);
    await page.evaluate(() => document.activeElement.blur());
    const scroll = await page.evaluate(() => ({ x: scrollX, y: scrollY }));
    const resting = await stable(page);
    if (!focused || !resting || scroll.x !== at.x || scroll.y !== at.y) {
      skipped.push({ selector: at.selector, reason: 'page did not hold still' });
      continue;
    }
    observations.push({
      selector: at.selector,
      facts: { focusComparison: focused.equals(resting) ? 'identical' : 'changed' },
    });
  }
  await showCaret(page);
  if ((await capture(page)).snapshot !== snapshot)
    throw new Error('The page changed while focus was being observed. Collect the evidence again.');

  const { width, height } = page.viewportSize() ?? {};
  return {
    html,
    skipped,
    evidence: {
      snapshot,
      observer: { name: observer, type: 'browser' },
      observedAt: new Date().toISOString(),
      locale: await page.evaluate(() => navigator.language),
      ...(width ? { viewport: { width, height } } : {}),
      observations,
    },
  };
}
