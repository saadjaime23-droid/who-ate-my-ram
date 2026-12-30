import fs from 'node:fs';
import path from 'node:path';

/**
 * Browsers. They are shown apart: carrying a browser engine is their job.
 * Matched against the program file name, without extension.
 */
const BROWSERS = [
  [/^(google-)?chrome(-stable|-beta|-unstable)?$|^google chrome( beta| canary| dev)?$/i, 'Google Chrome'],
  [/^chromium(-browser)?$/i, 'Chromium'],
  [/^(msedge|microsoft-edge(-stable|-beta|-dev)?|microsoft edge( beta| dev| canary)?)$/i, 'Microsoft Edge'],
  [/^brave(-browser)?( browser)?$/i, 'Brave'],
  [/^(firefox|firefox-bin|firefox-esr|firefox developer edition|firefox nightly)$/i, 'Firefox'],
  [/^(vivaldi|vivaldi-bin)$/i, 'Vivaldi'],
  [/^(opera|opera gx)$/i, 'Opera'],
  [/^(zen|zen-bin|zen browser)$/i, 'Zen Browser'],
  [/^librewolf$/i, 'LibreWolf'],
  [/^waterfox$/i, 'Waterfox'],
  [/^(helium|helium-browser)$/i, 'Helium'],
  [/^(arc|dia|safari|orion)$/i, null],
  [/^tor browser$/i, 'Tor Browser'],
  [/^epiphany(-browser)?$|^gnome web$/i, 'GNOME Web'],
];

export function browserName(programName) {
  for (const [pattern, name] of BROWSERS) if (pattern.test(programName)) return name ?? programName;
  return null;
}

export const ENGINES = {
  electron: { label: 'Electron', own: true },
  cef: { label: 'CEF', own: true },
  nwjs: { label: 'NW.js', own: true },
  qtwebengine: { label: 'Qt WebEngine', own: true },
  chromium: { label: 'Chromium', own: true },
  webview2: { label: 'WebView2', own: false },
  webkit: { label: 'WebKit', own: false },
};

const exists = (p) => {
  try {
    return fs.existsSync(p);
  } catch {
    return false;
  }
};

/**
 * Looks for the files each engine ships with. `probe` is replaceable so tests
 * can describe a Mac or a Windows folder without having one.
 */
export function detectEngine({ os, root, exe, rootPrefix = '', processTypes = new Set(), helpers = new Set() }, probe = exists) {
  if (os === 'macos') {
    const has = (name) => probe(`${root}/Contents/Frameworks/${name}.framework`);
    if (has('Electron Framework')) return 'electron';
    if (has('Chromium Embedded Framework')) return 'cef';
    if (has('nwjs Framework')) return 'nwjs';
    if (has('QtWebEngineCore')) return 'qtwebengine';
  } else {
    const join = os === 'windows' ? path.win32.join : path.posix.join;
    const dirname = os === 'windows' ? path.win32.dirname : path.posix.dirname;
    const folders = new Set([dirname(exe), root].filter(Boolean));
    const lib = os === 'windows' ? (n) => `${n}.dll` : (n) => `lib${n}.so`;
    for (const folder of folders) {
      const has = (...parts) => probe(rootPrefix + join(folder, ...parts));
      const chromiumFiles = has('chrome_100_percent.pak') || has('icudtl.dat') || has('v8_context_snapshot.bin');
      if (has('resources', 'app.asar') || has('resources', 'default_app.asar') || (chromiumFiles && has('resources', 'app'))) return 'electron';
      if (has(lib('nw')) || has('nw.dll')) return 'nwjs';
      if (has(os === 'windows' ? 'libcef.dll' : 'libcef.so')) return 'cef';
    }
  }
  if (helpers.has('electron')) return 'electron';
  if (helpers.has('qtwebengine')) return 'qtwebengine';
  if (helpers.has('cef')) return 'cef';
  if (helpers.has('webview2')) return 'webview2';
  if (helpers.has('webkit')) return 'webkit';
  // No known files, but it starts Chromium-style page processes of its own.
  if (processTypes.has('renderer')) return 'chromium';
  return null;
}
