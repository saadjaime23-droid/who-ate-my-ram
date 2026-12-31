const GB = 1024 ** 3;
const MB = 1024 ** 2;

export function size(bytes, lang = 'en') {
  const locale = lang === 'es' ? 'es-MX' : 'en-US';
  if (bytes >= 0.95 * GB) return `${(bytes / GB).toLocaleString(locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 })} GB`;
  return `${Math.max(bytes > 0 ? 1 : 0, Math.round(bytes / MB)).toLocaleString(locale)} MB`;
}

/** Installed memory is always a whole number: 16 GB, not 16.0 GB. */
export const whole = (bytes) => `${Math.round(bytes / GB)} GB`;

/** How people run it. Change it here, in both READMEs and in --help when it is on npm. */
export const COMMAND = 'npx github:saadjaime23-droid/who-ate-my-ram';

export const STRINGS = {
  en: {
    ate: (name, amount) => `${name} ate ${amount}.`,
    disguise: (n, amount) => `${n} browsers in disguise ate ${amount}.`,
    summary: (n, share, installed) =>
      n === 0
        ? `None of your open apps run on a browser engine. This computer has ${installed}.`
        : `${n === 1 ? 'One open app runs' : `${n} open apps run`} on a browser engine. That is ${share} of this computer’s ${installed}.`,
    kinds: { web: 'Apps on a browser engine', browser: 'Browsers', other: 'Other apps', system: 'System', free: 'Free', reserved: 'Reserved by hardware' },
    engineNote: {
      electron: 'Brings its own browser (Electron)',
      cef: 'Brings its own browser (CEF)',
      nwjs: 'Brings its own browser (NW.js)',
      qtwebengine: 'Brings its own browser (Qt WebEngine)',
      chromium: 'Brings its own browser (Chromium)',
      webview2: 'Runs on the Edge engine (WebView2)',
      webkit: 'Runs on the system web engine (WebKit)',
    },
    kindNote: { browser: 'Browser', other: 'No browser engine found' },
    processes: (n) => (n === 1 ? '1 process' : `${n} processes`),
    parts: { main: 'The app itself', pages: 'Windows and pages', graphics: 'Graphics', helpers: 'Helpers' },
    whatElse: 'What else could I use?',
    hide: 'Hide',
    details: 'Details',
    website: 'Use the website instead',
    websiteNote: 'Open it in a browser you already have open. It shares that engine instead of starting another one.',
    tip: 'Make it lighter',
    alternativesTitle: 'Apps without their own browser',
    noAlternatives: 'Nobody has suggested a lighter option yet.',
    suggest: 'Suggest one',
    builtWith: (b, l, terminal) => `${terminal ? 'Runs in the terminal. ' : ''}Built with ${b}. License: ${l}.`,
    source: 'Source code',
    pick: (name) => `Pretend ${name} is closed`,
    pickHint: 'Tick the apps you could close or replace.',
    without: (n, amount) => (n === 1 ? `Without that app you get ${amount} back.` : `Without those ${n} apps you get ${amount} back.`),
    clear: 'Untick all',
    showMore: (n) => (n === 1 ? 'Show 1 smaller app' : `Show ${n} smaller apps`),
    smaller: 'Smaller apps',
    again: 'Measure again',
    measuring: 'Measuring…',
    share: 'Make an image to share',
    shareTitle: 'Share your line-up',
    lineup: 'The taller the creature, the more memory it ate. Glasses and a moustache mean it is a browser in disguise. Pick one to send it home.',
    hideNames: 'Hide app names',
    download: 'Download image',
    copyText: 'Copy text',
    copied: 'Copied',
    close: 'Close',
    beforeTitle: 'Did it help?',
    beforeIntro: 'Save this measurement, replace or close something, and come back. You will see what really changed, not an estimate.',
    beforeSave: 'Save as my “before”',
    beforeSaved: (date) => `Your “before” is from ${date}. Compare with the same things open, or the numbers will not mean much.`,
    beforeBack: (amount) => `${amount} back since then.`,
    beforeMore: (amount) => `${amount} more than then.`,
    beforeSame: 'About the same as then.',
    beforeForget: 'Forget it',
    then: 'Before',
    now: 'Now',
    overflow: (amount) => `Your apps add up to ${amount} more than what is in use, because part of them is compressed or moved to disk.`,
    swap: (amount) => `Another ${amount} was moved to disk because memory ran short.`,
    demo: 'This is an example computer with made-up numbers. To see yours, run that in a terminal.',
    stickTitle: 'What they left you',
    needsNode: 'It needs Node.js 18 or newer and Git. Nothing is installed and nothing leaves your computer.',
    copy: 'Copy',
    failed: 'Could not measure this time.',
    failedHelp: 'Check that who-ate-my-ram is still running in the terminal, then measure again.',
    how: 'How this is measured',
    method: {
      pss: 'Memory only your apps hold, which Linux gets back when they close. Copies of files on disk are left out.',
      footprint: 'The same figure as the Memory column in Activity Monitor.',
      'private-working-set': 'The same figure as the Memory column in Task Manager.',
    },
    local: 'This page is served from your own computer. It sends nothing anywhere.',
    project: 'Project on GitHub',
    cell: (amount) => `Each square is ${amount}.`,
    app: 'App',
    memory: 'Memory',
    anon: (n) => `App ${n}`,
    cardLine: (n, amount, installed) => (n === 0 ? `No apps on a browser engine in my ${installed}.` : `${n === 1 ? '1 browser' : `${n} browsers`} in disguise ate ${amount} of my ${installed}.`),
    shareText: (n, amount, installed) => `${STRINGS.en.cardLine(n, amount, `${installed} of RAM`)} See yours: ${COMMAND}`,
  },
  es: {
    ate: (name, amount) => `${name} se comió ${amount}.`,
    disguise: (n, amount) => `${n} navegadores disfrazados se comieron ${amount}.`,
    summary: (n, share, installed) =>
      n === 0
        ? `Ninguna de tus apps abiertas usa un motor de navegador. Esta computadora tiene ${installed}.`
        : `${n === 1 ? 'Una app abierta usa' : `${n} apps abiertas usan`} un motor de navegador. Es el ${share} de los ${installed} de esta computadora.`,
    kinds: { web: 'Apps con motor de navegador', browser: 'Navegadores', other: 'Otras apps', system: 'Sistema', free: 'Libre', reserved: 'Reservada por el equipo' },
    engineNote: {
      electron: 'Trae su propio navegador (Electron)',
      cef: 'Trae su propio navegador (CEF)',
      nwjs: 'Trae su propio navegador (NW.js)',
      qtwebengine: 'Trae su propio navegador (Qt WebEngine)',
      chromium: 'Trae su propio navegador (Chromium)',
      webview2: 'Usa el motor de Edge (WebView2)',
      webkit: 'Usa el motor web del sistema (WebKit)',
    },
    kindNote: { browser: 'Navegador', other: 'Sin motor de navegador a la vista' },
    processes: (n) => (n === 1 ? '1 proceso' : `${n} procesos`),
    parts: { main: 'La app en sí', pages: 'Ventanas y páginas', graphics: 'Gráficos', helpers: 'Auxiliares' },
    whatElse: '¿Qué otra podría usar?',
    hide: 'Ocultar',
    details: 'Detalles',
    website: 'Usar la página web',
    websiteNote: 'Ábrela en un navegador que ya tengas abierto. Comparte ese motor en vez de arrancar otro.',
    tip: 'Hacerla más ligera',
    alternativesTitle: 'Apps sin navegador propio',
    noAlternatives: 'Nadie ha sugerido todavía una opción más ligera.',
    suggest: 'Sugerir una',
    builtWith: (b, l, terminal) => `${terminal ? 'Se usa en la terminal. ' : ''}Hecha con ${b}. Licencia: ${l.replace(' or ', ' o ')}.`,
    source: 'Código fuente',
    pick: (name) => `Imaginar ${name} cerrada`,
    pickHint: 'Marca las apps que podrías cerrar o cambiar.',
    without: (n, amount) => (n === 1 ? `Sin esa app recuperas ${amount}.` : `Sin esas ${n} apps recuperas ${amount}.`),
    clear: 'Desmarcar todas',
    showMore: (n) => (n === 1 ? 'Ver 1 app más pequeña' : `Ver ${n} apps más pequeñas`),
    smaller: 'Apps más pequeñas',
    again: 'Medir otra vez',
    measuring: 'Midiendo…',
    share: 'Crear imagen para compartir',
    shareTitle: 'Comparte a tus sospechosos',
    lineup: 'Entre más alto, más memoria se comió. Si trae lentes y bigote, es un navegador disfrazado. Elige uno para mandarlo a su casa.',
    hideNames: 'Ocultar nombres de apps',
    download: 'Descargar imagen',
    copyText: 'Copiar texto',
    copied: 'Copiado',
    close: 'Cerrar',
    beforeTitle: '¿Sirvió de algo?',
    beforeIntro: 'Guarda esta medición, cambia o cierra algo y regresa. Verás lo que cambió de verdad, no un estimado.',
    beforeSave: 'Guardar como mi “antes”',
    beforeSaved: (date) => `Tu “antes” es del ${date}. Compara con las mismas cosas abiertas; si no, los números dicen poco.`,
    beforeBack: (amount) => `Recuperaste ${amount} desde entonces.`,
    beforeMore: (amount) => `${amount} más que entonces.`,
    beforeSame: 'Casi igual que entonces.',
    beforeForget: 'Olvidarlo',
    then: 'Antes',
    now: 'Ahora',
    overflow: (amount) => `Tus apps suman ${amount} más que lo que está en uso, porque una parte está comprimida o pasó al disco.`,
    swap: (amount) => `Otros ${amount} pasaron al disco porque faltó memoria.`,
    demo: 'Esta es una computadora de ejemplo con números inventados. Para ver la tuya, corre eso en una terminal.',
    stickTitle: 'Lo que te dejaron',
    needsNode: 'Necesita Node.js 18 o más nuevo y Git. No instala nada y nada sale de tu computadora.',
    copy: 'Copiar',
    failed: 'Esta vez no se pudo medir.',
    failedHelp: 'Revisa que who-ate-my-ram siga corriendo en la terminal y mide otra vez.',
    how: 'Cómo se mide',
    method: {
      pss: 'La memoria que solo tienen tus apps y que Linux recupera al cerrarlas. No cuenta copias de archivos del disco.',
      footprint: 'La misma cifra que la columna Memoria del Monitor de Actividad.',
      'private-working-set': 'La misma cifra que la columna Memoria del Administrador de tareas.',
    },
    local: 'Esta página sale de tu propia computadora. No manda nada a ningún lado.',
    project: 'Proyecto en GitHub',
    cell: (amount) => `Cada cuadrito son ${amount}.`,
    app: 'App',
    memory: 'Memoria',
    anon: (n) => `App ${n}`,
    cardLine: (n, amount, installed) => (n === 0 ? `Ninguna app con motor de navegador en mis ${installed}.` : `${n === 1 ? '1 navegador disfrazado se comió' : `${n} navegadores disfrazados se comieron`} ${amount} de mis ${installed}.`),
    shareText: (n, amount, installed) => `${STRINGS.es.cardLine(n, amount, `${installed} de RAM`)} Mira la tuya: ${COMMAND}`,
  },
};

export const pickLanguage = (tag) => (/^es\b/i.test(tag ?? '') ? 'es' : 'en');

export function headline(report) {
  const web = report.apps.filter((a) => a.kind === 'web');
  const webBytes = web.reduce((n, a) => n + a.bytes, 0);
  return { top: report.apps[0] ?? null, webCount: web.length, webBytes, share: `${Math.round((webBytes / report.memory.installed) * 100)}%` };
}

/** The first thing people read. The joke only appears when it is true. */
export function title(report, lang = 'en') {
  const t = STRINGS[lang];
  const { top, webCount, webBytes } = headline(report);
  if (!top) return '';
  if (webCount >= 2 && webBytes >= top.bytes) return t.disguise(webCount, size(webBytes, lang));
  return t.ate(top.name, size(top.bytes, lang));
}
