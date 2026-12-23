// Records and checks the IU Arena demo (globalThis.IUArenaDemo) of the Arena build.
//   node tools/record-demo.mjs --verify            two clean runs: same frames? schema, sizes, opacity, timing, no saving
//   node tools/record-demo.mjs --frames demo-out   also write every frame as PNG (then make the MP4, see IU-VIDEO.md)
// Options: --root <folder with arena/> (default: this project), --soft (software WebGL instead of the GPU)
// The recording never touches the network or the player's saved profile, and is not reachable from the game menu.
import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true) : d; };
const ROOT = path.resolve(arg('root', path.join(here, '..')));
const ARENA = path.join(ROOT, 'arena');
const FRAMES = arg('frames', null);
const VERIFY = !arg('once', false) && (!!arg('verify', false) || !FRAMES);
const SHOTS = path.join(here, '..', 'tests', 'out', 'demo');
fs.mkdirSync(SHOTS, { recursive: true });
if (FRAMES) fs.mkdirSync(FRAMES, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const EFFECTS = new Set(['engine', 'pass', 'boost', 'switch', 'ring', 'jump', 'hit', 'finish', 'skid', 'lift', 'block', 'bridge', 'blade']);
const problems = [];
const bad = (m) => { problems.push(m); console.log('PROBLEM', m); };

const browser = await chromium.launch(arg('soft', false) ? {} : { args: ['--enable-gpu', '--use-angle=d3d11'] });

async function open(recording) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  const external = [];
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.host !== 'arena.local') { external.push(u.href); return route.abort(); }
    const f = path.join(ARENA, decodeURIComponent(u.pathname));
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } });
  });
  // count every attempt to save anything (localStorage, or IUArena.storage if a host provided one)
  await ctx.addInitScript((rec) => {
    if (rec) globalThis.IUArenaRecording = true;
    window.__writes = 0;
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (...a) { window.__writes++; return set.apply(this, a); };
    if (!rec) return; // a normal start leaves IUArenaDemo untouched
    // note the real moment the game sets IUArenaDemo (the game replaces performance.now with its virtual clock when recording)
    const now = performance.now.bind(performance);
    let demoObj;
    Object.defineProperty(globalThis, 'IUArenaDemo', { configurable: true, enumerable: true, get: () => demoObj, set: (v) => { demoObj = v; window.__demoAt = now(); } });
  }, recording);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const t0 = Date.now();
  await page.goto('http://arena.local/index.html', { waitUntil: 'commit' }); // from here, time how long until IUArenaDemo exists
  return { ctx, page, errors, external, t0 };
}

function boundaries(demo) {
  const b = [0];
  let sum = 0;
  for (const s of demo.scenes) { sum += s.beats; b.push(Math.round((sum * 1800) / demo.bpm)); }
  return b;
}

function checkSchema(d) {
  if (!Number.isInteger(d.bpm) || d.bpm < 96 || d.bpm > 182) bad('bpm must be an integer 96-182: ' + d.bpm);
  if (typeof d.music !== 'string' || !d.music.trim()) bad('music must be a description');
  if (!Array.isArray(d.scenes) || d.scenes.length < 5 || d.scenes.length > 32) bad('5-32 scenes needed: ' + (d.scenes && d.scenes.length));
  let act = 0;
  const acts = new Set();
  for (const [i, s] of d.scenes.entries()) {
    if (!/^[a-z0-9-]{1,28}$/.test(s.tag)) bad(`scene ${i}: tag ${s.tag}`);
    if (!Number.isInteger(s.act) || s.act < act || s.act > 3) bad(`scene ${i}: act ${s.act} out of order`);
    act = s.act; acts.add(s.act);
    if (!Number.isInteger(s.beats) || s.beats < 1 || s.beats > 24) bad(`scene ${i}: beats ${s.beats}`);
    if (typeof s.action !== 'string' || !s.action.trim()) bad(`scene ${i}: action`);
    if (!Array.isArray(s.cues) || s.cues.length > 15) bad(`scene ${i}: cues`);
    for (const c of s.cues || []) if (!Array.isArray(c) || !Number.isInteger(c[0]) || c[0] < 0 || c[0] >= s.beats || !EFFECTS.has(c[1])) bad(`scene ${i}: cue ${JSON.stringify(c)}`);
  }
  for (const a of [0, 1, 2, 3]) if (!acts.has(a)) bad('act ' + a + ' missing');
}

// one full pass over every scene and frame; returns the frame hashes
async function run(label, savePng) {
  const R = await open(true);
  const { page } = R;
  await page.waitForFunction(() => !!globalThis.IUArenaDemo, null, { timeout: 30000, polling: 50 });
  const seen = (Date.now() - R.t0) / 1000;
  const reg = (await page.evaluate(() => window.__demoAt)) / 1000; // seconds from the start of navigation
  console.log(`   ${label}: IUArenaDemo set at ${reg.toFixed(2)} s after navigation start (seen by the test at ${seen.toFixed(1)} s)`);
  if (!(reg <= 5)) bad(`${label}: IUArenaDemo registered after ${reg.toFixed(1)} s (limit 5 s)`);
  const demo = await page.evaluate(() => JSON.parse(JSON.stringify({ bpm: IUArenaDemo.bpm, music: IUArenaDemo.music, scenes: IUArenaDemo.scenes })));
  checkSchema(demo);
  const B = boundaries(demo);
  const hashes = [];
  const t0 = Date.now();
  for (let s = 0; s < demo.scenes.length; s++) {
    const count = B[s + 1] - B[s];
    for (let f = 0; f < count; f++) {
      const want = savePng || f === 0 || f === count - 1 || f === (count >> 1);
      const r = await page.evaluate(async ([s, f, count, want]) => {
        const c = await IUArenaDemo.draw(s, f, count);
        if (!(c instanceof HTMLCanvasElement)) return { err: 'not a canvas' };
        if (c.width !== 1280 || c.height !== 720) return { err: 'size ' + c.width + 'x' + c.height };
        const d = c.getContext('2d').getImageData(0, 0, 1280, 720).data;
        let h = 2166136261 >>> 0, opaque = true;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] !== 255) opaque = false;
          h = Math.imul(h ^ (d[i] | (d[i + 1] << 8) | (d[i + 2] << 16)), 16777619) >>> 0;
        }
        return { h, opaque, png: want ? c.toDataURL('image/png') : null };
      }, [s, f, count, want]);
      if (r.err) bad(`${label} scene ${s} frame ${f}: ${r.err}`);
      if (!r.opaque) bad(`${label} scene ${s} frame ${f}: not opaque`);
      hashes.push(r.h);
      if (r.png) {
        const buf = Buffer.from(r.png.split(',')[1], 'base64');
        const n = B[s] + f;
        if (savePng && FRAMES) fs.writeFileSync(path.join(FRAMES, `frame-${String(n).padStart(4, '0')}.png`), buf);
        if (f === 0 || f === count - 1 || f === (count >> 1)) fs.writeFileSync(path.join(SHOTS, `${label}-s${s}-${demo.scenes[s].tag}-f${String(f).padStart(3, '0')}.png`), buf);
      }
    }
    // what really happened in the scene (read from the game, for IU-VIDEO.md)
    const facts = await page.evaluate(() => { const g = window.__game; return g ? `kills ${g.me.kills}, upgrades ${g.me.upgrades.length}, bots alive ${g.bots.filter((b) => b.alive).length}/${g.bots.length} (y ${g.bots.map((b) => b.pos.y.toFixed(0)).join(',')}), player ${g.me.alive ? 'on roof y=' + g.me.pos.y.toFixed(1) : 'down'}` : ''; });
    console.log(`   ${label}: scene ${s} ${demo.scenes[s].tag} ${count} frames done (${((Date.now() - t0) / 1000).toFixed(0)} s): ${facts}`);
  }
  const writes = await page.evaluate(() => window.__writes);
  if (writes) bad(`${label}: the recording saved to storage ${writes} times`);
  if (R.external.length) bad(`${label}: network requests ${R.external.join(' ')}`);
  if (R.errors.length) bad(`${label}: page errors ${R.errors.join('; ')}`);
  console.log(`   ${label}: storage writes ${writes}, outside requests ${R.external.length}, page errors ${R.errors.length}`);
  await R.ctx.close();
  return { demo, hashes, B };
}

const A = await run('run1', !!FRAMES);
if (VERIFY) {
  const Bv = await run('run2', false);
  const diff = A.hashes.map((h, i) => (h !== Bv.hashes[i] ? i : -1)).filter((i) => i >= 0);
  if (A.hashes.length !== Bv.hashes.length) bad('runs have different frame counts');
  if (diff.length) bad(`${diff.length} of ${A.hashes.length} frames differ between two runs, first at frame ${diff[0]}`);
  else console.log(`   two runs: all ${A.hashes.length} frames identical`);
  // still frames: a scene that never changes would be a bad shot
  for (let s = 0; s < A.demo.scenes.length; s++) {
    const seg = A.hashes.slice(A.B[s], A.B[s + 1]);
    if (new Set(seg).size < seg.length * 0.5) bad(`scene ${s} ${A.demo.scenes[s].tag}: mostly repeated frames`);
  }
  // normal start without the flag: no demo object, the game still reacts to PLAY, nothing saved before playing
  const N = await open(false);
  await N.page.waitForFunction(() => window.Loader && !window.Loader.active, null, { timeout: 120000 });
  const hasDemo = await N.page.evaluate(() => 'IUArenaDemo' in globalThis);
  const s0 = await N.page.evaluate(() => IUArenaTest.state());
  const w0 = await N.page.evaluate(() => window.__writes);
  await N.page.click('#playBtn');
  await N.page.waitForTimeout(700);
  const s1 = await N.page.evaluate(() => IUArenaTest.state());
  if (hasDemo) bad('IUArenaDemo exists without IUArenaRecording');
  if (s0 === s1) bad('normal start: PLAY did not change the state');
  if (w0) bad('normal start saved before any action');
  if (N.errors.length) bad('normal start errors: ' + N.errors.join('; '));
  await N.ctx.close();
  console.log(`   normal start without the flag: no IUArenaDemo, ${s0} -> ${s1}`);
}
await browser.close();
const total = A.B[A.B.length - 1];
console.log(`\n${A.demo.scenes.length} scenes, ${total} frames = ${(total / 30).toFixed(2)} s at 30 fps, bpm ${A.demo.bpm}; boundaries ${A.B.join(',')}`);
console.log(problems.length ? `FAIL: ${problems.length} problem(s)` : 'PASS');
process.exit(problems.length ? 1 : 0);
