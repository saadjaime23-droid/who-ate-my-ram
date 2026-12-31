# Changelog

## 0.3.2

- **The catalog follows its own rule.** Yaak is out: it draws its window with a web view, which is what this tool points at. For Postman, Insomnia and Bruno it now suggests Cartero, Posting and Hurl.
- **Measured on Windows and macOS.** With Chrome open on GitHub's machines, the tool and the system were never more than 3 MB apart. The README has the figures, and the script that makes them.
- Linux computers with 16 KB memory pages, such as some ARM laptops, get the right figure for programs of other users.
- White on green is easier to read in dark mode, the file that people share carries the license of its fonts, and the page about Discord says who can already use the version without Electron.

## 0.3.1

Fixes a report that opened empty: 0.3.0 did not hand one of its own files to the browser. The tests now open every file the report needs. In a narrow window, the button at the top no longer covers the title.

The steps say what to do when `npx` is not found, and how to install Node.js on Arch Linux.

## 0.3.0

On npm: `npx who-ate-my-ram` is all you type, and Git is not needed any more.

Three pages to read around the demo, in English and Spanish: which apps use Electron and how to check yours by hand, lighter alternatives (made from the catalogue, so a new entry appears there by itself), and why Discord uses so much RAM. The Spanish version of the site has its own address, `/es/`.

## 0.2.0

A new face: your apps stand in a line-up, as tall as the memory they ate, and the browsers in disguise wear glasses and a fake moustache. Send one home and see what you get back.

The demo page and both READMEs explain how to run it for the first time, step by step, on Windows, Mac and Linux.

## 0.1.0

First version: Windows, macOS and Linux, English and Spanish, 34 apps and 27 alternatives.
