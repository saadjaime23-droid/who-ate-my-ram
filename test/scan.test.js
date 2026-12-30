import test from 'node:test';
import assert from 'node:assert/strict';
import { heldBytes, parseCmdline, parseStat, sandboxId } from '../src/scan/linux.js';
import { parsePs, parseSwap, parseTop, parseTopSize, parseVmStat } from '../src/scan/macos.js';
import { SCRIPT, parseWindows, splitCommand } from '../src/scan/windows.js';
import { measure } from '../src/index.js';

const MB = 1024 ** 2;

test('Linux: process names with spaces and parentheses', () => {
  assert.deepEqual(parseStat('42 (Web (Content) x) S 7 42 42 0 -1'), { name: 'Web (Content) x', ppid: 7 });
});

test('Linux: Chromium joins its arguments with spaces', () => {
  assert.deepEqual(parseCmdline('/opt/a/a --type=renderer --lang=en\0'), ['/opt/a/a', '--type=renderer', '--lang=en']);
  assert.deepEqual(parseCmdline('node\0/my folder/x.js\0'), ['node', '/my folder/x.js']);
});

test('Linux: file copies are left out, shared memory is kept', () => {
  assert.equal(heldBytes('Pss:  9000 kB\nPss_Anon:   2048 kB\nPss_File:  6000 kB\nPss_Shmem:  1024 kB\n'), 3 * MB);
  assert.equal(heldBytes('Pss:  1024 kB\n'), MB);
  assert.equal(heldBytes(null), null);
});

test('Linux: Flatpak and Snap ids', () => {
  assert.deepEqual(sandboxId('0::/user.slice/app-flatpak-com.slack.Slack-12.scope', '/app/x'), { type: 'flatpak', id: 'com.slack.Slack' });
  assert.deepEqual(sandboxId('0::/', '/snap/spotify/77/usr/share/spotify/spotify'), { type: 'snap', id: 'spotify' });
  assert.equal(sandboxId('0::/', '/usr/bin/vim'), null);
});

test('macOS: top, ps, vm_stat and swap', () => {
  assert.equal(parseTopSize('512M+'), 512 * MB);
  assert.equal(parseTopSize('1024K'), MB);
  assert.equal(parseTopSize('N/A'), null);
  const top = parseTop('Processes: 512 total\nMemRegions: 1 total, 2G resident\n\nPID    MEM\n1234   512M\n567*   24M-\n');
  assert.deepEqual([...top], [[1234, 512 * MB], [567, 24 * MB]]);
  assert.deepEqual(parsePs('  501     1   501  2048 /Applications/Visual Studio Code.app/Contents/MacOS/Electron\n')[0], { pid: 501, ppid: 1, uid: 501, rss: 2 * MB, exe: '/Applications/Visual Studio Code.app/Contents/MacOS/Electron' });
  const vm = 'Mach Virtual Memory Statistics: (page size of 16384 bytes)\nPages free:   100.\nPages wired down:   64.\nPages purgeable:   64.\nAnonymous pages:   128.\nPages occupied by compressor:   64.\n';
  assert.equal(parseVmStat(vm), 3 * MB);
  assert.equal(parseSwap('total = 2048.00M  used = 1.50G  free = 512.00M  (encrypted)'), 1.5 * 1024 * MB);
});

test('Windows: the script is plain, readable and free of double quotes', () => {
  assert.ok(!SCRIPT.includes('"'));
  assert.ok(!/Stop-Process|Remove-|Set-|Invoke-WebRequest|Start-/.test(SCRIPT));
});

test('Windows: output is parsed and reused process ids are not parents', () => {
  const report = parseWindows(
    JSON.stringify({
      total: 16e9, available: 5e9, swapUsed: 0,
      processes: [
        { pid: 4, ppid: 0, name: 'System', exe: '', label: '', cmd: '', started: 1, bytes: 1, exact: true },
        { pid: 100, ppid: 50, name: 'a.exe', exe: 'C:\\a\\a.exe', label: ' A ', cmd: '"C:\\a\\a.exe" --type=renderer --dir="C:\\x y"', started: 10, bytes: 5, exact: true },
        { pid: 50, ppid: 0, name: 'b.exe', exe: 'C:\\b\\b.exe', label: '', cmd: '', started: 99, bytes: 5, exact: false },
      ],
    }),
  );
  const a = report.processes.find((p) => p.pid === 100);
  assert.equal(report.processes.length, 2);
  assert.equal(a.ppid, 0);
  assert.equal(a.label, 'A');
  assert.deepEqual(a.args, ['--type=renderer', '--dir=C:\\x y']);
  assert.equal(report.estimated, 1);
  assert.deepEqual(splitCommand(''), []);
});

test('This very computer can be measured', async () => {
  const report = await measure();
  const { memory, apps } = report;
  assert.ok(memory.total > 256 * MB, `total ${memory.total}`);
  assert.ok(memory.used > 0 && memory.used <= memory.total, `used ${memory.used}`);
  assert.ok(apps.length > 0, 'at least one app');
  assert.ok(apps.every((a) => a.name && a.bytes >= 0 && a.processes > 0));
  assert.ok(apps.reduce((n, a) => n + a.bytes, 0) < memory.total * 2);
});
