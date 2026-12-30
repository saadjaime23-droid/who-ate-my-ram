export async function scanProcesses(platform = process.platform) {
  if (platform === 'linux') return (await import('./linux.js')).scanLinux();
  if (platform === 'darwin') return (await import('./macos.js')).scanMac();
  if (platform === 'win32') return (await import('./windows.js')).scanWindows();
  throw new Error(`who-ate-my-ram does not know how to read memory on "${platform}" yet. It works on Windows, macOS and Linux.`);
}
