// Pages of the site besides the demo. They answer what people ask before they know this tool exists.
import { creature } from '../web/suspects.js';
import { COMMAND, STRINGS } from '../web/strings.js';

export const SITE = 'https://saadjaime23-droid.github.io/who-ate-my-ram/';
export const REPO = 'https://github.com/saadjaime23-droid/who-ate-my-ram';
export const LANGS = ['en', 'es'];
export const homePath = (lang) => (lang === 'es' ? 'es/' : '');

/** Lists every Electron app that is installed. A test runs them. */
export const FIND = {
  windows: 'Get-ChildItem $env:LOCALAPPDATA, $env:ProgramFiles -Recurse -Depth 4 -Filter app.asar -ErrorAction SilentlyContinue | ForEach-Object FullName',
  macos: 'ls -d /Applications/*.app/Contents/Frameworks/Electron\\ Framework.framework',
  linux: 'ls /opt/*/resources/app.asar /usr/lib/*/resources/app.asar /usr/share/*/resources/app.asar 2>/dev/null',
};

const NEWS = {
  phoenix: ['https://support.discord.com/hc/en-us/articles/45653406599575-How-to-Try-Discord-Phoenix-with-Nitro-Early-Access', 'Discord', '2026-12-15'],
  notes: ['https://discord.com/blog/discord-patch-notes-december-14-2026', 'Discord', '2026-12-14'],
  rust: ['https://www.windowslatest.com/2026/11/05/discord-is-killing-its-electron-app-that-can-eat-4gb-of-ram-on-windows-11-and-the-rust-rebuild-uses-just-290mb/', 'Windows Latest', '2026-11-05'],
  mode: ['https://www.windowslatest.com/2026/09/27/electron-is-one-of-windows-11s-biggest-ram-offenders-and-discords-game-mode-doesnt-fix-it/', 'Windows Latest', '2026-09-27'],
};

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const link = (url, text) => `<a href="${esc(url)}">${esc(text)}</a>`;
const day = (d, lang) => new Date(`${d}T12:00`).toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { dateStyle: 'long' });
const block = (cmd, lang) => `<div class="command"><code>${esc(cmd)}</code><button type="button" data-copy>${STRINGS[lang].copy}</button></div>`;
const table = (heads, rows, cls = '') => `<div class="scroll"><table${cls && ` class="${cls}"`}><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td data-is="${heads[i]}">${c}</td>` : `<th>${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
const anchor = (app) => app.id;
const SYSTEMS = { windows: 'Windows', macos: 'macOS', linux: 'Linux' };

const withOptions = (catalog) => catalog.filter((a) => a.alternatives?.length);
/** Browsers carry an engine because that is their job. */
const disguised = (catalog) => catalog.filter((a) => !a.tip);

export const PAGES = [
  {
    id: 'which', date: '2026-12-30', suspect: 'Slack',
    en: {
      slug: 'which-apps-use-electron', title: 'Which apps use Electron, and how to check yours',
      about: 'How to tell if an app is built on Electron, CEF or WebView2 on Windows, macOS and Linux, with one command or by looking at its files, and a list of common ones.',
      intro: 'Electron is a kit for making desktop apps out of web pages. Each app made with it brings its own copy of Chromium, the engine inside Google Chrome. Five of those open is like having five browsers.',
      body: ({ catalog, to }) => `<h2>The quick way</h2><p>This tool looks at every app you have open, says which ones run on a browser engine and adds up the memory of each. It reads and nothing else: it closes no app and sends nothing.</p>${block(COMMAND, 'en')}<p class="small">You need <a href="https://nodejs.org">Node.js</a> 18 or newer. ${link(to(''), 'See what it looks like')}.</p>
<h2>By hand, on Windows</h2><ol><li>Open the app, and then Task Manager with Ctrl, Shift and Esc.</li><li>Right-click the app and choose Open file location.</li><li>Look for one of these files, there or in the folder next to it:</li></ol>
${table(['File', 'What it means'], [['<code>resources\\app.asar</code>', 'Electron'], ['<code>libcef.dll</code>', 'CEF, which is Chromium too'], ['<code>nw.dll</code>', 'NW.js, also Chromium'], ['<code>msedgewebview2.exe</code>', 'WebView2. It appears in Task Manager, under the app. It uses the Edge that Windows already has, but still opens processes of its own']])}
<p>To list every Electron app you have installed, paste this in PowerShell. It can take a minute.</p>${block(FIND.windows, 'en')}
<h2>By hand, on a Mac</h2><ol><li>In Applications, right-click the app and choose Show Package Contents.</li><li>Open Contents, and then Frameworks.</li><li><code>Electron Framework.framework</code> means Electron. <code>Chromium Embedded Framework.framework</code> means CEF.</li></ol><p>To list them all, paste this in Terminal:</p>${block(FIND.macos, 'en')}
<h2>By hand, on Linux</h2><p>Look for <code>resources/app.asar</code> or <code>libcef.so</code> in the app’s folder. To list the usual places:</p>${block(FIND.linux, 'en')}<p class="small">Apps from Flatpak and Snap live elsewhere, and this line does not see them. The tool does.</p>
<h2>Common apps that run on a browser engine</h2><p>These are the ones in our catalog. Some do it on one system and not on another: WhatsApp, for instance, is a web page on Windows and a native app on Mac. If in doubt, check yours.</p>
<ul class="names">${disguised(catalog).map((a) => `<li>${a.alternatives?.length ? `<a href="${to('swap')}#${anchor(a)}">${esc(a.name)}</a>` : esc(a.name)}</li>`).join('')}</ul><p class="small">The ones with a link have lighter alternatives. ${link(`${REPO}/issues/new/choose`, 'Tell us which one is missing')}.</p>
<h2>Is that bad?</h2><p>Not by itself. It lets a small team make one app for every system. The price is memory, and it matters when you have several open and little RAM. Measure before you uninstall anything.</p>`,
    },
    es: {
      slug: 'que-apps-usan-electron', title: 'Qué apps usan Electron y cómo saber si la tuya lo usa',
      about: 'Cómo saber si una app está hecha con Electron, CEF o WebView2 en Windows, macOS y Linux, con un comando o mirando sus archivos, y una lista de las más comunes.',
      intro: 'Electron es un kit para hacer apps de escritorio con páginas web. Cada app hecha así trae su propia copia de Chromium, el motor de Google Chrome. Tener cinco abiertas es como tener cinco navegadores.',
      body: ({ catalog, to }) => `<h2>La forma rápida</h2><p>Esta herramienta mira cada app que tienes abierta, dice cuáles usan un motor de navegador y suma la memoria de cada una. Solo lee: no cierra ninguna app y no manda nada.</p>${block(COMMAND, 'es')}<p class="small">Necesitas <a href="https://nodejs.org">Node.js</a> 18 o más nuevo. ${link(to(''), 'Mira cómo se ve')}.</p>
<h2>A mano, en Windows</h2><ol><li>Abre la app y luego el Administrador de tareas con Ctrl, Shift y Esc.</li><li>Haz clic derecho en la app y elige Abrir ubicación del archivo.</li><li>Busca uno de estos archivos, ahí o en la carpeta de al lado:</li></ol>
${table(['Archivo', 'Qué significa'], [['<code>resources\\app.asar</code>', 'Electron'], ['<code>libcef.dll</code>', 'CEF, que también es Chromium'], ['<code>nw.dll</code>', 'NW.js, también Chromium'], ['<code>msedgewebview2.exe</code>', 'WebView2. Aparece en el Administrador de tareas, debajo de la app. Usa el Edge que Windows ya trae, pero aun así abre sus propios procesos']])}
<p>Para ver todas las apps de Electron que tienes instaladas, pega esto en PowerShell. Puede tardar un minuto.</p>${block(FIND.windows, 'es')}
<h2>A mano, en una Mac</h2><ol><li>En Aplicaciones, haz clic derecho en la app y elige Mostrar contenido del paquete.</li><li>Abre Contents y luego Frameworks.</li><li><code>Electron Framework.framework</code> es Electron. <code>Chromium Embedded Framework.framework</code> es CEF.</li></ol><p>Para verlas todas, pega esto en la Terminal:</p>${block(FIND.macos, 'es')}
<h2>A mano, en Linux</h2><p>Busca <code>resources/app.asar</code> o <code>libcef.so</code> en la carpeta de la app. Para ver los lugares de siempre:</p>${block(FIND.linux, 'es')}<p class="small">Las apps de Flatpak y Snap viven en otro lado y esta línea no las ve. La herramienta sí.</p>
<h2>Apps comunes que usan un motor de navegador</h2><p>Son las de nuestro catálogo. Algunas lo hacen en un sistema y en otro no: WhatsApp, por ejemplo, es una página web en Windows y una app nativa en Mac. Si tienes duda, revisa la tuya.</p>
<ul class="names">${disguised(catalog).map((a) => `<li>${a.alternatives?.length ? `<a href="${to('swap')}#${anchor(a)}">${esc(a.name)}</a>` : esc(a.name)}</li>`).join('')}</ul><p class="small">Las que tienen enlace tienen alternativas más ligeras. ${link(`${REPO}/issues/new/choose`, 'Dinos cuál falta')}.</p>
<h2>¿Eso es malo?</h2><p>Por sí solo, no. Permite que un equipo chico haga una sola app para todos los sistemas. El precio es la memoria, y se nota cuando tienes varias abiertas y poca RAM. Mide antes de desinstalar algo.</p>`,
    },
  },
  {
    id: 'swap', date: '2026-12-30', suspect: 'Notion',
    en: {
      slug: 'electron-app-alternatives', title: 'Lighter alternatives to Electron apps',
      about: 'Open source apps that do not carry a browser inside, to use instead of VS Code, Postman, Notion, Obsidian, 1Password and more, with what you lose in each case.',
      intro: 'Open source apps that do not carry a browser inside, for the most common ones that do. What you lose with each one is written next to it, because there is always something.',
      body: ({ catalog, to }) => swapBody(catalog, 'en', to),
    },
    es: {
      slug: 'alternativas-a-apps-electron', title: 'Alternativas ligeras a las apps de Electron',
      about: 'Apps de código abierto que no traen un navegador adentro, para usar en lugar de VS Code, Postman, Notion, Obsidian, 1Password y más, con lo que pierdes en cada caso.',
      intro: 'Apps de código abierto que no traen un navegador adentro, para las más comunes que sí lo traen. Junto a cada una dice lo que pierdes, porque siempre se pierde algo.',
      body: ({ catalog, to }) => swapBody(catalog, 'es', to),
    },
  },
  {
    id: 'discord', date: '2026-12-30', suspect: 'Discord',
    en: {
      slug: 'why-discord-uses-so-much-ram', title: 'Why Discord uses so much RAM, and what to do',
      about: 'Discord carries a whole Chromium inside. How much memory is normal, what you can do today, what does not help, and who can already use the version without Electron.',
      intro: 'Because the desktop app is a web page with its own browser. It is built on Electron, so it brings a whole copy of Chromium that it shares with nobody. A version without it already exists, for now only for people who pay.',
      body: ({ to }) => `<h2>How much is normal</h2><p>In December 2025 somebody from Discord wrote that normal use is under 1 GB, and that they were testing a restart when the app goes over 4 GB. The Windows Latest writer who quoted it sees between 1 and 2 GB on his computer, even idle. So a few hundred megabytes is what you should expect, and several gigabytes is not.</p>
<h2>What you can do today</h2><ol><li><b>Measure it whole.</b> Discord is several processes, and looking at only one is misleading. In Task Manager, look at the total of the group. Or use this, which adds up every app you have open:${block(COMMAND, 'en')}</li><li><b>Really close it.</b> The X usually leaves it running next to the clock. Right-click its icon there and choose Quit Discord.</li><li><b>Use it in a browser tab.</b> At <a href="https://discord.com/app">discord.com/app</a> it shares the engine you already have open instead of starting another. In exchange, push to talk only works with the tab in front, and there is no overlay in games.</li><li><b>Restart it after a long day.</b> If it has grown for hours, quit and open it again.</li></ol>
<h2>What does not help</h2><p>Discord’s Game Mode, from September 2026, lowers processor and graphics use. What has been published about it says nothing about memory. The update to Electron 42 that same month used about 17% less processor and about 4% more memory, by Discord’s own figures.</p>
<h2>The version without Electron</h2><p>In early November 2026 its technical director, Stanislav Vishnevskiy, confirmed that Discord is rebuilding the app in Rust, and that Electron goes away. He showed an early build on Windows 11 using 290.2 MB. That is one screenshot, not a test.</p><p>It is called Phoenix, and since December 10, 2026 people who pay for Nitro can turn it on: on a computer, open User Settings, search for Phoenix and choose Switch to Phoenix. You can go back from the same place. Discord says that it uses a fraction of the memory and gives no figure, that it still has rough edges, and that it will be free for everybody when it is ready. There is no date for that.</p>
<h2>And the others?</h2><p>Discord is not alone: Slack, Notion and VS Code do the same. ${link(to('which'), 'See which apps use Electron')} and ${link(to('swap'), 'which ones have a lighter alternative')}.</p>
${sources('en')}`,
    },
    es: {
      slug: 'por-que-discord-consume-mucha-ram', title: 'Por qué Discord consume mucha RAM y qué puedes hacer',
      about: 'Discord trae un Chromium completo adentro. Cuánta memoria es normal, qué puedes hacer hoy, qué no sirve y quién puede usar ya la versión sin Electron.',
      intro: 'Porque la app de escritorio es una página web con su propio navegador. Está hecha con Electron, así que trae una copia completa de Chromium que no comparte con nadie. Ya existe una versión sin eso, por ahora solo para quien paga.',
      body: ({ to }) => `<h2>Cuánto es normal</h2><p>En diciembre de 2025, alguien de Discord escribió que el uso normal es de menos de 1 GB, y que estaban probando un reinicio cuando la app pasa de 4 GB. El redactor de Windows Latest que lo citó ve entre 1 y 2 GB en su computadora, hasta sin usarla. Así que unos cientos de megas es lo esperable, y varios gigas no.</p>
<h2>Qué puedes hacer hoy</h2><ol><li><b>Mídelo completo.</b> Discord son varios procesos, y ver solo uno engaña. En el Administrador de tareas, mira el total del grupo. O usa esto, que suma cada app que tengas abierta:${block(COMMAND, 'es')}</li><li><b>Ciérralo de verdad.</b> La X casi siempre lo deja corriendo junto al reloj. Haz clic derecho en su icono y elige Salir de Discord.</li><li><b>Úsalo en una pestaña.</b> En <a href="https://discord.com/app">discord.com/app</a> comparte el motor que ya tienes abierto en vez de arrancar otro. A cambio, pulsar para hablar solo funciona con la pestaña al frente, y no hay overlay en los juegos.</li><li><b>Reinícialo después de un día largo.</b> Si lleva horas creciendo, ciérralo y ábrelo otra vez.</li></ol>
<h2>Qué no sirve</h2><p>El Game Mode de Discord, de septiembre de 2026, baja el uso de procesador y de gráficos. Lo que se ha publicado sobre él no dice nada de la memoria. La actualización a Electron 42 de ese mismo mes usa alrededor de 17% menos procesador y alrededor de 4% más memoria, según las cifras de Discord.</p>
<h2>La versión sin Electron</h2><p>A principios de noviembre de 2026 su director técnico, Stanislav Vishnevskiy, confirmó que Discord está rehaciendo la app en Rust y que Electron se va. Enseñó una versión temprana en Windows 11 que usaba 290.2 MB. Es una captura, no una prueba.</p><p>Se llama Phoenix, y desde el 10 de diciembre de 2026 la puede activar quien paga Nitro: en la computadora, abre los ajustes de usuario, busca Phoenix y elige cambiar a Phoenix. Desde ahí mismo puedes regresar. Discord dice que usa una fracción de la memoria, sin dar una cifra, que todavía tiene detalles por pulir y que será gratis para todos cuando esté lista. Para eso no hay fecha.</p>
<h2>¿Y las demás?</h2><p>Discord no es la única: Slack, Notion y VS Code hacen lo mismo. ${link(to('which'), 'Mira qué apps usan Electron')} y ${link(to('swap'), 'cuáles tienen una alternativa más ligera')}.</p>
${sources('es')}`,
    },
  },
];

function sources(lang) {
  const text = lang === 'es' ? { title: 'Fuentes', phoenix: 'Cómo activar Phoenix, quién puede y en qué sistemas', notes: 'La fecha en que salió para Nitro', rust: 'El anuncio de la versión en Rust, la cita sobre el uso normal y el reinicio', mode: 'Game Mode y las cifras de Electron 42' } : { title: 'Sources', phoenix: 'How to turn Phoenix on, who can and on which systems', notes: 'The date it came out for Nitro', rust: 'The announcement of the Rust version, the quote about normal use and the restart', mode: 'Game Mode and the Electron 42 figures' };
  return `<h2>${text.title}</h2><ul>${['phoenix', 'notes', 'rust', 'mode'].map((k) => `<li>${text[k]}: ${link(NEWS[k][0], NEWS[k][1])}, ${day(NEWS[k][2], lang)}.</li>`).join('')}</ul>`;
}

function swapBody(catalog, lang, to) {
  const w = lang === 'es'
    ? { instead: 'En lugar de', heads: ['App', 'Hecha con', 'Funciona en', 'Lo que pierdes'], terminal: 'en la terminal', only: 'Sin alternativa, pero con página web', onlyText: 'Para estas no conocemos una alternativa de código abierto que valga la pena, pero todas se pueden usar en una pestaña. Ahí comparten el motor que ya tienes abierto en vez de arrancar otro.', rules: 'Cómo las elegimos', rulesText: 'Son de código abierto y no traen Electron, CEF ni Qt WebEngine. No probamos cada una contra la original, así que mide antes y después en tu computadora:', missing: 'Propón otra', list: 'En esta página' }
    : { instead: 'Instead of', heads: ['App', 'Built with', 'Works on', 'What you lose'], terminal: 'in the terminal', only: 'No alternative, but a web page', onlyText: 'We do not know an open source alternative worth it for these, but all of them work in a browser tab. There they share the engine you already have open instead of starting another.', rules: 'How we choose them', rulesText: 'They are open source and do not carry Electron, CEF or Qt WebEngine. We have not tested each one against the original, so measure before and after on your own computer:', missing: 'Suggest another', list: 'On this page' };
  const some = withOptions(catalog);
  return `<nav aria-label="${w.list}"><ul class="names">${some.map((a) => `<li><a href="#${anchor(a)}">${esc(a.name)}</a></li>`).join('')}</ul></nav>
${some.map((a) => `<h2 id="${anchor(a)}">${w.instead} ${esc(a.name)}</h2>${table(w.heads, a.alternatives.map((x) => [link(x.url, x.name), `${esc(x.builtWith)}${x.terminal ? `, ${w.terminal}` : ''}`, x.os.map((o) => SYSTEMS[o]).join(', '), esc(x.note[lang])]), 'swap')}`).join('\n')}
<h2>${w.only}</h2><p>${w.onlyText}</p><ul class="names">${disguised(catalog).filter((a) => a.website && !a.alternatives?.length).map((a) => `<li>${link(a.website, a.name)}</li>`).join('')}</ul>
<h2>${w.rules}</h2><p>${w.rulesText}</p>${block(COMMAND, lang)}<p class="small">${link(`${REPO}/blob/main/CONTRIBUTING.md`, w.missing)}. ${link(to('which'), PAGES[0][lang].title)}.</p>`;
}

const TEXT = {
  en: {
    homeTitle: 'who-ate-my-ram: see which apps are eating your RAM', other: 'Español', demo: 'Demo', star: 'Did it help? Star it on GitHub', more: 'Read more', wrong: 'Something wrong?', updated: (d) => `Checked on ${d}.`,
    homeAbout: 'One free command for Windows, macOS and Linux that adds up the RAM of each app, finds the ones built on Electron or Chromium, and suggests lighter alternatives.',
    h1: 'See which apps are eating your RAM', intro: 'One command adds up the memory of each app, says which ones are a browser in disguise and what to use instead. It works on Windows, macOS and Linux, it is free, and nothing leaves your computer.',
  },
  es: {
    homeTitle: 'who-ate-my-ram: mira qué apps se comen tu RAM', other: 'English', demo: 'Demostración', star: '¿Te sirvió? Dale una estrella en GitHub', more: 'Para leer más', wrong: '¿Algo está mal?', updated: (d) => `Revisado el ${d}.`,
    homeAbout: 'Un comando gratis para Windows, macOS y Linux que suma la RAM de cada app, encuentra las hechas con Electron o Chromium y sugiere alternativas más ligeras.',
    h1: 'Mira qué apps se comen tu RAM', intro: 'Un comando suma la memoria de cada app, dice cuáles son un navegador disfrazado y qué usar en su lugar. Funciona en Windows, macOS y Linux, es gratis y nada sale de tu computadora.',
  },
};

const pathOf = (id, lang) => (id ? `${homePath(lang)}${PAGES.find((p) => p.id === id)[lang].slug}/` : homePath(lang));

function head({ lang, id, title, about }) {
  const url = SITE + pathOf(id, lang);
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(about)}">
<link rel="canonical" href="${url}">
${LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE}${pathOf(id, l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}${pathOf(id, 'en')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="who-ate-my-ram">
<meta property="og:locale" content="${lang === 'es' ? 'es_MX' : 'en_US'}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(about)}">
<meta property="og:image" content="${SITE}social-preview.png">
<meta name="twitter:card" content="summary_large_image">`;
}

export const homeHead = (lang) => head({ lang, id: '', title: TEXT[lang].homeTitle, about: TEXT[lang].homeAbout });
/** Title and address of every page, for the list at the end of the demo. */
export const reading = Object.fromEntries(LANGS.map((l) => [l, { title: TEXT[l].more, links: PAGES.map((p) => [SITE + pathOf(p.id, l), p[l].title]) }]));
/** What the front page says before its script runs, for readers that do not run it. */
export const homeBody = (lang) => `<div class="wrap error"><h1 class="long">${TEXT[lang].h1}</h1><p class="lead">${TEXT[lang].intro}</p><p><code>${COMMAND}</code></p><ul>${reading[lang].links.map(([url, title]) => `<li>${link(url, title)}</li>`).join('')}<li>${link(REPO, 'GitHub')}</li></ul></div>`;

export function page(p, lang, { catalog, icon }) {
  const w = TEXT[lang];
  const other = lang === 'en' ? 'es' : 'en';
  const root = '../'.repeat(lang === 'es' ? 2 : 1);
  const to = (id) => root + pathOf(id, lang);
  const { title, about, intro, body } = p[lang];
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head({ lang, id: p.id, title, about })}
<link rel="icon" type="image/svg+xml" href="${icon}">
<link rel="stylesheet" href="${root}assets/style.css">
</head>
<body class="page">
<header class="top"><a class="brand" href="${to('')}"><img src="${icon}" width="30" height="30" alt="">who-ate-my-ram</a><nav class="tools"><a href="${to('')}">${w.demo}</a><a href="${root}${pathOf(p.id, other)}" hreflang="${other}" lang="${other}">${w.other}</a></nav></header>
<main>
<div class="wall"><div class="wrap"><div><h1 class="long">${esc(title)}</h1><p class="lead">${esc(intro)}</p></div><svg viewBox="-60 -112 120 116" aria-hidden="true">${creature({ name: p.suspect, kind: 'web' }, { h: 92, uid: 'one' })}</svg></div></div>
<article class="wrap">
${body({ catalog, to })}
<nav class="reads" aria-labelledby="reads"><h2 id="reads">${w.more}</h2><ul>${PAGES.filter((x) => x !== p).map((x) => `<li>${link(to(x.id), x[lang].title)}</li>`).join('')}</ul></nav>
<footer><span>${w.updated(day(p.date, lang))} ${link(`${REPO}/issues/new/choose`, w.wrong)}</span><span>${link(REPO, w.star)}</span></footer>
</article>
</main>
<script>
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-copy]');
  if (!b) return;
  const code = b.previousElementSibling;
  try { await navigator.clipboard.writeText(code.textContent); } catch { getSelection().selectAllChildren(code); document.execCommand('copy'); }
  const label = b.textContent;
  b.textContent = ${JSON.stringify(STRINGS[lang].copied)};
  setTimeout(() => (b.textContent = label), 1600);
});
</script>
</body>
</html>
`;
}

export const pagePath = pathOf;
export function sitemap() {
  const latest = PAGES.map((p) => p.date).sort().at(-1);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[{ id: '', date: latest }, ...PAGES].flatMap(({ id, date }) => LANGS.map((l) => `<url><loc>${SITE}${pathOf(id, l)}</loc><lastmod>${date}</lastmod>${LANGS.map((o) => `<xhtml:link rel="alternate" hreflang="${o}" href="${SITE}${pathOf(id, o)}"/>`).join('')}</url>`)).join('\n')}
</urlset>
`;
}
