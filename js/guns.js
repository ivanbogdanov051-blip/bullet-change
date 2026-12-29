// ============================================================
//  SHOTGUNS & SNIPERS — extra guns you get from upgrades, like the knives.
//  Any shotgun upgrade gives you a shotgun, any sniper upgrade gives you a sniper;
//  your best one decides which model you hold and what its shots do.
//  Order = priority: a later gun beats an earlier one.
//
//  All your normal gun upgrades (damage, fire rate, fire, bounces...) work on every gun.
// ============================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BASE } from './upgrades.js';

export const RIFLE = 0, SHOTGUN = 1, SNIPER = 2;

// dmg: x damage of a whole blast · pellets · spread · rate: shots/s · mag · reload: s · life: how long pellets fly (range)
// fx: what every pellet does (added to your own upgrades)
export const SHOTGUNS = [
  { key: 'pump', n: 'Pump Shotgun', c: '#ffcf7a', up: null },
  { key: 'sawed', n: 'Sawed-Off', c: '#ffb066', up: 'Sawed-Off', dmg: 1.35, pellets: 10, spread: 0.095, rate: 2, mag: 2, reload: 1.1, life: 0.13 },
  { key: 'double', n: 'Over-Under', c: '#e0a35c', up: 'Over-Under', dmg: 1.25, pellets: 9, spread: 0.04, rate: 3.2, mag: 2, reload: 1.35, fx: { recoil: 9 } },
  { key: 'auto', n: 'Street Sweeper', c: '#9aa7ff', up: 'Street Sweeper', dmg: 0.55, pellets: 7, spread: 0.06, rate: 3.4, mag: 14, reload: 2.4 },
  { key: 'slug', n: 'Slug Cannon', c: '#ff8a5c', up: 'Slug Cannon', dmg: 1.05, pellets: 1, spread: 0.004, rate: 1.2, mag: 5, life: 0.7, size: 2.4, kb: 3.4 },
  { key: 'frost', n: 'Frostbiter', c: '#8fe3ff', up: 'Frostbiter', fx: { freeze: 0.45 } },
  { key: 'dragon', n: "Dragon's Roar", c: '#ff6a1a', up: "Dragon's Roar", life: 0.17, fx: { burn: 14 } },
  { key: 'bouncer', n: 'Pinball Blaster', c: '#ff7ae0', up: 'Pinball Blaster', pellets: 9, life: 0.45, fx: { bounce: 3 } },
  { key: 'storm', n: 'Stormbreaker', c: '#6fc3ff', up: 'Stormbreaker', dmg: 0.95, fx: { chain: 3 } },
  { key: 'flak', n: 'Flak Cannon', c: '#ffd23f', up: 'Flak Cannon', dmg: 0.85, pellets: 6, rate: 1, mag: 4, life: 0.26, fx: { explode: 2.4, expireBoom: 1 } },
  { key: 'void', n: 'Void Mauler', c: '#b04dff', up: 'Void Mauler', dmg: 1.1, life: 0.3, kb: -2.2, fx: { homing: 3 } },
  { key: 'judge', n: 'Judgement Day', c: '#ff4d6d', up: 'Judgement Day', dmg: 1.7, pellets: 20, spread: 0.075, rate: 1.05, mag: 4, reload: 2, fx: { recoil: 5 } },
];
export const SNIPERS = [
  { key: 'hunter', n: 'Hunting Rifle', c: '#cfe0b0', up: null },
  { key: 'bolt', n: 'Longwatch', c: '#a9c7a0', up: 'Longwatch', dmg: 1.35, rate: 0.85, head: 1.3 },
  { key: 'dmr', n: 'Rapid Marksman', c: '#ffe08a', up: 'Rapid Marksman', dmg: 0.55, rate: 3, mag: 14, reload: 1.9 },
  { key: 'crossbow', n: 'Silent Crossbow', c: '#c9a26a', up: 'Silent Crossbow', dmg: 1.4, rate: 1.4, mag: 1, reload: 0.95, speed: 0.4, size: 1.3, silent: 1, fx: { bgrav: 6 } },
  { key: 'cryo', n: 'Cryo Lance', c: '#8fe3ff', up: 'Cryo Lance', fx: { freeze: 0.7 } },
  { key: 'phoenix', n: 'Phoenix Rifle', c: '#ff7a2a', up: 'Phoenix Rifle', fx: { burn: 20 } },
  { key: 'ricochet', n: 'Trickshot Rifle', c: '#ff8cf0', up: 'Trickshot Rifle', fx: { bounce: 5, bounceDmg: 0.4 } },
  { key: 'tesla', n: 'Tesla Longbow', c: '#6fc3ff', up: 'Tesla Longbow', fx: { chain: 5 } },
  { key: 'fifty', n: 'Fifty Caliber', c: '#d9a441', up: 'Fifty Caliber', dmg: 1.9, rate: 0.65, mag: 4, reload: 2.8, kb: 3, size: 1.8, fx: { pierce: 2 } },
  { key: 'seeker', n: 'Seeker Rifle', c: '#7dffb0', up: 'Seeker Rifle', dmg: 0.95, speed: 0.45, fx: { homing: 7 } },
  { key: 'ghost', n: 'Wraith Rifle', c: '#c9a2ff', up: 'Wraith Rifle', fx: { ghost: 1, pierce: 1 } },
  { key: 'siege', n: 'Siegebreaker', c: '#ffb81f', up: 'Siegebreaker', dmg: 1.1, rate: 0.8, fx: { explode: 5 } },
  { key: 'rail', n: 'Railspike', c: '#3ff7ff', up: 'Railspike', dmg: 1.6, speed: 2.3, rate: 0.9, fx: { pierce: 12 } },
  { key: 'star', n: 'Starpiercer', c: '#fff27a', up: 'Starpiercer', dmg: 1.7, speed: 1.6, mag: 7, fx: { split: 6, pierce: 1 } },
];
const LISTS = [null, SHOTGUNS, SNIPERS];
export const gunInfo = (g, kind) => (g ? LISTS[g][kind] || LISTS[g][0] : { key: 'rifle', n: 'Rifle', c: '#ffffff' });

const BY_NAME = [null, {}, {}];
for (const g of [SHOTGUN, SNIPER]) LISTS[g].forEach((k, i) => { if (k.up) BY_NAME[g][k.up] = i; });
// which shotgun / sniper the player holds, from their upgrade names
export function gunKind(g, names) {
  let best = 0;
  for (const n of names) if (BY_NAME[g][n] > best) best = BY_NAME[g][n];
  return best;
}

// The stats of one gun: your own stats (st) with that gun's numbers, so every normal upgrade works on it too.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function gunStats(st, g, kind) {
  const K = gunInfo(g, kind), F = K.fx || {}, o = { ...st, gun: g, kind };
  for (const k in F) o[k] = k === 'freeze' ? Math.max(o[k], F[k]) : (o[k] || 0) + F[k];
  const rate = st.rate / BASE.rate, mag = st.mag > 900 ? 999 : Math.max(0, st.mag / BASE.mag - 1), dmg = st.dmg / BASE.dmg;
  // extra inaccuracy from upgrades counts in full, better accuracy tightens the cone a bit
  const acc = 0.65 + 0.35 * Math.min(1, st.spread / BASE.spread), loose = Math.max(0, st.spread - BASE.spread) * 0.5;
  o.size = Math.min(7, st.size * (K.size || (g === SHOTGUN ? 0.8 : 1.15)));
  if (g === SHOTGUN) {
    const base = K.pellets || 8;
    o.pellets = Math.min(40, base + Math.round(st.sgPellets) + st.pellets - 1);
    o.dmg = ((62 + st.shotgun) * (K.dmg || 1) * dmg) / base; // of one pellet
    o.spread = clamp((K.spread || 0.055) * st.sgSpread * acc + loose, 0, 0.4);
    o.rate = clamp((K.rate || 1.25) * rate * st.sgRate, 0.2, 10);
    o.mag = Math.round((K.mag || 6) * (1 + mag) + st.sgMag);
    o.reload = Math.max(0.25, (K.reload || 1.8) * (st.reload / BASE.reload) * st.sgReload);
    o.life = clamp((K.life || 0.22) * (st.life / BASE.life) * st.sgRange, 0.08, 4);
    o.speed = Math.min(1400, st.speed * 0.75);
    o.kb = (st.kb / BASE.kb) * 3 * (K.kb || 1) * st.sgKb; o.lift = 0.15;
    o.lifesteal = st.lifesteal + st.sgLeech;
    o.fan = 0;
  } else {
    o.pellets = st.pellets;
    o.dmg = (62 + st.sniper) * (K.dmg || 1) * dmg;
    o.spread = clamp(st.spread * 0.15 + loose, 0, 0.4); // hip fire adds its own spread, see shoot()
    o.rate = clamp((K.rate || 1.1) * rate * st.snRate, 0.2, 10);
    o.mag = Math.round((K.mag || 5) * (1 + mag) + st.snMag);
    o.reload = Math.max(0.25, (K.reload || 2) * (st.reload / BASE.reload) * st.snReload);
    o.life = Math.min(6, 1.2 * (st.life / BASE.life));
    o.speed = Math.min(1600, 620 * (st.speed / BASE.speed) * (K.speed || 1) * st.snSpeed);
    o.kb = st.kb * 1.6 * (K.kb || 1);
    o.headMult = st.headMult * 1.35 * (K.head || 1) * st.snHead;
    o.crit = Math.min(1, st.crit + st.snCrit);
    o.pierce = Math.round(o.pierce + st.snPierce);
    o.lifesteal = st.lifesteal + st.snLeech;
  }
  if (st.mag > 900) o.mag = 999;
  o.mag = Math.max(1, Math.min(999, o.mag));
  o.silent = K.silent || 0;
  return o;
}

// ---------------------------------------------------------------- models
// Built like the rifle: along -z, right hand on the grip near z = 0.05, left hand on the fore-end near z = -0.45,
// barrel at y = 0.06, so hands, muzzle flash and elemental parts fit every gun.
const X = Math.PI / 2;
const std = (color, metalness, roughness, o = {}) => new THREE.MeshStandardMaterial({ color, metalness, roughness, ...o });
const mc = {};
const mat = (k, f) => mc[k] || (mc[k] = f());
const HOT = (c, k = 2.4) => mat('h' + c + k, () => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false }));
const M = {
  metal: () => mat('metal', () => std(0x2a2d32, 0.7, 0.42)),
  steel: () => mat('steel', () => std(0x5a6069, 0.95, 0.28)),
  poly: () => mat('poly', () => std(0x1b1c1f, 0.05, 0.78)),
  grip: () => mat('grip', () => std(0x0e0f11, 0.1, 0.9)),
  gold: () => mat('gold', () => std(0xd9a441, 1, 0.28)),
  glass: () => mat('glass', () => std(0x6fa8ff, 0.9, 0.05, { transparent: true, opacity: 0.45 })),
  color: (c, m = 0.1, r = 0.6) => mat('c' + c + m + r, () => std(c, m, r)),
};
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const RB = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, r);
const CY = (a, b, l, s = 14) => new THREE.CylinderGeometry(a, b, l, s);
const BALL = (r) => new THREE.SphereGeometry(r, 12, 10);
const RING = (r, t) => new THREE.TorusGeometry(r, t, 6, 20);

// collects parts and merges them into one mesh per material (few draw calls); pump() parts slide after a shot
function builder() {
  const fixed = new Map(), moving = new Map();
  const add = (map, mt, geo, x, y, z, rx = 0, ry = 0, rz = 0) => {
    geo = geo.index ? geo.toNonIndexed() : geo;
    for (const a of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(a)) geo.deleteAttribute(a);
    geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    if (!map.has(mt)) map.set(mt, []);
    map.get(mt).push(geo);
  };
  return { muzzleZ: -1.0, scopeY: 0, put: (...a) => add(fixed, ...a), pump: (...a) => add(moving, ...a), fixed, moving };
}
const gripAndTrigger = (b, m) => {
  b.put(m, RB(0.08, 0.21, 0.11, 0.025), 0, -0.13, 0.06, 0.28);
  b.put(M.metal(), B(0.02, 0.014, 0.15), 0, -0.09, -0.05);
  b.put(M.steel(), B(0.012, 0.05, 0.014), 0, -0.06, -0.05, 0.2);
};
const stock = (b, m, len = 0.36, h = 0.15) => {
  b.put(m, RB(0.085, h * 0.7, 0.16, 0.02), 0, 0.02, 0.17, 0.12);
  b.put(m, RB(0.09, h, len - 0.1, 0.03), 0, -0.01, 0.2 + len / 2, 0.1);
  b.put(M.grip(), B(0.095, h + 0.02, 0.03), 0, -0.03, 0.2 + len - 0.01, 0.1);
};
const skeletonStock = (b, m) => {
  b.put(m, B(0.03, 0.03, 0.34), 0.0, 0.07, 0.3); b.put(m, B(0.03, 0.03, 0.32), 0, -0.05, 0.3, 0.2);
  b.put(M.grip(), B(0.07, 0.2, 0.03), 0, 0.01, 0.47);
};
const barrel = (b, m, z0, z1, r, x = 0, y = 0.06) => b.put(m, CY(r, r, z0 - z1), x, y, (z0 + z1) / 2, X);
const ribs = (b, m, z0, n, step, w, h, y) => { for (let i = 0; i < n; i++) b.put(m, B(w, h, 0.014), 0, y, z0 - i * step); };

const SG = {
  pump(b) {
    const wood = M.color('#6b4226');
    b.put(M.metal(), RB(0.13, 0.17, 0.4), 0, 0.04, -0.12); gripAndTrigger(b, wood); stock(b, wood);
    barrel(b, M.steel(), -0.3, -1.06, 0.032, 0, 0.08); barrel(b, M.metal(), -0.3, -0.92, 0.027, 0, 0.01);
    b.put(M.gold(), BALL(0.012), 0, 0.12, -1.04);
    b.pump(wood, RB(0.1, 0.1, 0.24, 0.03), 0, 0.01, -0.56); for (let i = 0; i < 5; i++) b.pump(M.grip(), B(0.105, 0.06, 0.012), 0, 0.01, -0.48 - i * 0.04);
    for (let i = 0; i < 4; i++) b.put(M.color('#c0392b'), CY(0.018, 0.018, 0.07), 0.075, 0.05, -0.24 + i * 0.05);
    b.muzzleZ = -1.08;
  },
  sawed(b) {
    const wood = M.color('#7a4a26');
    b.put(M.steel(), RB(0.14, 0.13, 0.26), 0, 0.03, -0.05); gripAndTrigger(b, wood);
    b.put(wood, RB(0.07, 0.12, 0.12, 0.03), 0, -0.02, 0.14, 0.5);
    for (const x of [-0.036, 0.036]) { barrel(b, M.metal(), -0.16, -0.66, 0.037, x, 0.07); b.put(M.grip(), CY(0.03, 0.03, 0.01), x, 0.07, -0.662, X); b.put(M.steel(), B(0.02, 0.05, 0.03), x, 0.12, 0.07, -0.5); }
    b.pump(wood, RB(0.13, 0.08, 0.26, 0.03), 0, 0.01, -0.4);
    b.put(M.color('#3a2a1c', 0, 0.9), B(0.15, 0.13, 0.05), 0, 0.05, -0.2);
    b.muzzleZ = -0.68;
  },
  double(b) {
    const wood = M.color('#8a5a30', 0.05, 0.4);
    b.put(M.gold(), RB(0.12, 0.16, 0.26), 0, 0.03, -0.06); gripAndTrigger(b, wood); stock(b, wood, 0.4, 0.17);
    barrel(b, M.steel(), -0.18, -1.16, 0.033, 0, 0.1); barrel(b, M.steel(), -0.18, -1.16, 0.033, 0, 0.034);
    b.put(M.metal(), B(0.02, 0.016, 0.98), 0, 0.138, -0.67); b.put(M.color('#ff5030'), BALL(0.012), 0, 0.153, -1.14);
    b.pump(wood, RB(0.1, 0.09, 0.34, 0.03), 0, 0.0, -0.46);
    b.put(M.gold(), RING(0.045, 0.005), 0, 0.034, -1.1); b.put(M.gold(), RING(0.045, 0.005), 0, 0.1, -1.1);
    b.muzzleZ = -1.18;
  },
  auto(b) {
    const blue = M.color('#46508f', 0.5, 0.4);
    b.put(blue, RB(0.15, 0.18, 0.5), 0, 0.05, -0.16); gripAndTrigger(b, M.poly()); skeletonStock(b, M.steel());
    b.put(M.metal(), CY(0.17, 0.17, 0.12, 24), 0, -0.17, -0.24, 0, 0, X); b.put(M.steel(), CY(0.07, 0.07, 0.135, 12), 0, -0.17, -0.24, 0, 0, X);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * X * 4; b.put(HOT('#9aa7ff', 1.6), CY(0.014, 0.014, 0.125, 8), 0, -0.17 + Math.sin(a) * 0.12, -0.24 + Math.cos(a) * 0.12, 0, 0, X); }
    b.pump(M.poly(), RB(0.12, 0.12, 0.3, 0.03), 0, 0.05, -0.56); barrel(b, M.steel(), -0.4, -0.98, 0.034, 0, 0.07);
    b.put(M.metal(), CY(0.055, 0.055, 0.12, 10), 0, 0.07, -0.96, X); ribs(b, M.metal(), 0.02, 9, 0.045, 0.08, 0.018, 0.15);
    b.muzzleZ = -1.03;
  },
  slug(b) {
    const red = M.color('#7a2c1c', 0.4, 0.45);
    b.put(red, RB(0.17, 0.2, 0.44), 0, 0.05, -0.12); gripAndTrigger(b, M.poly()); stock(b, M.poly());
    barrel(b, M.metal(), -0.3, -1.0, 0.06, 0, 0.07); b.put(M.steel(), CY(0.085, 0.07, 0.14, 8), 0, 0.07, -1.02, X); b.put(M.grip(), CY(0.045, 0.045, 0.01), 0, 0.07, -1.092, X);
    for (const z of [-0.46, -0.62, -0.78]) b.put(HOT('#ff8a5c', 1.8), CY(0.064, 0.064, 0.015, 18), 0, 0.07, z, X);
    b.pump(M.poly(), RB(0.12, 0.1, 0.24, 0.03), 0, -0.02, -0.52);
    b.put(M.steel(), B(0.03, 0.05, 0.03), 0, 0.17, 0.02); b.muzzleZ = -1.1;
  },
  frost(b) {
    const ice = mat('ice', () => std('#bfe8ff', 0.1, 0.06, { transparent: true, opacity: 0.8, emissive: '#3a90c8', emissiveIntensity: 0.6 })), white = M.color('#dcecf5', 0.3, 0.35);
    b.put(white, RB(0.14, 0.17, 0.42), 0, 0.04, -0.12); gripAndTrigger(b, M.color('#7fb2cc')); stock(b, white);
    barrel(b, M.steel(), -0.3, -1.02, 0.04, 0, 0.07); b.pump(M.color('#7fb2cc'), RB(0.11, 0.11, 0.24, 0.03), 0, 0.02, -0.54);
    for (const [x, y, z, r] of [[0.05, 0.13, -0.5, 0.5], [-0.05, 0.14, -0.66, -0.4], [0.04, 0.12, -0.8, 0.9], [-0.04, 0.13, -0.92, -0.8], [0, 0.17, -0.2, 0.2]]) b.put(ice, new THREE.ConeGeometry(0.03, 0.14, 5), x, y, z, 0.3, 0, -r);
    b.put(HOT('#8fe3ff', 2), B(0.145, 0.02, 0.3), 0, 0.05, -0.14); b.put(ice, CY(0.07, 0.045, 0.12, 6), 0, 0.07, -1.04, X); b.muzzleZ = -1.1;
  },
  dragon(b) {
    const scale = M.color('#5a120c', 0.5, 0.4);
    b.put(scale, RB(0.15, 0.18, 0.42), 0, 0.04, -0.12); gripAndTrigger(b, M.color('#2a0f0c')); stock(b, scale);
    barrel(b, M.metal(), -0.3, -0.98, 0.042, 0, 0.07); b.put(M.gold(), CY(0.085, 0.045, 0.16, 10), 0, 0.07, -1.0, X); b.put(HOT('#ff6a1a', 2.6), CY(0.06, 0.06, 0.012), 0, 0.07, -1.078, X);
    for (const s of [-1, 1]) { b.put(M.gold(), new THREE.ConeGeometry(0.02, 0.16, 6), 0.06 * s, 0.16, -0.94, 0.9, 0, -0.4 * s); b.put(HOT('#ffd23f', 2.4), BALL(0.014), 0.07 * s, 0.1, -1.0); }
    for (let i = 0; i < 6; i++) b.put(M.gold(), new THREE.ConeGeometry(0.022, 0.07, 4), 0, 0.15, -0.08 - i * 0.12, 0.5);
    b.pump(M.color('#2a0f0c'), RB(0.12, 0.1, 0.24, 0.03), 0, 0.0, -0.54); b.put(HOT('#ff6a1a', 2.2), B(0.155, 0.02, 0.28), 0, 0.04, -0.14); b.muzzleZ = -1.1;
  },
  bouncer(b) {
    const pink = M.color('#e052b8', 0.2, 0.35), teal = M.color('#1fc7c7', 0.2, 0.35);
    b.put(pink, RB(0.17, 0.2, 0.42, 0.06), 0, 0.05, -0.1); gripAndTrigger(b, teal); stock(b, teal, 0.34, 0.17);
    barrel(b, teal, -0.28, -0.94, 0.05, 0, 0.07); b.put(pink, CY(0.09, 0.055, 0.12, 18), 0, 0.07, -0.95, X);
    for (const [x, z, c] of [[0.095, -0.2, '#ffe600'], [-0.095, -0.2, '#4dff88'], [0.095, -0.04, '#5fd4ff'], [-0.095, -0.04, '#ff8a3a']]) b.put(HOT(c, 1.7), BALL(0.032), x, 0.08, z);
    b.pump(pink, RB(0.13, 0.12, 0.24, 0.05), 0, 0.02, -0.54); for (const z of [-0.74, -0.8, -0.86]) b.put(M.steel(), RING(0.062, 0.01), 0, 0.07, z); b.muzzleZ = -1.02;
  },
  storm(b) {
    const navy = M.color('#22345c', 0.6, 0.35), zap = HOT('#6fc3ff', 2.6);
    b.put(navy, RB(0.15, 0.18, 0.44), 0, 0.04, -0.12); gripAndTrigger(b, M.poly()); stock(b, navy);
    for (const x of [-0.05, 0.05]) { barrel(b, M.steel(), -0.3, -1.0, 0.022, x, 0.07); b.put(M.gold(), BALL(0.034), x, 0.07, -1.02); }
    for (const z of [-0.5, -0.62, -0.74, -0.86]) b.put(zap, RING(0.05, 0.008), 0, 0.07, z);
    b.put(zap, CY(0.012, 0.012, 0.68, 8), 0, 0.07, -0.66, X); b.pump(M.poly(), RB(0.13, 0.09, 0.24, 0.03), 0, -0.01, -0.54);
    b.put(M.gold(), CY(0.05, 0.05, 0.1), 0, 0.17, -0.1); b.put(zap, BALL(0.036), 0, 0.24, -0.1); b.muzzleZ = -1.06;
  },
  flak(b) {
    const green = M.color('#4a5530', 0.2, 0.6), yel = M.color('#e0b020', 0.2, 0.5);
    b.put(green, RB(0.18, 0.2, 0.46), 0, 0.04, -0.12); gripAndTrigger(b, M.poly()); stock(b, green);
    b.put(M.metal(), CY(0.12, 0.12, 0.2, 6), 0, 0.02, -0.42, X); for (let i = 0; i < 6; i++) { const a = (i / 6) * X * 4; b.put(yel, CY(0.03, 0.03, 0.21, 10), Math.cos(a) * 0.075, 0.02 + Math.sin(a) * 0.075, -0.42, X); }
    barrel(b, M.metal(), -0.5, -0.98, 0.065, 0, 0.06); b.put(M.steel(), CY(0.085, 0.085, 0.08, 18), 0, 0.06, -0.98, X); b.put(M.grip(), CY(0.055, 0.055, 0.01), 0, 0.06, -1.022, X);
    for (let i = 0; i < 3; i++) b.put(yel, B(0.184, 0.03, 0.03), 0, 0.1, -0.02 - i * 0.09, 0, 0, 0);
    b.pump(M.poly(), RB(0.09, 0.12, 0.1, 0.03), 0, -0.07, -0.6); b.muzzleZ = -1.03;
  },
  void(b) {
    const dk = M.color('#130b1f', 0.6, 0.25), glow = HOT('#b04dff', 2.8);
    b.put(dk, RB(0.15, 0.18, 0.42), 0, 0.04, -0.12); gripAndTrigger(b, dk); stock(b, dk);
    for (const s of [-1, 1]) { b.put(dk, B(0.04, 0.14, 0.62), 0.065 * s, 0.06, -0.66); b.put(glow, B(0.008, 0.02, 0.6), 0.09 * s, 0.06, -0.66); b.put(dk, new THREE.ConeGeometry(0.05, 0.22, 4), 0.065 * s, 0.06, -1.06, -X, 0, 0); }
    b.put(glow, CY(0.02, 0.02, 0.6, 10), 0, 0.06, -0.62, X); b.put(glow, BALL(0.05), 0, 0.06, -0.98); b.put(M.steel(), RING(0.075, 0.008), 0, 0.06, -0.98);
    b.pump(M.poly(), RB(0.12, 0.08, 0.22, 0.03), 0, -0.04, -0.52); b.muzzleZ = -1.12;
  },
  judge(b) {
    const blk = M.color('#1a0d10', 0.7, 0.3), red = HOT('#ff4d6d', 2.2);
    b.put(blk, RB(0.18, 0.2, 0.42), 0, 0.05, -0.1); gripAndTrigger(b, M.color('#5a1220')); stock(b, M.color('#5a1220'), 0.36, 0.17);
    for (const [x, y] of [[-0.042, 0.03], [0.042, 0.03], [-0.042, 0.112], [0.042, 0.112]]) { barrel(b, M.gold(), -0.28, -1.06, 0.038, x, y); b.put(M.grip(), CY(0.03, 0.03, 0.01), x, y, -1.062, X); }
    for (const z of [-0.4, -0.72, -1.0]) b.put(blk, RB(0.18, 0.18, 0.05, 0.02), 0, 0.071, z);
    b.put(red, B(0.186, 0.02, 0.3), 0, 0.06, -0.1); b.put(red, B(0.01, 0.08, 0.01), 0, 0.17, -0.2); b.put(red, B(0.05, 0.01, 0.01), 0, 0.18, -0.2);
    b.pump(M.color('#5a1220'), RB(0.17, 0.08, 0.24, 0.03), 0, -0.05, -0.55); b.muzzleZ = -1.1;
  },
};

// long scope on two mounts; the eye looks through it when you zoom
function scope(b, m = M.metal(), len = 0.42, r = 0.045, lens = null, y = 0.24) {
  b.put(m, CY(r * 0.75, r * 0.75, len), 0, y, -0.12, X); b.put(m, CY(r * 1.25, r * 0.8, 0.12), 0, y, -0.12 - len / 2, X); b.put(m, CY(r * 0.8, r * 1.1, 0.09), 0, y, -0.12 + len / 2, X);
  b.put(M.steel(), CY(0.018, 0.018, 0.05, 10), 0, y + r, -0.12); b.put(M.steel(), CY(0.018, 0.018, 0.05, 10), r, y, -0.12, 0, 0, X);
  for (const z of [-0.24, 0]) b.put(M.metal(), B(0.03, y - 0.1, 0.03), 0, (y + 0.1) / 2, z);
  b.put(lens || M.glass(), new THREE.CircleGeometry(r * 1.1, 18), 0, y, -0.12 - len / 2 - 0.062, 0, Math.PI);
  b.scopeY = y;
}
const bipod = (b, z = -0.86) => { for (const s of [-1, 1]) b.put(M.metal(), CY(0.01, 0.01, 0.3, 8), 0.05 * s, -0.04, z + 0.12, 1.1, 0, 0.18 * s); };
const boltHandle = (b) => { b.pump(M.steel(), CY(0.012, 0.012, 0.1, 8), 0.1, 0.06, 0.02, 0, 0, X); b.pump(M.metal(), BALL(0.022), 0.15, 0.055, 0.02); };

const SN = {
  hunter(b) {
    const wood = M.color('#5e3b20');
    b.put(M.metal(), RB(0.1, 0.11, 0.42), 0, 0.07, -0.12); gripAndTrigger(b, wood); stock(b, wood, 0.42, 0.16); b.put(wood, RB(0.1, 0.09, 0.62, 0.03), 0, 0.0, -0.5);
    barrel(b, M.steel(), -0.3, -1.32, 0.022, 0, 0.07); scope(b); boltHandle(b); b.muzzleZ = -1.34;
  },
  bolt(b) {
    const gr = M.color('#4c5a3c', 0.05, 0.75);
    b.put(M.metal(), RB(0.1, 0.12, 0.46), 0, 0.07, -0.14); gripAndTrigger(b, gr); stock(b, gr, 0.46, 0.19); b.put(gr, RB(0.12, 0.1, 0.6, 0.03), 0, 0.0, -0.5);
    b.put(gr, RB(0.07, 0.05, 0.18, 0.02), 0, 0.09, 0.4); barrel(b, M.metal(), -0.3, -1.38, 0.028, 0, 0.07); b.put(M.steel(), CY(0.045, 0.045, 0.14, 8), 0, 0.07, -1.4, X);
    scope(b, M.metal(), 0.5, 0.052); bipod(b); boltHandle(b); b.put(M.metal(), B(0.06, 0.12, 0.12), 0, -0.08, -0.2); b.muzzleZ = -1.48;
  },
  dmr(b) {
    const tan = M.color('#b39a6a', 0.1, 0.65);
    b.put(tan, RB(0.13, 0.15, 0.5), 0, 0.04, -0.14); gripAndTrigger(b, M.poly()); skeletonStock(b, M.metal()); b.put(tan, RB(0.11, 0.11, 0.46, 0.02), 0, 0.06, -0.6);
    for (let i = 0; i < 6; i++) b.put(M.grip(), B(0.116, 0.03, 0.03), 0, 0.06, -0.44 - i * 0.065);
    barrel(b, M.steel(), -0.8, -1.2, 0.024, 0, 0.06); b.put(M.metal(), CY(0.04, 0.04, 0.12, 8), 0, 0.06, -1.2, X); b.put(M.metal(), B(0.07, 0.26, 0.11), 0, -0.16, -0.2, -0.12);
    ribs(b, M.metal(), 0.06, 16, 0.045, 0.07, 0.018, 0.13); scope(b, M.metal(), 0.32, 0.045); b.pump(M.steel(), B(0.03, 0.02, 0.06), 0.08, 0.09, -0.02); b.muzzleZ = -1.27;
  },
  crossbow(b) {
    const wood = M.color('#6e4a28'), dark = M.color('#2f2015');
    b.put(wood, RB(0.09, 0.1, 0.9, 0.03), 0, 0.02, -0.34); gripAndTrigger(b, dark); stock(b, wood, 0.36, 0.15);
    for (const s of [-1, 1]) { b.put(dark, RB(0.3, 0.05, 0.05, 0.02), 0.16 * s, 0.05, -0.76, 0, 0.35 * s, 0); b.put(dark, RB(0.22, 0.04, 0.04, 0.015), 0.39 * s, 0.05, -0.62, 0, 0.75 * s, 0); b.put(M.color('#e8e0cc'), CY(0.005, 0.005, 0.5, 6), 0.23 * s, 0.075, -0.41, X, 0, 1.12 * s); b.put(M.gold(), CY(0.025, 0.025, 0.05), 0.46 * s, 0.05, -0.54); }
    b.pump(M.steel(), CY(0.012, 0.012, 0.62, 8), 0, 0.085, -0.62, X); b.pump(M.steel(), new THREE.ConeGeometry(0.025, 0.09, 4), 0, 0.085, -0.97, -X); for (const r of [0, X]) b.pump(M.color('#c0392b'), B(0.05, 0.004, 0.09), 0, 0.085, -0.34, 0, 0, r + 0.78);
    scope(b, M.metal(), 0.3, 0.04, null, 0.2); b.muzzleZ = -1.0;
  },
  cryo(b) {
    const ice = mat('ice', () => std('#bfe8ff', 0.1, 0.06, { transparent: true, opacity: 0.8, emissive: '#3a90c8', emissiveIntensity: 0.6 })), white = M.color('#dcecf5', 0.3, 0.35), g = HOT('#8fe3ff', 2.4);
    b.put(white, RB(0.12, 0.15, 0.5), 0, 0.05, -0.14); gripAndTrigger(b, M.color('#7fb2cc')); stock(b, white, 0.4); b.put(white, RB(0.1, 0.08, 0.5, 0.02), 0, 0.0, -0.58);
    b.put(ice, CY(0.045, 0.045, 0.34, 6), 0, 0.09, -0.58, X); b.put(g, CY(0.016, 0.016, 0.36), 0, 0.09, -0.58, X); barrel(b, M.steel(), -0.7, -1.34, 0.022, 0, 0.07);
    for (const [z, r] of [[-0.95, 0], [-1.08, 1], [-1.2, 2], [-1.3, 3]]) { b.put(ice, new THREE.ConeGeometry(0.025, 0.13, 5), Math.sin(r * 2) * 0.05, 0.07 + Math.cos(r * 2) * 0.05, z, 0.5, 0, -r * 2); }
    b.put(ice, new THREE.OctahedronGeometry(0.06, 0), 0, 0.07, -1.36); scope(b, white, 0.42, 0.045, g); boltHandle(b); b.muzzleZ = -1.44;
  },
  phoenix(b) {
    const cr = M.color('#7a1d10', 0.5, 0.35), f = HOT('#ff7a2a', 2.6);
    b.put(cr, RB(0.12, 0.15, 0.48), 0, 0.05, -0.14); gripAndTrigger(b, M.gold()); stock(b, cr, 0.42, 0.18); b.put(M.gold(), RB(0.11, 0.08, 0.5, 0.02), 0, 0.0, -0.56);
    barrel(b, M.metal(), -0.3, -1.3, 0.026, 0, 0.07); for (let i = 0; i < 7; i++) b.put(f, CY(0.031, 0.031, 0.02), 0, 0.07, -0.86 - i * 0.065, X);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.put(i % 2 ? M.gold() : f, B(0.012, 0.045, 0.26 - i * 0.04), (0.07 + i * 0.022) * s, 0.09 + i * 0.022, -0.26 + i * 0.05, 0.22, -0.3 * s, 0);
    b.put(M.gold(), new THREE.ConeGeometry(0.05, 0.14, 6), 0, 0.07, -1.34, X); scope(b, M.gold(), 0.42, 0.045, f); boltHandle(b); b.muzzleZ = -1.42;
  },
  ricochet(b) {
    const p = M.color('#d857b6', 0.25, 0.35), y = M.color('#ffd23f', 0.2, 0.4);
    b.put(p, RB(0.13, 0.16, 0.48, 0.05), 0, 0.05, -0.14); gripAndTrigger(b, y); stock(b, y, 0.4, 0.16); b.put(y, RB(0.11, 0.09, 0.46, 0.03), 0, 0.0, -0.56);
    barrel(b, M.steel(), -0.3, -1.26, 0.026, 0, 0.07); for (let i = 0; i < 10; i++) b.put(i % 2 ? p : y, RING(0.038, 0.01), 0, 0.07, -0.84 - i * 0.04);
    for (const s of [-1, 1]) b.put(HOT('#ff8cf0', 2), BALL(0.028), 0.075 * s, 0.07, -0.06); scope(b, p, 0.38, 0.05); boltHandle(b); b.muzzleZ = -1.3;
  },
  tesla(b) {
    const n = M.color('#22345c', 0.6, 0.35), z = HOT('#6fc3ff', 2.8);
    b.put(n, RB(0.12, 0.15, 0.48), 0, 0.05, -0.14); gripAndTrigger(b, M.poly()); stock(b, n, 0.4); b.put(M.poly(), RB(0.11, 0.08, 0.46, 0.02), 0, 0.0, -0.56);
    barrel(b, M.gold(), -0.3, -1.3, 0.018, 0, 0.07); for (let i = 0; i < 6; i++) b.put(z, RING(0.065 - i * 0.006, 0.008), 0, 0.07, -0.78 - i * 0.085);
    for (const s of [-1, 1]) { b.put(M.gold(), CY(0.01, 0.01, 0.34, 6), 0.1 * s, 0.11, -0.66, X, 0, 0.5 * s); b.put(z, BALL(0.024), 0.16 * s, 0.11, -0.82); }
    b.put(z, BALL(0.034), 0, 0.07, -1.32); scope(b, n, 0.42, 0.045, z); boltHandle(b); b.muzzleZ = -1.36;
  },
  fifty(b) {
    const sand = M.color('#8f8260', 0.2, 0.6);
    b.put(sand, RB(0.17, 0.18, 0.62), 0, 0.05, -0.18); gripAndTrigger(b, M.poly()); stock(b, sand, 0.42, 0.22); b.put(M.metal(), RB(0.15, 0.13, 0.36, 0.02), 0, 0.05, -0.62);
    barrel(b, M.metal(), -0.7, -1.5, 0.036, 0, 0.07); b.put(M.steel(), B(0.16, 0.08, 0.12), 0, 0.07, -1.54); for (const z of [-1.5, -1.55]) b.put(M.grip(), B(0.165, 0.05, 0.02), 0, 0.07, z);
    b.put(M.metal(), B(0.1, 0.2, 0.2), 0, -0.13, -0.26); for (let i = 0; i < 4; i++) b.put(M.gold(), CY(0.016, 0.016, 0.13, 8), 0.1, 0.02, -0.34 + i * 0.045);
    scope(b, M.metal(), 0.56, 0.06, null, 0.27); bipod(b, -0.96); boltHandle(b); b.muzzleZ = -1.62;
  },
  seeker(b) {
    const w = M.color('#e4ece6', 0.2, 0.35), g = HOT('#7dffb0', 2.4);
    b.put(w, RB(0.13, 0.16, 0.52, 0.04), 0, 0.05, -0.16); gripAndTrigger(b, M.poly()); stock(b, w, 0.38, 0.16); b.put(M.poly(), RB(0.12, 0.09, 0.46, 0.03), 0, 0.0, -0.58);
    barrel(b, M.steel(), -0.4, -1.16, 0.03, 0, 0.07); b.put(w, CY(0.055, 0.055, 0.2, 16), 0, 0.07, -1.12, X); b.put(g, CY(0.057, 0.057, 0.02, 16), 0, 0.07, -1.1, X);
    b.put(M.steel(), CY(0.008, 0.008, 0.2, 6), 0.05, 0.32, 0.04); b.put(M.steel(), new THREE.SphereGeometry(0.07, 14, 6, 0, X * 4, 0, 1.1), 0.05, 0.42, 0.04, -X); b.put(g, BALL(0.018), 0.05, 0.42, -0.02);
    b.put(g, B(0.135, 0.015, 0.36), 0, 0.08, -0.16); scope(b, w, 0.36, 0.05, g); boltHandle(b); b.muzzleZ = -1.24;
  },
  ghost(b) {
    const gh = mat('ghostM', () => std('#cbb8ff', 0.2, 0.2, { transparent: true, opacity: 0.62, emissive: '#7a4dff', emissiveIntensity: 0.6 })), g = HOT('#c9a2ff', 2.4), dk = M.color('#1c1530', 0.6, 0.3);
    b.put(gh, RB(0.12, 0.15, 0.48), 0, 0.05, -0.14); gripAndTrigger(b, dk); stock(b, gh, 0.42, 0.17); b.put(dk, RB(0.09, 0.07, 0.5, 0.02), 0, 0.0, -0.56);
    barrel(b, gh, -0.3, -1.4, 0.03, 0, 0.07); barrel(b, g, -0.3, -1.38, 0.01, 0, 0.07);
    for (const [y, z] of [[0.13, -0.7], [0.14, -0.9], [0.13, -1.1]]) b.put(gh, new THREE.ConeGeometry(0.03, 0.16, 5), 0, y, z, 1.1);
    scope(b, dk, 0.44, 0.045, g); boltHandle(b); b.muzzleZ = -1.42;
  },
  siege(b) {
    const o = M.color('#a8701a', 0.4, 0.45), h = HOT('#ffb81f', 2.2);
    b.put(M.metal(), RB(0.16, 0.18, 0.56), 0, 0.05, -0.16); gripAndTrigger(b, M.poly()); stock(b, o, 0.4, 0.2); b.put(o, RB(0.15, 0.12, 0.44, 0.03), 0, 0.02, -0.6);
    barrel(b, M.metal(), -0.6, -1.24, 0.05, 0, 0.07); b.put(o, CY(0.08, 0.06, 0.18, 12), 0, 0.07, -1.24, X); b.put(M.grip(), CY(0.05, 0.05, 0.01), 0, 0.07, -1.332, X);
    for (const z of [-0.86, -0.96, -1.06]) b.put(h, CY(0.054, 0.054, 0.016, 18), 0, 0.07, z, X); b.put(M.color('#c0392b'), CY(0.045, 0.045, 0.22, 12), 0, -0.13, -0.26, 0.15); b.put(h, BALL(0.035), 0, -0.24, -0.27);
    scope(b, o, 0.4, 0.052, h, 0.25); boltHandle(b); b.muzzleZ = -1.34;
  },
  rail(b) {
    const w = M.color('#d4dbe2', 0.7, 0.25), g = HOT('#3ff7ff', 3);
    b.put(w, RB(0.14, 0.17, 0.5), 0, 0.05, -0.14); gripAndTrigger(b, M.poly()); stock(b, w, 0.38, 0.17);
    for (const s of [-1, 1]) { b.put(w, B(0.03, 0.1, 1.02), 0.05 * s, 0.07, -0.88); b.put(g, B(0.006, 0.02, 1.0), 0.033 * s, 0.07, -0.88); }
    for (let i = 0; i < 6; i++) b.put(M.metal(), B(0.15, 0.13, 0.03), 0, 0.07, -0.46 - i * 0.17);
    b.pump(g, CY(0.012, 0.012, 0.9, 8), 0, 0.07, -0.86, X); b.put(M.poly(), RB(0.1, 0.07, 0.3, 0.02), 0, -0.03, -0.52); b.put(g, CY(0.045, 0.045, 0.16, 14), 0, -0.1, -0.24, 0, 0, X);
    scope(b, w, 0.4, 0.05, g, 0.25); b.muzzleZ = -1.42;
  },
  star(b) {
    const nv = M.color('#1b1b4a', 0.6, 0.25), g = HOT('#fff27a', 2.6);
    b.put(nv, RB(0.13, 0.16, 0.5), 0, 0.05, -0.14); gripAndTrigger(b, M.gold()); stock(b, nv, 0.42, 0.18); b.put(M.gold(), RB(0.11, 0.07, 0.48, 0.02), 0, 0.0, -0.56);
    barrel(b, M.gold(), -0.3, -1.36, 0.024, 0, 0.07); for (const [z, r] of [[-0.86, 0.09], [-1.06, 0.075], [-1.26, 0.06]]) { b.put(g, RING(r, 0.006), 0, 0.07, z); for (let i = 0; i < 4; i++) { const a = i * X; b.put(M.gold(), new THREE.OctahedronGeometry(0.02, 0), Math.cos(a) * r, 0.07 + Math.sin(a) * r, z); } }
    for (let i = 0; i < 8; i++) b.put(g, BALL(0.007), 0.067 * (i % 2 ? 1 : -1), 0.02 + ((i * 37) % 10) * 0.01, -0.34 + i * 0.05);
    b.put(g, new THREE.OctahedronGeometry(0.05, 0), 0, 0.07, -1.4); scope(b, nv, 0.44, 0.05, g); boltHandle(b); b.muzzleZ = -1.46;
  },
};

const built = {};
// a new model instance; geometry and materials are shared between everyone who holds the same gun
export function makeGunModel(g, kind) {
  const K = gunInfo(g, kind), id = g + K.key;
  if (!built[id]) {
    const b = builder();
    (g === SHOTGUN ? SG : SN)[K.key](b);
    const flat = (map) => [...map].map(([m, geos]) => [mergeGeometries(geos, false), m]);
    built[id] = { fixed: flat(b.fixed), moving: flat(b.moving), muzzleZ: b.muzzleZ, scopeY: b.scopeY };
  }
  const D = built[id], group = new THREE.Group(), pump = new THREE.Group();
  const add = (to, list) => { for (const [geo, m] of list) { const o = new THREE.Mesh(geo, m); o.castShadow = !(m instanceof THREE.MeshBasicMaterial); to.add(o); } };
  add(group, D.fixed); add(pump, D.moving); group.add(pump);
  const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0.06, D.muzzleZ); group.add(muzzle);
  return { group, pump, muzzle, scopeY: D.scopeY, extras: {}, look: 0, gun: g, kind };
}
