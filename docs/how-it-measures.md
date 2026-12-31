# How it measures

## What "ate" means

We count memory that belongs only to an app, because that is what comes back when you close it. Memory shared with other apps, and copies of files the system can drop at any time, are left out.

| System | Source | Same number as |
| --- | --- | --- |
| Windows | `WorkingSetPrivate` from `Win32_PerfRawData_PerfProc_Process` | The Memory column in Task Manager |
| macOS | The `MEM` column of `top` (physical footprint) | The Memory column in Activity Monitor |
| Linux | `Pss_Anon` + `Pss_Shmem` from `/proc/<pid>/smaps_rollup` | No common tool shows it |

On Linux most tools show RSS, which counts shared memory once per process. An app with ten processes looks far bigger than it is.

## From processes to apps

1. Processes from the same folder, app bundle, Flatpak, Snap or Store package are one app.
2. Shared engines are charged to the app that started them. A `msedgewebview2.exe` started by Teams counts as Teams.
3. Apps that share one Electron, as on Arch Linux, are told apart by the program they were asked to run.
4. Programs of the operating system go to "System", with everything in use that no app accounts for.

## Finding the browser inside

We look for files an app has to ship to work, such as `resources/app.asar` (Electron) or `libcef.dll` (CEF). If there are none, a process started with `--type=renderer` still gives Chromium away.

## Known limits

- Closing an app may free more or less than shown, since apps grow, shrink and use the graphics card.
- macOS and recent Windows compress memory. An app's figure is its size before compression on macOS, so the sum can be larger than what is in use. The stick then shows proportions, and says so.
- On macOS, web views inside native apps cannot be told apart from Safari without more permissions. They are listed together as "Safari and web views".
- Programs run by other users, and by the administrator, count as "System".

## How the accuracy table was made

On Linux with real, open apps: measure with the tool, add up `AnonPages` and `Shmem` from `/proc/meminfo`, close the app, and add them up again. Three rounds per app. Free memory as a whole moves too much on its own to compare against.

On Windows and macOS: [`scripts/accuracy.js`](../scripts/accuracy.js) opens Chrome with four pages that hold about 100 MB each, waits until it settles, measures it with the tool, and asks the system about the same processes: the performance counters behind Task Manager on Windows, and `footprint` on the Mac. It runs by hand on GitHub's machines ([Accuracy](https://github.com/saadjaime23-droid/who-ate-my-ram/actions/workflows/accuracy.yml)), where anyone can read the results.

It has to wait because Chrome closes some of its own helpers during the first minute. Two readings ten seconds apart see a different number of processes.
