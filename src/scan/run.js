import { execFile } from 'node:child_process';

/** Run a system command and return stdout. Never goes through a shell. */
export function run(file, args, { timeout = 30000 } = {}) {
  return new Promise((resolve, reject) => {
    execFile(
      file,
      args,
      { timeout, maxBuffer: 64 * 1024 * 1024, encoding: 'utf8', windowsHide: true, env: { ...process.env, LC_ALL: 'C', LANG: 'C' } },
      (err, stdout) => (err && !stdout ? reject(err) : resolve(stdout)),
    );
  });
}
