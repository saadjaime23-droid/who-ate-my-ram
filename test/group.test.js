import test from 'node:test';
import assert from 'node:assert/strict';
import { groupProcesses } from '../src/group.js';
import { buildReport, ownProcesses } from '../src/index.js';

const MB = 1024 ** 2;
const files = (...list) => (p) => list.includes(p);
const proc = (pid, ppid, exe, mb, args = [], extra = {}) => ({ pid, ppid, name: exe.split(/[\\/]/).pop().replace(/\.exe$/, ''), exe, args, bytes: mb * MB, mine: true, ...extra });
const by = (apps, name) => apps.find((a) => a.name === name) ?? assert.fail(`no app called ${name} in: ${apps.map((a) => a.name).join(', ')}`);

test('Windows: an Electron app is one app, whatever its version folder', () => {
  const exe = 'C:\\Users\\José\\AppData\\Local\\slack\\app-4.47.72\\slack.exe';
  const label = { label: 'Slack' };
  const { apps } = groupProcesses(
    { os: 'windows', processes: [proc(10, 1, exe, 100, [], label), proc(11, 10, exe, 300, ['--type=renderer'], label), proc(12, 10, exe, 80, ['--type=gpu-process'], label), proc(13, 10, exe, 20, ['--type=utility'], label)] },
    { probe: files('C:\\Users\\José\\AppData\\Local\\slack\\app-4.47.72\\resources\\app.asar') },
  );
  assert.equal(apps.length, 1);
  assert.equal(apps[0].name, 'Slack');
  assert.equal(apps[0].kind, 'web');
  assert.equal(apps[0].engine, 'electron');
  assert.equal(apps[0].bytes, 500 * MB);
  assert.deepEqual(apps[0].parts, { main: 100 * MB, pages: 300 * MB, graphics: 80 * MB, helpers: 20 * MB });
});

test('Windows: WebView2 is charged to the app that uses it, not to Edge', () => {
  const view = 'C:\\Program Files (x86)\\Microsoft\\EdgeWebView\\Application\\143.0.1\\msedgewebview2.exe';
  const { apps } = groupProcesses(
    {
      os: 'windows',
      processes: [
        proc(20, 1, 'C:\\Program Files\\WindowsApps\\MSTeams_26001.1.1.0_x64__8wekyb3d8bbwe\\ms-teams.exe', 150, [], { label: 'Microsoft Teams' }),
        proc(21, 20, view, 200, ['--embedded-browser-webview=1', '--webview-exe-name=ms-teams.exe'], { label: 'Microsoft Edge WebView2' }),
        proc(22, 21, view, 600, ['--type=renderer', '--webview-exe-name=ms-teams.exe'], { label: 'Microsoft Edge WebView2' }),
        // The host is not visible: only the flag says who it belongs to.
        proc(30, 0, view, 90, ['--webview-exe-name=Widgets.exe'], { label: 'Microsoft Edge WebView2' }),
      ],
    },
    { probe: files() },
  );
  assert.equal(by(apps, 'Microsoft Teams').bytes, 950 * MB);
  assert.equal(by(apps, 'Microsoft Teams').engine, 'webview2');
  assert.equal(by(apps, 'Widgets').bytes, 90 * MB);
});

test('Windows: system programs and unreadable processes are not apps', () => {
  const { apps, system } = groupProcesses({ os: 'windows', processes: [proc(5, 1, 'C:\\Windows\\explorer.exe', 200), proc(6, 1, 'MsMpEng.exe', 250, [], { mine: false })] }, { probe: files() });
  assert.equal(apps.length, 0);
  assert.equal(system.bytes, 450 * MB);
});

test('Windows: two programs in Program Files are two apps; tools inside an app belong to it', () => {
  const { apps } = groupProcesses(
    {
      os: 'windows',
      processes: [
        proc(1, 0, 'C:\\Program Files\\Docker\\Docker\\com.docker.backend.exe', 100, [], { label: 'Docker Desktop' }),
        proc(2, 1, 'C:\\Program Files\\Docker\\Docker\\frontend\\Docker Desktop.exe', 300, [], { label: 'Docker Desktop' }),
        proc(3, 0, 'C:\\Program Files\\Notepad++\\notepad++.exe', 20, [], { label: 'Notepad++' }),
      ],
    },
    { probe: files() },
  );
  assert.equal(apps.length, 2);
  assert.equal(by(apps, 'Docker Desktop').bytes, 400 * MB);
});

test('Programs run from Downloads or the desktop are separate apps', () => {
  const dir = 'C:\\Users\\José\\Downloads';
  const win = groupProcesses({ os: 'windows', processes: [proc(1, 0, `${dir}\\one.exe`, 10), proc(2, 0, `${dir}\\two.exe`, 10), proc(3, 0, `${dir}\\tool\\three.exe`, 10)] }, { probe: files() });
  assert.equal(win.apps.length, 3);
  const linux = groupProcesses({ os: 'linux', processes: [proc(1, 0, '/home/ana/Downloads/one', 10), proc(2, 0, '/home/ana/Downloads/x/two', 10)] }, { probe: files() });
  assert.equal(linux.apps.length, 2);
});

test('WSL shows up as a virtual machine', () => {
  const { apps } = groupProcesses({ os: 'windows', processes: [proc(9, 0, 'vmmemWSL', 3000, [], { mine: false })] }, { probe: files() });
  assert.equal(apps[0].name, 'WSL / virtual machine');
  assert.equal(apps[0].kind, 'other');
});

test('macOS: helpers inside a bundle belong to the outer app', () => {
  const app = '/Applications/Discord.app/Contents';
  const { apps, system } = groupProcesses(
    {
      os: 'macos',
      processes: [
        proc(1, 0, `${app}/MacOS/Discord`, 100),
        proc(2, 1, `${app}/Frameworks/Discord Helper (Renderer).app/Contents/MacOS/Discord Helper (Renderer)`, 500, ['--type=renderer']),
        proc(3, 0, '/System/Library/CoreServices/Finder.app/Contents/MacOS/Finder', 90),
        proc(4, 0, '/usr/libexec/trustd', 10),
        proc(5, 0, '/System/Applications/Notes.app/Contents/MacOS/Notes', 70),
        proc(6, 0, '/System/Volumes/Preboot/Cryptexes/OS/System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.WebContent.xpc/Contents/MacOS/com.apple.WebKit.WebContent', 400),
        proc(7, 0, '/Applications/Safari.app/Contents/MacOS/Safari', 150),
      ],
    },
    { probe: files('/Applications/Discord.app/Contents/Frameworks/Electron Framework.framework') },
  );
  assert.equal(by(apps, 'Discord').bytes, 600 * MB);
  assert.equal(by(apps, 'Discord').engine, 'electron');
  assert.equal(by(apps, 'Notes').kind, 'other');
  assert.equal(by(apps, 'Safari and web views').bytes, 550 * MB);
  assert.equal(by(apps, 'Safari and web views').kind, 'browser');
  assert.equal(system.bytes, 100 * MB);
});

test('macOS: CEF is recognised', () => {
  const { apps } = groupProcesses({ os: 'macos', processes: [proc(1, 0, '/Applications/Spotify.app/Contents/MacOS/Spotify', 300)] }, { probe: files('/Applications/Spotify.app/Contents/Frameworks/Chromium Embedded Framework.framework') });
  assert.equal(apps[0].engine, 'cef');
});

test('Linux: apps that share one Electron stay separate', () => {
  const e = '/usr/lib/electron39/electron';
  const { apps } = groupProcesses(
    {
      os: 'linux',
      processes: [
        proc(1, 0, e, 100, [e, '/usr/lib/obsidian/app.asar']),
        proc(2, 1, e, 10, [e, '--type=zygote']),
        proc(3, 2, e, 300, [e, '--type=renderer']),
        proc(4, 0, e, 90, [e, '--ozone-platform=wayland', '/usr/lib/signal-desktop/resources/app.asar']),
        proc(5, 4, e, 200, [e, '--type=renderer']),
      ],
    },
    { probe: files('/usr/lib/electron39/resources/default_app.asar') },
  );
  assert.equal(by(apps, 'Obsidian').bytes, 410 * MB);
  assert.equal(by(apps, 'Signal').bytes, 290 * MB);
  assert.ok(apps.every((a) => a.engine === 'electron'));
});

test('Linux: programs in /usr/bin are separate apps, and web views follow their owner', () => {
  const { apps } = groupProcesses(
    {
      os: 'linux',
      processes: [
        proc(1, 0, '/usr/bin/python3.13', 30),
        proc(2, 0, '/usr/bin/yaak', 80),
        proc(3, 2, '/usr/lib/webkit2gtk-4.1/WebKitWebProcess', 160),
        proc(4, 0, '/opt/google/chrome/chrome', 900, ['chrome']),
        proc(5, 4, '/opt/google/chrome/chrome', 400, ['chrome', '--type=renderer']),
        proc(6, 0, '/usr/bin/gnome-shell', 300),
      ],
    },
    { probe: files() },
  );
  assert.equal(by(apps, 'Yaak').bytes, 240 * MB);
  assert.equal(by(apps, 'Yaak').engine, 'webkit');
  assert.equal(by(apps, 'Google Chrome').kind, 'browser');
  assert.equal(by(apps, 'Python3.13').processes, 1);
  assert.ok(!apps.some((a) => /gnome/i.test(a.name)));
});

test('Linux: Flatpak apps are named after their id', () => {
  const { apps } = groupProcesses(
    { os: 'linux', processes: [proc(1, 0, '/app/extra/share/slack', 200, [], { sandbox: { type: 'flatpak', id: 'com.slack.Slack' }, rootPrefix: '/proc/1/root' })] },
    { probe: files('/proc/1/root/app/extra/share/resources/app.asar') },
  );
  assert.equal(apps[0].name, 'Slack');
  assert.equal(apps[0].engine, 'electron');
});

test('An unknown program that starts Chromium pages is still caught', () => {
  const { apps } = groupProcesses({ os: 'linux', processes: [proc(1, 0, '/opt/mystery/mystery', 50), proc(2, 1, '/opt/mystery/mystery', 90, ['mystery', '--type=renderer'])] }, { probe: files() });
  assert.equal(apps[0].engine, 'chromium');
});

test('Memory adds up: apps, system, free and reserved fill the module', () => {
  const GB = 1024 ** 3;
  const scan = { os: 'linux', method: 'pss', total: 15.4 * GB, available: 6 * GB, swapUsed: 0, processes: [proc(1, 0, '/opt/a/a', 2048), proc(2, 0, '/opt/b/b', 1024)] };
  const { memory } = buildReport(scan, { probe: files() });
  assert.equal(memory.installed, 16 * GB);
  assert.equal(memory.overflow, 0);
  assert.ok(Math.abs(memory.apps + memory.system + memory.available + memory.reserved - memory.installed) < 2);
});

test('The report never carries command lines or file paths of processes', () => {
  const scan = { os: 'linux', method: 'pss', total: 8e9, available: 4e9, processes: [proc(1, 0, '/home/me/secret/app', 100, ['app', '--token=hunter2'])] };
  const json = JSON.stringify(buildReport(scan, { probe: files() }));
  assert.ok(!json.includes('hunter2') && !json.includes('secret'));
});

test('The tool leaves itself and npx out, but not the terminal', () => {
  const scan = { os: 'linux', processes: [proc(1, 0, '/usr/bin/bash', 5), proc(2, 1, '/usr/bin/node', 90, ['npm exec github:me/tool']), proc(3, 2, '/usr/bin/dash', 1, ['sh', '-c', 'tool']), proc(4, 3, '/usr/bin/node', 40, ['node', 'tool.js'])] };
  assert.deepEqual([...ownProcesses(scan, 4, 3)].sort(), [2, 3, 4]);
  assert.deepEqual([...ownProcesses({ processes: scan.processes.slice(0, 1) }, 9, 1)], [9]);
});
