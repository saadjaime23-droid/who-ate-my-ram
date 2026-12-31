<h1 align="center">who-ate-my-ram</h1>

<p align="center">
  <b>See which apps are eating your RAM, which ones are a browser in disguise, and what to use instead.</b>
</p>

<p align="center">
  <img src="docs/demo.gif" width="820" alt="A police line-up of open apps, drawn as creatures as tall as the memory they ate. Eight of them wear glasses and a fake moustache. Sending three home gives 4.0 GB back.">
</p>

<p align="center">
  <a href="https://saadjaime23-droid.github.io/who-ate-my-ram/">Try the demo in your browser</a> &nbsp; | &nbsp; <a href="README.es.md">Leer en español</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/who-ate-my-ram"><img src="https://img.shields.io/npm/v/who-ate-my-ram?label=npm&color=e2591b" alt="Version on npm"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2f6fde" alt="MIT license"></a>
</p>

```sh
npx who-ate-my-ram
```

That is the whole installation. You need [Node.js](https://nodejs.org) 18 or newer, on Windows, macOS or Linux. If it answers that `npx` is not found, Node.js is what is missing.

<details>
<summary><b>First time? Step by step</b></summary>

**Windows**

1. Press the Windows key, type `cmd` and press Enter. Do not use PowerShell: it may refuse to run `npx`.
2. Paste `winget install OpenJS.NodeJS.LTS`.
3. Close that window and open a new one. Only a new window notices what you installed.
4. Paste the command above. The first time it asks if it can download the program: type `y` and press Enter.

**Mac**

1. Install Node.js from [its page](https://nodejs.org/en/download).
2. Open Terminal and paste the command above. The first time it asks if it can download the program: type `y` and press Enter.

**Ubuntu, Linux Mint or Debian**

1. Open a terminal and paste `sudo apt install -y nodejs npm`. Then `node --version` has to answer 18 or more. On Arch Linux it is `sudo pacman -S nodejs npm`.
2. Paste the command above.

The report opens in your browser. When you finish, go back to the window and press Ctrl+C.

</details>

## Why

Slack, Discord, Teams, Notion, VS Code, Spotify and WhatsApp for Windows each run on a browser engine. Your task manager shows them as a dozen loose processes, or hides the engine under a name like `msedgewebview2.exe`.

This tool adds the pieces up and shows you one number per app.

- **A line-up of suspects.** Every open app becomes a creature, as tall as the memory it ate. Glasses and a fake moustache mean it is a browser in disguise.
- **Browsers found by their files.** It looks at what each app ships to find Electron, CEF and Qt WebEngine, and it charges WebView2 and WebKit to the app that opened them.
- **What you would get back.** Send suspects home and watch your memory empty.
- **Before and after.** Save today's numbers, change something, measure again.
- **An image to share.** With your app names, or without them.

<p align="center">
  <img src="docs/stick.png" width="820" alt="Your memory drawn as a RAM stick with 512 squares. Orange squares are apps on a browser engine, blue ones are browsers, gray is the system and dark is free.">
</p>

It also tells you what else you could use: open source alternatives that do not carry a browser, for the system you are on, with the catch written next to each one.

<p align="center">
  <img src="docs/options.png" width="820" alt="Visual Studio Code uses 1.7 GB. The report suggests Zed, Kate, Helix and Neovim, and says what you lose with each.">
</p>

<p align="center"><sub>The pictures show an example computer with made-up numbers.</sub></p>

## Is it safe to run?

- It only reads. It never closes an app and never asks for an administrator password.
- Nothing leaves your computer. There is no telemetry, no account and no network request.
- It has zero dependencies, so `npx` downloads this package and nothing else.
- The report is served on `127.0.0.1` behind a random token, and stops when you press Ctrl+C.
- It writes one file, and only if you press **Save as my "before"**.

## How accurate is it?

It counts the memory an app holds that nobody else is using, which is what you get back when you close it. On Windows and macOS that is the same number your task manager shows, added up per app.

On Linux we closed real apps and compared the tool's figure with what the kernel released, three times each:

| App | The tool said | The kernel got back |
| --- | --- | --- |
| Google Chrome | 172, 173, 172 MB | 176, 176, 175 MB |
| A heavy Electron app | 771, 767, 771 MB | 774, 770, 774 MB |
| A small Electron app | 141, 139, 143 MB | 145, 141, 146 MB |

On Windows and macOS we opened Chrome with pages that hold memory, on GitHub's machines, and compared the tool with what each system says about the same processes, three times each. [The script is here](scripts/accuracy.js):

| System | The tool said | The system said |
| --- | --- | --- |
| Windows, with its performance counters | 523, 507, 518 MB | 522, 504, 518 MB |
| macOS, with `footprint` | 607, 605, 606 MB | 606, 605, 606 MB |

What came back after closing Chrome was a different figure: 668 to 676 MB on Windows, and 538 to 623 MB on the Mac. On those two systems, read the number as what the task manager would say, not as a promise.

**What has not been checked yet:** nobody has repeated this on a Windows or Mac desktop with everyday apps open. If your numbers look wrong, [open an issue](https://github.com/saadjaime23-droid/who-ate-my-ram/issues/new?template=wrong-number.yml). [How it measures](docs/how-it-measures.md) has the details.

## Options

Add any of these to the end of the command:

| Option | What it does |
| --- | --- |
| `--text` | Only prints the summary |
| `--json` | Everything as JSON, for your own scripts |
| `--card ram.svg` | Saves the image to share |
| `--hide-names` | Leaves app names out of that image |
| `--demo` | An example computer with made-up numbers |
| `--lang es` | Español |

## Read more

- [Which apps use Electron, and how to check yours](https://saadjaime23-droid.github.io/who-ate-my-ram/which-apps-use-electron/)
- [Lighter alternatives to Electron apps](https://saadjaime23-droid.github.io/who-ate-my-ram/electron-app-alternatives/)
- [Why Discord uses so much RAM, and what to do](https://saadjaime23-droid.github.io/who-ate-my-ram/why-discord-uses-so-much-ram/)

## Add an app in two minutes

The catalog is one small JSON file per app in [`catalog/`](catalog). You do not need to know JavaScript.

```json
{
  "name": "Postman",
  "match": ["postman"],
  "website": "https://web.postman.co",
  "alternatives": [
    {
      "name": "Your suggestion",
      "url": "https://example.org",
      "source": "https://github.com/example/app",
      "license": "MIT",
      "builtWith": "Rust",
      "os": ["windows", "macos", "linux"],
      "note": { "en": "What you gain, and what you lose.", "es": "Qué ganas y qué pierdes." }
    }
  ]
}
```

An alternative must be open source and must not bring its own browser. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to check that.

## Similar tools

- [appmem for Linux](https://pypi.org/project/appmem/) and [appmem for macOS](https://github.com/FraCata00/appmem) (two projects, same name) show memory per app live in the terminal. The macOS one can also quit apps and alert you.
- [metop](https://docs.rs/crate/metop) goes much deeper into Linux memory than this tool does.
- Task Manager, Activity Monitor and `htop` are better for watching one process.

This one is for the question "which app should I replace, and with what?"

## This is not a complaint about developers

Electron lets small teams ship on three systems at once, and many of these apps would not exist without it. Memory is also there to be used: if your computer feels fine, change nothing.

## About

If it found a surprise on your computer, a star helps other people find the tool.

Built with help from AI. The accuracy table comes from running the tool, and every alternative's license and framework was checked in its own repository.

MIT licensed. The typefaces, [Anybody](https://github.com/Etcetera-Type-Co/Anybody) and [Instrument Sans](https://github.com/Instrument/instrument-sans), are under the SIL Open Font License.
