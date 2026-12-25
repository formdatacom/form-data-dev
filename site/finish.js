// Final touches for Cloudflare Pages.
import { copyFileSync, renameSync, rmSync } from 'node:fs';
const at = (path) => new URL(path, import.meta.url);
// Without 404.html, every unknown address would get the home page.
renameSync(at('dist/not-found/index.html'), at('dist/404.html'));
for (const path of ['not-found', '200.html', 'nitro.json']) rmSync(at(`dist/${path}`), { recursive: true, force: true });
// The build adds a catch-all with status 404, which Pages does not support in _redirects.
copyFileSync(at('../generated/public/_redirects'), at('dist/_redirects'));
