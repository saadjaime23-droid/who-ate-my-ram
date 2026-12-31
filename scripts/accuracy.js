/**
 * Opens a browser with pages that hold a known amount of memory, measures it with this tool,
 * closes it, and asks the system how much it got back. Three rounds. It is how the accuracy
 * table of the README is made. Close your own Chrome first: this only runs on machines with none open.
 *
 *   node scripts/accuracy.js [path to a Chromium-based browser]
 */
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { measure } from '../src/index.js';
import { scanProcesses } from '../src/scan/index.js';
import { parseVmStat } from '../src/scan/macos.js';

const { platform } = process;
const browser = process.argv[2] ?? {
  win32: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  linux: '/usr/bin/google-chrome',
}[platform];
const MB = 1024 ** 2;
const mb = (n) => Math.round(n / MB);
const out = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 * MB });

/** Memory in use that is not a copy of a file, as each system counts it. */
function inUse() {
  if (platform === 'win32') return os.totalmem() - Number(out('powershell.exe', ['-NoProfile', '-Command', '(Get-CimInstance Win32_PerfRawData_PerfOS_Memory).AvailableBytes']).trim());
  if (platform === 'darwin') return parseVmStat(out('/usr/bin/vm_stat', []));
  const info = fs.readFileSync('/proc/meminfo', 'utf8');
  return ['AnonPages', 'Shmem'].reduce((sum, k) => sum + Number(info.match(new RegExp(`${k}:\\s+(\\d+)`))[1]) * 1024, 0);
}

/** What the task manager of the system says for the same processes, added up by hand. */
function taskManager() {
  const exe = path.basename(browser);
  if (platform === 'win32') {
    // The performance counters behind Task Manager, asked twice: a process that ends in between spoils a reading.
    const name = exe.replace(/\.exe$/i, '');
    const text = out('powershell.exe', ['-NoProfile', '-Command', `$ErrorActionPreference='SilentlyContinue'; 1..2 | ForEach-Object { $s = (Get-Counter '\\Process(${name}*)\\Working Set - Private').CounterSamples; ($s | Where-Object Status -eq 0 | Measure-Object CookedValue -Sum).Sum; Write-Output ('n ' + @($s).Count + ' good ' + @($s | Where-Object Status -eq 0).Count + ' processes ' + @(Get-Process ${name}).Count) }`]);
    console.log(text.trim().split(/\r?\n/).join(' | '));
    return Math.max(...text.split(/\r?\n/).filter((l) => /^\d+$/.test(l.trim())).map(Number));
  }
  if (platform === 'darwin') {
    const pids = out('/usr/bin/pgrep', ['-f', path.dirname(path.dirname(path.dirname(browser)))]).trim().split('\n');
    return pids.reduce((sum, pid) => {
      try { return sum + Number(out('/usr/bin/footprint', ['-f', 'bytes', pid]).match(/Footprint:\s+(\d+)/i)?.[1] ?? 0); } catch { return sum; }
    }, 0);
  }
  return null;
}

const page = (seed) => `data:text/html,<title>${seed}</title><script>const a=[];for(let i=0;i<24;i++){const b=new Uint32Array(1048576);for(let j=0;j<b.length;j++)b[j]=(j*2654435761+i+${seed})>>>0;a.push(b)}window.keep=a</script>`;

const rows = [];
for (let round = 1; round <= 3; round++) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'accuracy-'));
  const child = spawn(browser, [`--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--no-sandbox', '--disable-extensions', ...(platform === 'linux' && !process.env.DISPLAY ? ['--headless=new'] : []), ...[1, 2, 3, 4].map((n) => page(round * 10 + n))], { stdio: 'ignore', detached: platform !== 'win32' });
  child.unref();
  await wait(30_000);
  const before = inUse();
  const report = await measure();
  const app = report.apps.find((a) => /chrome|edge|chromium|brave/i.test(a.name));
  if (!app) console.log('Not found. Open apps:', report.apps.slice(0, 6).map((a) => `${a.name} ${mb(a.bytes)} MB`).join(', '));
  const manager = taskManager();
  if (platform === 'win32') {
    // Every program that lives with the browser, as the tool reads it a second time, now that the first reading is over.
    const near = (await scanProcesses()).processes.filter((p) => p.exe.startsWith(path.dirname(browser)) || /google|chrome/i.test(p.label));
    console.log(near.map((p) => `${p.name} ${p.args.find((a) => /^--(type|utility-sub-type)=/.test(a)) ?? ''} ${p.args.find((a) => a.startsWith('--utility-sub-type=')) ?? ''} ${mb(p.bytes)}`).join('\n'));
  }
  if (platform === 'win32') { try { out('taskkill', ['/IM', path.basename(browser), '/F', '/T']); } catch { /* some were gone already */ } } else { try { out('/usr/bin/pkill', ['-f', profile]); } catch { /* nothing left */ } }
  await wait(12_000);
  const back = before - inUse();
  rows.push({ round, app: app?.name, processes: app?.processes ?? null, tool: mb(app?.bytes ?? 0), taskManager: manager === null ? null : mb(manager), systemGotBack: mb(back) });
  console.log(JSON.stringify(rows.at(-1)));
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 }); } catch { /* the browser may still be letting go of a file */ }
}
console.log(`${platform} ${os.release()} ${os.arch()}, ${mb(os.totalmem())} MB`);
