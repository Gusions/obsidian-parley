<p align="center">
  <img src="brand/parley-512.png" width="96" alt="Parley logo">
</p>

<h1 align="center">Parley</h1>

<p align="center">
  Reread your exported WhatsApp and Telegram chats inside Obsidian, like a chat app, with photos, voice notes and video.<br>
  Reads straight from a folder or <code>.zip</code> on disk. Nothing is copied into your vault.
</p>

<p align="center">
  <img src="docs/screenshots/hero.png" alt="Parley home and chat reader">
</p>

## Why

Chat exports are a pile of `.txt` files and loose media. Parley turns them back into conversations you can scroll, search and browse, without importing anything into your notes. Your archive stays where it is, as plain files.

## Features

- **Reads in place**: point it at a folder or a `.zip`; it never creates notes or files in the vault, and nothing is uploaded.
- **Lazy zip reader**: opens large archives instantly and extracts media only when it scrolls into view.
- **Messages-style reader**: bubbles, day separators, a floating date chip while you scroll, windowed rendering for very long chats.
- **Media**: photos, video, audio and voice notes, documents, links, with a lightbox (arrow keys to move through).
- **Gallery** with separate tabs (Photos and video, GIFs and stickers, Documents, Links); photos are sorted newest first and grouped by month.
- **Search** inside a chat (`Cmd/Ctrl+F`) and jump to a date.
- **Library folders**: add a folder full of exports (zips, plain folders, or a folder containing a zip, all mixed); each chat gets a card named after its folder, and duplicates of the same chat are merged.
- Messages are always shown in chronological order.
- **Home** with your library folders and recent chats, pick "which one am I" per chat.
- Light and dark, follows your Obsidian theme.

## Supported exports

| Source | Formats |
| --- | --- |
| WhatsApp | iOS and Android `.txt` exports (with or without media), as folder or zip |
| Telegram | Desktop export, JSON and HTML |

How to export: WhatsApp, open a chat, More, Export chat, Include media. Telegram Desktop, chat menu, Export chat history.

## Install

Parley works on desktop (Obsidian 1.0 or newer) with folders, libraries and zips read straight from disk. **Mobile is experimental** (0.6.0+): use "Open an export…" to pick a zip or .txt; folders and saved libraries are desktop only, and you pick the file again after each restart.

**Manual**
1. Download `parley-<version>.zip` from the latest release.
2. Unzip into `<vault>/.obsidian/plugins/parley/` so it contains `main.js`, `manifest.json`, `styles.css`.
3. Reload Obsidian and enable Parley under Settings, Community plugins.

**BRAT**: add `Gusions/obsidian-parley` as a beta plugin.

## Usage

Run the command **Open Parley** (**Apri Parley** in Italian) or click the ribbon icon. The **+** button on the home offers:

- **Add an exports folder…**: add a folder that holds many chats (a library). Opening such a folder with **Open a folder…** does the same.
- **Open a folder…** / **Open a zip file…**: open a single chat.

Click **Refresh** on a library to rescan it, **Remove** to stop showing it (files are never touched).

| Shortcut | Action |
| --- | --- |
| `Cmd/Ctrl+F` | Search in the chat |
| `Esc` | Close the preview or lightbox (never closes the tab) |
| `Cmd+[` | Back to the home |
| Arrow keys | Previous/next in the lightbox |

## Privacy

Everything happens locally. Parley only reads the paths you choose and keeps a small `data.json` with your recent list and who "me" is per chat. In the spirit of [file over app](https://stephango.com/file-over-app), your chats remain ordinary files you can open with anything.

## Import into vault

Parley reads exports in place and never touches your vault, unless you ask. **Import into vault** (reader menu ⋯, or the command palette) writes the open chat as Markdown: `Chats/<chat>/<chat>.md` (index with front matter) and one note per month. Messages are plain text, so search, links and Dataview work, and the notes stay readable without Parley. Media are not copied (keeps the vault light): they stay in the export and are listed by file name; `media_root` in the index note points back to them. Change the folder in settings.

## Language

The interface is available in **English** and **Italian**. By default Parley follows Obsidian's language (Italian if Obsidian is in Italian, English otherwise); you can force one in Settings, Parley, Language.

Adding a language is a single object in `src/i18n.js`: copy the `EN` table, translate the values (keys are the Italian source strings) and register it in `LANGS`. `npm test` checks that no string is left untranslated. Pull requests welcome.

## Development

```bash
npm install
npm run build   # outputs dist/parley/ and dist/parley-<version>.zip
npm test
```

Layout: `src/parsers.js` (WhatsApp/Telegram), `src/zipreader.js` (lazy zip), `src/i18n.js` (translations), `src/reader.js` (chat view), `src/main.js` (plugin, home), `build.js` bundles them into a single `main.js`.

## License

MIT, by [@gusions](https://github.com/Gusions).
