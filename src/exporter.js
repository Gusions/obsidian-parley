'use strict';
/* Esporta una chat in note Markdown: una nota indice + una nota per mese.
   Solo testo: gli allegati restano nell'export originale e compaiono come riferimento (nome file). */
var tr = I18N.t, trn = I18N.tn;

function pad(n) { return (n < 10 ? '0' : '') + n; }
function dayKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function monthKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
function timeKey(d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }

/* nome file sicuro per Obsidian e per i file system */
function safeName(s) {
  var n = String(s || '').replace(/[\\/:*?"<>|#^\[\]]/g, ' ').replace(/\s+/g, ' ').replace(/^[. ]+|[. ]+$/g, '');
  return n.slice(0, 80) || 'Chat';
}
/* il testo dei messaggi non deve creare tag, wikilink o titoli per sbaglio */
function esc(s) {
  return String(s).replace(/\[\[/g, '\\[\\[').replace(/(^|[\s(])#(?=[^\s#])/g, '$1\\#');
}
function yamlStr(s) { return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'; }

function attachment(md) {
  var icon = { image: '📷', video: '🎬', audio: '🎤' }[md.kind] || '📎';
  if (md.omitted) return icon + ' ' + (md.title || tr('File non incluso nell\'export'));
  return icon + ' `' + (md.name || md.path || md.kind) + '`';
}

function messageLines(m) {
  var d = new Date(m.ts), who = m.system ? '' : '**' + esc(m.from) + '**: ';
  var parts = [];
  var text = String(m.plain || m.text || '').replace(/\s+$/, '');
  if (m.fwd) parts.push('↪ ' + esc(m.fwd));
  if (text) parts.push(esc(text));
  (m.media || []).forEach(function (md) { parts.push(attachment(md)); });
  if (m.deleted) parts.push('_' + tr('messaggio eliminato') + '_');
  var tail = '';
  if (m.edited) tail += ' _(' + tr('modificato') + ')_';
  if (m.reactions && m.reactions.length) tail += ' ' + m.reactions.map(function (r) { return r.e + (r.n > 1 ? '×' + r.n : ''); }).join(' ');
  var body = parts.join('\n');
  if (m.system) body = '_' + body.replace(/\n/g, ' ') + '_';
  var lines = (timeKey(d) + ' ' + who + body + tail).split('\n');
  /* righe di continuazione indentate: restano nello stesso elemento di elenco */
  return '- ' + lines.join('\n  ');
}

/* chat → [{ path, content }] con percorsi relativi alla cartella di destinazione */
function chatToNotes(chat, opts) {
  opts = opts || {};
  var base = safeName(chat.name), notes = [], byMonth = new Map(), counts = {};
  chat.messages.forEach(function (m) {
    var k = monthKey(new Date(m.ts));
    if (!byMonth.has(k)) byMonth.set(k, []);
    byMonth.get(k).push(m);
    if (!m.system) counts[m.from] = (counts[m.from] || 0) + 1;
  });
  var months = Array.from(byMonth.keys()).sort(), links = [];
  months.forEach(function (k) {
    var msgs = byMonth.get(k), name = base + ' ' + k, lines = [], lastDay = '';
    lines.push('---', 'parley: chat-month', 'chat: ' + yamlStr('[[' + base + ']]'), 'month: ' + k, 'messages: ' + msgs.length, '---', '');
    msgs.forEach(function (m) {
      var dk = dayKey(new Date(m.ts));
      if (dk !== lastDay) { lines.push('', '## ' + dk, ''); lastDay = dk; }
      lines.push(messageLines(m));
    });
    notes.push({ path: base + '/' + name + '.md', content: lines.join('\n') + '\n' });
    links.push('- [[' + name + ']] · ' + msgs.length);
  });
  var participants = chat.participants.slice();
  var idx = ['---', 'parley: chat', 'platform: ' + chat.platform, 'participants:'];
  participants.forEach(function (p) { idx.push('  - ' + yamlStr(p)); });
  idx.push('from: ' + (chat.first ? dayKey(new Date(chat.first)) : ''), 'to: ' + (chat.last ? dayKey(new Date(chat.last)) : ''),
    'messages: ' + chat.messages.length);
  if (chat.me) idx.push('me: ' + yamlStr(chat.me));
  if (opts.mediaRoot) idx.push('media_root: ' + yamlStr(opts.mediaRoot));
  if (chat.dir) idx.push('media_dir: ' + yamlStr(chat.dir));
  idx.push('imported: ' + dayKey(new Date(opts.now || Date.now())), '---', '', '# ' + chat.name, '',
    (chat.platform === 'telegram' ? 'Telegram' : 'WhatsApp') + ' · ' + trn(chat.messages.length, '{0} messaggio', '{0} messaggi'), '', '## ' + tr('Mesi'), '');
  idx = idx.concat(links.reverse());
  notes.unshift({ path: base + '/' + base + '.md', content: idx.join('\n') + '\n' });
  return notes;
}

module.exports = { chatToNotes: chatToNotes, safeName: safeName, esc: esc };
