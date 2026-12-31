#!/usr/bin/env node
// Builds the online demo: one HTML file with everything inside and made-up numbers.
import fs from 'node:fs';
import { sampleReport } from '../src/sample.js';

const web = new URL('../web/', import.meta.url);
const read = (f) => fs.readFileSync(new URL(f, web), 'utf8');
const data = (f) => `data:font/woff2;base64,${fs.readFileSync(new URL(f, web)).toString('base64')}`;
const plain = (code) => code.replace(/^import .*;$/gm, '').replace(/^export (const|function|async function)/gm, '$1');

const fonts = { anybody: data('fonts/anybody.woff2'), instrument: data('fonts/instrument-sans.woff2') };
const css = read('style.css').replace('fonts/anybody.woff2', fonts.anybody).replace('fonts/instrument-sans.woff2', fonts.instrument);
// stick.js and app.js both have a private "esc": give each file its own scope.
const wrap = (code, names) => `const {${names}} = (() => {${plain(code)}\nreturn {${names}};})();`;
const js = [
  wrap(read('strings.js'), 'COMMAND, STRINGS, headline, pickLanguage, size, title, whole'),
  wrap(read('stick.js'), 'COLORS, allocate, stickSvg'),
  wrap(read('suspects.js'), 'creature, lineup, outline, seedOf, wallStep'),
  wrap(read('card.js'), 'cardSvg'),
  `(() => {${plain(read('app.js'))}})();`,
].join('\n');

const description = 'See which apps are eating your RAM, which ones run on a browser engine, and what to use instead.';
const html = read('index.html')
  .replace('<title>who-ate-my-ram</title>', `<title>who-ate-my-ram</title>\n<meta name="description" content="${description}">\n<meta property="og:title" content="who-ate-my-ram">\n<meta property="og:description" content="${description}">\n<meta property="og:image" content="https://saadjaime23-droid.github.io/who-ate-my-ram/social-preview.png">\n<meta name="twitter:card" content="summary_large_image">`)
  .replace('<link rel="icon" href="icon.svg" type="image/svg+xml">', `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(read('icon.svg').trim())}">`)
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="app.js"></script>', () => `<script>
globalThis.WHO_ATE_MY_RAM_DEMO = ${JSON.stringify(sampleReport()).replace(/</g, '\\u003c')};
globalThis.WHO_ATE_MY_RAM_FONTS = ${JSON.stringify(fonts)};
${js.replace(/<\/script/g, '<\\/script')}
</script>`);

const out = process.argv[2] ?? 'site';
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/index.html`, html);
if (fs.existsSync('docs/social-preview.png')) fs.copyFileSync('docs/social-preview.png', `${out}/social-preview.png`);
console.log(`${out}/index.html  ${(html.length / 1024).toFixed(0)} KB`);
