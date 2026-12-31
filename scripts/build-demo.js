#!/usr/bin/env node
// Builds the site: the demo, one HTML file with everything inside and made-up numbers, and the pages of pages.js.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadCatalog } from '../src/catalog.js';
import { sampleReport } from '../src/sample.js';
import { KEY } from './indexnow.js';
import { LANGS, PAGES, SITE, homeBody, homeHead, homePath, page, pagePath, reading, sitemap } from './pages.js';

const web = new URL('../web/', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, web), 'utf8');
const data = (f) => `data:font/woff2;base64,${fs.readFileSync(new URL(f, web)).toString('base64')}`;
const plain = (code) => code.replace(/^import .*;$/gm, '').replace(/^export (const|function|async function)/gm, '$1');

const fonts = { anybody: data('fonts/anybody.woff2'), instrument: data('fonts/instrument-sans.woff2') };
// The demo carries the fonts inside, so it carries their license too.
const license = `/*\n${['anybody', 'instrument-sans'].map((f) => read(`fonts/${f}-LICENSE.txt`).trim()).join('\n\n')}\n*/\n`;
const css = license + read('style.css').replace('fonts/anybody.woff2', fonts.anybody).replace('fonts/instrument-sans.woff2', fonts.instrument);
// stick.js and app.js both have a private "esc": give each file its own scope.
const wrap = (code, names) => `const {${names}} = (() => {${plain(code)}\nreturn {${names}};})();`;
const js = [
  wrap(read('strings.js'), 'COMMAND, STRINGS, headline, pickLanguage, size, title, whole'),
  wrap(read('stick.js'), 'COLORS, allocate, stickSvg'),
  wrap(read('suspects.js'), 'creature, lineup, outline, seedOf, wallStep'),
  wrap(read('card.js'), 'cardSvg'),
  `(() => {${plain(read('app.js'))}})();`,
].join('\n');

const icon = `data:image/svg+xml,${encodeURIComponent(read('icon.svg').trim())}`;

/** The demo. The Spanish one is the same page at another address, with its own title. */
export function demo(lang = 'en') {
  return read('index.html')
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<title>who-ate-my-ram</title>', () => homeHead(lang))
    .replace('<link rel="icon" href="icon.svg" type="image/svg+xml">', `<link rel="icon" type="image/svg+xml" href="${icon}">`)
    .replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`)
    .replace('<main id="main" aria-live="off"></main>', () => `<main id="main" aria-live="off">${homeBody(lang)}</main>`)
    .replace('<script type="module" src="app.js"></script>', () => `<script>
globalThis.WHO_ATE_MY_RAM_DEMO = ${JSON.stringify(sampleReport()).replace(/</g, '\\u003c')};
globalThis.WHO_ATE_MY_RAM_FONTS = ${JSON.stringify(fonts)};
globalThis.WHO_ATE_MY_RAM_READING = ${JSON.stringify({ site: SITE, ...reading })};
${js.replace(/<\/script/g, '<\\/script')}
</script>`);
}

/** Every file of the site: path and content. */
export function files() {
  const catalog = loadCatalog();
  const out = new Map();
  for (const lang of LANGS) {
    out.set(`${homePath(lang)}index.html`, demo(lang));
    for (const p of PAGES) out.set(`${pagePath(p.id, lang)}index.html`, page(p, lang, { catalog, icon }));
  }
  out.set('assets/style.css', `${read('style.css')}\n${fs.readFileSync(new URL('page.css', import.meta.url), 'utf8')}`);
  out.set('sitemap.xml', sitemap());
  out.set(`${KEY}.txt`, KEY);
  // Google Search Console checks this file to know who owns the site. Keep it.
  out.set('google08c8985f578916e9.html', 'google-site-verification: google08c8985f578916e9.html');
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const out = process.argv[2] ?? 'site';
  const all = files();
  for (const [name, content] of all) {
    fs.mkdirSync(path.dirname(`${out}/${name}`), { recursive: true });
    fs.writeFileSync(`${out}/${name}`, content);
  }
  fs.cpSync(new URL('fonts', web), `${out}/assets/fonts`, { recursive: true });
  if (fs.existsSync('docs/social-preview.png')) fs.copyFileSync('docs/social-preview.png', `${out}/social-preview.png`);
  console.log(`${all.size} files in ${out}. index.html is ${(all.get('index.html').length / 1024).toFixed(0)} KB.`);
}
