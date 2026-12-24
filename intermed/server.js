/* INTERMED server — Node built-ins only (no dependencies).
   Serves the static vanilla frontend and exposes health/info endpoints.
   Prototype: no authentication, no shared database, no patient-data API yet.
   See docs/ARCHITECTURE.md for planned server-enforced accounts/database. */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch (_) {
    return sendJson(res, 400, { ok: false, error: 'bad request' });
  }

  if (urlPath === '/api/health') return sendJson(res, 200, { ok: true, service: 'intermed', prototype: true });
  if (urlPath === '/api/info') {
    return sendJson(res, 200, {
      ok: true, service: 'intermed', prototype: true, defaultLocale: 'fa', dir: 'rtl',
      storage: 'browser-localStorage (prototype)', auth: 'not implemented', billing: 'not implemented'
    });
  }
  if (urlPath.startsWith('/api/')) return sendJson(res, 404, { ok: false, error: 'not found' });
  if (urlPath === '/') urlPath = '/index.html';

  const filePath = path.join(ROOT, urlPath);
  const rel = path.relative(ROOT, filePath);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return sendJson(res, 403, { ok: false, error: 'forbidden' });

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return sendJson(res, 404, { ok: false, error: 'not found' });
    const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    fs.createReadStream(filePath).pipe(res);
  });
});

if (require.main === module) {
  server.listen(PORT, HOST, () => {
    console.log(`INTERMED prototype listening on http://${HOST}:${PORT}`);
  });
}

module.exports = server;
