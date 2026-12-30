import os from 'node:os';
import { run } from './run.js';

const UNITS = { B: 1, K: 1024, M: 1024 ** 2, G: 1024 ** 3, T: 1024 ** 4 };

/** `top` prints sizes such as 512M, 1024K+ or 2G-. */
export function parseTopSize(text) {
  const m = text.match(/^(\d+(?:\.\d+)?)([BKMGT]?)[+-]?$/);
  return m ? Math.round(Number(m[1]) * (UNITS[m[2]] ?? 1)) : null;
}

export function parseTop(text) {
  const map = new Map();
  let started = false;
  for (const line of text.split('\n')) {
    if (/^\s*PID\s+MEM/.test(line)) {
      started = true;
      continue;
    }
    if (!started) continue;
    const m = line.trim().match(/^(\d+)\*?\s+(\S+)/);
    const bytes = m && parseTopSize(m[2]);
    if (bytes !== null && m) map.set(Number(m[1]), bytes);
  }
  return map;
}

export function parsePs(text) {
  const rows = [];
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(.+?)\s*$/);
    if (m) rows.push({ pid: +m[1], ppid: +m[2], uid: +m[3], rss: +m[4] * 1024, exe: m[5] });
  }
  return rows;
}

/** Same definition as "Memory Used" in Activity Monitor: app memory + wired + compressed. */
export function parseVmStat(text) {
  const page = Number(text.match(/page size of (\d+) bytes/)?.[1] ?? 4096);
  const pages = (label) => Number(text.match(new RegExp(`${label}:\\s+(\\d+)\\.`))?.[1] ?? 0) * page;
  return (
    Math.max(0, pages('Anonymous pages') - pages('Pages purgeable')) +
    pages('Pages wired down') +
    pages('Pages occupied by compressor')
  );
}

export function parseSwap(text) {
  const m = text.match(/used = ([\d.]+)([KMGT])/);
  return m ? Math.round(Number(m[1]) * UNITS[m[2]]) : 0;
}

/**
 * macOS: the MEM column of `top`, which is the physical footprint. It is the
 * same number as the Memory column in Activity Monitor and needs no password.
 */
export async function scanMac() {
  const [top, ps, args, vm, swap] = await Promise.all([
    run('/usr/bin/top', ['-l', '1', '-stats', 'pid,mem']),
    run('/bin/ps', ['-axww', '-o', 'pid=,ppid=,uid=,rss=,comm=']),
    run('/bin/ps', ['-axww', '-o', 'pid=,args=']),
    run('/usr/bin/vm_stat', []),
    run('/usr/sbin/sysctl', ['-n', 'vm.swapusage']).catch(() => ''),
  ]);
  const footprint = parseTop(top);
  const argLines = new Map();
  for (const line of args.split('\n')) {
    const m = line.match(/^\s*(\d+)\s+(.*)$/);
    if (m) argLines.set(+m[1], m[2]);
  }
  const me = process.getuid?.();
  let estimated = 0;
  const processes = parsePs(ps).map((p) => {
    if (!footprint.has(p.pid)) estimated++;
    return {
      pid: p.pid,
      ppid: p.ppid,
      name: p.exe.split('/').pop(),
      exe: p.exe,
      args: argLines.get(p.pid)?.slice(p.exe.length).trim().split(/\s+/).filter(Boolean) ?? [],
      bytes: footprint.get(p.pid) ?? p.rss,
      mine: p.uid === me,
    };
  });
  const total = os.totalmem();
  const used = Math.min(total, parseVmStat(vm));
  return { os: 'macos', method: 'footprint', total, available: total - used, swapUsed: parseSwap(swap), processes, estimated };
}
