import path from 'node:path';
import { createHash } from 'node:crypto';
import { browserName, detectEngine } from './engine.js';

/** Folders shared by many programs. Two programs here are two apps, not one. */
const SHARED_DIRS =
  /^(\/usr)?(\/local)?\/(bin|sbin|libexec|games)$|^\/usr\/lib(32|64)?$|^\/usr\/lib\/[^/]+-linux-gnu$|^\/usr\/lib\/(systemd|polkit-1)$|^\/opt\/homebrew\/bin$|^\/nix\/store\/[^/]+\/bin$|\/\.local\/bin$|\/\.cargo\/bin$|\/go\/bin$|^\/(tmp|opt|root|home\/[^/]+)$|^\/home\/[^/]+\/(Downloads|Desktop|Documents|Applications|bin)$/;
const SHARED_DIRS_WINDOWS =
  /^[a-z]:\\?$|^[a-z]:\\program files( \(x86\))?$|^[a-z]:\\programdata$|^[a-z]:\\users\\[^\\]+(\\(downloads|desktop|documents|onedrive(\\(desktop|documents))?|appdata\\(local|roaming)(\\(programs|temp))?|\.cargo\\bin|go\\bin))?$/i;

const LINUX_SYSTEM =
  /^(systemd.*|init|dbus.*|Xorg|Xwayland|gnome-shell.*|gsd-.*|gvfs.*|mutter.*|plasmashell|kwin.*|kded\d?|ksmserver|kglobalaccel.*|Hyprland|hypr.*|sway.*|waybar|mako|walker|elephant|swayosd.*|pipewire.*|wireplumber|pulseaudio|xdg-.*|at-spi.*|ibus.*|fcitx.*|polkit.*|gdm.*|sddm.*|NetworkManager|wpa_supplicant|iwd|bluetoothd|upowerd|udisksd|rtkit.*|colord|cupsd|avahi.*|agetty|login|sudo|sshd.*|ssh-agent|gnome-keyring.*|snapd|packagekitd|tracker-.*|localsearch.*|evolution-.*|gcr-.*|dconf.*|bwrap|uwsm.*)$/;

const VIRTUAL_MACHINES = /^(vmmem|vmmemwsl|vmmemws|qemu-system.*|com\.apple\.Virtualization.*|virtualboxvm|vmware-vmx|com\.docker\.virtualization|firecracker)$/i;

/** Shared runtimes whose processes belong to whichever app started them. */
const HELPERS = [
  [/^msedgewebview2$/i, 'webview2'],
  [/^WebKit(Web|Network|GPU)Process$/i, 'webkit'],
  [/^QtWebEngineProcess$/i, 'qtwebengine'],
  [/^CefSharp\.BrowserSubprocess$/i, 'cef'],
];

const helperKind = (name) => HELPERS.find(([re]) => re.test(name))?.[1] ?? null;

const flagValue = (args, flag) => {
  const hit = args.find((a) => a.startsWith(`${flag}=`));
  return hit ? hit.slice(flag.length + 1).replace(/^"|"$/g, '') : null;
};

const tidy = (name) => {
  const clean = name.replace(/\.(exe|app|bin|AppImage)$/i, '').replace(/[-_](bin|stable|desktop)$/i, '').trim();
  return /^[a-z0-9]/.test(clean) && !/[A-Z ]/.test(clean) ? clean[0].toUpperCase() + clean.slice(1) : clean;
};

const lastPart = (id) => {
  const parts = id.split('.');
  const generic = /^(app|desktop|client|linux)$/i;
  let last = parts.pop();
  while (parts.length && generic.test(last)) last = parts.pop();
  return last;
};

/** Which app does this one process belong to, looking only at its own path? */
function locate(p, osName) {
  const program = p.exe.split(/[\\/]/).pop() || p.name;

  if (VIRTUAL_MACHINES.test(p.name) || VIRTUAL_MACHINES.test(program.replace(/\.exe$/i, ''))) {
    const wsl = /^vmmem/i.test(p.name);
    return { key: `vm:${p.name}`, root: null, name: wsl ? 'WSL / virtual machine' : 'Virtual machine' };
  }

  if (osName === 'macos') {
    if (/com\.apple\.WebKit\./.test(p.exe)) return { key: 'webkit', root: null, name: 'Safari and web views', kind: 'browser' };
    const bundle = p.exe.match(/^(.*?\/[^/]+\.app)\//);
    if (bundle && !/^\/System\/Library\//.test(p.exe)) {
      const name = bundle[1].split('/').pop().replace(/\.app$/, '');
      return name === 'Safari'
        ? { key: 'webkit', root: bundle[1], name: 'Safari and web views', kind: 'browser' }
        : { key: bundle[1], root: bundle[1], name };
    }
    if (/^\/(System|usr\/(libexec|sbin|lib)|sbin|Library\/Apple)\//.test(p.exe)) return { system: true };
    return { key: p.exe, root: null, name: program };
  }

  if (osName === 'windows') {
    const exe = p.exe;
    if (!p.mine || /^[a-z]:\\windows\\/i.test(exe)) return { system: true };
    const store = exe.match(/\\WindowsApps\\([^\\]+?)_[\d.]+_[^\\]*?__([^\\]+)\\/i);
    const label = p.label && p.label.length < 60 ? p.label : null;
    if (store) return { key: `store:${store[1]}_${store[2]}`.toLowerCase(), root: exe.slice(0, exe.toLowerCase().indexOf('\\', store.index + 13)), name: label ?? tidy(program) };
    // Updaters keep each version in its own folder: ...\Slack\app-4.47.72\slack.exe
    const root = path.win32.dirname(exe).replace(/\\(app-)?\d+(\.\d+)+[^\\]*$/i, '');
    if (SHARED_DIRS_WINDOWS.test(root)) return { key: exe.toLowerCase(), root: null, name: label ?? tidy(program) };
    return { key: root.toLowerCase(), root, name: label ?? tidy(program) };
  }

  // Linux
  if (p.sandbox) return { key: `${p.sandbox.type}:${p.sandbox.id}`, root: path.posix.dirname(p.exe), name: tidy(p.sandbox.type === 'flatpak' ? lastPart(p.sandbox.id) : p.sandbox.id) };
  if (!p.mine || LINUX_SYSTEM.test(program) || /^\/usr\/lib\/systemd\//.test(p.exe)) return { system: true };
  const appImage = p.exe.match(/^\/tmp\/\.mount_([A-Za-z0-9]+?)[A-Za-z0-9]{6}\//);
  if (appImage) return { key: `appimage:${appImage[0]}`, root: path.posix.dirname(p.exe), name: tidy(program) };
  const dir = path.posix.dirname(p.exe);
  if (SHARED_DIRS.test(dir)) return { key: p.exe, root: null, name: tidy(program) };
  return { key: dir, root: dir, name: tidy(program) };
}

/** Linux distributions such as Arch run several apps with one shared Electron. */
const SHARED_ELECTRON = /^\/usr\/lib(64)?\/electron\d*\/electron$/;

function sharedElectronApp(p) {
  const target = p.args.slice(1).find((a) => !a.startsWith('-'));
  if (!target) return { key: 'electron', name: 'Electron' };
  const file = target.split('/').pop();
  const named = /^(app(\.asar)?|resources|main\.js|index\.js|out)$/.test(file) ? target.split('/').slice(0, -1).filter((x) => !/^(resources|app|dist)$/.test(x)).pop() : file;
  return { key: `electron:${target}`, name: tidy((named ?? file).replace(/\.asar$/, '')) };
}

const roleOf = (p) => {
  const type = flagValue(p.args, '--type');
  if (type === 'renderer') return 'pages';
  if (type === 'gpu-process') return 'graphics';
  if (type) return 'helpers';
  if (/tab$/.test(p.args.at(-1) ?? '') && p.args.includes('-contentproc')) return 'pages';
  if (p.args.includes('-contentproc')) return 'helpers';
  return helperKind(p.name) ? 'pages' : 'main';
};

/**
 * Turns a flat list of processes into apps.
 * @returns {{apps: Array, system: {bytes:number, processes:number}}}
 */
export function groupProcesses(scan, { probe, ignore = new Set() } = {}) {
  const byPid = new Map(scan.processes.map((p) => [p.pid, p]));
  const spot = new Map();
  for (const p of scan.processes) spot.set(p.pid, locate(p, scan.os));

  const ancestors = function* (p) {
    const seen = new Set([p.pid]);
    for (let q = byPid.get(p.ppid); q && !seen.has(q.pid); q = byPid.get(q.ppid)) {
      seen.add(q.pid);
      yield q;
    }
  };

  // Apps that share one Electron: every process follows its own first ancestor.
  for (const p of scan.processes) {
    if (scan.os !== 'linux' || !SHARED_ELECTRON.test(p.exe)) continue;
    let first = p;
    for (const q of ancestors(p)) if (q.exe === p.exe) first = q;
    spot.set(p.pid, { ...sharedElectronApp(first), root: path.posix.dirname(p.exe), helper: 'electron' });
  }

  // Shared web runtimes are charged to the app that uses them.
  for (const p of scan.processes) {
    const kind = helperKind(p.name);
    if (!kind) continue;
    const host = flagValue(p.args, '--webview-exe-name');
    let owner = null;
    for (const q of ancestors(p)) {
      if (helperKind(q.name)) continue;
      if (!spot.get(q.pid).system) owner = spot.get(q.pid);
      break;
    }
    if (!owner && host) {
      const match = scan.processes.find((q) => `${q.name}.exe`.toLowerCase() === host.toLowerCase() && !spot.get(q.pid).system);
      owner = match ? spot.get(match.pid) : { key: `webview2:${host.toLowerCase()}`, root: null, name: tidy(host) };
    }
    spot.set(p.pid, owner ? { ...owner, helper: kind } : { system: true });
  }

  // A program installed inside another app's folder is part of that app.
  const roots = [...new Set([...spot.values()].filter((s) => s.root && !s.system).map((s) => s.root))].sort((a, b) => a.length - b.length);
  const sep = scan.os === 'windows' ? '\\' : '/';
  const specific = roots.filter((r) => r.split(sep).filter(Boolean).length >= 2);
  const owners = new Map();
  for (const s of spot.values()) if (s.root && !s.helper && !owners.has(s.root)) owners.set(s.root, s);

  const groups = new Map();
  const system = { bytes: 0, processes: 0 };
  for (const p of scan.processes) {
    if (ignore.has(p.pid)) continue;
    let s = spot.get(p.pid);
    if (s.system) {
      system.bytes += p.bytes;
      system.processes++;
      continue;
    }
    const outer = s.root && !s.helper && scan.os !== 'macos' && specific.find((r) => r !== s.root && s.root.startsWith(r + sep) && owners.has(r));
    if (outer) s = owners.get(outer);
    let g = groups.get(s.key);
    if (!g) groups.set(s.key, (g = { key: s.key, name: s.name, kindHint: s.kind, root: s.root, members: [], helpers: new Set() }));
    if (s.helper) g.helpers.add(s.helper);
    g.members.push(p);
  }

  const apps = [];
  for (const g of groups.values()) {
    const pids = new Set(g.members.map((m) => m.pid));
    // The main process is the one nobody else in the group started.
    const mains = g.members.filter((m) => !pids.has(m.ppid) && !helperKind(m.name));
    const main = mains.sort((a, b) => a.pid - b.pid)[0] ?? g.members[0];
    const program = (main.exe.split(/[\\/]/).pop() || main.name).replace(/\.exe$/i, '');
    const browser = g.kindHint === 'browser' ? g.name : (browserName(scan.os === 'macos' ? g.name : program));
    const processTypes = new Set(g.members.map((m) => flagValue(m.args, '--type')).filter(Boolean));
    const engine = browser || g.key.startsWith('vm:') ? null : detectEngine({ os: scan.os, root: g.root, exe: main.exe, rootPrefix: main.rootPrefix, processTypes, helpers: g.helpers }, probe);

    let name = browser ?? g.name;
    if (!browser && scan.os === 'windows' && !helperKind(main.name) && main.label && main.label.length < 60) name = main.label;
    else if (!browser && scan.os === 'linux' && !main.sandbox && !g.helpers.has('electron')) name = tidy(program);

    const parts = { main: 0, pages: 0, graphics: 0, helpers: 0 };
    for (const m of g.members) parts[roleOf(m)] += m.bytes;

    apps.push({
      // Not the path: people paste these reports in public, and paths carry user names.
      id: createHash('sha256').update(g.key).digest('hex').slice(0, 10),
      name,
      program: program.toLowerCase(),
      kind: browser ? 'browser' : engine ? 'web' : 'other',
      engine,
      bytes: g.members.reduce((sum, m) => sum + m.bytes, 0),
      processes: g.members.length,
      parts,
    });
  }
  apps.sort((a, b) => b.bytes - a.bytes);
  return { apps, system };
}
