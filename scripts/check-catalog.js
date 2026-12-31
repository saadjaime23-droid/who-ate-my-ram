#!/usr/bin/env node
// Checks every catalog file. With --online it also opens every link.
import { loadCatalog } from '../src/catalog.js';

const OS = ['windows', 'macos', 'linux'];
const problems = [];
const catalog = loadCatalog();
const seen = new Map();
const text = (v, where) => {
  for (const lang of ['en', 'es']) if (!v?.[lang]?.trim()) problems.push(`${where}: missing "${lang}" text`);
};
const link = (v, where) => {
  if (!/^https:\/\/\S+$/.test(v ?? '')) problems.push(`${where}: needs an https link`);
};

for (const app of catalog) {
  const file = `catalog/${app.id}.json`;
  if (!app.name) problems.push(`${file}: missing "name"`);
  if (!app.website && !app.tip && !app.alternatives?.length) problems.push(`${file}: add a website, a tip or an alternative`);
  if (app.website) link(app.website, `${file} website`);
  if (app.tip) text(app.tip, `${file} tip`);
  for (const name of [app.name, ...(app.match ?? [])]) {
    const key = name.toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (seen.has(key) && seen.get(key) !== app.id) problems.push(`${file}: "${name}" is already used by ${seen.get(key)}`);
    seen.set(key, app.id);
  }
  for (const alt of app.alternatives ?? []) {
    const where = `${file} > ${alt.name}`;
    for (const field of ['name', 'license', 'builtWith']) if (!alt[field]) problems.push(`${where}: missing "${field}"`);
    link(alt.url, `${where} url`);
    link(alt.source, `${where} source`);
    text(alt.note, `${where} note`);
    if (/terminal/i.test(alt.builtWith)) problems.push(`${where}: use "terminal": true instead of writing it in "builtWith"`);
    if (!alt.os?.length || alt.os.some((o) => !OS.includes(o))) problems.push(`${where}: "os" must use ${OS.join(', ')}`);
    if (/electron|\bcef\b|webengine|tauri|wails|webview/i.test(alt.builtWith)) problems.push(`${where}: carries its own browser, so it does not belong here`);
  }
}

if (process.argv.includes('--online')) {
  const links = new Set(catalog.flatMap((a) => [a.website, ...(a.alternatives ?? []).flatMap((x) => [x.url, x.source])]).filter(Boolean));
  for (const url of links) {
    try {
      const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'who-ate-my-ram catalog check' } });
      // Many sites answer 403 or 429 to scripts. Only a missing page is a real problem.
      if (res.status === 404 || res.status === 410) problems.push(`${url}: ${res.status}`);
    } catch (err) {
      console.warn(`could not reach ${url}: ${err.cause?.code ?? err.message}`);
    }
  }
}

if (problems.length) {
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  process.exit(1);
}
console.log(`${catalog.length} apps, ${new Set(catalog.flatMap((a) => (a.alternatives ?? []).map((x) => x.name))).size} alternatives, no problems.`);
