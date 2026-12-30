import os from 'node:os';
import { run } from './run.js';

/**
 * Windows: private working set, the number Task Manager shows by default.
 * Read-only WMI queries; no administrator rights and no script file on disk.
 * The script is passed in plain text (never -EncodedCommand) so that anyone,
 * antivirus included, can see what it does. Keep it free of double quotes.
 */
export const SCRIPT = `
$ErrorActionPreference = 'SilentlyContinue'
$ProgressPreference = 'SilentlyContinue'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
$ws = @{}
Get-CimInstance Win32_PerfRawData_PerfProc_Process -Property IDProcess,WorkingSetPrivate | ForEach-Object {
  if ($_.IDProcess -ne 0) { $ws[[string]$_.IDProcess] = [uint64]$_.WorkingSetPrivate }
}
$labels = @{}
$rows = foreach ($p in Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name,ExecutablePath,CommandLine,WorkingSetSize,CreationDate) {
  $path = [string]$p.ExecutablePath
  if ($path -and -not $labels.ContainsKey($path)) {
    $labels[$path] = [string]([System.Diagnostics.FileVersionInfo]::GetVersionInfo($path).FileDescription)
  }
  $private = $ws[[string]$p.ProcessId]
  [pscustomobject]@{
    pid = [int64]$p.ProcessId
    ppid = [int64]$p.ParentProcessId
    name = [string]$p.Name
    exe = $path
    label = $(if ($path) { $labels[$path] } else { '' })
    cmd = [string]$p.CommandLine
    started = $(if ($p.CreationDate) { $p.CreationDate.ToFileTimeUtc() } else { 0 })
    bytes = $(if ($null -ne $private) { $private } else { [uint64]$p.WorkingSetSize })
    exact = ($null -ne $private)
  }
}
$o = Get-CimInstance Win32_OperatingSystem -Property TotalVisibleMemorySize,FreePhysicalMemory
$page = (Get-CimInstance Win32_PageFileUsage -Property CurrentUsage | Measure-Object CurrentUsage -Sum).Sum
[pscustomobject]@{
  total = [uint64]$o.TotalVisibleMemorySize * 1024
  available = [uint64]$o.FreePhysicalMemory * 1024
  swapUsed = [uint64]$page * 1MB
  processes = @($rows)
} | ConvertTo-Json -Depth 4 -Compress
`;

/** Splits a Windows command line, keeping quoted parts together. */
export function splitCommand(cmd) {
  const parts = cmd.match(/(?:[^\s"]+|"[^"]*")+/g) ?? [];
  return parts.map((p) => p.replace(/"/g, ''));
}

export function parseWindows(json) {
  const data = JSON.parse(json.slice(json.indexOf('{')));
  const byPid = new Map(data.processes.map((p) => [p.pid, p]));
  let estimated = 0;
  const processes = data.processes
    .filter((p) => p.pid > 4)
    .map((p) => {
      if (!p.exact) estimated++;
      // Windows reuses process ids: a "parent" born after its child is not the parent.
      const parent = byPid.get(p.ppid);
      const real = parent && (!parent.started || !p.started || parent.started <= p.started);
      return {
        pid: p.pid,
        ppid: real ? p.ppid : 0,
        name: p.name.replace(/\.exe$/i, ''),
        exe: p.exe || p.name,
        label: (p.label ?? '').trim(),
        args: splitCommand(p.cmd ?? '').slice(1),
        bytes: Number(p.bytes),
        mine: Boolean(p.exe),
      };
    });
  return {
    os: 'windows',
    method: 'private-working-set',
    total: Number(data.total),
    available: Number(data.available),
    swapUsed: Number(data.swapUsed) || 0,
    processes,
    estimated,
  };
}

export async function scanWindows() {
  const root = process.env.SystemRoot ?? 'C:\\Windows';
  const powershell = `${root}\\System32\\WindowsPowerShell\\v1.0\\powershell.exe`;
  const out = await run(powershell, ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', SCRIPT], { timeout: 60000 });
  const result = parseWindows(out);
  if (!result.total) result.total = os.totalmem();
  return result;
}
