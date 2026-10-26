'use strict';
/* Lettore di zip "pigro": legge solo l'indice (central directory) e decomprime un file alla volta quando serve.
   Regge zip da molti GB e zip64. Supporta i metodi "stored" e "deflate" (WhatsApp, Telegram, macOS, Windows).
   Due "backend": un file su disco (Node/Electron, desktop) oppure un Blob/File (browser e Obsidian mobile),
   dove si legge a pezzi con Blob.slice() e si decomprime con DecompressionStream. */
var nodeFs = null, nodeZlib = null, nodeInflate = null;
try {
  nodeFs = require('fs'); nodeZlib = require('zlib');
  if (!nodeFs || !nodeFs.promises || !nodeZlib || !nodeZlib.inflateRaw) { nodeFs = null; nodeZlib = null; }
  else nodeInflate = require('util').promisify(nodeZlib.inflateRaw);
} catch (e) { nodeFs = null; nodeZlib = null; }

var u16 = function (b, o) { return b[o] | (b[o + 1] << 8); };
var u32 = function (b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; };
var u64 = function (b, o) { return u32(b, o) + u32(b, o + 4) * 4294967296; };
var dec = new TextDecoder('utf-8');
function decodeName(b) {
  var s = dec.decode(b);
  if (s.indexOf('�') < 0) return s;
  var out = ''; for (var i = 0; i < b.length; i++) out += String.fromCharCode(b[i]);
  return out;
}

/* ---- backend: file su disco ---- */
function nodeBackend(fh, size) {
  return {
    size: size,
    read: async function (pos, len) {
      var buf = Buffer.alloc(len), off = 0;
      while (off < len) {
        var r = await fh.read(buf, off, len - off, pos + off);
        if (!r.bytesRead) break;
        off += r.bytesRead;
      }
      return off < len ? buf.subarray(0, off) : buf;
    },
    inflate: function (u8) { return nodeInflate(u8); },
    close: function () { return fh.close().catch(function () {}); }
  };
}
/* ---- backend: Blob / File ---- */
function blobBackend(blob) {
  return {
    size: blob.size,
    read: async function (pos, len) { return new Uint8Array(await blob.slice(pos, pos + len).arrayBuffer()); },
    inflate: async function (u8) {
      if (typeof DecompressionStream === 'undefined') throw new Error('Questo dispositivo non sa decomprimere gli zip (serve iOS 16.4+ o un Android recente)');
      var stream = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    },
    close: function () { return Promise.resolve(); }
  };
}

function ZipReader(be, entries) { this.be = be; this.entries = entries; }

async function parse(be) {
  var size = be.size;
  var tailLen = Math.min(size, 65557);
  var tail = await be.read(size - tailLen, tailLen);
  var i = tail.length - 22;
  while (i >= 0 && u32(tail, i) !== 0x06054b50) i--;
  if (i < 0) throw new Error('Non sembra un archivio zip valido');
  var count = u16(tail, i + 10), cdSize = u32(tail, i + 12), cdOff = u32(tail, i + 16);
  if (count === 0xffff || cdSize === 0xffffffff || cdOff === 0xffffffff) {
    var li = i - 20;
    if (li >= 0 && u32(tail, li) === 0x07064b50) {
      var h = await be.read(u64(tail, li + 8), 56);
      if (u32(h, 0) !== 0x06064b50) throw new Error('Indice zip64 non valido');
      count = u64(h, 32); cdSize = u64(h, 40); cdOff = u64(h, 48);
    }
  }
  var cd = await be.read(cdOff, cdSize);
  var entries = [], p = 0;
  while (p + 46 <= cd.length && u32(cd, p) === 0x02014b50) {
    var flags = u16(cd, p + 8), method = u16(cd, p + 10);
    var csize = u32(cd, p + 20), usize = u32(cd, p + 24);
    var nl = u16(cd, p + 28), el = u16(cd, p + 30), cl = u16(cd, p + 32);
    var off = u32(cd, p + 42);
    var nameBuf = cd.subarray(p + 46, p + 46 + nl), extra = cd.subarray(p + 46 + nl, p + 46 + nl + el);
    var uname = null;
    for (var q = 0; q + 4 <= extra.length;) {
      var id = u16(extra, q), sz = u16(extra, q + 2), d = q + 4;
      if (id === 0x0001) {
        var r = d;
        if (usize === 0xffffffff) { usize = u64(extra, r); r += 8; }
        if (csize === 0xffffffff) { csize = u64(extra, r); r += 8; }
        if (off === 0xffffffff) { off = u64(extra, r); r += 8; }
      } else if (id === 0x7075 && sz >= 5) {
        uname = dec.decode(extra.subarray(d + 5, d + sz));
      }
      q = d + sz;
    }
    var name = uname || (flags & 0x800 ? dec.decode(nameBuf) : decodeName(nameBuf));
    entries.push({ name: name, method: method, csize: csize, usize: usize, off: off, flags: flags });
    p += 46 + nl + el + cl;
  }
  return entries;
}

ZipReader.open = async function (path) {
  if (!nodeFs) throw new Error('Lettura da disco non disponibile su questo dispositivo');
  var fh = await nodeFs.promises.open(path, 'r');
  try {
    var be = nodeBackend(fh, (await fh.stat()).size);
    return new ZipReader(be, await parse(be));
  } catch (e) { await fh.close(); throw e; }
};
ZipReader.fromBlob = async function (blob) {
  var be = blobBackend(blob);
  return new ZipReader(be, await parse(be));
};

ZipReader.prototype.read = async function (e) {
  if (e.flags & 1) throw new Error('File cifrato nello zip: ' + e.name);
  var lh = await this.be.read(e.off, 30);
  if (u32(lh, 0) !== 0x04034b50) throw new Error('Intestazione locale non valida: ' + e.name);
  var start = e.off + 30 + u16(lh, 26) + u16(lh, 28);
  var data = await this.be.read(start, e.csize);
  if (e.method === 0) return data;
  if (e.method === 8) return this.be.inflate(data);
  throw new Error('Compressione zip non supportata (metodo ' + e.method + '): ' + e.name);
};

ZipReader.prototype.close = function () { return this.be.close(); };

module.exports = ZipReader;
