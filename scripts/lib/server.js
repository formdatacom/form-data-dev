// A small static server that follows the generated _redirects and 404.html, like the host does.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon' };

export function serve(dir, port = 0) {
  const rules = existsSync(join(dir, '_redirects'))
    ? readFileSync(join(dir, '_redirects'), 'utf8').trim().split('\n').map((l) => l.split(/\s+/)).filter((l) => l.length > 1)
    : [];
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const path = normalize(decodeURIComponent(url.pathname));
    const send = (file, status = 200) => {
      res.writeHead(status, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      createReadStream(file).pipe(res);
    };
    const redirect = (to, status) => { res.writeHead(status, { location: to + url.search }); res.end(); };
    for (const [from, to, status] of rules) {
      const base = from.replace(/\*$/, '');
      if (from === path) return redirect(to, Number(status));
      if (from.endsWith('*') && path.startsWith(base)) return redirect(to.replace(':splat', path.slice(base.length)), Number(status));
    }
    const file = join(dir, path);
    if (file.startsWith(dir) && existsSync(file)) {
      if (statSync(file).isFile()) return send(file);
      if (existsSync(join(file, 'index.html'))) return path.endsWith('/') ? send(join(file, 'index.html')) : redirect(`${path}/`, 308);
    }
    const missing = join(dir, '404.html');
    if (existsSync(missing)) return send(missing, 404);
    res.writeHead(404); res.end('Not found');
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve({ url: `http://localhost:${server.address().port}`, close: () => { server.closeAllConnections(); server.close(); } }));
  });
}
