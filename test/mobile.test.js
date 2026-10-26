/* Simula Obsidian mobile: nessun modulo Node (fs/path/zlib/electron) disponibile. */
const assert = require('assert');
const Module = require('module');
const { JSDOM } = require('jsdom');
const JSZip = require('jszip');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const dom = new JSDOM('<body class="theme-light"></body>', { pretendToBeVisual: true, url: 'http://localhost/' });
const w = dom.window;
global.window = w; global.document = w.document;
w.localStorage.setItem('language', 'it');
global.requestAnimationFrame = (fn) => setTimeout(fn, 0);
global.IntersectionObserver = class { constructor(cb) { this.cb = cb; } observe(t) { this.cb([{ isIntersecting: true, target: t }]); } unobserve() {} disconnect() {} };
w.Element.prototype.scrollIntoView = function () {};
w.HTMLElement.prototype.getClientRects = function () { return [1]; };
Object.assign(w.HTMLElement.prototype, {
  empty() { this.innerHTML = ''; }, addClass(c) { this.classList.add(c); }, setText(t) { this.textContent = t; },
  createEl(tag, o = {}) { const e = w.document.createElement(tag); if (o.text) e.textContent = o.text; if (o.cls) e.className = o.cls; this.appendChild(e); return e; },
  createDiv(o = {}) { return this.createEl('div', o); },
});
const stub = {
  Plugin: class { constructor(app) { this.app = app; this.cmds = {}; this.views = {}; } loadData() { return Promise.resolve({}); } saveData() { return Promise.resolve(); }
    registerView(t, f) { this.views[t] = f; } addCommand(c) { this.cmds[c.id] = c; } addRibbonIcon() {} addSettingTab() {} registerMarkdownCodeBlockProcessor() {} },
  ItemView: class { constructor(leaf) { this.leaf = leaf; this.contentEl = w.document.createElement('div'); w.document.body.appendChild(this.contentEl); } async setState() {} getState() { return {}; } },
  Modal: class { constructor() { this.contentEl = w.document.createElement('div'); this.titleEl = w.document.createElement('div'); } open() {} close() {} },
  PluginSettingTab: class { constructor() { this.containerEl = w.document.createElement('div'); } },
  Setting: class { setName() { return this; } setDesc() { return this; } addText() { return this; } addDropdown() { return this; } addButton() { return this; } },
  Notice: class {}, normalizePath: (p) => p,
};
const NODE_ONLY = /^(fs|path|zlib|util|electron|node:.*)$/;
const orig = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'obsidian') return stub;
  if (req === 'fs' || req === 'path' || req === 'electron') throw new Error('Cannot find module ' + req + ' (mobile)');
  return orig.call(this, req, ...rest);
};

(async () => {
  const PluginClass = require('../dist/parley/main.js');
  const lines = [];
  for (let i = 0; i < 50; i++) lines.push(`[${String(1 + (i % 28)).padStart(2, '0')}/03/23, 10:${String(i % 60).padStart(2, '0')}:00] ${i % 2 ? 'Anna' : 'Marco'}: messaggio mobile ${i}`);
  const z = new JSZip(); z.file('_chat.txt', lines.join('\n'));
  const buf = await z.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
  const file = new File([buf], 'WhatsApp Chat - Anna.zip', { type: 'application/zip' });

  /* il selettore file del browser: simulo la scelta dell'utente */
  w.HTMLInputElement.prototype.click = function () {
    Object.defineProperty(this, 'files', { value: [file] });
    setTimeout(() => this.dispatchEvent(new w.Event('change')), 0);
  };
  const states = [];
  const app = { workspace: { getLeaf: () => ({ setViewState: async (s) => states.push(s) }), getLeavesOfType: () => [], revealLeaf() {}, detachLeavesOfType() {} }, vault: {} };
  const plugin = new PluginClass(app);
  await plugin.onload();
  console.log('✓ plugin caricato senza fs/path/electron');

  const hl = { view: null }; const hv = plugin.views['parley-home'](hl); hl.view = hv;
  await hv.onOpen(); await sleep(30);
  assert.ok(/Nessuna chat ancora/.test(hv.contentEl.textContent), 'home vuota');
  assert.ok(!/cartella/i.test(hv.contentEl.querySelector('.pl-welcome button').textContent), 'su mobile niente "cartella"');
  hv.contentEl.querySelector('.pl-welcome button').click(); await sleep(60);
  const st = states.pop();
  assert.ok(st && st.type === 'parley-view' && /^mobile:/.test(st.state.source), 'apre la vista con sorgente mobile');
  console.log('✓ selettore file → vista lettore');

  const cv = plugin.views['parley-view']({ updateHeader() {}, setViewState: async () => {} });
  cv.vstate = st.state; await cv.load(); await sleep(150);
  const txt = cv.contentEl.textContent;
  assert.ok(/messaggio mobile 49/.test(txt), 'zip letto via Blob + DecompressionStream: ' + txt.slice(0, 160));
  console.log('✓ zip WhatsApp letto da Blob (50 messaggi)');

  const hv2 = plugin.views['parley-home'](hl); await hv2.onOpen(); await sleep(30);
  assert.ok(/Anna/.test(hv2.contentEl.textContent) && /Aperte di recente/.test(hv2.contentEl.textContent), 'recente di sessione');
  console.log('\nMobile OK');
})().catch((e) => { console.error('✗', e); process.exit(1); });
