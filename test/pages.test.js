import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { files } from '../scripts/build-demo.js';
import { FIND, PAGES, SITE } from '../scripts/pages.js';
import { KEY } from '../scripts/indexnow.js';
import { loadCatalog } from '../src/catalog.js';

const site = files();
const pages = [...site].filter(([name]) => name.endsWith('index.html'));
const fileOf = (url) => `${url.slice(SITE.length)}index.html`;

test('Every page exists in both languages, points at the other one and is in the sitemap', () => {
  assert.equal(pages.length, (PAGES.length + 1) * 2);
  for (const [name, html] of pages) {
    assert.equal(fileOf(html.match(/rel="canonical" href="(.*?)"/)[1]), name);
    for (const [, lang, url] of html.matchAll(/hreflang="(en|es)" href="(https.*?)"/g)) assert.ok(site.get(fileOf(url)).includes(`<html lang="${lang}">`), `${name}: ${url}`);
  }
  assert.deepEqual([...site.get('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => fileOf(url)).sort(), pages.map(([name]) => name).sort());
  assert.equal(site.get(`${KEY}.txt`), KEY);
  assert.match(site.get('google08c8985f578916e9.html'), /^google-site-verification: /);
});

test('Links between pages lead somewhere, also the ones to a part of a page', () => {
  for (const [name, html] of pages) {
    assert.ok(!/undefined|\[object/.test(html.replace(/<script>[\s\S]*?<\/script>/g, '')), `${name}: a hole in the text`);
    for (const [, to, hash] of html.matchAll(/href="(\.\.\/[^"#]*)(?:#([^"]*))?"/g)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(name), to));
      const file = to.endsWith('/') ? path.posix.join(target, 'index.html') : target;
      assert.ok(site.has(file), `${name}: ${to}`);
      if (hash) assert.ok(site.get(file).includes(`id="${hash}"`), `${name}: #${hash}`);
    }
  }
});

test('Every alternative in the catalogue is on the page', () => {
  for (const p of ['electron-app-alternatives/index.html', 'es/alternativas-a-apps-electron/index.html']) {
    for (const app of loadCatalog()) for (const a of app.alternatives ?? []) assert.ok(site.get(p).includes(`href="${a.url}"`), `${p}: ${a.name}`);
  }
});

test('The line that lists Electron apps finds one on Windows', { skip: process.platform !== 'win32' }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ram-'));
  fs.mkdirSync(path.join(dir, 'local', 'chat', 'resources'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'programs'));
  fs.writeFileSync(path.join(dir, 'local', 'chat', 'resources', 'app.asar'), '');
  const { stdout } = spawnSync('powershell', ['-NoProfile', '-Command', FIND.windows], { encoding: 'utf8', env: { ...process.env, LOCALAPPDATA: path.join(dir, 'local'), ProgramFiles: path.join(dir, 'programs') } });
  assert.match(stdout, /chat.resources.app\.asar/);
});

test('The lines for Mac and Linux are valid shell', { skip: process.platform === 'win32' }, () => {
  for (const line of [FIND.macos, FIND.linux]) assert.equal(spawnSync('sh', ['-n', '-c', line]).status, 0, line);
});
