// IU Arena checks for BULLET CHANGE. Run: npm run test:arena   (builds arena/ first)
// Test a clean copy of a commit:  node tests/arena.test.mjs --root <folder with that commit's files>
// Only some groups:               node tests/arena.test.mjs --only static,launch,fonts,progress,net,parity,episode,lock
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
  const js = fs.readFileSync(path.join(ARENA, 'game.js'), 'utf8');
  const bad = [[/^\s*(import|export)\s/m, 'import/export'], [/\bimport\s*\(/, 'import()'], [/\beval\s*\(/, 'eval'], [/new\s+Function\s*\(/, 'new Function'],
    [/\bfetch\s*\(/, 'fetch'], [/XMLHttpRequest/, 'XMLHttpRequest'], [/WebSocket/, 'WebSocket'], [/new\s+(Shared)?Worker\s*\(/, 'Worker'], [/serviceWorker/, 'serviceWorker'],
    [/sendBeacon/, 'sendBeacon'], [/\bPeer\s*\(/, 'PeerJS'], [/window\.open\s*\(/, 'window.open'], [/fonts\.googleapis|unpkg\.com|cdn\.jsdelivr/, 'CDN address'], [/setTimeout\s*\(\s*['"`]/, 'string timer']];
  for (const [re, what] of bad) assert(!re.test(js), 'game.js contains ' + what);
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
function iuSimScript() {
  const handlers = {};
  globalThis.__iuEmit = (ev, data) => { for (const f of handlers[ev] || []) f(data); };
  globalThis.IUArena = {
    simulated: true,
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
  const log = [];
  const hub = {
    members, store, log, lastFrom: new Map(),
    async attach(page, id) {
      await page.exposeFunction('__iuHub', async (op, data) => {
        if (op === 'join') { members.set(id, page); await hub.room(); }
        if (op === 'send' && members.has(id)) { hub.lastFrom.set(id, data); log.push([id, data]); for (const [oid, p] of members) if (oid !== id) await p.evaluate((m) => globalThis.__iuEmit('message', m), { from: id, data }).catch(() => {}); }
      });
      await page.exposeFunction('__iuStore', async (op, k, v) => {
        if (op === 'get') return store.has(k) ? store.get(k) : null;
        store.set(k, v); return ++rev;
      });
      await page.addInitScript(iuSimScript);
    },
    async room() {
      const players = [...members.keys()].map((id) => ({ id }));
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
  const open = async () => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, serviceWorkers: 'block' });
    await serve(ctx, 'arena.local', ARENA);
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await hub.attach(page, 'solo');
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
  const B = await open(); // clean window, same IU storage, before any input
  const p2 = await B.page.evaluate(() => IUArenaTest.progress());
  const nameShown = await B.page.inputValue('#nameInput');
  await B.ctx.close();
  assert(p2 === p1, `progress after reopening: ${p2} expected ${p1}`);
  assert(nameShown === p1.split('|')[2], 'menu shows name ' + nameShown);
  assert(!A.errs.length && !B.errs.length, 'page errors: ' + [...A.errs, ...B.errs].join('; '));
  // bad data in storage is ignored (version, types, ranges)
  hub.store.set('progress.v1', JSON.stringify({ v: 1, name: 5, color: 'red', outfit: -3, quality: 'ultra', sens: 99 }));
  const C = await open();
  const p3 = await C.page.evaluate(() => IUArenaTest.progress());
  await C.ctx.close();
  assert(!/red|-3/.test(p3) && !C.errs.length, 'invalid saved data was used: ' + p3);
  // without IUArena (website / preview): the profile still saves for the visit and nothing breaks
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, serviceWorkers: 'block' });
  await serve(ctx, 'arena.local', ARENA);
  const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
  await page.goto('http://arena.local/index.html'); await waitMenu(page);
  await page.fill('#nameInput', 'NoIU'); await tapOrClick(page, '#playBtn', false); await waitInGame(page);
  const ls = await page.evaluate(() => localStorage.getItem('bc_profile'));
  await ctx.close();
  assert(ls && JSON.parse(ls).name === 'NoIU' && !errs.length, 'profile without IUArena: ' + ls + ' ' + errs.join(';'));
  console.log(`   before ${p0} -> saved ${p1} -> new window ${p2}`);
});

// ------------------------------------------------------------------ 5. two players in a (simulated) IU room
await group('net', async () => {
  const hub = makeHub();
  const mk = async (id) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, offline: true, serviceWorkers: 'block' });
    await serve(ctx, 'arena.local', ARENA);
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await hub.attach(page, id);
    await page.goto('http://arena.local/index.html'); await waitMenu(page);
    return { ctx, page, errs, id };
  };
  const A = await mk('iu-a'), B = await mk('iu-b');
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
  // a kill reported twice (repeated delivery) rewards once: A reports that B's player knocked A off a roof
  const killsBefore = await B.page.evaluate(() => __game.me.kills);
  await A.page.evaluate((bid) => { const g = __game; g.me.lastAttacker = { id: bid, t: performance.now() / 1000 }; g.killEntity(g.me, bid, 'fell'); }, ib.me);
  await sleep(400);
  await hub.replay('iu-a', 'iu-b'); await sleep(300);
  const killsAfter = await B.page.evaluate(() => __game.me.kills);
  const pending = await B.page.evaluate(() => __game.me.pending.length);
  assert(killsAfter === killsBefore + 1 && pending === 1, `kill reward: kills ${killsBefore} -> ${killsAfter}, picks ${pending}`);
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
  const sends = hub.log.filter(([id]) => id === 'iu-a').length;
  const maxBytes = Math.max(...hub.log.map(([, d]) => new TextEncoder().encode(JSON.stringify(d)).length));
  await A.ctx.close(); await B.ctx.close();
  assert(!A.errs.length && !B.errs.length, 'page errors: ' + [...A.errs, ...B.errs].join('; '));
  assert(maxBytes <= 4096, 'message over 4 KiB: ' + maxBytes);
  console.log(`   LOCAL IU SIMULATION: runner ${runner.me} with ${runner.bots} bots; A sent ${sends} messages, largest ${maxBytes} B`);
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
    await both(async (P) => { await P.page.fill('#nameInput', 'Tester'); await P.page.locator('#swatches .swatch').nth(3).click(); await P.page.selectOption('#quality', touch ? 'low' : 'high'); });
    await scene('menu');
    await both((P) => tapOrClick(P.page, '#custBtn', touch)); await scene('wardrobe');
    // RANDOM OUTFIT is random on purpose (each page would get another outfit): pick the same items by hand instead
    await both(async (P) => { await tapOrClick(P.page, '#wardTabs button >> nth=0', touch); await tapOrClick(P.page, '#wardItems button >> nth=2', touch); await tapOrClick(P.page, '#wardTabs button >> nth=1', touch); await tapOrClick(P.page, '#wardItems button >> nth=1', touch); });
    await scene('wardrobe-items');
    await both((P) => tapOrClick(P.page, '#wardDone', touch));
    await both((P) => tapOrClick(P.page, '#playBtn', touch)); await both((P) => waitInGame(P.page)); await scene('game');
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
    const errs2 = [...O2.errs.map((e) => 'original: ' + e), ...A2.errs.map((e) => 'arena: ' + e)];
    await O2.ctx.close(); await A2.ctx.close();
    assert(!A2.ext.length, 'Arena page asked for ' + A2.ext.join(' '));
    assert(!errs2.length, errs2.join('; '));
    console.log('   ' + tag + ': menu, wardrobe, game, scoreboard, emotes' + (touch ? '' : ', chat') + ', upgrade, knife, eliminated, respawn, tutorial, duel: same controls and WebGL');
  }
});

// ------------------------------------------------------------------ 7. one real episode with real input, sound, result, restart
await group('episode', async () => {
  for (const touch of [false, true]) {
    const vp = touch ? { width: 390, height: 844 } : { width: 1280, height: 720 };
    const ctx = await browser.newContext({ viewport: vp, hasTouch: touch, isMobile: touch, offline: true, serviceWorkers: 'block' });
    await serve(ctx, 'arena.local', ARENA);
    const page = await ctx.newPage(); const errs = []; page.on('pageerror', (e) => errs.push(e.message)); // Chromium prints this intervention for the synthetic two-finger CDP input used below; the original page prints the
    // same for the same input (checked), so it is not counted as a game error
    const known = /^Ignored attempt to cancel a touchstart event with cancelable=false/;
    page.on('console', (m) => { if (m.type() === 'error' && !known.test(m.text())) errs.push(m.text()); });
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
