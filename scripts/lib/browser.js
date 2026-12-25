import { chromium } from 'playwright-core';

/** Installed Chrome first, then a Playwright browser. CHROME_PATH overrides both. */
export async function launch() {
  const attempts = process.env.CHROME_PATH ? [{ executablePath: process.env.CHROME_PATH }] : [{ channel: 'chrome' }, {}];
  let last;
  for (const options of attempts)
    try { return await chromium.launch(options); } catch (error) { last = error; }
  throw new Error(`No browser found. Install Chrome, run "npx playwright-core install chromium" or set CHROME_PATH.\n${last.message}`);
}
