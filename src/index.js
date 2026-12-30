import { scanProcesses } from './scan/index.js';
import { groupProcesses } from './group.js';
import { findEntry, loadCatalog, optionsFor } from './catalog.js';

/** Sizes memory is sold in. The gap to what the system sees is reserved by the hardware. */
const SOLD_SIZES = [2, 4, 6, 8, 12, 16, 18, 20, 24, 32, 36, 40, 48, 56, 64, 80, 96, 128, 192, 256, 384, 512, 768, 1024].map((g) => g * 1024 ** 3);

export const installedSize = (total) => SOLD_SIZES.find((s) => s >= total * 0.995) ?? total;

export function buildReport(scan, { catalog = loadCatalog(), probe, ignore, now = new Date() } = {}) {
  const { apps } = groupProcesses(scan, { probe, ignore });
  const used = Math.max(0, scan.total - scan.available);
  const appBytes = apps.reduce((n, a) => n + a.bytes, 0);
  const installed = installedSize(scan.total);
  return {
    version: 1,
    takenAt: now.toISOString(),
    os: scan.os,
    method: scan.method,
    memory: {
      installed,
      reserved: Math.max(0, installed - scan.total),
      total: scan.total,
      used,
      available: scan.available,
      apps: appBytes,
      // Everything in use that no app owns: the system, drivers, shared memory.
      system: Math.max(0, used - appBytes),
      // Apps can add up to more than what is in use when part of them is compressed.
      overflow: Math.max(0, appBytes - used),
      swap: scan.swapUsed ?? 0,
    },
    apps: apps.map((a) => ({ ...a, options: optionsFor(findEntry(catalog, a), scan.os, a.kind) })),
  };
}

/** The tool does not count itself. */
const ownProcesses = (scan) => {
  const mine = new Set([process.pid]);
  const parent = scan.processes.find((p) => p.pid === process.ppid);
  if (parent && /\b(npx|npm)\b|npx-cli|npm-cli/.test(parent.args.join(' '))) mine.add(parent.pid);
  return mine;
};

export async function measure(options = {}) {
  const scan = await scanProcesses();
  return buildReport(scan, { ignore: ownProcesses(scan), ...options });
}
