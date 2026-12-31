import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const WEB = fileURLToPath(new URL('../web/', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
/** Everything in web/ that a page can load. Read from the folder, so a new file cannot be forgotten. */
const FILES = new Set([...fs.readdirSync(WEB), ...fs.readdirSync(path.join(WEB, 'fonts')).map((f) => `fonts/${f}`)].filter((f) => TYPES[path.extname(f)]));

/** The only file this tool ever writes, and only when you press "Save as my before". */
export const beforeFile = () => {
  const base = process.platform === 'win32' ? process.env.LOCALAPPDATA : process.platform === 'darwin' ? path.join(os.homedir(), 'Library', 'Application Support') : process.env.XDG_STATE_HOME;
  return path.join(base || path.join(os.homedir(), '.local', 'state'), 'who-ate-my-ram', 'before.json');
};

const readBefore = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};

const same = (a, b) => {
  const x = Buffer.from(String(a ?? ''));
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * A tiny web server only this computer can reach. Other programs and web pages
 * cannot read your list of apps: every answer needs a random token, and
 * requests under any other host name are refused.
 */
export async function serve({ first, measure, port = 7267, file = beforeFile() }) {
  const token = randomBytes(18).toString('base64url');
  let report = first;

  const server = http.createServer(async (req, res) => {
    const send = (status, body, type = 'application/json') => {
      res.writeHead(status, {
        'content-type': type,
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'no-referrer',
        'content-security-policy': "default-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      });
      res.end(body);
    };
    const host = (req.headers.host ?? '').replace(/:\d+$/, '');
    if (host !== '127.0.0.1' && host !== 'localhost') return send(403, '{}');
    const url = new URL(req.url, 'http://127.0.0.1');

    if (url.pathname.startsWith('/api/')) {
      if (!same(req.headers['x-token'], token)) return send(403, '{}');
      try {
        if (url.pathname === '/api/report' && req.method === 'GET') {
          if (url.searchParams.has('fresh')) report = await measure();
          return send(200, JSON.stringify({ report, before: readBefore(file) }));
        }
        if (url.pathname === '/api/before' && req.method === 'POST') {
          const { takenAt, os: system, memory, apps } = report;
          const before = { takenAt, os: system, memory, apps: apps.map(({ name, bytes }) => ({ name, bytes })) };
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, JSON.stringify(before), { mode: 0o600 });
          return send(200, JSON.stringify({ before }));
        }
        if (url.pathname === '/api/before' && req.method === 'DELETE') {
          fs.rmSync(file, { force: true });
          return send(204);
        }
      } catch (err) {
        console.error(err.message);
        return send(500, '{}');
      }
      return send(404, '{}');
    }

    const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    if (req.method !== 'GET' || !FILES.has(name)) return send(404, 'Not found', 'text/plain');
    return send(200, fs.readFileSync(path.join(WEB, name)), TYPES[path.extname(name)]);
  });

  const listen = (p) =>
    new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(p, '127.0.0.1', () => {
        server.off('error', reject);
        resolve();
      });
    });
  try {
    await listen(port);
  } catch (err) {
    if (err.code !== 'EADDRINUSE' && err.code !== 'EACCES') throw err;
    await listen(0);
  }
  return { server, token, url: `http://127.0.0.1:${server.address().port}/?token=${token}` };
}
