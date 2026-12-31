import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serve } from '../src/server.js';

const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'ram-'));
const report = { takenAt: '2026-12-30T00:00:00.000Z', os: 'linux', memory: { used: 2 }, apps: [{ name: 'Editor', bytes: 1, secret: 'x' }] };
const { server, url } = await serve({ first: report, measure: async () => ({ ...report, fresh: true }), port: 0, file: path.join(folder, 'before.json') });
after(() => { server.close(); server.closeAllConnections?.(); fs.rmSync(folder, { recursive: true, force: true }); });
const at = (name) => new URL(name, url).href.split('?')[0];
const token = new URL(url).searchParams.get('token');

test('The report hands over every file that the page asks for', async () => {
  const seen = new Set();
  const queue = [''];
  while (queue.length) {
    const name = queue.pop();
    if (seen.has(name)) continue;
    seen.add(name);
    const res = await fetch(at(name));
    assert.equal(res.status, 200, `${name || 'index.html'} answered ${res.status}`);
    if (!/html|javascript|css/.test(res.headers.get('content-type'))) continue;
    const text = await res.text();
    for (const [, a, b, c] of text.matchAll(/(?:src|href)="([\w./-]+)"|from '\.\/([\w./-]+)'|url\('([\w./-]+)'\)/g)) queue.push(a ?? b ?? c);
  }
  for (const name of ['app.js', 'suspects.js', 'stick.js', 'card.js', 'strings.js', 'style.css', 'fonts/anybody.woff2']) assert.ok(seen.has(name), `${name} was not asked for`);
});

test('The list of apps needs the token, and nothing outside web/ is served', async () => {
  assert.equal((await fetch(at('api/report'))).status, 403);
  const res = await fetch(at('api/report'), { headers: { 'x-token': token } });
  assert.equal((await res.json()).report.apps[0].name, 'Editor');
  for (const name of ['package.json', '%2e%2e/package.json', '../src/server.js', 'fonts/anybody-LICENSE.txt']) assert.equal((await fetch(at('') + name)).status, 404, name);
});

test('"Before" keeps names and sizes, and forgets them when asked', async () => {
  const headers = { 'x-token': token };
  const saved = await (await fetch(at('api/before'), { method: 'POST', headers })).json();
  assert.deepEqual(saved.before.apps, [{ name: 'Editor', bytes: 1 }]);
  assert.ok((await (await fetch(at('api/report'), { headers })).json()).before);
  assert.equal((await fetch(at('api/before'), { method: 'DELETE', headers })).status, 204);
  assert.equal((await (await fetch(at('api/report'), { headers })).json()).before, null);
});
