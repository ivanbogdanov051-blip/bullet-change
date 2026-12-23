// ============================================================
//  DEMO for the IU Arena trailer (see IU-VIDEO.md). Only active when globalThis.IUArenaRecording === true
//  was set before the game started: then main.js calls installDemo() and globalThis.IUArenaDemo appears.
//  It is not in any menu. Every frame is drawn by the game itself: real rooftops, bots, upgrades, guns
//  and knives, with the player's keys and mouse simulated here. Fixed seed + virtual clock (demo-clock.js),
//  so two recordings give the same frames. No network, no saving, no sound (music is added in the edit).
// ============================================================
import { DEMO, demoStep, realTimeout, reseed } from './demo-clock.js';

const BPM = 120, FPS = 30, FPB = (FPS * 60) / BPM; // 15 frames per beat
const STEP = 1000 / FPS;
const W = 1280, H = 720;
const PI = Math.PI;

// tag, act (0 hook, 1 rule, 2 harder, 3 result), beats, what happens, music cues [beat, effect]
const SCENES = [
  { tag: 'hook-blast', act: 0, beats: 4, action: 'Explosive shots hit a group of three bots on a neon rooftop', cues: [[1, 'boost'], [2, 'hit']] },
  { tag: 'roof-run', act: 1, beats: 8, action: 'Sprint to the roof edge, jump the 7 m gap, double jump, land on the lower roof', cues: [[3, 'jump'], [4, 'jump'], [6, 'lift']] },
  { tag: 'first-kill', act: 1, beats: 8, action: 'Shoot a bot, it is eliminated, pick a legendary upgrade', cues: [[1, 'hit'], [3, 'hit'], [6, 'ring']] },
  { tag: 'chain-lightning', act: 2, beats: 8, action: 'New gun parts: every hit chains lightning through several bots', cues: [[1, 'switch'], [2, 'hit'], [4, 'hit'], [6, 'hit']] },
  { tag: 'flash-step', act: 2, beats: 8, action: 'Draw the knife, Flash Step dash-slashes through bots, slash waves fly', cues: [[0, 'switch'], [2, 'blade'], [4, 'blade'], [6, 'blade']] },
  { tag: 'ricochet-chaos', act: 2, beats: 8, action: 'Bouncing explosive bullets and small black holes among four bots', cues: [[1, 'boost'], [3, 'hit'], [5, 'hit'], [7, 'hit']] },
  { tag: 'knock-off', act: 3, beats: 8, action: 'Heavy knockback shots push a strong bot off the roof edge', cues: [[2, 'hit'], [4, 'hit'], [6, 'finish']] },
  { tag: 'victory', act: 3, beats: 4, action: 'Third-person view: the player with wings and crown cheers above the city', cues: [[0, 'finish']] },
];
const MUSIC = 'Energetic synthwave / electro at 120 BPM: punchy drums and bass, bright arpeggios, a riser into the upgrades, big final hit';

// registered as soon as the game script starts (well within 5 s); draw() waits until the game is built
let giveDraw;
const drawReady = new Promise((r) => { giveDraw = r; });
if (DEMO) {
  globalThis.IUArenaDemo = {
    bpm: BPM,
    music: MUSIC,
    scenes: SCENES.map((s) => ({ tag: s.tag, act: s.act, beats: s.beats, action: s.action, cues: s.cues.map((c) => [...c]) })),
    // call in order: every scene from 0, every frame from 0 to frameCount-1. Returns an opaque 1280x720 canvas.
    async draw(sceneIndex, frameIndex, frameCount) { return (await drawReady)(sceneIndex, frameIndex, frameCount); },
  };
}

export function installDemo(G) {
  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const ctx = out.getContext('2d', { alpha: false });
  const up = (n) => { const i = G.UPGRADES.findIndex((u) => u.name === n); if (i < 0) throw Error('demo: no upgrade ' + n); return i; };
  const emote = (k) => G.EMOTES.findIndex((e) => e.key === k);
  let booted = null, cur = -1, S = null;

  async function boot() {
    if (document.readyState !== 'complete') await new Promise((r) => addEventListener('load', r, { once: true }));
    // labels above the bots are drawn with these fonts: have them loaded first, the same in every run
    await Promise.all(['bold 28px Rubik', '600 34px Rubik', '28px "Russo One"'].map((f) => document.fonts.load(f).catch(() => {})));
    reseed();
    G.begin();
    let done = false;
    G.warmUp().then(() => { done = true; });
    for (let i = 0; !done && i < 5000; i++) { demoStep(STEP); await new Promise((r) => realTimeout(r, 0)); }
    for (let i = 0; i < 6; i++) demoStep(STEP); // let the first frames settle (shadows, bloom)
  }

  // put the player and the bots in place for a scene; positions are [x, z] on a roof (the height comes from the roof)
  const onRoof = (x, z) => { const R = G.world.roofAt(x, z); if (!R) throw Error('demo: no roof at ' + x + ',' + z); return R.y + 0.02; };
  function stage({ pos, yaw, pitch = 0, ups = [], bots = [] }) {
    const me = G.me;
    if (!me.alive) G.spawnEntity(me);
    while (G.bots.length) G.removeBot(G.bots.pop());
    if (me.knifeOut) G.toggleKnife(me);
    me.swapT = 0; me.gunAway = 0; me.emote = -1;
    me.upgrades = ups.map(up); me.pending = []; G.applyStats(me);
    me.hp = me.stats.maxHp; me.ammo = me.stats.mag; me.reload = 0; me.fireCd = 0; me.knifeCd = 0; me.magShot = 0;
    me.pos.set(pos[0], onRoof(pos[0], pos[1]), pos[1]); me.vel.set(0, 0, 0); me.yaw = yaw; me.pitch = pitch; me.spawnProt = 0; me.onGround = true;
    for (const B of bots) {
      G.addBot();
      const b = G.bots[G.bots.length - 1];
      b.upgrades = (B.ups || []).map(up); G.applyStats(b);
      b.pos.set(B.pos[0], onRoof(B.pos[0], B.pos[1]), B.pos[1]); b.vel.set(0, 0, 0); b.yaw = B.yaw; b.pitch = 0;
      b.hp = b.stats.maxHp; b.ammo = b.stats.mag; b.spawnProt = 0;
      if (B.sees) b.aware.set(me.id, performance.now() / 1000 + 30);
    }
    G.renderChoices(); G.renderOwned();
  }
  const alive = () => G.bots.filter((b) => b.alive);
  // is the roof still under us `d` metres ahead in the view direction? (a dash must never carry the player off the edge)
  const roofAhead = (d) => { const me = G.me, R = G.world.roofAt(me.pos.x, me.pos.z); return !!R && G.world.roofAt(me.pos.x - Math.sin(me.yaw) * d, me.pos.z - Math.cos(me.yaw) * d) === R; };
  // the closest bot still in this shot (bots that respawn on another roof are ignored)
  function nearest(maxD = 25) {
    let best = null, bd = maxD;
    for (const b of alive()) { const d = b.pos.distanceTo(G.me.pos); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  // turn the view toward a bot, smoothly, like a player moving the mouse
  function aimAt(e, k = 0.3, h = 1.0) {
    if (!e) return;
    const c = G.camera.position, me = G.me;
    const dx = e.pos.x - c.x, dy = e.pos.y + h * e.scale - c.y, dz = e.pos.z - c.z;
    const yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(dy, Math.hypot(dx, dz));
    let d = ((yaw - me.yaw + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
    me.yaw += d * k; me.pitch += (pitch - me.pitch) * k;
  }

  // per scene: setup() on its first frame, tick(f) before every frame (f counts from 0)
  const SCRIPT = [
    { // 0 hook: explosive rounds into a group of bots (roof 7, open lane looking east)
      setup: () => stage({ pos: [-145.2, 135.7], yaw: -PI / 2, pitch: -0.04, ups: ['Blockbuster Mode', 'HE Shells', 'Explosive Rounds'],
        bots: [{ pos: [-132.5, 134.2], yaw: PI / 2 }, { pos: [-131, 136], yaw: PI / 2 }, { pos: [-132.8, 137.6], yaw: PI / 2 }] }),
      tick: (f) => { aimAt(G.bots[1] && G.bots[1].alive ? G.bots[1] : nearest(), 0.35, 0.6); return { fire: f >= 6 && f < 44 }; },
    },
    { // 1 rule: run, jump the 7 m gap from roof 9 down to roof 17, double jump, land
      setup: () => { stage({ pos: [-109, -100.7], yaw: -PI / 2, pitch: -0.12 }); S.j = 0; },
      tick: (f) => {
        const me = G.me, go = me.pos.x < -81, o = { w: go, run: go };
        me.pitch += (-0.04 - me.pitch) * 0.05;
        if (S.j === 0 && me.onGround && me.pos.x > -93.6) { o.jump = true; S.j = 1; S.jf = f; }
        else if (S.j === 1 && !me.onGround && f - S.jf > 8) { o.jump = true; S.j = 2; }
        return o;
      },
    },
    { // 2 rule: eliminate a bot, pick a legendary upgrade (roof 11)
      setup: () => { stage({ pos: [-112.7, -37.7], yaw: -PI / 2, ups: ['Depleted Uranium', 'Neutron Core'], bots: [{ pos: [-105.5, -37.2], yaw: -PI / 2 }] }); S.picked = false; },
      tick: (f) => {
        const me = G.me, b = G.bots[0];
        if (b && b.alive && b.pos.distanceTo(me.pos) < 25) aimAt(b, 0.35); else me.pitch += ((f >= 80 ? -0.75 : -0.1) - me.pitch) * 0.12; // then look down at the upgrade burst
        if (!S.picked && f >= 88 && me.pending.length) {
          me.pending[0] = [up('Thunder God'), ...me.pending[0].slice(1)];
          G.pickUpgrade(0); S.picked = true;
        }
        return { fire: f >= 8 && b && b.alive && b.pos.distanceTo(me.pos) < 25 };
      },
    },
    { // 3 harder: chain lightning through a group (roof 24)
      setup: () => stage({ pos: [-45, -67.5], yaw: -PI / 2, ups: ['Thunder God', 'Tesla Coil', 'Fireworks Show', 'Bullet of Truth'],
        bots: [{ pos: [-31, -71], yaw: PI / 2 }, { pos: [-28, -66], yaw: PI / 2 }, { pos: [-33, -63], yaw: PI / 2 }, { pos: [-26, -69.5], yaw: PI / 2 }] }),
      tick: (f) => { aimAt(nearest(), 0.3); const b = Math.floor(f / FPB); return { fire: (b >= 1 && b < 3) || (b >= 4 && b < 7), d: b >= 3 && b < 4 }; },
    },
    { // 4 harder: knife out, Flash Step through a line of bots (roof 40)
      // a crate-free lane (z -41.5..-34.5 is open from x 22 to 43.5); the bots face away, so the first dash catches them unaware
      setup: () => stage({ pos: [22.8, -38], yaw: -PI / 2, ups: ['Flash Step', 'Wave Master'],
        bots: [{ pos: [27.5, -38.2], yaw: -PI / 2 }, { pos: [30, -37.6], yaw: -PI / 2 }, { pos: [32.5, -38.4], yaw: -PI / 2 }] }),
      tick: (f) => {
        const me = G.me;
        if (f === 2 && !me.knifeOut) G.toggleKnife(me);
        const t = f < 100 && nearest(14);
        if (t) aimAt(t, 0.25, 0.8);
        else { // nobody left close: turn back toward the open roof (west) for the next dash
          let d = ((PI / 2 - me.yaw + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;
          me.yaw += d * 0.18; me.pitch += (-0.05 - me.pitch) * 0.1;
        }
        const beat = f / FPB, swing = [2, 4, 6].some((x) => beat >= x && beat < x + 0.2);
        return { fire: swing && me.onGround && roofAhead(12) }; // a dash covers several metres: never near the edge
      },
    },
    { // 5 harder: ricochet, fireworks and small black holes (roof 42)
      setup: () => stage({ pos: [29, 26], yaw: -PI / 2, ups: ['Doom Ricochet', 'Tiny Tornado', 'Fireworks Show'],
        bots: [{ pos: [40, 23], yaw: PI / 2 }, { pos: [42, 27.5], yaw: PI / 2 }, { pos: [39.5, 30], yaw: PI / 2 }, { pos: [43.5, 24.5], yaw: PI / 2 }] }),
      tick: (f) => { aimAt(nearest(), 0.25); return { fire: f >= 10 && f < 112 }; },
    },
    { // 6 result: knock a strong bot off the east edge of roof 26
      setup: () => stage({ pos: [-31.5, -7], yaw: -PI / 2, ups: ['Dodgeball', 'Wrecking Ball', 'Bullet of Truth'],
        bots: [{ pos: [-24.5, -7], yaw: PI / 2, ups: ['Glass Cannon', 'Overkill'] }] }),
      tick: (f) => {
        const b = G.bots[0];
        if (b && b.alive) aimAt(b, 0.3, 0.9);
        return { fire: f >= 12 && b && b.alive && b.pos.y > G.me.pos.y - 3, w: f > 20 && f < 40 };
      },
    },
    { // 7 result: victory cheer in third person, open roof in front of the player
      setup: () => { const me = G.me; stage({ pos: [-31, -7], yaw: PI / 2, ups: ['Flying Circus', 'Bullet of Truth', 'Thunder God'] }); G.startEmote(me, emote('cheer')); G.emoteCam.d = 4.4; },
      tick: (f) => { const me = G.me; if (me.emote < 0 && me.onGround && f < 30) G.startEmote(me, emote('cheer')); G.emoteCam.yaw += 0.01; return {}; },
    },
  ];

  giveDraw(async (sceneIndex, frameIndex, frameCount) => {
    if (!booted) booted = boot();
    await booted;
    if (sceneIndex !== cur) { cur = sceneIndex; S = {}; reseed(sceneIndex + 1); SCRIPT[sceneIndex].setup(); } // each scene has its own fixed random stream
    const o = SCRIPT[sceneIndex].tick(frameIndex, frameCount) || {};
    G.input(o);
    demoStep(STEP);
    const me = G.me;
    if (me.alive) me.hp = me.stats.maxHp; // the demo player is not the one being eliminated
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(G.renderer.domElement, 0, 0, W, H);
    return out;
});
}
