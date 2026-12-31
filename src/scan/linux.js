import fs from 'node:fs';
import os from 'node:os';

const read = (p) => {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
};

const kb = (text, key) => {
  const m = text && text.match(new RegExp(`^${key}:\\s+(\\d+) kB`, 'm'));
  return m ? Number(m[1]) * 1024 : null;
};

/** Reads name and parent from /proc/<pid>/stat. The name may contain spaces and parentheses. */
export function parseStat(stat) {
  const open = stat.indexOf('(');
  const close = stat.lastIndexOf(')');
  const rest = stat.slice(close + 2).split(' ');
  return { name: stat.slice(open + 1, close), ppid: Number(rest[1]) };
}

/** Flatpak and Snap apps hide their real install path, so the cgroup or path tells us who they are. */
export function sandboxId(cgroup, exe) {
  const flatpak = cgroup && cgroup.match(/app-flatpak-(.+?)-\d+\.scope/);
  if (flatpak) return { type: 'flatpak', id: flatpak[1].replace(/\\x2d/g, '-') };
  const snap = exe && exe.match(/^\/snap\/([^/]+)\//);
  if (snap && snap[1] !== 'snapd') return { type: 'snap', id: snap[1] };
  return null;
}

/** Chromium and Electron rewrite their command line as one string with spaces. */
export function parseCmdline(cmd) {
  const args = cmd.split('\0').filter(Boolean);
  return args.length === 1 && / --?\w/.test(args[0]) ? args[0].trim().split(/\s+/) : args;
}

/**
 * Memory that only goes away when the app does: anonymous and shared memory.
 * Pages that are just a copy of a file on disk are left out, because Linux
 * drops them by itself when it needs room (it already counts them as available).
 * Memory shared by several processes is split between them (PSS), so adding
 * processes up never counts the same page twice.
 */
export function heldBytes(rollup) {
  const anon = kb(rollup, 'Pss_Anon');
  if (anon !== null) return anon + (kb(rollup, 'Pss_Shmem') ?? 0);
  return kb(rollup, 'Pss'); // kernels before 5.4
}
export async function scanLinux(proc = '/proc') {
  const meminfo = read(`${proc}/meminfo`);
  const total = kb(meminfo, 'MemTotal') ?? os.totalmem();
  const available = kb(meminfo, 'MemAvailable') ?? os.freemem();
  const swapUsed = (kb(meminfo, 'SwapTotal') ?? 0) - (kb(meminfo, 'SwapFree') ?? 0);
  // Some ARM laptops use pages of 16 KB instead of 4.
  const pageSize = kb(read(`${proc}/self/smaps`), 'KernelPageSize') ?? 4096;
  const me = process.getuid?.();
  const processes = [];
  let estimated = 0;

  for (const entry of fs.readdirSync(proc)) {
    if (!/^\d+$/.test(entry)) continue;
    const dir = `${proc}/${entry}`;
    const stat = read(`${dir}/stat`);
    if (!stat) continue;
    const { name, ppid } = parseStat(stat);
    const cmd = read(`${dir}/cmdline`);
    if (!cmd) continue; // kernel threads have no command line

    let exe = null;
    try {
      exe = fs.readlinkSync(`${dir}/exe`).replace(/ \(deleted\)$/, '');
    } catch {}

    let uid = null;
    try {
      uid = fs.statSync(dir).uid;
    } catch {}

    let bytes = heldBytes(read(`${dir}/smaps_rollup`));
    if (bytes === null) {
      // Another user's process: fall back to resident minus shared.
      const statm = read(`${dir}/statm`)?.split(' ').map(Number);
      if (!statm) continue;
      bytes = Math.max(0, statm[1] - statm[2]) * pageSize;
      estimated++;
    }

    const args = parseCmdline(cmd);
    const sandbox = sandboxId(read(`${dir}/cgroup`), exe);
    processes.push({
      pid: Number(entry),
      ppid,
      name,
      exe: exe ?? args[0] ?? name,
      args,
      bytes,
      mine: me === undefined || uid === me,
      ...(sandbox && { sandbox }),
      ...(sandbox?.type === 'flatpak' && { rootPrefix: `${dir}/root` }),
    });
  }

  return { os: 'linux', method: 'pss', total, available, swapUsed, processes, estimated };
}
