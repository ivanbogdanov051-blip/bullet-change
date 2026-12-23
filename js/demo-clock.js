// ============================================================
//  DEMO CLOCK. Only when globalThis.IUArenaRecording === true was set before the game started
//  (IU Arena video recording, or tools/record-demo.mjs). Otherwise this file does nothing.
//
//  For a recording the game must give the same frames every time, whatever the speed of the computer:
//  - Math.random comes from a fixed seed,
//  - performance.now, setTimeout / setInterval and requestAnimationFrame follow a virtual clock that
//    only moves when the demo draws the next frame (demoStep), never with the real time.
//  Imported first by main.js so that everything after it sees the virtual clock.
// ============================================================
export const DEMO = globalThis.IUArenaRecording === true;
export const SEED = 20251222;

const clock = { t: 1000, timers: [], frames: [], seq: 0 };
export const realTimeout = globalThis.setTimeout.bind(globalThis);
let a = SEED >>> 0;
// start the random numbers again from the seed (the demo does this right before its first frame)
export function reseed(k = 0) { a = (SEED + k * 7919) >>> 0; } // k: a separate fixed stream per demo scene

if (DEMO) {
  Math.random = () => { // mulberry32
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  performance.now = () => clock.t;
  const add = (fn, ms, every, args) => { const id = ++clock.seq; clock.timers.push({ id, at: clock.t + Math.max(0, +ms || 0), every, fn, args }); return id; };
  const drop = (id) => { clock.timers = clock.timers.filter((x) => x.id !== id); };
  globalThis.setTimeout = (fn, ms, ...args) => add(fn, ms, 0, args);
  globalThis.setInterval = (fn, ms, ...args) => add(fn, ms, Math.max(1, +ms || 1), args);
  globalThis.clearTimeout = drop;
  globalThis.clearInterval = drop;
  globalThis.requestAnimationFrame = (fn) => { const id = ++clock.seq; clock.frames.push({ id, fn }); return id; };
  globalThis.cancelAnimationFrame = (id) => { clock.frames = clock.frames.filter((x) => x.id !== id); };
}

// move the virtual clock on by ms: run the timers that are due (in time order), then one animation frame
export function demoStep(ms) {
  const end = clock.t + ms;
  for (;;) {
    let next = null;
    for (const x of clock.timers) if (x.at <= end && (!next || x.at < next.at || (x.at === next.at && x.id < next.id))) next = x;
    if (!next) break;
    clock.t = Math.max(clock.t, next.at);
    if (next.every) next.at += next.every; else clock.timers.splice(clock.timers.indexOf(next), 1);
    try { next.fn(...next.args); } catch (e) { console.error(e); }
  }
  clock.t = end;
  const list = clock.frames; clock.frames = [];
  for (const f of list) { try { f.fn(clock.t); } catch (e) { console.error(e); } }
}
export const demoTime = () => clock.t;
