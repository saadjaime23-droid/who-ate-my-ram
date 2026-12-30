import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const DIR = new URL('../catalog/', import.meta.url);

/** One JSON file per app, so that adding an app never conflicts with someone else's change. */
export function loadCatalog(dir = fileURLToPath(DIR)) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => ({ id: f.replace(/\.json$/, ''), ...JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8')) }));
}

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');

export function findEntry(catalog, app) {
  const names = new Set([norm(app.name), norm(app.program ?? '')]);
  return catalog.find((entry) => [entry.name, ...(entry.match ?? [])].some((m) => names.has(norm(m)))) ?? null;
}

/**
 * Only suggestions that run on this system, and only for apps that need them:
 * some apps in the catalog are native on one system and Electron on another.
 */
export function optionsFor(entry, os, kind = 'web') {
  if (!entry || (kind !== 'web' && !(kind === 'browser' && entry.tip))) return null;
  return {
    entry: entry.id,
    website: entry.website ?? null,
    tip: entry.tip ?? null,
    alternatives: (entry.alternatives ?? []).filter((a) => a.os.includes(os)),
  };
}
