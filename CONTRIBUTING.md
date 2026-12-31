# Contributing

Issues and pull requests are welcome in English or Spanish.

## Add or fix an app

1. Copy a file in `catalog/` and name it after the app.
2. `match` lists names in lower case: what the tool shows, and the program's file name without `.exe`. Run `npm start -- --json` with the app open to see both (`name` and `program`).
3. `website` is optional: the address where the same service works in a browser tab.
4. Run `npm run check:catalog`.

An alternative has to:

- **Be open source**, with the license copied from its repository.
- **Not bring a browser.** No Electron, CEF, Tauri, Qt WebEngine or WebView2. Look at `package.json`, `Cargo.toml` or `CMakeLists.txt` in its repository, and say in the pull request where you saw it.
- **Work today** on the systems you list.
- **Come with its catch.** `note` says what people lose by switching, not just what they gain.

You may suggest your own project. Say that it is yours.

## Change the code

```sh
git clone https://github.com/saadjaime23-droid/who-ate-my-ram
cd who-ate-my-ram
npm run demo     # the interface with made-up numbers
npm start        # your own computer
npm test
```

There is nothing to install and no build step. Please keep it that way: a tool that lists people's programs should be easy to read from start to end.

- `src/scan/` reads processes, one file per system.
- `src/group.js` turns processes into apps, and `src/engine.js` finds the browser inside.
- `web/` is the page. `web/suspects.js` draws the creatures and the line-up, `web/stick.js` draws the RAM stick, and `web/card.js` puts the image to share together.
- `web/strings.js` holds every text. A new language is one more block there.

Reports must never contain command lines or file paths. A test checks it.
