#!/usr/bin/env node
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { parseArgs } from 'node:util';
import { measure } from '../src/index.js';
import { sampleReport } from '../src/sample.js';
import { renderText } from '../src/terminal.js';
import { serve } from '../src/server.js';
import { cardSvg } from '../web/card.js';
import { pickLanguage } from '../web/strings.js';

const TEXT = {
  en: {
    help: `
who-ate-my-ram: see which apps are eating your memory

  who-ate-my-ram            Measure, print a summary and open the visual report
  who-ate-my-ram --text     Only print the summary
  who-ate-my-ram --json     Print everything as JSON

  --card <file.svg>   Save the image to share, without opening anything
  --hide-names        Leave app names out of that image
  --demo              Use an example computer with made-up numbers
  --lang <en|es>      Language (default: the one your system uses)
  --port <number>     Port for the visual report (default: 7267)
  --no-open           Start the visual report without opening a browser
  --version, --help

It only reads. It never closes an app, asks for a password or sends anything.
`,
    open: (url) => `Visual report: ${url}\nPress Ctrl+C to stop.\n`,
    saved: (f) => `Saved ${f}`,
    failed: 'Could not measure memory',
    report: 'If this looks like a bug, please report it: https://github.com/saadjaime23-droid/who-ate-my-ram/issues',
  },
  es: {
    help: `
who-ate-my-ram: mira qué apps se están comiendo tu memoria

  who-ate-my-ram            Mide, muestra un resumen y abre el reporte visual
  who-ate-my-ram --text     Solo muestra el resumen
  who-ate-my-ram --json     Muestra todo en JSON

  --card <archivo.svg>   Guarda la imagen para compartir, sin abrir nada
  --hide-names           Quita los nombres de las apps de esa imagen
  --demo                 Usa una computadora de ejemplo con números inventados
  --lang <en|es>         Idioma (por defecto, el de tu sistema)
  --port <número>        Puerto del reporte visual (por defecto, 7267)
  --no-open              Prepara el reporte visual sin abrir el navegador
  --version, --help

Solo lee. Nunca cierra una app, no pide contraseñas y no manda nada.
`,
    open: (url) => `Reporte visual: ${url}\nPresiona Ctrl+C para terminar.\n`,
    saved: (f) => `Se guardó ${f}`,
    failed: 'No se pudo medir la memoria',
    report: 'Si parece un error, repórtalo: https://github.com/saadjaime23-droid/who-ate-my-ram/issues',
  },
};

const systemLanguage = () => pickLanguage(process.env.LC_ALL || process.env.LC_MESSAGES || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale);

function openBrowser(url) {
  const [cmd, args] =
    process.platform === 'win32' ? ['rundll32.exe', ['url.dll,FileProtocolHandler', url]]
    : process.platform === 'darwin' ? ['open', [url]]
    : ['xdg-open', [url]];
  const child = spawn(cmd, args, { stdio: 'ignore', detached: true });
  child.on('error', () => {}); // The address is printed anyway.
  child.unref();
}

let lang = systemLanguage();
try {
  const { values: o } = parseArgs({
    options: {
      text: { type: 'boolean' }, json: { type: 'boolean' }, demo: { type: 'boolean' }, card: { type: 'string' },
      'hide-names': { type: 'boolean' }, 'no-open': { type: 'boolean' }, lang: { type: 'string' }, port: { type: 'string' },
      help: { type: 'boolean', short: 'h' }, version: { type: 'boolean', short: 'v' },
    },
  });
  if (o.lang) lang = pickLanguage(o.lang);
  const t = TEXT[lang];

  if (o.help) {
    console.log(t.help);
  } else if (o.version) {
    console.log(JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
  } else {
    const take = o.demo ? async () => sampleReport() : () => measure();
    // Measured before the browser opens, so the report does not count itself.
    const report = await take();
    if (o.json) {
      console.log(JSON.stringify(report, null, 2));
    } else if (o.card) {
      fs.writeFileSync(o.card, cardSvg(report, { lang, hideNames: o['hide-names'] }));
      console.log(t.saved(o.card));
    } else {
      console.log(renderText(report, { lang, color: Boolean(process.stdout.isTTY) && !process.env.NO_COLOR }));
      if (!o.text) {
        const { url } = await serve({ first: report, measure: take, port: Number(o.port) || 7267 });
        const page = o.lang ? `${url}&lang=${lang}` : url;
        console.log(t.open(page));
        const headless = process.platform === 'linux' && !process.env.DISPLAY && !process.env.WAYLAND_DISPLAY;
        if (!o['no-open'] && !headless) openBrowser(page);
      }
    }
  }
} catch (err) {
  console.error(`${TEXT[lang].failed}: ${err.message}\n${TEXT[lang].report}`);
  process.exitCode = 1;
}
