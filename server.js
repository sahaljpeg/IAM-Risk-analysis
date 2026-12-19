import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.csv': 'text/csv; charset=utf-8', '.png': 'image/png', '.ico': 'image/x-icon' };
const safePath = (url) => {
  const requestPath = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  const file = path.resolve(root, requestPath === '/' ? 'index.html' : `.${requestPath}`);
  return file.startsWith(`${root}${path.sep}`) || file === root ? file : null;
};
http.createServer(async (req, res) => {
  if (req.url.startsWith('/api/ai/')) { res.writeHead(503, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ error: 'AI is not configured. Deterministic explanations are active.' })); }
  const file = safePath(req.url);
  if (!file) { res.writeHead(403); return res.end('Forbidden'); }
  try {
    if ((await stat(file)).isDirectory()) throw new Error('directory');
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end('Not found'); }
}).listen(process.env.PORT || 8080, () => console.log(`IAM Optimizer at http://localhost:${process.env.PORT || 8080}`));
