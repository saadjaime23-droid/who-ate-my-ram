import { findEntry, loadCatalog, optionsFor } from './catalog.js';

const MB = 1024 ** 2;
const GB = 1024 ** 3;

// Made-up numbers for an imaginary computer. Only used by --demo and the online demo.
const APPS = [
  ['Google Chrome', 'chrome', 'browser', null, 2380, 31, [310, 1590, 270, 210]],
  ['Visual Studio Code', 'code', 'web', 'electron', 1690, 17, [180, 1010, 190, 310]],
  ['Slack', 'slack', 'web', 'electron', 1240, 9, [130, 860, 160, 90]],
  ['Microsoft Teams', 'ms-teams', 'web', 'webview2', 1130, 11, [140, 760, 150, 80]],
  ['Discord', 'discord', 'web', 'electron', 870, 7, [120, 560, 120, 70]],
  ['WhatsApp', 'whatsapp', 'web', 'webview2', 740, 8, [90, 500, 100, 50]],
  ['Notion', 'notion', 'web', 'electron', 610, 8, [100, 370, 90, 50]],
  ['Spotify', 'spotify', 'web', 'cef', 480, 7, [140, 210, 90, 40]],
  ['Postman', 'postman', 'web', 'electron', 430, 6, [90, 240, 60, 40]],
  ['OneDrive', 'onedrive', 'other', null, 168, 2, [168, 0, 0, 0]],
  ['Photos', 'photos', 'other', null, 142, 1, [142, 0, 0, 0]],
  ['Dropbox', 'dropbox', 'other', null, 121, 3, [121, 0, 0, 0]],
  ['Notepad++', 'notepad++', 'other', null, 24, 1, [24, 0, 0, 0]],
  ['7-Zip', '7zfm', 'other', null, 11, 1, [11, 0, 0, 0]],
];

export function sampleReport({ os = 'windows', catalog = loadCatalog() } = {}) {
  const apps = APPS.map(([name, program, kind, engine, mb, processes, parts]) => {
    const app = { id: `sample:${program}`, name, program, kind, engine, bytes: mb * MB, processes, parts: { main: parts[0] * MB, pages: parts[1] * MB, graphics: parts[2] * MB, helpers: parts[3] * MB } };
    return { ...app, options: optionsFor(findEntry(catalog, app), os, kind) };
  });
  const installed = 16 * GB;
  const total = Math.round(15.7 * GB);
  const appBytes = apps.reduce((n, a) => n + a.bytes, 0);
  const system = Math.round(2.9 * GB);
  return {
    version: 1,
    sample: true,
    takenAt: '2026-12-30T12:00:00.000Z',
    os,
    method: 'private-working-set',
    memory: { installed, reserved: installed - total, total, used: appBytes + system, available: total - appBytes - system, apps: appBytes, system, overflow: 0, swap: 0 },
    apps,
  };
}
