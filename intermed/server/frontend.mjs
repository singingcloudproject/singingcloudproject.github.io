/* INTERMED frontend server (adapted from Aurora's server/frontend.mjs).
   Serves the static app on port 8080 and proxies /api/* to the optional
   WhatsApp/AI backend on port 3001 (server/whatsapp.mjs).
   The default zero-dependency server (server.js, `npm start`) does not need this. */
import { createServer, request } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png'
};

const server = createServer((req, res) => {
  const pathname = new URL(req.url, 'http://local').pathname;
  if (pathname.startsWith('/api/')) {
    const upstream = request(
      { hostname: '127.0.0.1', port: 3001, path: pathname, method: req.method, headers: { ...req.headers, host: req.headers.host } },
      (r) => { res.writeHead(r.statusCode, r.headers); r.pipe(res); }
    );
    upstream.on('error', () => res.writeHead(503, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Backend is not running' })));
    req.pipe(upstream);
    return;
  }
  serve(pathname === '/' ? '/index.html' : pathname, res);
});

async function serve(urlPath, res) {
  const filePath = path.join(ROOT, urlPath);
  const rel = path.relative(ROOT, filePath);
  if (rel.startsWith('..') || path.isAbsolute(rel)) { res.writeHead(403).end('Forbidden'); return; }
  try {
    const info = await stat(filePath);
    if (!info.isFile()) throw new Error('not a file');
    const data = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    }).end(data);
  } catch {
    res.writeHead(404).end('Not found');
  }
}

server.listen(8080, process.env.HOST || '0.0.0.0', () => {
  console.log('INTERMED frontend (proxying /api to :3001) listening on http://0.0.0.0:8080');
});
