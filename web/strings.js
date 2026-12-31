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
    how2: {
      open: 'First time? See how, step by step',
      title: 'Find out who ate yours',
      intro: 'It takes a few minutes the first time. After that, it is one line.',
      tabs: { windows: 'Windows', macos: 'Mac', linux: 'Linux' },
      steps: {
        windows: [
          ['Open Command Prompt', 'Press the Windows key, type cmd and press Enter. Do not use PowerShell: it may refuse to run the last command.'],
          ['Install Node.js and Git', 'Paste these lines, one at a time, and accept what they ask. If you already have both, skip this.', ['winget install OpenJS.NodeJS.LTS', 'winget install --id Git.Git -e --source winget'], 'Is winget missing? Download both from their pages and press Next until the end.', [['Node.js', 'https://nodejs.org/en/download'], ['Git', 'https://git-scm.com/downloads']]],
          ['Close that window and open a new one', 'Only a new window notices what you just installed. Press the Windows key, type cmd and press Enter again.'],
          ['Call the suspects', 'Paste this. The first time it asks if it can download the program: type y and press Enter.', [COMMAND]],
        ],
        macos: [
          ['Open Terminal', 'Press Command and the space bar, type Terminal and press Enter.'],
          ['Install Node.js', 'Download the installer from its page, open it and press Continue until the end. If you already have it, skip this.', [], '', [['Node.js', 'https://nodejs.org/en/download']]],
          ['Check that you have Git', 'Paste this. If it answers with a number, you do. If a window offers to install the developer tools, accept and wait.', ['git --version']],
          ['Call the suspects', 'Open a new Terminal window and paste this. The first time it asks if it can download the program: type y and press Enter.', [COMMAND]],
        ],
        linux: [
          ['Install Node.js and Git', 'On Ubuntu, Linux Mint or Debian, open a terminal and paste the first line. The second one has to answer 18 or more.', ['sudo apt install -y nodejs npm git', 'node --version'], 'On other systems, use their own package manager. If your version is too old, get a newer one from the Node.js page.', [['Node.js', 'https://nodejs.org/en/download']]],
          ['Call the suspects', 'Paste this. The first time it asks if it can download the program: type y and press Enter.', [COMMAND]],
        ],
      },
      last: [
        ['Look at the line-up', 'The report opens in your browser. If it does not, copy the address that starts with http://127.0.0.1 from the window and paste it there. Open the apps you use every day and press Measure again.'],
        ['Finish', 'Go back to the window and press Ctrl and C. Nothing keeps running. Next time you only need the command.'],
      ],
    },
    failed: 'Could not measure this time.',
    failedHelp: 'Check that who-ate-my-ram is still running in the terminal, then measure again.',
    how: 'How this is measured',
    method: {
      pss: 'Memory only your apps hold, which Linux gets back when they close. Copies of files on disk are left out.',
      footprint: 'The same figure as the Memory column in Activity Monitor.',
      'private-working-set': 'The same figure as the Memory column in Task Manager.',
    },
    local: 'This page is served from your own computer. It sends nothing anywhere.',
    project: 'Did it help? Star it on GitHub',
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
    how2: {
      open: '¿Primera vez? Mira cómo, paso a paso',
      title: 'Descubre quién se comió la tuya',
      intro: 'La primera vez toma unos minutos. Después es una sola línea.',
      tabs: { windows: 'Windows', macos: 'Mac', linux: 'Linux' },
      steps: {
        windows: [
          ['Abre el Símbolo del sistema', 'Presiona la tecla Windows, escribe cmd y presiona Enter. No uses PowerShell: puede negarse a correr el último comando.'],
          ['Instala Node.js y Git', 'Pega estas líneas, una por una, y acepta lo que pidan. Si ya tienes los dos, salta este paso.', ['winget install OpenJS.NodeJS.LTS', 'winget install --id Git.Git -e --source winget'], '¿No tienes winget? Descarga los dos desde sus páginas y presiona Siguiente hasta el final.', [['Node.js', 'https://nodejs.org/en/download'], ['Git', 'https://git-scm.com/downloads']]],
          ['Cierra esa ventana y abre otra', 'Solo una ventana nueva se entera de lo que acabas de instalar. Presiona la tecla Windows, escribe cmd y presiona Enter otra vez.'],
          ['Llama a los sospechosos', 'Pega esto. La primera vez pregunta si puede descargar el programa: escribe y, y presiona Enter.', [COMMAND]],
        ],
        macos: [
          ['Abre Terminal', 'Presiona Comando y la barra espaciadora, escribe Terminal y presiona Enter.'],
          ['Instala Node.js', 'Descarga el instalador de su página, ábrelo y presiona Continuar hasta el final. Si ya lo tienes, salta este paso.', [], '', [['Node.js', 'https://nodejs.org/en/download']]],
          ['Revisa que tengas Git', 'Pega esto. Si contesta con un número, lo tienes. Si una ventana ofrece instalar las herramientas de desarrollo, acepta y espera.', ['git --version']],
          ['Llama a los sospechosos', 'Abre otra ventana de Terminal y pega esto. La primera vez pregunta si puede descargar el programa: escribe y, y presiona Enter.', [COMMAND]],
        ],
        linux: [
          ['Instala Node.js y Git', 'En Ubuntu, Linux Mint o Debian, abre una terminal y pega la primera línea. La segunda tiene que contestar 18 o más.', ['sudo apt install -y nodejs npm git', 'node --version'], 'En otros sistemas, usa su propio gestor de paquetes. Si tu versión es muy vieja, consigue una más nueva en la página de Node.js.', [['Node.js', 'https://nodejs.org/en/download']]],
          ['Llama a los sospechosos', 'Pega esto. La primera vez pregunta si puede descargar el programa: escribe y, y presiona Enter.', [COMMAND]],
        ],
      },
      last: [
        ['Mira a los sospechosos', 'El reporte se abre en tu navegador. Si no, copia de la ventana la dirección que empieza con http://127.0.0.1 y pégala ahí. Abre las apps que usas todos los días y presiona Medir otra vez.'],
        ['Termina', 'Regresa a la ventana y presiona Ctrl y C. Nada se queda corriendo. La próxima vez solo necesitas el comando.'],
      ],
    },
    failed: 'Esta vez no se pudo medir.',
    failedHelp: 'Revisa que who-ate-my-ram siga corriendo en la terminal y mide otra vez.',
    how: 'Cómo se mide',
    method: {
      pss: 'La memoria que solo tienen tus apps y que Linux recupera al cerrarlas. No cuenta copias de archivos del disco.',
      footprint: 'La misma cifra que la columna Memoria del Monitor de Actividad.',
      'private-working-set': 'La misma cifra que la columna Memoria del Administrador de tareas.',
    },
    local: 'Esta página sale de tu propia computadora. No manda nada a ningún lado.',
    project: '¿Te sirvió? Dale una estrella en GitHub',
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
