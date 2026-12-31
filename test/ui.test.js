import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { sampleReport } from '../src/sample.js';
import { serve } from '../src/server.js';
import { renderText } from '../src/terminal.js';
import { allocate, stickSvg } from '../web/stick.js';
import { cardSvg } from '../web/card.js';
import { creature, lineup } from '../web/suspects.js';
import { STRINGS, size, title, whole } from '../web/strings.js';

test('Every square belongs to exactly one thing', () => {
  const { runs } = allocate(sampleReport());
  let at = 0;
  for (const r of runs) {
    assert.equal(r.start, at);
    at = r.end;
  }
  assert.equal(at, 512);
});

test('Apps that add up to more than the module still fit in it', () => {
  const report = sampleReport();
  report.memory.apps = report.memory.total * 1.4;
  for (const a of report.apps) a.bytes *= 3;
  const { runs } = allocate(report);
  assert.ok(runs.at(-1).end === 512 && runs.every((r) => r.end > r.start));
});

test('Both languages have the same texts', () => {
  const shape = (o) => Object.entries(o).map(([k, v]) => (typeof v === 'object' ? `${k}{${shape(v)}}` : `${k}:${typeof v}`)).sort().join();
  assert.equal(shape(STRINGS.en), shape(STRINGS.es));
});

test('Sizes and headline', () => {
  assert.equal(size(1.5 * 1024 ** 3), '1.5 GB');
  assert.equal(size(430 * 1024 ** 2, 'es'), '430 MB');
  assert.equal(title(sampleReport()), '8 browsers in disguise ate 7.0 GB.');
  const calm = sampleReport();
  calm.apps = calm.apps.filter((a) => a.kind !== 'web');
  assert.equal(title(calm), 'Google Chrome ate 2.3 GB.');
});

test('Names from the system cannot inject markup', () => {
  const report = sampleReport();
  report.apps[0].name = '<img src=x onerror=alert(1)>';
  assert.ok(!stickSvg(report).svg.includes('<img'));
  assert.ok(!cardSvg(report).includes('<img'));
});

test('Hidden names stay out of the shared image', () => {
  const card = cardSvg(sampleReport(), { hideNames: true });
  for (const a of sampleReport().apps) assert.ok(!card.includes(a.name), a.name);
});

test('Terminal text works in both languages without colour codes', () => {
  for (const lang of ['en', 'es']) assert.ok(!renderText(sampleReport(), { lang, color: false }).includes('\x1b'));
});

test('The local server only answers its own page', async (t) => {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ram-')), 'before.json');
  const { server, url, token } = await serve({ first: sampleReport(), measure: async () => sampleReport(), port: 0, file });
  t.after(() => server.close());
  const { port } = new URL(url);
  const ask = (p, { method = 'GET', headers = {} } = {}) =>
    new Promise((resolve, reject) => {
      http.request({ host: '127.0.0.1', port, path: p, method, headers, agent: false }, (res) => {
        let body = '';
        res.on('data', (d) => (body += d)).on('end', () => resolve({ status: res.statusCode, body, headers: res.headers }));
      }).on('error', reject).end();
    });
  const auth = { 'x-token': token };

  assert.equal((await ask('/api/report')).status, 403, 'no token');
  assert.equal((await ask('/api/report', { headers: { 'x-token': 'wrong' } })).status, 403, 'wrong token');
  assert.equal((await ask('/', { headers: { host: 'evil.example' } })).status, 403, 'other host name');
  assert.equal((await ask('/../package.json')).status, 404, 'files outside the page');
  assert.equal((await ask('/fonts/../../package.json')).status, 404, 'files outside the page');
  assert.equal((await ask('/')).status, 200);
  assert.ok(!fs.existsSync(file), 'nothing is written on its own');
  assert.equal(JSON.parse((await ask('/api/report', { headers: auth })).body).before, null);
  assert.equal((await ask('/api/before', { method: 'POST', headers: auth })).status, 200);
  assert.ok(JSON.parse((await ask('/api/report?fresh', { headers: auth })).body).before.apps.length > 0);
  assert.equal((await ask('/api/before', { method: 'DELETE', headers: auth })).status, 204);
  assert.ok(!fs.existsSync(file));
});

test('the line-up is drawn to scale, and only browsers in disguise wear the disguise', () => {
  const report = sampleReport();
  const { svg } = lineup(report, { fmt: size, whole });
  const heights = new Map([...svg.matchAll(/data-suspect="([^"]+)" data-height="([^"]+)"/g)].map((m) => [m[1], +m[2]]));
  assert.equal(heights.size, 10);
  const [first, ...rest] = report.apps.slice(0, 10);
  for (const a of rest) assert.ok(Math.abs(heights.get(a.id) / heights.get(first.id) - a.bytes / first.bytes) < 0.001, a.name);
  const mask = (a) => creature(a, { h: 80, uid: 'x' }).includes('#FFB59E');
  for (const a of report.apps) assert.equal(mask(a), a.kind === 'web', a.name);
});

test('app names cannot break out of the line-up', () => {
  const report = sampleReport();
  report.apps[0].name = '"><img src=x onerror=alert(1)>';
  assert.ok(!lineup(report, { fmt: size, whole }).svg.includes('<img'));
});
