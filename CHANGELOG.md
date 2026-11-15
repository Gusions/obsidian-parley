# Changelog

## 0.7.0
- **Import into vault** (files over app): from the reader's ⋯ menu or the command "Import open chat into vault", a chat becomes plain Markdown notes: an index note plus one note per month, one list item per message. Searchable, linkable, readable without the plugin.
- Text only: attachments stay in the original export and appear as a reference (file name). The index note keeps `media_root`, so media can be re-linked from a single field.
- The destination folder is a setting (default `Chats`). A chat already imported is never overwritten.

## 0.6.0
- Experimental mobile support (iOS and Android): pick an export zip (or a .txt/.json) and read it in the same reader. The zip is read in slices straight from the file you picked, nothing is copied into the vault.
- On mobile there are no folders or saved libraries, and files must be picked again after Obsidian restarts. Needs a device with `DecompressionStream` (iOS 16.4+, recent Android WebView).
- Narrow-screen and touch layout tweaks. Desktop behaviour is unchanged.
- `isDesktopOnly` is now `false`.

## 0.5.0
- Translatable interface: English and Italian, following Obsidian's language by default, with a Language setting to force one. New languages are a single table in `src/i18n.js`.
- Microcopy pass: clearer labels, tooltips, empty states and error messages (e.g. "Who are you in this chat?", "Back to chats", "Not opened yet").
- Telegram service messages and "not included in the export" notes are translated too.
- Manifest description now in English.

## 0.4.11
- Minimum Obsidian version lowered to 1.0.0.

## 0.4.10
- Home header: more breathing room (letter spacing of the title, gap after the logo, space before the search field).

## 0.4.9
- Gallery: photos and videos are sorted by message date, newest first, grouped under month headings (hover a thumbnail for its date).

## 0.4.8
- Messages (and therefore photos) are always shown in chronological order, even if the export lists them out of order.

## 0.4.7
- A chat folder that contains a zip (e.g. `Name/Name.zip`) is now read through the inner zip.
- When no chat is found, the error lists what was found in the folder, to make odd exports easy to diagnose.

## 0.4.6
- Opening a folder that holds many chats (no chat file at its top level, one sub-folder or zip per chat) now adds it as a library, one card per chat named after its folder, instead of merging everything into a single chat.

## 0.4.5
- Library folders: the same chat present as both a folder and a zip (or several copies) is shown once, the most recent, with a "+1 copy" note.

## 0.4.4
- Scroll anchoring: the top message stays put while images load or fail, so the view no longer drifts down on its own.

## 0.4.3
- Fix Telegram chats: stray spaces and blank lines in message text made bubbles oversized.
- Fix the view jumping down while scrolling up (images loading above the viewport).

## 0.4.2
- Home redesigned in a macOS Messages style, logo next to the name.
- Back navigation: chevron button and `Cmd+[`.
- GIFs and stickers moved to their own gallery tab.
- Floating date chip and visible day separators.
- `Cmd/Ctrl+F` in-chat search; `Esc` closes only the preview.
- Typography and header fixes.

## 0.1.0
- First release: read WhatsApp and Telegram exports from a folder or zip, without writing to the vault.
