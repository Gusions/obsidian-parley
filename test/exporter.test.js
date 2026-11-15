const assert = require('assert');
global.I18N = require('../src/i18n.js'); global.I18N.setLocale('it');
const { chatToNotes, safeName, esc } = require('../src/exporter.js');

const ts = (d, h, m, s) => new Date(2023, 2, d, h, m, s).getTime();
const chat = {
  platform: 'whatsapp', name: 'Anna/Rossi: "ciao"', dir: 'Anna', participants: ['Anna', 'Marco'], me: 'Marco',
  first: ts(7, 10, 0, 0), last: ts(2, 9, 0, 0) + 31 * 86400e3,
  messages: [
    { id: 0, ts: ts(7, 10, 0, 5), from: 'Anna', text: 'Ciao #lavoro [[nota]]\nseconda riga', plain: 'Ciao #lavoro [[nota]]\nseconda riga', media: [] },
    { id: 1, ts: ts(7, 10, 1, 0), from: 'Marco', text: '', plain: '', media: [{ kind: 'image', name: 'IMG-0001.jpg' }, { kind: 'video', omitted: true, title: 'Video non incluso' }], edited: true },
    { id: 2, ts: ts(7, 10, 2, 0), from: null, system: true, text: 'Anna ha cambiato oggetto', plain: 'Anna ha cambiato oggetto', media: [] },
    { id: 3, ts: new Date(2023, 3, 2, 9, 0, 0).getTime(), from: 'Anna', text: 'Aprile', plain: 'Aprile', media: [], reactions: [{ e: '❤', n: 2 }] },
  ],
};
const notes = chatToNotes(chat, { mediaRoot: '/exports/Anna', now: ts(15, 12, 0, 0) });
assert.strictEqual(safeName(chat.name), 'Anna Rossi ciao');
assert.deepStrictEqual(notes.map((n) => n.path), ['Anna Rossi ciao/Anna Rossi ciao.md', 'Anna Rossi ciao/Anna Rossi ciao 2023-03.md', 'Anna Rossi ciao/Anna Rossi ciao 2023-04.md']);
const idx = notes[0].content, mar = notes[1].content;
assert.ok(/parley: chat\n/.test(idx) && /media_root: "\/exports\/Anna"/.test(idx) && /me: "Marco"/.test(idx) && /messages: 4/.test(idx));
assert.ok(idx.indexOf('[[Anna Rossi ciao 2023-04]]') < idx.indexOf('[[Anna Rossi ciao 2023-03]]'), 'mesi dal più recente');
assert.ok(/## 2023-03-07/.test(mar), 'titolo giorno');
assert.ok(/- 10:00:05 \*\*Anna\*\*: Ciao \\#lavoro \\\[\\\[nota]]\n  seconda riga/.test(mar), 'escape e continuazione: ' + mar);
assert.ok(/📷 `IMG-0001.jpg`\n  🎬 Video non incluso _\(modificato\)_/.test(mar), 'allegati: ' + mar);
assert.ok(/- 10:02:00 _Anna ha cambiato oggetto_/.test(mar), 'messaggio di sistema');
assert.ok(/❤×2/.test(notes[2].content), 'reazioni');
assert.strictEqual(esc('a #b'), 'a \\#b');
console.log('✓ esportazione Markdown: indice, mesi, escape, allegati come riferimento');
console.log('\nExporter OK');
