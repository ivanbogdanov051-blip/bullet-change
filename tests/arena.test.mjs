// IU Arena checks for BULLET CHANGE. Run: npm run test:arena   (builds arena/ first)
// Test a clean copy of a commit:  node tests/arena.test.mjs --root <folder with that commit's files>
// Only some groups:               node tests/arena.test.mjs --only static,launch,fonts,progress,lang,full,net,weapons,tutorial,parity,episode,lock
//
// Everything runs in clean Playwright Chromium contexts. The Arena page is served from arena/ with every other
// request blocked. The original (index.html at the root) is served from the same folder and may load its CDN
// files (three.js, fonts); its PeerJS script is blocked so the test never joins the real public lobby: both
// pages then play the same way, offline with bots.
// The network test uses a LOCAL SIMULATION of IUArena rooms (marked as such): no IU stand is reachable from here.
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const ROOT = path.resolve(arg('root', path.join(here, '..')));
const ARENA = path.join(ROOT, 'arena');
const OUT = path.join(here, 'out');
const ONLY = arg('only', '') ? new Set(arg('only').split(',')) : null;
fs.mkdirSync(OUT, { recursive: true });

const results = [];
async function group(name, fn) {
  if (ONLY && !ONLY.has(name)) return;
  const t0 = Date.now();
  try { await fn(); results.push([name, 'PASS', ((Date.now() - t0) / 1000).toFixed(1) + 's']); console.log('PASS', name); }
  catch (e) { results.push([name, 'FAIL', e.message]); console.log('FAIL', name, '\n  ', e.stack || e.message); }
}
const assert = (c, m) => { if (!c) throw Error(m); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.json': 'application/json' };

// ------------------------------------------------------------------ the exact checks from IU
async function checkLaunch(browser, html, touch) {
  const viewport = touch ? {width:390,height:844} : {width:1280,height:720}
  const ctx = await browser.newContext({viewport, hasTouch:touch, isMobile:touch, offline:true, serviceWorkers:'block'})
  try {
    const page = await ctx.newPage(), issues = []
    page.setDefaultTimeout(5000)
    page.on('pageerror', e => issues.push(e.name))
    page.on('dialog', d => { issues.push('dialog'); d.dismiss().catch(()=>{}) })
    await ctx.route('**/*', route => { issues.push('external'); return route.abort() })
    await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0"><iframe sandbox="allow-scripts allow-pointer-lock" style="border:0;width:100vw;height:100vh"></iframe>')
    const [f] = await Promise.all([
      page.waitForEvent('framenavigated', {predicate: frame => frame.url()==='about:srcdoc'}),
      page.locator('iframe').evaluate((f, code) => { f.srcdoc = code }, html)
    ])
    await f.waitForLoadState()
    const state = () => f.evaluate(async () => {
      const value = await globalThis.IUArenaTest.state()
      if (!['string','number','boolean'].includes(typeof value)) throw Error('state')
      return String(value).slice(0,512)
    })
    const before = await state()
    const start = f.locator('[data-iu-start]').first()
    const r = await start.count() ? await start.boundingBox() : null
    const x = r ? r.x+r.width/2 : viewport.width/2
    const y = r ? r.y+r.height/2 : viewport.height/2
    if (touch) await page.touchscreen.tap(x,y)
    else { await page.mouse.click(x,y); await page.keyboard.press('ArrowRight') }
    await page.waitForTimeout(700)
    if (before === await state()) issues.push('input')
    if (await f.evaluate(() => document.documentElement.scrollWidth > innerWidth+5)) issues.push('width')
    if (issues.length) throw Error(viewport.width+' '+issues.join(', '))
  } finally { await ctx.close() }
}

async function checkParity(original, arena) {
  async function inspect(page) {
    const controls = await page.evaluate(() => Array.from(
      document.querySelectorAll('button,select,[role="button"]')
    ).filter(e => e.checkVisibility({visibilityProperty:true,opacityProperty:true}))
      .map(e => (e.id || e.getAttribute('aria-label') || e.innerText.trim()) +
        (e.options ? '/' + e.options.length : '') + (e.disabled ? '/disabled' : '')));
    // Observe live contexts without calling getContext() or changing the game.
    const cdp = await page.context().newCDPSession(page);
    const gl = [];
    try {
      for (const type of ['WebGLRenderingContext','WebGL2RenderingContext']) {
        const {result} = await cdp.send('Runtime.evaluate',{expression:'window.'+type+'?.prototype'});
        if (!result.objectId) continue;
        const {objects} = await cdp.send('Runtime.queryObjects',{prototypeObjectId:result.objectId});
        const list = await cdp.send('Runtime.callFunctionOn',{
          objectId:objects.objectId,returnByValue:true,
          functionDeclaration:'function(){return this.filter(g => !g.isContextLost() && g.canvas?.isConnected && g.canvas.checkVisibility({visibilityProperty:true,opacityProperty:true})).map(g => g.canvas.id || "canvas")}'
        });
        if (list.exceptionDetails) throw Error('Cannot inspect WebGL');
        gl.push(...list.result.value.map(id => type + '/' + id));
      }
    } finally { await cdp.detach(); }
    return [...gl,...controls];
  }
  const expected = await inspect(original), actual = await inspect(arena);
  if (!expected.length) throw Error('Add checks for this scene');
  const missing = expected.filter(key => {
    const i = actual.indexOf(key);
    if (i < 0) return true;
    actual.splice(i,1);
    return false;
  });
  if (missing.length) throw Error('Compare with original: ' + missing.join(', '));
}

// ------------------------------------------------------------------ helpers
// Chromium prints this intervention for the synthetic CDP touch input used below; the original page prints the
// same for the same input (checked), so it is not counted as a game error
const KNOWN = /^Ignored attempt to cancel a touchstart event with cancelable=false/;
// one HTML string with style.css (fonts as data: URIs) and game.js inside, for the offline / srcdoc runs
function inlineArena() {
  let html = fs.readFileSync(path.join(ARENA, 'index.html'), 'utf8');
  html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, href) => {
    const cssPath = path.join(ARENA, href);
    const css = fs.readFileSync(cssPath, 'utf8').replace(/url\(([^)'"]+)\)/g, (m2, u) =>
      `url(data:font/woff2;base64,${fs.readFileSync(path.join(path.dirname(cssPath), u)).toString('base64')})`);
    return `<style>${css}</style>`;
  });
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => `<script>${fs.readFileSync(path.join(ARENA, src), 'utf8').replace(/<\/script/gi, '<\\/script')}</script>`);
  return html;
}

// serve a folder at http://<host>/ ; everything else is blocked (or passed on, for the original's CDN files)
async function serve(ctx, host, dir, { allowCdn = false, log = [] } = {}) {
  await ctx.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (u.host === host) {
      const f = path.join(dir, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
      if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return route.fulfill({ status: 404, body: 'not found' });
      return route.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } });
    }
    if (allowCdn && !/peerjs/i.test(u.href)) return route.continue();
    log.push(u.href);
    return route.abort();
  });
}

const st = (p) => p.evaluate(() => globalThis.IUArenaTest ? globalThis.IUArenaTest.state() : null);
async function waitMenu(page) {
  await page.waitForFunction(() => window.Loader && !window.Loader.active && !document.getElementById('loader').checkVisibility(), null, { timeout: 120000 });
}
async function waitInGame(page) {
  await page.waitForFunction(() => window.__game && window.Loader && !window.Loader.active, null, { timeout: 120000 });
  await sleep(400);
}
async function tapOrClick(page, sel, touch) {
  const b = await page.locator(sel).first().boundingBox();
  assert(b, 'no box for ' + sel);
  if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
}

// ------------------------------------------------------------------ 1. static: files, paths, sizes, code
await group('static', async () => {
  const ALLOWED = /\.(html|css|js|png|jpe?g|webp|gif|avif|mp3|wav|ogg|woff2?)$/i;
  const files = [];
  (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else files.push(path.relative(ARENA, p).split(path.sep).join('/')); } })(ARENA);
  const shipped = new Set(['index.html']);
  const html = fs.readFileSync(path.join(ARENA, 'index.html'), 'utf8');
  assert(/^<!DOCTYPE html>/i.test(html) && /<meta charset="utf-8">/i.test(html), 'full UTF-8 HTML');
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  for (const r of refs) {
    assert(!/^[a-z]+:|^\/\//i.test(r) && !r.startsWith('/'), 'not a relative local path: ' + r);
    shipped.add(r);
    if (r.endsWith('.css')) for (const m of fs.readFileSync(path.join(ARENA, r), 'utf8').matchAll(/url\(([^)'"]+)\)/g)) {
      assert(!/^[a-z]+:|^\/\//i.test(m[1]), 'external url() in CSS: ' + m[1]);
      shipped.add(path.posix.join(path.posix.dirname(r), m[1]));
    }
  }
  for (const f of shipped) {
    assert(files.includes(f), 'missing or wrong case: ' + f); // exact case: compared with the real file names
    assert(/^[A-Za-z0-9._\/-]+$/.test(f), 'file name must be latin, no spaces: ' + f);
    assert(ALLOWED.test(f), 'file type not allowed: ' + f);
  }
  assert(shipped.size <= 96, 'more than 96 files: ' + shipped.size);
  let total = 0, inlined = 0;
  for (const f of shipped) { const s = fs.statSync(path.join(ARENA, f)).size; total += s; inlined += /\.(html|css|js)$/.test(f) ? s : Math.ceil(s / 3) * 4; }
  assert(total < 16 * 1024 * 1024 && inlined < 16 * 1024 * 1024, 'over 16 MiB');
  assert(/<link rel="stylesheet" href="style\.css">/.test(html), 'style.css link');
  assert(/<script src="game\.js"><\/script>\s*<\/body>/.test(html), 'game.js at the end of body');
  assert(!/<script[^>]*(type="module"|async|defer)/i.test(html) && !/<(iframe|form|object|embed)\b/i.test(html), 'module/async scripts, iframe or form in HTML');
  assert(!/https?:\/\//.test(html) && !/fonts\.googleapis|unpkg|jsdelivr|peerjs/i.test(html), 'external address in HTML');
  assert(!/rel="(icon|manifest|apple-touch-icon|preconnect)"/.test(html), 'icons / manifest / preconnect left in the Arena page');
  assert(html.includes('data-iu-start'), 'start button not marked');
  const head = html.slice(html.indexOf('<head>'));
  for (const l of ['ru', 'en', 'ar']) { const m = head.match(new RegExp('<meta name="iu:title:' + l + '" content="([^"]+)">')); assert(m && m.index < 700 && [...m[1]].length >= 2 && [...m[1]].length <= 54, 'iu:title:' + l + ': ' + (m && m[1])); }
  const js = fs.readFileSync(path.join(ARENA, 'game.js'), 'utf8');
  const bad = [[/^\s*(import|export)\s/m, 'import/export'], [/\bimport\s*\(/, 'import()'], [/\beval\s*\(/, 'eval'], [/new\s+Function\s*\(/, 'new Function'],
    [/\bfetch\s*\(/, 'fetch'], [/XMLHttpRequest/, 'XMLHttpRequest'], [/WebSocket/, 'WebSocket'], [/new\s+(Shared)?Worker\s*\(/, 'Worker'], [/serviceWorker/, 'serviceWorker'],
    [/sendBeacon/, 'sendBeacon'], [/\b(localStorage|sessionStorage|indexedDB)\b|document\.cookie/, 'browser storage (only IUArena.storage)'], [/\.reload\s*\(/, '.reload()'], [/\bPeer\s*\(/, 'PeerJS'], [/window\.open\s*\(/, 'window.open'], [/fonts\.googleapis|unpkg\.com|cdn\.jsdelivr/, 'CDN address'], [/setTimeout\s*\(\s*['"`]/, 'string timer'],
    [/location\s*\.\s*(reload|assign|replace)\s*\(|\b(window|document|self|top|parent|globalThis)\.location(\.href)?\s*=[^=]|(^|[^.\w(])location(\.href)?\s*=[^=]/m, 'page reload / navigation']];
  for (const [re, what] of bad) assert(!re.test(js), 'game.js contains ' + what);
  // the authors' notices of the bundled code and fonts travel with the package
  assert(/Copyright 2010-2023 Three\.js Authors/.test(js) && /SPDX-License-Identifier: MIT/.test(js), 'three.js copyright notice missing from game.js');
  assert(files.includes('fonts/LICENSE-rubik.txt') && files.includes('fonts/LICENSE-russo-one.txt'), 'font licenses missing');
  console.log(`   ${shipped.size} files shipped, ${(total / 1024).toFixed(0)} KiB (${(inlined / 1024).toFixed(0)} KiB inlined)`);
});

// Two browsers: Chromium as it starts by default (software WebGL, SwiftShader: what a headless checker without a GPU has)
// and the same Chromium drawing with this computer's GPU, used for the long scene-by-scene runs.
const softBrowser = await chromium.launch();
const browser = arg('gpu', 'on') === 'off' ? softBrowser : await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11'] });
const INLINE = inlineArena();
fs.writeFileSync(path.join(OUT, 'arena-inline.html'), INLINE);

// ------------------------------------------------------------------ 2. IU launch check, desktop and touch, software WebGL and GPU
await group('launch', async () => {
  for (const [name, b] of [['software WebGL', softBrowser], ['GPU', browser]]) {
    for (const touch of [false, true]) {
      const t0 = Date.now();
      await Promise.race([checkLaunch(b, INLINE, touch), sleep(90000).then(() => { throw Error('timeout ' + name + ' ' + (touch ? 'touch' : 'desktop')); })]);
      console.log(`   ${name} ${touch ? '390x844 touch' : '1280x720 mouse'}: ok in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    }
    if (b === softBrowser && browser === softBrowser) break;
  }
});

// ------------------------------------------------------------------ 3. fonts and labels with no network
await group('fonts', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, serviceWorkers: 'block' });
  const ext = [];
  await serve(ctx, 'arena.local', ARENA, { log: ext });
  const page = await ctx.newPage();
  await page.goto('http://arena.local/index.html');
  await waitMenu(page);
  const r = await page.evaluate(async () => {
    await document.fonts.ready;
    const faces = [...document.fonts].map((f) => f.family.replace(/["']/g, '') + ':' + f.weight + ':' + f.status);
    const logo = getComputedStyle(document.querySelector('.logo .l1')).fontFamily;
    // the cyrillic part is only fetched when cyrillic text shows up (unicode-range): ask for it, as a typed name would
    await document.fonts.load('18px Rubik', 'Игрок'); await document.fonts.load('46px "Russo One"', 'Игрок');
    const faces2 = [...document.fonts].map((f) => f.family.replace(/["']/g, '') + ':' + f.weight + ':' + f.status);
    return { faces: faces2, russo: document.fonts.check('92px "Russo One"', 'BULLET'), rubik: document.fonts.check('18px Rubik', 'Name'), ru: document.fonts.check('18px Rubik', 'Игрок') && document.fonts.check('46px "Russo One"', 'Игрок'), logo };
  });
  await page.screenshot({ path: path.join(OUT, 'fonts-offline-menu.png') });
  await ctx.close();
  assert(!ext.length, 'external requests: ' + ext.join(' '));
  assert(r.russo && r.rubik && r.ru, 'fonts not available offline: ' + JSON.stringify(r));
  assert(r.faces.some((f) => /Russo One:400:loaded/.test(f)) && r.faces.some((f) => /Rubik:400:loaded/.test(f)), 'fonts not loaded: ' + r.faces.join(', '));
  console.log('   loaded faces:', r.faces.filter((f) => f.endsWith('loaded')).join(', '));
});

// ------------------------------------------------------------------ LOCAL SIMULATION of IUArena (storage + rooms)
// Not the real IU service: it follows the API in the IU instructions (on/join/send/storage, 'room', 'message',
// 'offline', 'saved') so that the game's own code can be exercised. storage answers asynchronously on purpose.
function iuSimScript(opts = {}) {
  const handlers = {};
  globalThis.__iuEmit = (ev, data) => { for (const f of handlers[ev] || []) f(data); };
  globalThis.IUArena = {
    simulated: true, ...opts, // playerName, language
    on(ev, f) { (handlers[ev] = handlers[ev] || []).push(f); },
    join() { window.__iuHub('join', null); },
    send(data) { window.__iuHub('send', JSON.parse(JSON.stringify(data))); },
    storage: {
      getItem: (k) => window.__iuStore('get', k, null),
      setItem: (k, v) => window.__iuStore('set', k, String(v)).then((rev) => { globalThis.__iuEmit('saved', { rev }); }),
    },
  };
}
function makeHub() {
  const members = new Map(); // id -> page
  const store = new Map();
  let rev = 0;
  const names = new Map(); // id -> nickname of the IU profile
  const log = [];
  const hub = {
    members, store, log, names, joins: 0, lastFrom: new Map(),
    answer: null, // a promise that holds back every storage read until it resolves
    async attach(page, id, opts = {}) {
      names.set(id, opts.playerName);
      await page.exposeFunction('__iuHub', async (op, data) => {
        if (op === 'join') { hub.joins++; members.set(id, page); await hub.room(); }
        if (op === 'send' && members.has(id)) { hub.lastFrom.set(id, data); log.push([id, data]); for (const [oid, p] of members) if (oid !== id) await p.evaluate((m) => globalThis.__iuEmit('message', m), { from: id, data }).catch(() => {}); }
      });
      await page.exposeFunction('__iuStore', async (op, k, v) => {
        if (op === 'get') { await hub.answer; return store.has(k) ? store.get(k) : null; }
        store.set(k, v); return ++rev;
      });
      await page.addInitScript(iuSimScript, opts);
    },
    async room() {
      const players = [...members.keys()].map((id) => ({ id, playerName: names.get(id) }));
      for (const [id, p] of members) await p.evaluate((r) => globalThis.__iuEmit('room', r), { self: id, players }).catch(() => {});
    },
    async leave(id) { members.delete(id); await hub.room(); },
    async replay(from, to) { await members.get(to).evaluate((m) => globalThis.__iuEmit('message', m), { from, data: hub.lastFrom.get(from) }); },
  };
  return hub;
}

// ------------------------------------------------------------------ 4. saved progress survives a new window (with IUArena) and works without it
await group('progress', async () => {
  const hub = makeHub();
  const open = async (playerName = 'Nick One', account = hub) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, serviceWorkers: 'block' });
    await serve(ctx, 'arena.local', ARENA);
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await account.attach(page, 'solo', { playerName });
    await page.goto('http://arena.local/index.html');
    await waitMenu(page);
    return { ctx, page, errs };
  };
  const A = await open();
  const p0 = await A.page.evaluate(() => IUArenaTest.progress());
  // a real change through the menu: customization -> random outfit (saved by the game), name + colour + PLAY (saved by the game)
  await tapOrClick(A.page, '#custBtn', false);
  for (let i = 0; i < 5; i++) { await tapOrClick(A.page, '#wardRandom', false); const p = await A.page.evaluate(() => IUArenaTest.progress()); if (p.split('|')[0] !== p0.split('|')[0]) break; }
  await tapOrClick(A.page, '#wardDone', false);
  await A.page.locator('#swatches .swatch').nth(4).click();
  assert(await A.page.evaluate(() => IUArenaTest.save()) === true, 'save() failed');
  const p1 = await A.page.evaluate(() => IUArenaTest.progress());
  assert(p1 !== p0, 'progress did not change: ' + p0);
  const savedText = hub.store.get('progress.v1');
  assert(savedText && JSON.parse(savedText).v === 1, 'nothing saved under progress.v1: ' + savedText);
  await A.ctx.close();
  const B = await open('Новый Ник'); // clean window, same IU storage, before any input; the player has a new nickname by now
  const p2 = await B.page.evaluate(() => IUArenaTest.progress());
  const nameShown = await B.page.textContent('#nameInput');
  await B.ctx.close();
  assert(p2 === p1, `progress after reopening: ${p2} expected ${p1}`);
  assert(nameShown === 'Новый Ник' && !/name|Nick/.test(savedText), 'menu shows name ' + nameShown + ', saved ' + savedText);
  assert(!A.errs.length && !B.errs.length, 'page errors: ' + [...A.errs, ...B.errs].join('; '));
  // the sensitivity slider: mouse and keyboard, mirrored in Arabic, saved with PLAY, still there in a new window
  const sl = await open(), sens = (P) => P.page.evaluate(() => +document.getElementById('sens').getAttribute('aria-valuenow'));
  const at = async (k) => { const r = await sl.page.locator('#sens').boundingBox(); await sl.page.mouse.move(r.x + 9 + (r.width - 18) * 0.5, r.y + r.height / 2); await sl.page.mouse.down(); await sl.page.mouse.move(r.x + 9 + (r.width - 18) * k, r.y + r.height / 2, { steps: 4 }); await sl.page.mouse.up(); return sens(sl); };
  const got = [await at(1), await at(0), await at(0.75)];
  await sl.page.evaluate(() => IUArenaTest.setLanguage('ar')); got.push(await at(0.25)); await sl.page.evaluate(() => IUArenaTest.setLanguage('en'));
  await sl.page.focus('#sens'); await sl.page.keyboard.press('ArrowRight'); got.push(await sens(sl));
  await tapOrClick(sl.page, '#playBtn', false); await waitInGame(sl.page); await sl.ctx.close();
  const sl2 = await open(); got.push(await sens(sl2)); await sl2.ctx.close();
  assert(got.join() === '3,0.2,2.3,2.3,2.35,2.35' && !sl.errs.length, 'sensitivity slider: ' + got + ' ' + sl.errs.join('; '));
  hub.store.set('progress.v1', savedText);
  hub.store.set('progress.v1', JSON.stringify({ v: 1, name: 5, color: 'red', outfit: -3, quality: 'ultra', sens: 99 }));
  const C = await open();
  const p3 = await C.page.evaluate(() => IUArenaTest.progress());
  await C.ctx.close();
  // a second account sees nothing of the first one, and the first one still finds its own progress afterwards
  hub.store.set('progress.v1', savedText);
  const other = makeHub(), D = await open('Second', other);
  const p4 = await D.page.evaluate(() => IUArenaTest.progress());
  await D.page.locator('#swatches .swatch').nth(1).click(); await tapOrClick(D.page, '#custBtn', false); await tapOrClick(D.page, '#wardItems button >> nth=2', false); await sleep(300); await D.ctx.close();
  assert(p4 !== p1 && p4.startsWith('0000000000|') && hub.store.get('progress.v1') === savedText && other.store.get('progress.v1') !== savedText, 'accounts are not separate: ' + p4);
  // the same account open twice: the older tab saves one thing and must not bring back its old values of the rest
  const old = await open(), fresh = await open();
  await tapOrClick(fresh.page, '#custBtn', false); await tapOrClick(fresh.page, '#wardItems button >> nth=' + (p1[0] === '4' ? 5 : 4), false); await sleep(300);
  const outfit = JSON.parse(hub.store.get('progress.v1')).outfit;
  await old.page.selectOption('#quality', 'low'); await tapOrClick(old.page, '#playBtn', false); await waitInGame(old.page);
  const both = JSON.parse(hub.store.get('progress.v1'));
  assert(/^[0-9a-z]{10}$/.test(outfit) && outfit !== p1.split('|')[0] && both.outfit === outfit && both.quality === 'low', 'old tab: ' + JSON.stringify(both) + ', outfit of the new tab ' + outfit);
  // and a profile written by a later version of the game is left alone
  const later = JSON.stringify({ v: 2, outfit: 5, gems: 7 }); hub.store.set('progress.v1', later);
  await old.page.evaluate(() => IUArenaTest.save()); assert(hub.store.get('progress.v1') === later, 'a newer save was overwritten');
  await old.ctx.close(); await fresh.ctx.close(); assert(!old.errs.length && !fresh.errs.length && !D.errs.length, 'page errors: ' + [...old.errs, ...fresh.errs, ...D.errs].join('; '));
  // no nickname from IU: the neutral word, in the player's language
  const anon = await open(null); const an = [await anon.page.textContent('#nameInput')]; await anon.page.evaluate(() => IUArenaTest.setLanguage('ru')); an.push(await anon.page.textContent('#nameInput')); await anon.ctx.close();
  assert(an.join() === 'Player,Игрок', 'without a nickname: ' + an);
  assert(!/red|-3/.test(p3) && !C.errs.length, 'invalid saved data was used: ' + p3);
  // without IUArena (website / preview): the profile lasts for the visit, nothing breaks and nothing is written to the browser
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, serviceWorkers: 'block' });
  await serve(ctx, 'arena.local', ARENA);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('http://arena.local/index.html'); await waitMenu(page);
  await tapOrClick(page, '#playBtn', false); await waitInGame(page);
  const ls = await page.evaluate(() => localStorage.length + '|' + __game.me.name + '|' + document.getElementById('nameInput').textContent);
  await ctx.close();
  assert(ls === '0||Player' && !errs.length, 'profile without IUArena: ' + ls + ' ' + errs.join(';'));
  // an outfit saved by the version before the new customization slots (one number) still looks the same
  const was = makeHub(); was.store.set('progress.v1', JSON.stringify({ v: 1, color: '#a855f7', outfit: 0x54321 }));
  const O5 = await open('Old', was); const p5 = await O5.page.evaluate(() => IUArenaTest.progress()); await O5.ctx.close();
  assert(p5.startsWith('1234500000|'), 'an outfit of the older version was not taken over: ' + p5);
  // storage that answers late: PLAY pressed before the answer must not write the defaults over the saved profile
  const slow = makeHub();
  const kept = { v: 1, name: 'Keeper', color: '#a855f7', quality: 'medium', sens: 1.5, outfit: '3000500020' };
  slow.store.set('progress.v1', JSON.stringify(kept));
  for (const touch of [false, true]) { // the same account on a computer, then on a phone
    const c2 = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 720 }, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block' });
    await serve(c2, 'arena.local', ARENA);
    let answer; slow.answer = new Promise((r) => { answer = r; });
    const pg = await c2.newPage(); await slow.attach(pg, 'slow-' + touch, { playerName: 'Keeper II' });
    await pg.goto('http://arena.local/index.html');
    await pg.waitForFunction(() => globalThis.IUArenaTest);
    await tapOrClick(pg, '#playBtn', touch); await sleep(500);
    answer(); // only now does the storage answer
    await pg.waitForFunction(() => IUArenaTest.state() === 'game', null, { timeout: 60000 });
    await waitInGame(pg);
    const got = JSON.parse(slow.store.get('progress.v1')), nm = await pg.evaluate(() => __game.me.name);
    await c2.close();
    assert(JSON.stringify(Object.entries(got).sort()) === JSON.stringify(Object.entries(kept).sort()) && nm === 'Keeper II', (touch ? 'phone' : 'computer') + ': saved profile overwritten: ' + JSON.stringify(got) + ', playing as ' + nm);
  }
  console.log(`   before ${p0} -> saved ${p1} -> new window ${p2}`);
});

// ------------------------------------------------------------------ 4b. the four languages (the dictionaries themselves: tests/i18n.test.mjs)
// visible translated labels, exactly as the player sees them
const labels = (f) => f.evaluate(() => [...document.querySelectorAll('[data-iu-i18n]')].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((e) => (e.tagName === 'CANVAS' ? e.getAttribute('aria-label') : e.innerText.trim())).filter(Boolean));
// texts that are cut off or stick out of the screen (single-line boxes that hide what does not fit)
const cut = (f) => f.evaluate(() => {
  const out = [], w = innerWidth, seen = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  for (const e of document.querySelectorAll('#menu *, #hud *, #wardrobe *')) {
    if (!seen(e) || e.closest('#killfeed, #touch, svg') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
    const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), cs = getComputedStyle(e);
    if (b.width && (b.left < -1 || b.right > w + 1)) out.push('off screen: ' + e.textContent.trim().slice(0, 40));
    else if (cs.overflowX !== 'visible' && cs.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 1 && e.tagName !== 'OPTION') out.push('cut: ' + e.textContent.trim().slice(0, 40));
  }
  return out;
});
const DIR = { en: 'ltr', ru: 'ltr', ar: 'rtl', es: 'ltr' };
await group('lang', async () => {
  for (const touch of [false, true]) {
    const vp = touch ? { width: 390, height: 844 } : { width: 1280, height: 720 }, tag = vp.width + 'x' + vp.height;
    // --- in the sandboxed frame, as Arena shows the game: setLanguage() in the menu, in a match and on the result screen
    {
      const ctx = await browser.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block' });
      const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
      await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0"><iframe sandbox="allow-scripts allow-pointer-lock" style="border:0;width:100vw;height:100vh"></iframe>');
      await page.locator('iframe').evaluate((f, code) => { f.srcdoc = code; }, INLINE);
      await sleep(1500);
      const f = page.frames()[1];
      await f.waitForFunction(() => globalThis.IUArenaTest && !Loader.active, null, { timeout: 60000 });
      const all = async (screen, order) => {
        const got = {};
        for (const l of order) {
          const before = await f.evaluate(() => IUArenaTest.progress());
          await f.evaluate((c) => IUArenaTest.setLanguage(c), l);
          const d = await f.evaluate(() => ({ lang: document.documentElement.lang, dir: document.documentElement.dir, canvas: document.getElementById('game').getAttribute('aria-label'), sel: [...document.querySelectorAll('.langSel')].map((s) => s.value + s.options.length).join() }));
          assert(d.lang === l && d.dir === DIR[l] && d.sel.split(',').every((x) => x === l + '5'), `${tag} ${screen} ${l}: ${JSON.stringify(d)}`);
          got[l] = await labels(f); got[l].canvas = d.canvas;
          assert(new Set(got[l]).size >= 2, `${tag} ${screen} ${l}: labels ${got[l].join(' | ')}`);
          const c = await cut(f); assert(!c.length, `${tag} ${screen} ${l}: ${c.join('; ')}`);
          assert(await f.evaluate(() => IUArenaTest.progress()) === before, tag + ' ' + screen + ': setLanguage changed the progress');
          await page.screenshot({ path: path.join(OUT, `lang-${vp.width}-${screen}-${l}.png`) });
        }
        for (const a of order) for (const b of order) if (a < b) {
          const same = got[a].filter((x) => got[b].includes(x));
          assert(same.length <= got[a].length / 4 && got[a].canvas !== got[b].canvas, `${tag} ${screen}: ${a} and ${b} show the same: ${same.join(' | ')}`);
        }
        return got;
      };
      await all('menu', ['en', 'es', 'ru', 'ar']);
      const b = await f.locator('#playBtn').boundingBox();
      if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
      await f.waitForFunction(() => IUArenaTest.state() === 'game' && !Loader.active, null, { timeout: 90000 });
      await f.evaluate(() => { window.__shield = setInterval(() => { __game.me.spawnProt = 2; }, 100); const g = __game; g.me.upgrades = [3, 50, 700]; g.applyStats(g.me); });
      const p0 = await f.evaluate(() => ({ ups: __game.me.upgrades.join(), id: __game.me.id, mark: (window.__mark = 1) }));
      const inGame = await all('pause', ['en', 'es', 'ru', 'ar']);
      assert(await f.evaluate(() => document.getElementById('clickToPlay').checkVisibility() && document.documentElement.dataset.iuPlaying === 'false'), tag + ': setLanguage did not open the pause');
      const p1 = await f.evaluate(() => ({ ups: __game.me.upgrades.join(), id: __game.me.id, mark: window.__mark }));
      assert(JSON.stringify(p0) === JSON.stringify(p1) && await f.evaluate(() => IUArenaTest.state()) === 'game', tag + ': the match did not survive the change of language');
      // the pause closes with a tap / click and the match goes on in the new language
      await sleep(1300);
      if (touch) await page.touchscreen.tap(195, 300); else await page.mouse.click(640, 200);
      await f.waitForFunction(() => document.documentElement.dataset.iuPlaying === 'true', null, { timeout: 10000 });
      // upgrade cards and the scoreboard
      await f.evaluate(() => { const g = __game; g.me.pending = [[0, 150, 900, 1500, 2100], [1, 2, 3, 4, 5]]; g.renderChoices(); });
      await all('cards', ['es', 'ru', 'ar', 'en']);
      await f.evaluate(() => { const g = __game; g.me.pending = []; g.renderChoices(); clearInterval(window.__shield); });
      await f.evaluate(() => { const g = __game; g.me.spawnProt = 0; g.killEntity(g.me, null, 'fell'); });
      await sleep(600); // the title has flown in
      await all('result', ['ru', 'ar', 'es', 'en']);
      await f.waitForFunction(() => IUArenaTest.state() === 'game', null, { timeout: 90000 });
      await ctx.close();
      assert(!errs.length, tag + ' page errors: ' + errs.join('; '));
      console.log(`   ${tag}: menu, pause, cards, result in 4 languages; pause says ${['en', 'es', 'ru', 'ar'].map((l) => inGame[l].find((x) => /./.test(x))).join(' / ')}`);
    }
    // --- the player's own choice (LOCAL IU SIMULATION): Auto = the language of Arena from the first frame, a choice is kept, Auto forgets it
    const hub = makeHub();
    const open = async (language) => {
      const ctx = await browser.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block', locale: 'en-US' });
      await serve(ctx, 'arena.local', ARENA);
      const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
      await page.addInitScript(() => { const look = () => { const el = document.querySelector('.ldTitle'); if (el && el.textContent) window.__first = [document.documentElement.lang, el.textContent]; else requestAnimationFrame(look); }; look(); });
      await hub.attach(page, 'lang', { language });
      await page.goto('http://arena.local/index.html'); await waitMenu(page);
      return { ctx, page, errs, lang: () => page.evaluate(() => document.documentElement.lang), first: await page.evaluate(() => window.__first) };
    };
    const pick = async (P, where, v) => { await P.page.selectOption(where + ' .langSel', v); await sleep(200); };
    const A = await open('es');
    assert(A.first[0] === 'es' && A.first[1] === 'CARGANDO' && await A.lang() === 'es' && !hub.store.has('lang.v1'), tag + ' auto: ' + A.first);
    await pick(A, '#menu', 'ru');
    assert(await A.lang() === 'ru' && hub.store.get('lang.v1') === 'ru' && !hub.store.has('progress.v1'), tag + ' choice not stored on its own: ' + JSON.stringify([...hub.store]));
    await A.page.evaluate(() => IUArenaTest.setLanguage('ar'));
    assert(hub.store.get('lang.v1') === 'ru', 'setLanguage changed the stored choice');
    await tapOrClick(A.page, '#playBtn', touch); await waitInGame(A.page);
    const room = () => hub.members.size + '/' + hub.joins;
    const r0 = room();
    await A.page.evaluate(() => IUArenaTest.setLanguage('en')); // (opens the pause)
    await pick(A, '#clickToPlay', 'ar');
    assert(await A.lang() === 'ar' && hub.store.get('lang.v1') === 'ar' && room() === r0 && await A.page.evaluate(() => document.getElementById('clickToPlay').checkVisibility()), tag + ' choice in the pause: ' + await A.lang() + ' ' + room());
    await A.ctx.close(); hub.members.clear();
    const B = await open('es'); // after a restart
    await B.page.waitForFunction(() => document.documentElement.lang === 'ar', null, { timeout: 5000 });
    assert(await B.page.evaluate(() => document.querySelector('#menu .langSel').value) === 'ar', 'the menu does not show the choice');
    await pick(B, '#menu', 'auto');
    assert(await B.lang() === 'es' && !hub.store.get('lang.v1'), tag + ' Auto: ' + await B.lang() + ' ' + hub.store.get('lang.v1'));
    await B.ctx.close();
    const C = await open('ru'); assert(C.first[0] === 'ru' && await C.lang() === 'ru', tag + ' Auto after a restart: ' + C.first); await C.ctx.close();
    assert(![A, B, C].some((P) => P.errs.length), 'page errors: ' + [A, B, C].flatMap((P) => P.errs).join('; '));
  }
  // outside Arena: the first language of the browser that the game has, otherwise English
  for (const [locale, want] of [['es-MX', 'es'], ['ru-RU', 'ru'], ['ar-EG', 'ar'], ['fr-FR', 'en']]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, serviceWorkers: 'block', locale });
    await serve(ctx, 'arena.local', ARENA);
    const page = await ctx.newPage(); await page.goto('http://arena.local/index.html', { waitUntil: 'domcontentloaded' });
    const got = await page.evaluate(() => document.documentElement.lang); await ctx.close();
    assert(got === want, `browser ${locale}: ${got} instead of ${want}`);
  }
});

// ------------------------------------------------------------------ 4c. the FULL SCREEN button in the menu and in the pause
await group('full', async () => {
  for (const touch of [false, true]) {
    const ctx = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 720 }, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block' });
    await serve(ctx, 'arena.local', ARENA);
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await page.goto('http://arena.local/index.html'); await waitMenu(page);
    const full = (want, what) => page.waitForFunction((w) => !!document.fullscreenElement === w, want, { timeout: 8000 }).catch(() => { throw Error((touch ? 'touch ' : 'desktop ') + what); });
    const text = (id) => page.evaluate((i) => document.getElementById(i).textContent, id);
    await page.locator('#fullBtn').scrollIntoViewIfNeeded();
    await tapOrClick(page, '#fullBtn', touch); await full(true, 'menu button does not open full screen'); await sleep(200);
    assert(await text('fullBtn') === 'EXIT FULL SCREEN' && await st(page) === 'menu', 'menu button: ' + await text('fullBtn'));
    await page.locator('#fullBtn').scrollIntoViewIfNeeded();
    await tapOrClick(page, '#fullBtn', touch); await full(false, 'menu button does not leave full screen'); await sleep(200);
    assert(await text('fullBtn') === 'FULL SCREEN', 'menu button after leaving: ' + await text('fullBtn'));
    // chosen by the player: it stays when the tutorial ends
    await page.locator('#fullBtn').scrollIntoViewIfNeeded();
    await tapOrClick(page, '#fullBtn', touch); await full(true, 'menu button, second time');
    await page.locator('#tutBtn').scrollIntoViewIfNeeded();
    await tapOrClick(page, '#tutBtn', touch); await waitInGame(page);
    await page.evaluate(() => IUArenaTest.setLanguage('en')); // (opens the pause)
    await tapOrClick(page, '#pauseFull', touch); await full(false, 'pause button does not leave full screen'); await sleep(200);
    assert(await page.evaluate(() => document.getElementById('clickToPlay').checkVisibility()), 'the button closed the pause');
    await tapOrClick(page, '#pauseFull', touch); await full(true, 'pause button does not open full screen'); await sleep(200);
    await tapOrClick(page, '#tutExit', touch); await page.waitForFunction(() => IUArenaTest.state() === 'menu', null, { timeout: 8000 }); await sleep(400);
    await full(true, 'full screen chosen by the player was closed with the tutorial');
    await ctx.close(); assert(!errs.length, 'page errors: ' + errs.join('; '));
  }
  // in a frame that does not allow full screen there is no dead button
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.setContent('<body style="margin:0"><iframe sandbox="allow-scripts allow-pointer-lock" style="border:0;width:100vw;height:100vh"></iframe>');
  await page.locator('iframe').evaluate((f, code) => { f.srcdoc = code; }, INLINE); await sleep(1500);
  const f = page.frames()[1]; await f.waitForFunction(() => globalThis.IUArenaTest && !Loader.active, null, { timeout: 60000 });
  const shown = await f.evaluate(() => [document.fullscreenEnabled, document.getElementById('fullBtn').checkVisibility()]); await ctx.close();
  assert(!shown[0] && !shown[1], 'button in a frame without full screen: ' + shown);
});

// ------------------------------------------------------------------ 4b. phones and tablets: nothing covers anything
await group('layout', async () => {
  const phones = [[320, 568], [360, 640], [375, 667], [360, 780], [390, 844], [412, 915], [430, 932], [280, 653]], tablets = [[600, 960], [768, 1024], [820, 1180], [1024, 1366]];
  const sizes = [...phones, ...tablets].flatMap(([w, h]) => [[w, h], [h, w]]);
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, offline: true, serviceWorkers: 'block' });
  await serve(ctx, 'arena.local', ARENA);
  const page = await ctx.newPage(); const errs = [], bad = []; page.on('pageerror', (e) => errs.push(e.message));
  // the size is set by the test, so the game must not switch the test browser to its own full-screen size
  await page.addInitScript(() => { Element.prototype.requestFullscreen = () => Promise.reject(Error('sized by the test')); });
  await page.goto('http://arena.local/index.html'); await waitMenu(page);
  await page.selectOption('#quality', 'low');
  // the busiest screen there is: every button, a full kill feed, a full chat, a long message, many upgrades, cards waiting
  const fill = (tut) => page.evaluate((tut) => {
    const g = __game, S = g.me.stats;
    if (!window.__full) {
      window.__full = setInterval(() => { g.me.spawnProt = 2; }, 50);
      for (const n of ['Pocket Knife', 'Sawed-Off', 'Longwatch']) g.me.upgrades.push(g.UPGRADES.findIndex((u) => u.name === n));
      for (let i = 0; i < 30; i++) g.me.upgrades.push(i * 7);
      g.applyStats(g.me);
    }
    Object.assign(g.me.stats, { throwN: 3, dash: 1, slam: 1 }); g.me.pending = [[0, 1, 2, 3, 4], [5, 6, 7, 8, 9]]; g.openCards(false); g.renderOwned();
    const line = (cls, html) => Array.from({ length: 6 }, () => `<div class="${cls}">${html}</div>`).join('');
    document.getElementById('killfeed').innerHTML = line('kf', '<b>WWWWWWWWWWWWWWWW</b><span>→</span><b>WWWWWWWWWWWWWWWW</b>');
    document.getElementById('chatLog').innerHTML = line('cl', '<b>WWWWWWWWWW</b>: a long line of chat that has to wrap somewhere');
    const an = document.getElementById('announce'); an.textContent = 'EXTRA LIFE! (2 left)'; an.style.opacity = 1; an.classList.add('show');
    document.getElementById('cloakTag').style.setProperty('display', 'block', 'important');
    document.getElementById('tutExit').classList.toggle('hidden', !tut);
    document.getElementById('minimap').classList.toggle('hidden', tut); // as in the real tutorial
  }, tut);
  const measure = (tut) => page.evaluate((tut) => {
    const W = innerWidth, H = innerHeight, out = [], box = {};
    const btns = ['tFire', 'tAim', 'tJump', 'tRun', 'tReload', 'tQ', 'tE', 'tC', 'tV', 'tB', 'tCards', 'tK', 'tG', 'tChat', 'tEmote', 'tScore', 'tPause']; // every button there is
    for (const id of [...btns, 'minimap', 'netStatus', 'hpBar', 'stBar', 'ammo', 'owned', 'killfeed', 'chatLog', 'announce', 'cloakTag', ...(tut ? ['tutExit'] : [])]) {
      const e = document.getElementById(id), r = e.getBoundingClientRect(), v = e.checkVisibility({ visibilityProperty: true });
      if (!v) { if (btns.includes(id) || id === 'tutExit' || (id === 'minimap' && !tut)) out.push(id + ' is not visible'); continue; }
      if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) out.push(id + ' leaves the screen');
      if (btns.includes(id) && Math.min(r.width, r.height) < 34) out.push(id + ' is only ' + r.width.toFixed() + ' px');
      if (btns.includes(id)) { const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!e.contains(t)) out.push(id + ' is covered by ' + (t && (t.id || t.className))); }
      box[id] = r;
    }
    // big enough for a thumb (the main buttons, by screen), and never over the crosshair
    const need = W > H ? (H >= 380 ? 60 : H >= 360 ? 56 : 42) : W > 600 ? 40 : H >= 760 ? 50 : W >= 320 ? 38 : 34, cross = { left: W / 2 - 14, right: W / 2 + 14, top: H / 2 - 14, bottom: H / 2 + 14 };
    for (const id of btns.slice(0, 13)) if (box[id]) {
      const r = box[id]; if (id !== 'tCards' && Math.min(r.width, r.height) < need) out.push(id + ' is only ' + r.width.toFixed() + ' px, ' + need + ' are needed here');
      if (r.left < cross.right && r.right > cross.left && r.top < cross.bottom && r.bottom > cross.top) out.push(id + ' covers the crosshair');
    }
    const ids = Object.keys(box);
    ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => { const p = box[a], q = box[b], x = Math.min(p.right, q.right) - Math.max(p.left, q.left), y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top); if (x > 1.5 && y > 1.5) out.push(`${a} covers ${b} by ${x.toFixed()}x${y.toFixed()}`); }));
    // the left thumb: 40% of the width, the lower 42% of the height, belongs to the joystick alone
    const zone = { r: W * 0.4, t: H * 0.58 };
    for (const id of ids) if (box[id].left < zone.r - 1 && box[id].bottom > zone.t + 1) out.push(id + ' is in the joystick area');
    for (const fx of [0.08, 0.2, 0.32]) for (const fy of [0.62, 0.78, 0.94]) { const t = document.elementFromPoint(W * fx, H * fy); if (!t || t.closest('.tb, button, input')) out.push('something takes the touch in the joystick area: ' + (t && t.id)); }
    return out;
  }, tut);
  await tapOrClick(page, '#playBtn', true); await waitInGame(page);
  for (const [w, h] of sizes) for (const tut of [false, true]) {
    await page.setViewportSize({ width: w, height: h }); await sleep(250); await fill(tut); await sleep(60);
    const m = await measure(tut); if (m.length) bad.push(`${w}x${h}${tut ? ' tutorial' : ''}: ${m.join(', ')}`);
    if (!tut) await page.screenshot({ path: path.join(OUT, `layout-${w}x${h}.png`), timeout: 90000 });
  }
  // the thumb really moves the player on a turned phone, and cards that wait do not take the joystick away
  await page.setViewportSize({ width: 844, height: 390 }); await sleep(300); await fill(false);
  const cdp = await ctx.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  let ran = false;
  for (const [dx, dy] of [[0, -45], [0, 45], [45, 0]]) { // (a wall may be right in front of the starting place)
    await touch('touchStart', 150, 280); await touch('touchMove', 150 + dx, 280 + dy);
    ran = ran || await page.waitForFunction(() => document.getElementById('stick').classList.contains('on') && Math.hypot(__game.me.vel.x, __game.me.vel.z) > 3, null, { timeout: 2000 }).then(() => true, () => false);
    await touch('touchEnd');
  }
  assert(ran, 'the joystick does not move the player');
  await tapOrClick(page, '#tCards', true); await sleep(200);
  assert(await page.locator('#choices .card').first().isVisible(), 'the star does not open the cards');
  await tapOrClick(page, '#cardsLater', true); await sleep(200);
  assert(!(await page.locator('#choices .card').first().isVisible()) && await page.locator('#tCards').isVisible(), 'LATER does not put the cards away');
  // the upgrade cards and the customization menu fit as well (Russian and Spanish have the longest words)
  await page.evaluate(() => { __game.me.pending = []; __game.openCards(false); });
  const inside = (sels) => page.evaluate((sels) => sels.flatMap((s) => { const l = [...document.querySelectorAll(s)]; return (l.length ? [] : [s + ' is missing']).concat(l.flatMap((e, i) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 ? [s + ' ' + i + ' leaves the screen'] : e.contains(t) ? [] : [s + ' ' + i + ' is covered by ' + (t && (t.id || t.className || t.tagName))]; })); }), sels);
  for (const lang of ['ru', 'es']) {
    await page.evaluate((l) => IUArenaTest.setLanguage(l), lang); await page.evaluate(() => document.getElementById('clickToPlay').classList.add('hidden'));
    for (const [w, h] of sizes) {
      await page.setViewportSize({ width: w, height: h }); await sleep(120);
      await page.evaluate(() => { const g = __game, id = (n) => g.UPGRADES.findIndex((u) => u.name === n); g.me.pending = [['Unbreakable Wall', 'Wormhole Magazine', 'Hunting Season', 'Ninja School', 'Machete'].map(id), [1, 2, 3, 4, 5]]; g.openCards(true); });
      await sleep(400); const m = await inside(['#choices .card', '#cardsLater', '#choices .ctitle']); if (m.length) bad.push(`${w}x${h} cards ${lang}: ${m.join(', ')}`);
      if (lang === 'ru') await page.screenshot({ path: path.join(OUT, `layout-cards-${w}x${h}.png`), timeout: 90000 });
      await page.evaluate(() => { __game.me.pending = []; __game.openCards(false); });
    }
  }
  await page.evaluate(() => IUArenaTest.setLanguage('en')); await page.evaluate(() => document.getElementById('clickToPlay').classList.add('hidden'));
  const menu = await ctx.newPage(); menu.on('pageerror', (e) => errs.push(e.message));
  await menu.goto('http://arena.local/index.html'); await waitMenu(menu); await menu.evaluate(() => IUArenaTest.setLanguage('ru')); await menu.locator('#custBtn').scrollIntoViewIfNeeded(); await tapOrClick(menu, '#custBtn', true); await menu.waitForFunction(() => document.querySelectorAll('#wardTabs button').length === 10, null, { timeout: 8000 });
  for (const [w, h] of sizes) {
    await menu.setViewportSize({ width: w, height: h }); await sleep(150);
    const m = await menu.evaluate(() => {
      const out = [], W = innerWidth;
      for (const s of ['#wardDone', '#wardRandom', '#wardCanvas', ...Array.from({ length: 10 }, (_, i) => `#wardTabs button:nth-child(${i + 1})`), '#wardItems button:nth-child(1)', '#wardItems button:last-child']) {
        const e = document.querySelector(s); if (!e) { out.push(s + ' is missing'); continue; }
        e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        if (r.left < -1 || r.right > W + 1 || r.width < 30 || r.height < 24) out.push(s + ' does not fit'); else if (!e.contains(t)) out.push(s + ' is covered by ' + (t && (t.id || t.className)));
      }
      return out;
    });
    if (m.length) bad.push(`${w}x${h} customization: ${m.join(', ')}`);
    await menu.screenshot({ path: path.join(OUT, `layout-ward-${w}x${h}.png`), timeout: 90000 });
  }
  await ctx.close(); assert(!errs.length, 'page errors: ' + errs.join('; '));
  assert(!bad.length, bad.length + ' layouts with something covered:\n   ' + bad.join('\n   '));
  console.log(`   ${sizes.length} screen sizes, with and without the tutorial button: nothing covers anything, the joystick area is free`);
});

// ------------------------------------------------------------------ 5. two players in a (simulated) IU room
await group('net', async () => {
  const hub = makeHub();
  const mk = async (id, opts) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, serviceWorkers: 'block' });
    await serve(ctx, 'arena.local', ARENA);
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await hub.attach(page, id, opts);
    await page.goto('http://arena.local/index.html'); await waitMenu(page);
    return { ctx, page, errs, id };
  };
  const A = await mk('iu-a', { playerName: 'Аня <b>', language: 'ru' }), B = await mk('iu-b', { playerName: 'أحمد', language: 'es' });
  assert(await A.page.evaluate(() => IUArenaTest.join()) === true, 'join() A');
  assert(await B.page.evaluate(() => IUArenaTest.join()) === true, 'join() B');
  await sleep(300);
  const r0 = await B.page.evaluate(() => IUArenaTest.received());
  assert(await A.page.evaluate(() => IUArenaTest.send()) === true, 'send() A');
  await sleep(300);
  const r1 = await B.page.evaluate(() => IUArenaTest.received());
  assert(r1 > r0, `B did not take A's action (${r0} -> ${r1})`);
  const aId = await A.page.evaluate(() => __game.me.id);
  assert(await B.page.evaluate((id) => __game.others.has(id), aId), 'B does not see A');
  // the same batch delivered twice is taken once
  await hub.replay('iu-a', 'iu-b'); await sleep(200);
  const r2 = await B.page.evaluate(() => IUArenaTest.received());
  assert(r2 === r1, `repeated message was taken again (${r1} -> ${r2})`);
  // both play: exactly one of them runs the bots, each sees the other and the bots
  await tapOrClick(A.page, '#playBtn', false); await tapOrClick(B.page, '#playBtn', false);
  await waitInGame(A.page); await waitInGame(B.page);
  await sleep(5000);
  const info = async (P) => P.page.evaluate(() => ({ me: __game.me.id, host: __game.net.isHost, bots: __game.bots.length, others: [...__game.others.values()].map((o) => o.id + (o.bot ? ':bot' : '')) }));
  const ia = await info(A), ib = await info(B);
  assert(ia.host !== ib.host, 'bot runner: A ' + ia.host + ' B ' + ib.host);
  const runner = ia.host ? ia : ib, other = ia.host ? ib : ia;
  assert(runner.bots >= 2 && other.bots === 0, 'bots: runner ' + runner.bots + ' other ' + other.bots);
  assert(other.others.filter((x) => x.endsWith(':bot')).length === runner.bots, 'the other player sees ' + other.others.length + ' entities');
  assert(runner.others.includes(other.me) && other.others.includes(runner.me), 'players do not see each other');
  // names: everyone sees the IU nicknames of the room, as text; bots and the rest are in the reader's own language
  const board = async (P) => { await P.page.keyboard.down('Tab'); await sleep(300); const x = await P.page.locator('#scoreboard').innerText(); await P.page.screenshot({ path: path.join(OUT, 'net-names-' + P.id + '.png') }); await P.page.keyboard.up('Tab'); return x; };
  const ba = await board(A), bb = await board(B);
  assert(ba.includes('Аня <b>') && ba.includes('أحمد') && /Победы/i.test(ba) && ba.includes('[БОТ]'), 'scoreboard of A: ' + ba);
  assert(bb.includes('Аня <b>') && bb.includes('أحمد') && /Victorias/i.test(bb) && bb.includes('[BOT]') && !/БОТ/.test(bb), 'scoreboard of B: ' + bb);
  hub.names.set('iu-a', 'Анна'); await hub.room(); await sleep(1500);
  assert((await board(B)).includes('Анна'), 'new nickname not shown');
  hub.names.set('iu-a', undefined); await hub.room(); await sleep(1500);
  const noName = await board(B); assert(noName.includes('Jugador') && !noName.includes('Анна'), 'no nickname: ' + noName);
  // B gets a shotgun and draws it: A sees that gun in B's hands, and the shot arrives (pellets and all)
  await B.page.evaluate(() => { const g = __game; g.me.upgrades.push(g.UPGRADES.findIndex((u) => u.name === 'Stormbreaker')); g.applyStats(g.me); g.selectWeapon(g.me, 1); });
  await sleep(1200);
  const heldB = await B.page.evaluate(() => [__game.me.gun, __game.me.gunKinds[1]]);
  const seen = await A.page.evaluate((id) => { const o = __game.others.get(id); return [o.gun, o.gunKey, o.look]; }, ib.me);
  assert(heldB[0] === 1 && seen[0] === 1 && seen[1] === 32 + heldB[1] && seen[2] < 65536, 'gun of the other player: ' + JSON.stringify([heldB, seen]));
  const pellets = await B.page.evaluate(() => { const g = __game, n0 = g.bullets.length; g.fire(); return g.bullets.length - n0; });
  assert(pellets >= 8, 'shotgun pellets: ' + pellets);
  // a kill reported twice (repeated delivery) rewards once: A reports that B's player knocked A off a roof
  const killsBefore = await B.page.evaluate(() => __game.me.kills);
  await A.page.evaluate((bid) => { const g = __game; g.me.lastAttacker = { id: bid, t: performance.now() / 1000 }; g.killEntity(g.me, bid, 'fell'); }, ib.me);
  await sleep(400);
  await hub.replay('iu-a', 'iu-b'); await sleep(300);
  const killsAfter = await B.page.evaluate(() => __game.me.kills);
  const pending = await B.page.evaluate(() => __game.me.pending.length);
  assert(killsAfter === killsBefore + 1 && pending === 1, `kill reward: kills ${killsBefore} -> ${killsAfter}, picks ${pending}`);
  // chat: a typed line arrives, contacts in it do not (covered when sent, and covered again when an old version sends them)
  await A.page.keyboard.press('Enter'); await A.page.keyboard.type('hello a@b.com'); await A.page.keyboard.press('Enter'); await sleep(900);
  await A.page.evaluate(() => __game.net.send({ t: 'chat', id: __game.me.id, x: 'call +7 999 123-45-67 or www.x.com' })); await sleep(700);
  const chatA = await A.page.evaluate(() => document.getElementById('chatLog').innerText), chatB = await B.page.evaluate(() => document.getElementById('chatLog').innerText);
  assert(/hello \*\*\*/.test(chatB) && /call \*\*\* or \*\*\*/.test(chatB) && !/a@b|999|x\.com/.test(chatA + chatB), 'chat with contacts: ' + JSON.stringify([chatA, chatB]));
  // a message that claims to come from another player's id is refused
  const rej0 = await B.page.evaluate(() => __game.net.rejected);
  await B.page.evaluate((m) => globalThis.__iuEmit('message', m), { from: 'iu-a', data: { kind: 'bc1', e: 1, n: 999999, a: 1, m: [{ t: 'chat', id: ib.me, x: 'fake' }] } });
  assert(await B.page.evaluate(() => __game.net.rejected) > rej0, 'spoofed message was not refused');
  // A leaves: B removes A and A's bots (if any); A comes back: B sees A again
  await hub.leave('iu-a'); await sleep(300);
  const afterLeave = await info(B);
  assert(!afterLeave.others.includes(ia.me), 'A still shown after leaving');
  await sleep(4000);
  const afterLeave2 = await info(B);
  assert(afterLeave2.host && afterLeave2.bots >= 2, 'B alone does not run bots: ' + JSON.stringify(afterLeave2));
  hub.members.set('iu-a', A.page); await hub.room(); await sleep(1500);
  const back = await info(B);
  assert(back.others.includes(ia.me), 'A not shown after coming back');
  // A goes to the menu through the pause: gone for B at once, B runs the bots; A presses PLAY again: both see each other, one runs the bots
  await pressExit(A.page, false, A.page, '#pauseMenu');
  await B.page.waitForFunction((id) => !__game.others.has(id), ia.me, { timeout: 5000 }).catch(() => { throw Error('A still shown after MAIN MENU'); });
  await B.page.waitForFunction(() => __game.net.isHost && __game.bots.length >= 2, null, { timeout: 15000 }).catch(() => { throw Error('nobody runs the bots after MAIN MENU'); });
  const away = await info(A); assert(await st(A.page) === 'menu' && !away.others.length && !away.bots && !away.host, 'A in the menu: ' + JSON.stringify(away));
  await tapOrClick(A.page, '#playBtn', false); await waitInGame(A.page); await sleep(6000);
  const a3 = await info(A), b3 = await info(B);
  assert(a3.others.includes(b3.me) && b3.others.includes(a3.me) && a3.host !== b3.host && (a3.host ? a3 : b3).bots >= 2 && !(a3.host ? b3 : a3).bots, 'after PLAY again: ' + JSON.stringify([a3, b3]));
  // the room refuses: the game says so in the player's language, goes on with bots and asks again by itself
  const joins = hub.joins; hub.members.delete('iu-b');
  await B.page.evaluate(() => globalThis.__iuEmit('roomError', { code: 'full' })); await sleep(300);
  const refused = await B.page.locator('#netText').innerText();
  assert(/No se pudo|sala/i.test(refused) && !hub.members.has('iu-b'), 'roomError: ' + refused);
  for (let i = 0; i < 60 && !hub.members.has('iu-b'); i++) await sleep(200);
  const tBack = Date.now();
  await B.page.waitForFunction(() => /En línea/.test(document.getElementById('netText').textContent), null, { timeout: 15000 }).catch(() => {});
  console.log(`   after roomError: back in the room, shown after ${Date.now() - tBack} ms`);
  const again = await B.page.locator('#netText').innerText();
  assert(hub.joins === joins + 1 && hub.members.has('iu-b') && /En línea/.test(again), 'no retry after roomError: ' + again + ', joins ' + joins + ' -> ' + hub.joins);
  const sends = hub.log.filter(([id]) => id === 'iu-a').length;
  const maxBytes = Math.max(...hub.log.map(([, d]) => new TextEncoder().encode(JSON.stringify(d)).length));
  await A.ctx.close(); await B.ctx.close();
  assert(!A.errs.length && !B.errs.length, 'page errors: ' + [...A.errs, ...B.errs].join('; '));
  assert(maxBytes <= 4096, 'message over 4 KiB: ' + maxBytes);
  console.log(`   LOCAL IU SIMULATION: runner ${runner.me} with ${runner.bots} bots; A sent ${sends} messages, largest ${maxBytes} B`);
});

// ------------------------------------------------------------------ 5a. rifle, shotgun, sniper, knife: getting them, switching, ammo, losing them
await group('weapons', async () => {
  for (const touch of [false, true]) {
    const tag = touch ? 'touch' : 'desktop';
    const ctx = await browser.newContext({ viewport: touch ? { width: 844, height: 390 } : { width: 1280, height: 720 }, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block' });
    await serve(ctx, 'arena.local', ARENA);
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await page.goto('http://arena.local/index.html'); await waitMenu(page);
    await page.selectOption('#quality', 'low');
    await tapOrClick(page, '#playBtn', touch); await waitInGame(page);
    await page.evaluate(() => { window.__shield = setInterval(() => { __game.me.spawnProt = 2; }, 100); });
    const now = () => page.evaluate(() => { const g = __game, m = g.me; return { gun: m.gun, knife: m.knifeOut, ammo: m.ammo, mag: g.gst(m).mag, slots: document.querySelectorAll('#weapons .wp').length, gunBtn: document.getElementById('tG').checkVisibility(), alive: m.alive }; });
    const idle = () => page.waitForFunction(() => __game.me.swapT <= 0 && __game.me.fireCd <= 0, null, { timeout: 20000 });
    const s0 = await now();
    assert(s0.gun === 0 && s0.slots === 0 && !s0.gunBtn, tag + ' start: ' + JSON.stringify(s0));
    // the guns come from upgrade cards: a card that gives a new gun says so, and picking it unlocks the gun
    for (const [name, label] of [['Extra Pellet', 'NEW: SHOTGUN'], ['Hunting Season', 'NEW: SNIPER'], ['Machete', 'NEW: KNIFE']]) {
      await page.evaluate((name) => { const g = __game, i = g.UPGRADES.findIndex((u) => u.name === name); g.me.pending = [[i, 0, 1, 2, 3]]; g.renderChoices(); }, name);
      assert((await page.locator('#choices .card >> nth=0').innerText()).includes(label), tag + ' card tag ' + label);
      if (touch) await tapOrClick(page, '#choices .card >> nth=0', true); else await page.keyboard.press('Digit1');
      await page.waitForFunction(() => !__game.me.pending.length, null, { timeout: 5000 });
    }
    assert((await now()).gun === 0, tag + ': picking a card must not switch the weapon');
    // each switch: [input, expected gun, knife out]
    const steps = touch
      ? [['#tG', 1, false], ['#tG', 2, false], ['#tG', 0, false], ['#tG', 1, false], ['#tK', 1, true], ['#tG', 1, false]]
      : [['Digit2', 1, false], ['Digit3', 2, false], ['Digit4', 2, true], ['Digit1', 0, false], ['KeyX', 1, false], ['KeyX', 2, false], ['KeyX', 2, true], ['KeyX', 0, false], ['Digit2', 1, false], ['KeyF', 1, true], ['KeyF', 1, false]];
    for (const [input, gun, knife] of steps) {
      await idle();
      if (touch) await tapOrClick(page, input, true); else await page.keyboard.press(input);
      await page.waitForFunction(([g, k]) => __game.me.gun === g && __game.me.knifeOut === k, [gun, knife], { timeout: 5000 }).catch(async () => { throw Error(tag + ' ' + input + ' should give gun ' + gun + ' knife ' + knife + ': ' + JSON.stringify(await now())); });
    }
    assert(touch ? (await now()).gunBtn : (await now()).slots === 4, tag + ' weapon HUD: ' + JSON.stringify(await now()));
    // each gun keeps its own ammo; the shotgun reloads by itself
    await idle();
    const am = await page.evaluate(() => { const g = __game, m = g.me; g.fire(); g.fire(); return m.ammo; });
    await page.evaluate(() => __game.selectWeapon(__game.me, 2)); await idle();
    const sn = await now();
    await page.evaluate(() => __game.selectWeapon(__game.me, 1));
    const sg = await now();
    assert(sn.ammo === sn.mag && sg.ammo === am && am === sg.mag - 2, tag + ' own ammo: ' + JSON.stringify({ am, sn, sg }));
    await page.evaluate(() => __game.startReload(__game.me));
    await page.waitForFunction(() => __game.me.reload <= 0 && __game.me.ammo === __game.gst(__game.me).mag, null, { timeout: 30000 });
    // every shotgun and sniper model builds, shows and fires without errors
    const models = await page.evaluate(async () => {
      const g = __game, m = g.me, raf = () => new Promise((r) => requestAnimationFrame(r)); let n = 0;
      const seen = new Set();
      g.UPGRADES.forEach((u, id) => { for (const [w, k] of [[1, 'shotgun'], [2, 'sniper']]) if (u.mods.some((x) => x[0] === k)) { m.upgrades = [id]; g.applyStats(m); const key = w + ':' + m.gunKinds[w]; if (!seen.has(key)) { seen.add(key); seen[key] = id; } } });
      for (const key of seen) { const w = +key[0]; m.upgrades = [seen[key]]; g.applyStats(m); m.swapT = 0; m.gun = w; g.refillGuns(m); await raf(); await raf(); g.fire(); await raf(); n++; }
      return n;
    });
    assert(models === 26, tag + ' models: ' + models);
    // a dodged hit: no damage and the word on the screen (an error here would stop the frame)
    const dodge = await page.evaluate(() => { const g = __game, m = g.me; m.spawnProt = 0; m.stats.dodge = 1; const hp = m.hp; g.receiveHit(m, { dmg: 9, from: 'x', kb: [0, 0, 0] }); m.stats.dodge = 0; m.spawnProt = 2; return [m.hp === hp, document.getElementById('announce').textContent]; });
    assert(dodge[0] && dodge[1] === 'DODGED!', tag + ' dodge: ' + dodge);
    // dying takes the guns away
    await page.evaluate(() => { clearInterval(window.__shield); __game.killEntity(__game.me, null, 'fell'); });
    await page.waitForFunction(() => __game.me.alive, null, { timeout: 60000 });
    const end = await now();
    assert(end.gun === 0 && end.ammo === end.mag, tag + ' after death: ' + JSON.stringify(end));
    assert(!errs.length, tag + ' page errors: ' + errs.join('; '));
    await ctx.close();
  }
});

// ------------------------------------------------------------------ 5b. slide, leap, block, teleporting bullets, thorns
await group('moves', async () => {
  for (const touch of [false, true]) {
    const tag = touch ? 'touch' : 'desktop';
    const ctx = await browser.newContext({ viewport: touch ? { width: 844, height: 390 } : { width: 1280, height: 720 }, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block' });
    await serve(ctx, 'arena.local', ARENA);
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
    await page.goto('http://arena.local/index.html'); await waitMenu(page);
    await page.selectOption('#quality', 'low');
    await tapOrClick(page, '#playBtn', touch); await waitInGame(page);
    // the bots wait in the sky, so that nobody else decides how the test ends
    await page.evaluate(() => {
      const g = __game, m = g.me;
      window.__calm = setInterval(() => { for (const b of g.bots) if (b !== window.__foe) { b.pos.y = 900; b.vel.set(0, 0, 0); } }, 16);
      window.__safe = setInterval(() => { if (!window.__open) m.spawnProt = 2; }, 16);
      // the longest free way over a roof near here: that is where the player runs
      const W = g.world; let best = [0];
      for (let dx = -40; dx <= 40; dx += 2) for (let dz = -40; dz <= 40; dz += 2) {
        const x = m.pos.x + dx, z = m.pos.z + dz, y = W.groundBelow(x, m.pos.y + 3, z, 12); if (!(y > -1e6) || Math.abs(y - m.pos.y) > 4) continue;
        for (let a = 0; a < 8; a++) {
          const ux = Math.sin(a * Math.PI / 4), uz = Math.cos(a * Math.PI / 4); let d = 0;
          while (d < 40) { const px = x + ux * d, pz = z + uz * d; if (Math.abs(W.groundBelow(px, y + 1, pz, 3) - y) > 0.05 || W.overlap(px - 0.6, y + 0.1, pz - 0.6, px + 0.6, y + 2, pz + 0.6)) break; d += 0.5; }
          if (d > best[0]) best = [d, x, y, z, Math.atan2(-ux, -uz)];
        }
      }
      window.__run = best;
      window.__home = () => { m.pos.set(best[1], best[2] + 0.02, best[3]); m.vel.set(0, 0, 0); m.yaw = best[4]; m.pitch = 0; m.slideCd = m.leapCd = m.guardCd = m.slideT = m.guardT = 0; m.stamina = 100; };
      window.__peak = (ms) => new Promise((done) => { const o = { v: 0, y: 0, eye: 9, slid: false }, t = performance.now(), y0 = m.pos.y; (function f() { o.v = Math.max(o.v, Math.hypot(m.vel.x, m.vel.z)); o.y = Math.max(o.y, m.pos.y - y0); o.eye = Math.min(o.eye, g.camera.position.y - m.pos.y); o.slid = o.slid || m.slideT > 0; performance.now() - t < ms ? requestAnimationFrame(f) : done(o); })(); });
    });
    const press = (key, btn) => (touch ? tapOrClick(page, btn, true) : page.keyboard.press(key));
    const room = await page.evaluate(() => { __home(); return __run[0]; }); assert(room > 12, 'no free way to run: ' + room); await sleep(600);
    // walking speed first, then the slide: faster and lower
    const walk = await page.evaluate(async () => { const s = setInterval(() => { __game.me.vel.x *= 1; }, 50); const o = await __peak(100); clearInterval(s); return o; });
    let peak = page.evaluate(() => __peak(900)); await press('KeyC', '#tC'); const sl = await peak;
    assert(sl.slid && sl.v > 13, tag + ' slide: ' + JSON.stringify(sl));
    assert(sl.eye < walk.eye - 0.3, tag + ' the view does not go down in a slide: ' + walk.eye + ' > ' + sl.eye);
    // the leap: high and far, then it has to recharge
    await sleep(500); await page.evaluate(() => __home()); await sleep(500);
    peak = page.evaluate(() => __peak(1300)); await press('KeyV', '#tV'); const le = await peak;
    assert(le.y > 4 && le.v > 12, tag + ' leap: ' + JSON.stringify(le));
    const cd = await page.evaluate(() => [__game.me.leapCd, __game.leap(__game.me)]); assert(cd[0] > 3 && cd[1] === false, tag + ' leap has no cooldown: ' + cd);
    // the block: a shot from the front does nothing, one from behind hurts, and it takes long to come back
    await sleep(900); await page.evaluate(() => __home()); await sleep(400);
    await press('KeyG', '#tB'); await page.waitForFunction(() => __game.me.guardT > 0, null, { timeout: 4000 });
    const gd = await page.evaluate(() => {
      const g = __game, m = g.me, b = g.bots[0], f = [-Math.sin(m.yaw), -Math.cos(m.yaw)]; window.__foe = b; window.__open = true; m.spawnProt = 0; m.hp = m.stats.maxHp; m.guardT = 1;
      const hit = (s) => { b.alive = true; b.pos.set(m.pos.x + f[0] * 8 * s, m.pos.y, m.pos.z + f[1] * 8 * s); g.receiveHit(m, { dmg: 20, from: b.id, how: 'shot', kb: [0, 0, 0] }); return m.hp; };
      const a = hit(1), t = document.getElementById('announce').textContent, c = hit(-1), out = { max: m.stats.maxHp, front: a, back: c, cd: m.guardCd, text: t };
      window.__open = false; window.__foe = null; m.hp = m.stats.maxHp; return out;
    });
    assert(gd.front === gd.max && gd.back < gd.max && gd.cd > 9 && gd.text === 'BLOCKED!', tag + ' block: ' + JSON.stringify(gd));
    // teleporting bullets: aimed a little beside the target, the bullet arrives anyway
    const wp = await page.evaluate(async () => {
      const g = __game, m = g.me, b = g.bots[0], f = [-Math.sin(m.yaw), -Math.cos(m.yaw)]; window.__foe = b; m.guardT = 0; const res = {};
      for (const warp of [0, 1]) {
        b.alive = true; b.spawnProt = 0; b.guardT = 0; b.hp = b.stats.maxHp = 100; b.stats.dodge = 0; const at = [m.pos.x + f[0] * 11 - f[1] * 1.3, m.pos.y, m.pos.z + f[1] * 11 + f[0] * 1.3];
        const hold = setInterval(() => { b.pos.set(...at); b.vel.set(0, 0, 0); b.slideT = b.guardT = 0; }, 4); b.pos.set(...at);
        m.stats.warp = warp; const p = m.pos.clone(); p.y += 1.2; const d = p.clone().set(f[0], 0, f[1]);
        g.makeBullet(m, p, d, 1, {}); await new Promise((r) => setTimeout(r, 900)); clearInterval(hold); res[warp] = b.hp; b.alive = true;
      }
      m.stats.warp = 0; window.__foe = null; return res;
    });
    assert(wp[0] === 100 && wp[1] < 100, tag + ' teleporting bullet: ' + JSON.stringify(wp));
    // the last bullet takes you along
    const tp = await page.evaluate(() => { const g = __game, m = g.me; __home(); const a = m.pos.clone(), f = [-Math.sin(m.yaw), -Math.cos(m.yaw)]; const to = a.clone(); to.x += f[0] * 10; to.z += f[1] * 10; const ok = g.blinkTo(m, to, [0, 1, 0], a.clone().set(f[0], 0, f[1])); return [ok, a.distanceTo(m.pos)]; });
    assert(tp[0] && tp[1] > 7, tag + ' teleport to the last bullet: ' + tp);
    // thorns are weak now, even with every thorn card there is
    const th = await page.evaluate(() => {
      const g = __game, m = g.me, b = g.bots[1]; const cards = g.UPGRADES.map((u, i) => [u, i]).filter(([u]) => u.mods.some((x) => ['thorns', 'reflect', 'thornDmg'].includes(x[0]))).map((x) => x[1]);
      m.upgrades.push(...cards); g.applyStats(m); const s = m.stats, all = { cards: cards.length, thorns: s.thorns, reflect: s.reflect, flat: s.thornDmg }; m.upgrades.length = 0; g.applyStats(m); return all;
    });
    assert(th.cards > 10 && th.thorns <= 0.4 && th.reflect <= 0.35 && th.flat <= 12, tag + ' thorns: ' + JSON.stringify(th));
    await page.screenshot({ path: path.join(OUT, `moves-${tag}.png`) });
    await ctx.close(); assert(!errs.length, 'page errors: ' + errs.join('; '));
    console.log(`   ${tag}: slide ${sl.v.toFixed(1)} m/s, leap ${le.y.toFixed(1)} m high, block front ${gd.front} back ${gd.back}, warp ${wp[1]}, last bullet ${tp[1].toFixed(1)} m, all ${th.cards} thorn cards: ${th.thorns}/${th.reflect}/${th.flat}`);
  }
});

// ------------------------------------------------------------------ 5b. EXIT TUTORIAL: back to the menu inside the page, then again, then a match
const playing = (f) => f.evaluate(() => document.documentElement.dataset.iuPlaying);
// frees the mouse like Esc does (Chromium's test input does not always send Esc to the lock) and presses EXIT TUTORIAL
async function pressExit(page, touch, f = page, sel = '#tutExit') {
  if (!touch) { await page.keyboard.press('Escape'); await f.evaluate(() => { if (document.pointerLockElement) document.exitPointerLock(); }); await sleep(250); }
  const b = await f.locator(sel).boundingBox();
  assert(b, sel + ' not visible');
  if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
}
// stand on one of the tutorial's pads (moved there by the test: walking the course is not part of this check)
const standOn = (f, pad) => f.evaluate((k) => { const g = __game, p = g.tut.map[k].p; g.me.pos.set(p.x, p.y + 0.05, p.z); g.me.vel.set(0, 0, 0); }, pad);
await group('tutorial', async () => {
  // what is in the world right now; pooled effect meshes stay in the scene on purpose and are not counted
  const world = (page) => page.evaluate(() => {
    const g = __game, i = g.renderer.info;
    return { scene: g.scene.children.length - g.fx.arcs.length, boxes: g.world.boxes.length, cells: [...g.world.grid.values()].reduce((n, l) => n + l.length, 0), roofs: g.world.roofs.length,
      bots: g.bots.length, bullets: g.bullets.length, thrown: g.thrown.length, holes: g.holes.length, fires: g.fires.length, waves: g.waves.length, mines: g.mines.length, timers: g.roundTimers.size, decals: g.holeMesh.count + g.caseMesh.count,
      textures: i.memory.textures, geometries: i.memory.geometries };
  });
  const same = (a, b, what) => { for (const k in a) if (k !== 'textures' && k !== 'geometries') assert(a[k] === b[k], `${what}: ${k} ${a[k]} -> ${b[k]}`); };
  for (const touch of [false, true]) {
    const tag = touch ? '390x844 touch' : '1280x720 mouse';
    const vp = touch ? { width: 390, height: 844 } : { width: 1280, height: 720 };
    // --- in a sandboxed srcdoc frame, as Arena shows the game: leaving the tutorial must not load the document again
    {
      const ctx = await browser.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block' });
      const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
      await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0"><iframe sandbox="allow-scripts allow-pointer-lock" style="border:0;width:100vw;height:100vh"></iframe>');
      await page.locator('iframe').evaluate((f, code) => { f.srcdoc = code; }, INLINE);
      await sleep(1500);
      const f = page.frames()[1];
      await f.waitForFunction(() => globalThis.IUArenaTest && IUArenaTest.state() === 'menu' && !Loader.active, null, { timeout: 60000 });
      let navs = 0; page.on('framenavigated', () => navs++);
      await f.evaluate(() => { window.__mark = 1; });
      for (let n = 0; n < 2; n++) {
        const b = await f.locator('#tutBtn').boundingBox();
        if (touch) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
        await f.waitForFunction(() => IUArenaTest.state() === 'tutorial' && !Loader.active, null, { timeout: 90000 });
        await pressExit(page, touch, f); await sleep(600);
        assert(navs === 0 && await f.evaluate(() => window.__mark === 1), 'EXIT TUTORIAL loaded the page again');
        assert(await f.evaluate(() => IUArenaTest.state()) === 'menu', 'not in the menu after EXIT TUTORIAL');
      }
      await ctx.close();
      assert(!errs.length, 'page errors in the frame: ' + errs.join('; '));
    }
    // --- the whole way with saved progress (LOCAL IU SIMULATION)
    const hub = makeHub();
    const open = async (id) => {
      const ctx = await browser.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block' });
      await serve(ctx, 'arena.local', ARENA);
      const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' && !KNOWN.test(m.text())) errs.push(m.text()); });
      await hub.attach(page, id, { playerName: 'Learner' }); await page.goto('http://arena.local/index.html'); await waitMenu(page);
      return { ctx, page, errs };
    };
    const { ctx, page, errs } = await open('tut');
    const state = () => st(page);
    await page.locator('#swatches .swatch').nth(4).click();
    await tapOrClick(page, '#custBtn', touch); await tapOrClick(page, '#wardItems button >> nth=3', touch); await tapOrClick(page, '#wardDone', touch);
    await page.waitForFunction(() => !document.querySelector('#wardrobe').checkVisibility());
    await page.evaluate(() => { window.__mark = 1; });
    assert(await playing(page) === 'false', 'data-iu-playing must be false in the menu');
    const base = await world(page), menuShot = {};
    const enter = async () => { await tapOrClick(page, '#tutBtn', touch); await page.waitForFunction(() => IUArenaTest.state() === 'tutorial' && !Loader.active, null, { timeout: 90000 }); assert(await playing(page) === 'true', 'data-iu-playing must be true in the tutorial'); };
    let progress = null;
    const leave = async (what, match = false) => {
      if (match && touch) await tapOrClick(page, '#tPause', true);
      await pressExit(page, touch, page, match ? '#pauseMenu' : '#tutExit');
      const quiet = () => page.evaluate(() => { const vis = (id) => document.getElementById(id).checkVisibility({ opacityProperty: true, visibilityProperty: true }), m = __game.me;
        return { state: IUArenaTest.state(), menu: vis('menu'), play: vis('playBtn'), hud: vis('hud'), exit: vis('tutExit'), says: vis('announce') ? document.getElementById('announce').textContent : '', log: document.getElementById('chatLog').children.length + document.getElementById('killfeed').children.length,
          alive: m.alive, ups: m.upgrades.length, picks: m.pending.length, k: m.kills, d: m.deaths, body: m.avatar.root.visible, lock: !!document.pointerLockElement, mark: window.__mark, playing: document.documentElement.dataset.iuPlaying }; });
      const want = JSON.stringify({ state: 'menu', menu: true, play: true, hud: false, exit: false, says: '', log: 0, alive: false, ups: 0, picks: 0, k: 0, d: 0, body: false, lock: false, mark: 1, playing: 'false' });
      const said = hub.log.length; // (what the match said before)
      const at0 = JSON.stringify(await quiet()); assert(at0 === want, `leaving while ${what}: ${at0}`);
      same(base, await world(page), 'left while ' + what);
      await sleep(1600); // longer than every delayed action of a round: nothing from it may wake up in the menu
      const at1 = JSON.stringify(await quiet()); assert(at1 === want, `${what}, 1.6 s after leaving: ${at1}`);
      same(base, await world(page), '1.6 s after leaving while ' + what);
      const p = await page.evaluate(() => IUArenaTest.progress()); progress = progress || p;
      assert(p === progress && await page.textContent('#nameInput') === 'Learner', 'profile changed by leaving: ' + p);
      if (match) assert(!hub.log.slice(said).some(([, d]) => d.m.some((m) => m[0] === 's')), 'still in the room after MAIN MENU');
      else assert(hub.log.length === said, 'the tutorial sent messages to the room');
    };
    // 1: move and shoot with real input, then leave with everything a round can leave behind still in the air
    await enter();
    // hold the input until the game shows its effect (a frame counts at most 50 ms of game time, so on a busy computer this takes longer)
    const x0 = await page.evaluate(() => __game.me.pos.x), n0 = await page.evaluate(() => __game.me.shotN);
    const moved = () => page.waitForFunction((x) => Math.abs(__game.me.pos.x - x) > 1, x0, { timeout: 40000 }).catch(() => { throw Error('the player does not move in the tutorial'); });
    const shot = (n, what) => page.waitForFunction((k) => __game.me.shotN > k, n, { timeout: 40000 }).catch(() => { throw Error('no shots in ' + what); });
    const fireTouch = async (n, what) => { const cdp = await ctx.newCDPSession(page), b = await page.locator('#tFire').boundingBox();
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.x + b.width / 2, y: b.y + b.height / 2, id: 3 }] }); await shot(n, what); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach(); };
    if (touch) { const cdp = await ctx.newCDPSession(page); const tp = (x, y) => [{ x, y, id: 1 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(80, 600) }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(80, 520) }); await moved();
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach(); await fireTouch(n0, 'the tutorial');
    } else { await page.keyboard.down('KeyW'); await moved(); await page.keyboard.up('KeyW'); await page.mouse.down(); await shot(n0, 'the tutorial'); await page.mouse.up(); }
    await standOn(page, 'upPad'); await page.waitForFunction(() => __game.me.pending.length === 1, null, { timeout: 20000 });
    if (touch) await tapOrClick(page, '#choices .card', true); else await page.keyboard.press('Digit1');
    await page.evaluate(() => { const g = __game, find = (re) => g.UPGRADES.findIndex((u) => re.test(u.name));
      for (const re of [/Katana/, /Thunder God/, /Doom Ricochet/]) g.me.upgrades.push(find(re)); g.applyStats(g.me); g.me.stats.throwN = 3; g.me.stats.mine = 3; g.me.stats.hole = 1; g.me.stats.fireTrail = 3;
      g.me.ammo = 1; g.startReload(g.me); for (let i = 0; i < 5; i++) g.fire(); g.throwGun(g.me, g.me.vel.clone().set(1, 0.4, 0)); g.me.gunAway = 0; g.toggleKnife(g.me); g.me.swapT = 0; g.me.knifeCd = 0; g.knifeSwipe(g.me); g.sendChat('hello'); return g.roundTimers.size; }).then((n) => assert(n > 0, 'no delayed action pending'));
    if (!touch) { await page.keyboard.down('KeyW'); }
    const mess = await world(page);
    assert(mess.bullets + mess.thrown > 0 && mess.mines > 0, 'the test did not leave a round in progress: ' + JSON.stringify(mess));
    await leave('shooting'); await page.screenshot({ path: path.join(OUT, `tutorial-${vp.width}-menu-after-exit.png`) });
    // 2: again. A key held while leaving must not walk the player off by itself; no upgrades, full health, first roof
    await enter();
    const s2 = await page.evaluate(() => { const g = __game, m = g.me, c = g.tut.map.plats[0]; return { x: m.pos.x, z: m.pos.z, hp: m.hp, mh: m.stats.maxHp, ups: m.upgrades.length, knife: m.knifeOut, ammo: m.ammo, onFirst: m.pos.x > c.x0 && m.pos.x < c.x1, dummies: g.tut.dummies.length, shown: g.tut.dummies.every((d) => d.avatar.root.parent === g.scene) }; });
    await sleep(700); const s3 = await page.evaluate(() => ({ x: __game.me.pos.x, z: __game.me.pos.z }));
    if (!touch) await page.keyboard.up('KeyW');
    assert(Math.hypot(s3.x - s2.x, s3.z - s2.z) < 0.05, 'the player walks by itself after coming back');
    assert(s2.hp === 100 && s2.mh === 100 && s2.ups === 0 && !s2.knife && s2.ammo === 14 && s2.onFirst && s2.dummies === 5 && s2.shown, 'second tutorial does not start fresh: ' + JSON.stringify(s2));
    await page.screenshot({ path: path.join(OUT, `tutorial-${vp.width}-second-run.png`) });
    // dummies still count damage
    await page.evaluate(() => { const g = __game, d = g.tut.dummies[0]; g.explodeAt(d.pos.clone(), 3, 40, g.me.id, '#ffffff'); });
    assert(await page.evaluate(() => __game.tut.dummies[0].hits.length) > 0, 'dummies do not react in the second tutorial');
    await leave('at the dummies');
    // 3..7: leave from every phase of the duel
    for (const phase of ['pick', 'count', 'fight', 'win', 'lost']) {
      await enter(); await standOn(page, 'duelPad');
      await page.waitForFunction(() => __game.tut.duel && __game.tut.duel.phase === 'pick', null, { timeout: 20000 });
      if (phase !== 'pick') {
        for (let i = 0; i < 5; i++) { if (touch) await tapOrClick(page, '#choices .card', true); else await page.keyboard.press('Digit1'); await sleep(60); }
        await page.waitForFunction(() => __game.tut.duel.phase === 'count', null, { timeout: 20000 });
      }
      if (['fight', 'win', 'lost'].includes(phase)) {
        await page.waitForFunction(() => __game.tut.duel.phase === 'fight', null, { timeout: 60000 }); await sleep(500);
        const d = await page.evaluate(() => { const g = __game, b = g.bots[0], A = g.tut.map.arena; return { n: g.bots.length, in: b.pos.x > A.x0 && b.pos.x < A.x1 && b.pos.z > A.z0 && b.pos.z < A.z1 }; });
        assert(d.n === 1 && d.in, 'duel after coming back: ' + JSON.stringify(d));
      }
      if (phase === 'win') await page.evaluate(() => { const g = __game; g.killEntity(g.bots[0], g.me.id, 'shot'); }); // its announcement comes 0.7 s later
      if (phase === 'lost') await page.evaluate(() => { const g = __game; g.me.stats.extraLife = 0; g.killEntity(g.me, g.bots[0].id, 'shot'); });
      if (phase === 'win' || phase === 'lost') await page.waitForFunction(() => __game.tut.duel && __game.tut.duel.phase === 'end', null, { timeout: 20000 });
      await leave('duel ' + phase);
    }
    // entering and leaving again and again keeps no memory on the graphics card (a leak would add at least one per visit;
    // a single new one is a building the turning menu camera shows for the first time)
    const m0 = await world(page); for (let i = 0; i < 3; i++) { await enter(); await pressExit(page, touch); await sleep(200); } const m1 = await world(page);
    assert(m1.textures - m0.textures < 3 && m1.geometries - m0.geometries < 3, `3 more visits: textures ${m0.textures} -> ${m1.textures}, geometries ${m0.geometries} -> ${m1.geometries}`);
    // a match after all that: in the city, room joined, bots, real shots, elimination and respawn
    assert(!hub.members.size, 'joined a room before PLAY');
    await tapOrClick(page, '#playBtn', touch); await waitInGame(page);
    await page.waitForFunction(() => __game.bots.length >= 2, null, { timeout: 30000 });
    const g1 = await page.evaluate(() => ({ state: IUArenaTest.state(), z: __game.me.pos.z, roofs: __game.world.roofs.length, k: __game.me.kills, d: __game.me.deaths, ups: __game.me.upgrades.length, map: document.getElementById('minimap').checkVisibility(), exit: document.getElementById('tutExit').checkVisibility(), net: document.getElementById('netText').textContent, far: __game.bots.filter((b) => b.pos.z > 600).length }));
    assert(['game', 'dead'].includes(g1.state) && g1.z < 600 && g1.roofs === base.roofs && g1.map && !g1.exit && !g1.far && /Online/.test(g1.net) && hub.members.size === 1, 'match after the tutorial: ' + JSON.stringify(g1));
    const sends = () => hub.log.some(([, d]) => d.m.some((m) => m[0] === 's'));
    for (let i = 0; i < 100 && !sends(); i++) await sleep(200);
    assert(sends(), 'the match sends nothing to the room');
    await page.waitForFunction(() => IUArenaTest.state() === 'game', null, { timeout: 60000 });
    if (!touch && !(await page.evaluate(() => !!document.pointerLockElement))) {
      // the browser refuses the mouse for about a second after Esc: the game must say so, and a click must bring it back
      assert(await page.evaluate(() => document.getElementById('clickToPlay').checkVisibility()), 'mouse refused and no CLICK TO RESUME');
      await sleep(1300); await page.mouse.click(640, 420); await sleep(400);
      assert(await page.evaluate(() => !!document.pointerLockElement), 'a click does not take the mouse after a refusal');
    }
    const a0 = await page.evaluate(() => { __game.me.ammo = __game.me.stats.mag; __game.me.reload = 0; return __game.me.shotN; });
    // the shield keeps the bots from ending the round between the check and the shot
    await page.evaluate(() => { __game.me.spawnProt = 60; });
    if (touch) await fireTouch(a0, 'the match'); else { await page.mouse.down(); await shot(a0, 'the match'); await page.mouse.up(); }
    await page.screenshot({ path: path.join(OUT, `tutorial-${vp.width}-match-after.png`) });
    if (!touch) { // freeing the mouse is a pause for the play-time counter, clicking back continues
      assert(await playing(page) === 'true', 'data-iu-playing in a match');
      await page.evaluate(() => document.exitPointerLock()); await sleep(300); assert(await playing(page) === 'false', 'data-iu-playing must be false after Esc');
      await sleep(1300); await page.mouse.click(640, 420); await sleep(500); assert(await playing(page) === 'true', 'data-iu-playing must be true again after the click');
    }
    await page.evaluate(() => { const g = __game; g.me.spawnProt = 0; g.killEntity(g.me, null, 'fell'); });
    assert(await state() === 'dead', 'no result screen'); await page.waitForFunction(() => IUArenaTest.state() === 'game', null, { timeout: 90000 });
    assert(await page.evaluate(() => __game.me.pos.z) < 600, 'respawned on the training roofs');
    // MAIN MENU in the pause: out of the match with everything still in the air, then the tutorial (silent in the room), then a new match
    await page.evaluate(() => { const g = __game; g.me.spawnProt = 60; g.me.upgrades.push(3, 5); g.applyStats(g.me); g.me.ammo = 5; g.me.reload = 0; for (let i = 0; i < 3; i++) g.fire(); g.me.pending.push([1, 2, 3, 4, 5]); g.renderChoices(); g.openCards(false); });
    await leave('in a match', true);
    const said = hub.log.length; await enter(); await sleep(800);
    assert(hub.log.length === said, 'the tutorial after a match speaks in the room'); await leave('the tutorial after a match');
    await tapOrClick(page, '#playBtn', touch); await waitInGame(page); await page.waitForFunction(() => __game.bots.length >= 2 && __game.me.alive && !__game.me.upgrades.length, null, { timeout: 30000 });
    assert(hub.members.size === 1 && /Online/.test(await page.evaluate(() => document.getElementById('netText').textContent)), 'the second match is not in the room');
    assert(await page.evaluate(() => window.__mark) === 1, 'the page was loaded again');
    // the profile is the same in a new window
    const saved = hub.store.get('progress.v1'); await ctx.close();
    const B = await open('tut-b'); const pB = await B.page.evaluate(() => IUArenaTest.progress()); await B.ctx.close();
    assert(pB === progress && hub.store.get('progress.v1') === saved, `profile in a new window: ${pB}, expected ${progress}`);
    assert(!errs.length && !B.errs.length, 'errors: ' + [...errs, ...B.errs].join('; '));
    console.log(`   ${tag}: left from 7 moments and came back 10 times without loading the page, then a match with ${g1.net}; profile ${progress}; textures ${m0.textures} -> ${m1.textures}`);
  }
});

// ------------------------------------------------------------------ 6. original vs Arena, same scenes, both screen sizes
await group('parity', async () => {
  for (const touch of [false, true]) {
    const tag = touch ? '390x844' : '1280x720';
    const open = async (which) => {
      const ctx = await browser.newContext({ viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 720 }, hasTouch: touch, isMobile: touch, serviceWorkers: 'block' });
      const ext = [];
      if (which === 'arena') await serve(ctx, 'arena.local', ARENA, { log: ext });
      else await serve(ctx, 'orig.local', ROOT, { allowCdn: true, log: ext });
      const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
      await page.goto(which === 'arena' ? 'http://arena.local/index.html' : 'http://orig.local/index.html');
      await waitMenu(page);
      return { ctx, page, errs, ext, which };
    };
    const O = await open('original'), A = await open('arena');
    const both = async (fn) => { await fn(O); await fn(A); };
    const scene = async (name) => {
      await sleep(600);
      await O.page.screenshot({ path: path.join(OUT, `parity-${tag}-${name}-original.png`) });
      await A.page.screenshot({ path: path.join(OUT, `parity-${tag}-${name}-arena.png`) });
      await checkParity(O.page, A.page);
      const so = await st(O.page), sa = await st(A.page);
      assert(so === sa, `${name}: state ${so} vs ${sa}`);
    };
    // same settings in both
    await O.page.fill('#nameInput', 'Tester'); // (in the Arena build the name comes from IU and cannot be typed)
    assert(await A.page.evaluate(() => document.querySelectorAll('input, textarea, form, iframe, a').length) === 1, 'the Arena page has more fields than the chat line');
    await both(async (P) => { await P.page.locator('#swatches .swatch').nth(3).click(); await P.page.selectOption('#quality', touch ? 'low' : 'high'); });
    await scene('menu');
    await both((P) => tapOrClick(P.page, '#custBtn', touch)); await scene('wardrobe');
    // RANDOM OUTFIT is random on purpose (each page would get another outfit): pick the same items by hand instead
    await both(async (P) => { await tapOrClick(P.page, '#wardTabs button >> nth=0', touch); await tapOrClick(P.page, '#wardItems button >> nth=2', touch); await tapOrClick(P.page, '#wardTabs button >> nth=1', touch); await tapOrClick(P.page, '#wardItems button >> nth=1', touch); });
    await scene('wardrobe-items');
    await both((P) => tapOrClick(P.page, '#wardDone', touch));
    await both((P) => tapOrClick(P.page, '#playBtn', touch)); await both((P) => waitInGame(P.page));
    // the bots act at random on each page: keep the game's own spawn shield up on both, so that neither player is knocked
    // out in the middle of a comparison ("eliminated" below still ends it, as falling ignores the shield)
    await both((P) => P.page.evaluate(() => { window.__shield = setInterval(() => { __game.me.spawnProt = 2; }, 100); }));
    await both((P) => P.page.waitForFunction(() => IUArenaTest.state() === 'game', null, { timeout: 90000 }));
    await scene('game');
    if (!touch) {
      await both((P) => P.page.keyboard.down('Tab')); await scene('scoreboard'); await both((P) => P.page.keyboard.up('Tab'));
      await both((P) => P.page.keyboard.press('KeyB')); await scene('emotes'); await both((P) => P.page.keyboard.press('KeyB'));
      await both((P) => P.page.keyboard.press('Enter')); await scene('chat'); await both((P) => P.page.keyboard.press('Escape'));
    } else {
      await both((P) => tapOrClick(P.page, '#tScore', true)); await scene('scoreboard'); await both((P) => tapOrClick(P.page, '#tScore', true));
      await both((P) => tapOrClick(P.page, '#tEmote', true)); await scene('emotes'); await both((P) => tapOrClick(P.page, '#tEmote', true));
    }
    // a kill reward: upgrade cards, then pick one (keyboard 1 / tap the first card)
    await both((P) => P.page.evaluate(() => __game.onKill(__game.me, { u: 0, how: 'shot', n: 'Bot', p: __game.me.pos.toArray() })));
    await scene('upgrade-cards');
    await both((P) => (touch ? tapOrClick(P.page, '#choices .card', true) : P.page.keyboard.press('Digit1')));
    await both(async (P) => assert(await P.page.evaluate(() => __game.me.pending.length === 0 && __game.me.upgrades.length === 1), P.which + ': the first card was not picked'));
    await scene('upgrade-picked');
    // knife out (a knife upgrade, then F / the knife button)
    await both((P) => P.page.evaluate(() => { const g = __game, id = g.UPGRADES.findIndex((u) => /Katana/.test(u.name)); g.me.upgrades.push(id); g.applyStats(g.me); }));
    if (touch) await both((P) => P.page.waitForFunction(() => document.getElementById('tK').checkVisibility(), null, { timeout: 60000 }));
    await both((P) => (touch ? tapOrClick(P.page, '#tK', true) : P.page.keyboard.press('KeyF')));
    await scene('knife');
    // elimination and respawn
    await both((P) => P.page.evaluate(() => __game.killEntity(__game.me, null, 'fell')));
    await scene('eliminated');
    await sleep(5600); await scene('respawned');
    const errs = [...O.errs.map((e) => 'original: ' + e), ...A.errs.map((e) => 'arena: ' + e)];
    await O.ctx.close(); await A.ctx.close();
    assert(!A.ext.length, 'Arena page asked for ' + A.ext.join(' '));
    assert(!errs.length, errs.join('; '));
    // tutorial mode and its duel, fresh pages
    const O2 = await open('original'), A2 = await open('arena');
    const both2 = async (fn) => { await fn(O2); await fn(A2); };
    const scene2 = async (name) => {
      await sleep(600);
      await O2.page.screenshot({ path: path.join(OUT, `parity-${tag}-${name}-original.png`) });
      await A2.page.screenshot({ path: path.join(OUT, `parity-${tag}-${name}-arena.png`) });
      await checkParity(O2.page, A2.page);
    };
    await both2((P) => P.page.selectOption('#quality', touch ? 'low' : 'high'));
    await both2((P) => tapOrClick(P.page, '#tutBtn', touch)); await both2((P) => waitInGame(P.page)); await scene2('tutorial');
    // step onto the red DUEL pad (moved there by the test, as walking the course is not part of this check)
    await both2((P) => P.page.evaluate(() => { const g = __game, p = g.tut.map.duelPad.p; g.me.pos.set(p.x, p.y + 0.05, p.z); g.me.vel.set(0, 0, 0); }));
    await sleep(800); await scene2('duel-pick');
    for (let i = 0; i < 5; i++) await both2((P) => (touch ? tapOrClick(P.page, '#choices .card', true) : P.page.keyboard.press('Digit1')));
    await sleep(1500); await scene2('duel-countdown');
    await sleep(3000); await scene2('duel-fight');
    await both2((P) => P.page.evaluate(() => { window.__mark = 1; }));
    await both2((P) => pressExit(P.page, touch)); await scene2('menu-after-tutorial');
    await both2(async (P) => assert(await st(P.page) === 'menu' && await P.page.evaluate(() => window.__mark) === 1, P.which + ': EXIT TUTORIAL did not lead to the menu in the same page'));
    await both2((P) => tapOrClick(P.page, '#tutBtn', touch)); await both2((P) => waitInGame(P.page)); await scene2('tutorial-again');
    await both2((P) => pressExit(P.page, touch)); await sleep(1300);
    await both2((P) => tapOrClick(P.page, '#playBtn', touch)); await both2((P) => waitInGame(P.page)); await scene2('game-after-tutorial');
    const errs2 = [...O2.errs.map((e) => 'original: ' + e), ...A2.errs.map((e) => 'arena: ' + e)];
    await O2.ctx.close(); await A2.ctx.close();
    assert(!A2.ext.length, 'Arena page asked for ' + A2.ext.join(' '));
    assert(!errs2.length, errs2.join('; '));
    console.log('   ' + tag + ': menu, wardrobe, game, scoreboard, emotes' + (touch ? '' : ', chat') + ', upgrade, knife, eliminated, respawn, tutorial, duel, exit to menu, tutorial again, game after it: same controls and WebGL');
  }
});

// ------------------------------------------------------------------ 7. one real episode with real input, sound, result, restart
await group('episode', async () => {
  for (const touch of [false, true]) {
    const vp = touch ? { width: 390, height: 844 } : { width: 1280, height: 720 };
    const ctx = await browser.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block' });
    await serve(ctx, 'arena.local', ARENA);
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error' && !KNOWN.test(m.text())) errs.push(m.text()); });
    await page.goto('http://arena.local/index.html'); await waitMenu(page);
    await tapOrClick(page, '#playBtn', touch); await waitInGame(page);
    const s0 = await page.evaluate(() => ({ p: __game.me.pos.toArray(), ammo: __game.me.ammo, yaw: __game.me.yaw }));
    const seen = new Set([await st(page)]);
    // run forward and shoot until the player falls off a roof or is eliminated, then wait for the respawn
    const t0 = Date.now();
    if (touch) {
      const fire = await page.locator('#tFire').boundingBox();
      const cdp = await ctx.newCDPSession(page);
      const tp = (id, x, y) => ({ x, y, id });
      // left thumb pushes the stick up (forward), right thumb holds fire
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tp(1, 80, 600)] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [tp(1, 80, 520)] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tp(1, 80, 520), tp(2, fire.x + fire.width / 2, fire.y + fire.height / 2)] });
      while (Date.now() - t0 < 45000 && !seen.has('dead')) { await sleep(300); seen.add(await st(page)); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await page.keyboard.down('KeyW'); await page.mouse.down();
      while (Date.now() - t0 < 45000 && !seen.has('dead')) { await sleep(300); seen.add(await st(page)); }
      await page.mouse.up(); await page.keyboard.up('KeyW');
    }
    const s1 = await page.evaluate(() => ({ p: __game.me.pos.toArray(), ammo: __game.me.ammo, deaths: __game.me.deaths, kills: __game.me.kills, shots: __game.bullets.length }));
    const audio = await (async () => {
      const cdp = await ctx.newCDPSession(page);
      const { result } = await cdp.send('Runtime.evaluate', { expression: 'window.AudioContext?.prototype' });
      const { objects } = await cdp.send('Runtime.queryObjects', { prototypeObjectId: result.objectId });
      const r = await cdp.send('Runtime.callFunctionOn', { objectId: objects.objectId, returnByValue: true, functionDeclaration: 'function(){return this.map(a => a.state + "@" + a.currentTime.toFixed(1))}' });
      await cdp.detach();
      return r.result.value;
    })();
    await page.screenshot({ path: path.join(OUT, `episode-${vp.width}-result.png`) });
    // 5 s of game time; a frame counts at most 50 ms of game time, so on a slow test machine this takes longer
    if (seen.has('dead')) { await page.waitForFunction(() => IUArenaTest.state() === 'game', null, { timeout: 90000 }); seen.add('game-again'); }
    await page.screenshot({ path: path.join(OUT, `episode-${vp.width}-restart.png`) });
    await ctx.close();
    const moved = Math.hypot(s1.p[0] - s0.p[0], s1.p[2] - s0.p[2]);
    assert(moved > 3 || s1.deaths > 0, 'the player did not move: ' + moved.toFixed(1));
    assert(seen.has('dead') && seen.has('game-again'), 'no result and restart in 45 s: ' + [...seen].join(','));
    assert(audio.some((a) => a.startsWith('running')), 'sound not running: ' + audio.join(','));
    assert(!errs.length, 'console errors: ' + errs.join('; '));
    console.log(`   ${vp.width}: moved ${moved.toFixed(1)} m, deaths ${s1.deaths}, kills ${s1.kills}, audio ${audio.join(',')}, states ${[...seen].join(' > ')}`);
  }
});

// ------------------------------------------------------------------ 8. pointer lock: look both ways past the screen edge, Esc, click to come back
await group('lock', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, serviceWorkers: 'block' });
  await serve(ctx, 'arena.local', ARENA);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.setContent('<body style="margin:0"><iframe sandbox="allow-scripts allow-pointer-lock" src="http://arena.local/index.html" style="border:0;width:100vw;height:100vh"></iframe>');
  const f = page.frames()[1];
  await f.waitForFunction(() => window.Loader && !window.Loader.active, null, { timeout: 120000 });
  const b = await f.locator('#playBtn').boundingBox();
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await f.waitForFunction(() => window.Loader && !window.Loader.active, null, { timeout: 120000 });
  let locked = await f.evaluate(() => !!document.pointerLockElement);
  if (!locked) { await page.mouse.click(640, 360); await sleep(300); locked = await f.evaluate(() => !!document.pointerLockElement); }
  assert(locked, 'pointer lock was not taken on click');
  const yaw = () => f.evaluate(() => __game.me.yaw);
  // move far to the left, past the left edge of the screen, then far to the right past the right edge
  const y0 = await yaw();
  await page.mouse.move(640, 360);
  for (let i = 1; i <= 30; i++) await page.mouse.move(640 - i * 60, 360); // ends 1160 px left of centre: beyond the edge
  const y1 = await yaw();
  for (let i = 1; i <= 60; i++) await page.mouse.move(640 - 1160 + i * 60, 360); // and back past the right edge
  const y2 = await yaw();
  assert(y1 > y0 + 0.5, `turning left past the edge: ${y0.toFixed(2)} -> ${y1.toFixed(2)}`);
  assert(y2 < y1 - 1, `turning right past the edge: ${y1.toFixed(2)} -> ${y2.toFixed(2)}`);
  // Esc frees the mouse (Chromium handles Esc for pointer lock itself; a synthetic key may not reach it)
  await page.keyboard.press('Escape'); await sleep(300);
  let escWorked = !(await f.evaluate(() => !!document.pointerLockElement));
  if (!escWorked) await f.evaluate(() => document.exitPointerLock());
  await sleep(300);
  const overlay = await f.evaluate(() => document.getElementById('clickToPlay').checkVisibility());
  assert(overlay, 'no CLICK TO RESUME after the mouse was freed');
  await page.mouse.click(640, 360); await sleep(400);
  const relocked = await f.evaluate(() => !!document.pointerLockElement);
  await ctx.close();
  assert(relocked, 'click did not take the mouse again');
  assert(!errs.length, errs.join('; '));
  console.log(`   yaw ${y0.toFixed(2)} -> left ${y1.toFixed(2)} -> right ${y2.toFixed(2)}; Esc by key: ${escWorked ? 'yes' : 'no (Chromium test input does not send Esc to the lock; exitPointerLock used)'}; relock by click: yes`);
});

await browser.close(); if (softBrowser !== browser) await softBrowser.close();
console.log('\n' + results.map((r) => r.join('  ')).join('\n'));
fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 1));
process.exit(results.some((r) => r[1] === 'FAIL') ? 1 : 0);
