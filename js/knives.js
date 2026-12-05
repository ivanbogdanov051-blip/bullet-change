// ============================================================
//  KNIVES — the knife you hold depends on your best knife upgrade.
//  Each one looks different and some have a special attack.
//  Order = priority: a later knife beats an earlier one.
// ============================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// wave: slash projectile(s) fired with every swing
//   n, dmg (x knife damage), speed, size, life, frz, burn, pull, pierce, fan
export const KNIVES = [
  { key: 'combat', n: 'Combat Knife', c: '#dff1ff', ups: [] },
  { key: 'cleaver', n: 'Cleaver', c: '#ffe2b0', ups: ['Butcher Cleaver'], heavy: 1 },
  { key: 'machete', n: 'Machete', c: '#b6ff7a', ups: ['Machete'], wide: 1 },
  { key: 'katana', n: 'Katana', c: '#ff4d6d', ups: ['Katana', 'Samurai Soul'], wave: { n: 1, dmg: 0.6, speed: 34, size: 1.3, life: 0.7 } },
  { key: 'chainsaw', n: 'Chainsaw', c: '#ffb02e', ups: ['Chainsaw Blade'], saw: 1 },
  { key: 'frost', n: 'Frost Fang', c: '#8fe3ff', ups: ['Frost Fang'], wave: { n: 1, dmg: 0.5, speed: 28, size: 1.4, life: 0.8, frz: 0.6 } },
  { key: 'storm', n: 'Storm Blade', c: '#7cc8ff', ups: ['Storm Blade'], chain: 3 },
  { key: 'axe', n: 'Executioner Axe', c: '#ff8a3a', ups: ['Executioner Axe'], quake: 1 },
  { key: 'dragon', n: 'Dragon Fang', c: '#ff6a1a', ups: ['Dragon Fang'], wave: { n: 1, dmg: 0.6, speed: 30, size: 1.6, life: 0.75, burn: 14 } },
  { key: 'void', n: 'Void Edge', c: '#b04dff', ups: ['Void Edge'], wave: { n: 1, dmg: 0.5, speed: 26, size: 1.5, life: 0.85, pull: 1 } },
  { key: 'scythe', n: 'Reaper Scythe', c: '#9dffc8', ups: ['Reaper Scythe'], spin: 1 },
  { key: 'plasma', n: 'Plasma Blade', c: '#3ff7ff', ups: ['Plasma Blade'], wave: { n: 1, dmg: 0.8, speed: 48, size: 1.7, life: 0.7, pierce: 1 } },
  { key: 'thousand', n: 'Thousand Cuts', c: '#ff8cf0', ups: ['Thousand Cuts'], wave: { n: 5, dmg: 0.4, speed: 36, size: 1.1, life: 0.6, fan: 1 } },
];
const BY_NAME = {};
KNIVES.forEach((k, i) => k.ups.forEach((n) => { BY_NAME[n] = i; }));
// which knife the player holds, from their upgrade names
export function knifeKind(names) {
  let best = 0;
  for (const n of names) if (BY_NAME[n] > best) best = BY_NAME[n];
  return best;
}
// waves for one swing: the knife's own + bonus waves from upgrades
const BASIC_WAVE = { n: 0, dmg: 0.45, speed: 32, size: 1.2, life: 0.65 };
export function waveSpec(kind, extra) {
  const w = KNIVES[kind].wave || BASIC_WAVE;
  const n = (KNIVES[kind].wave ? w.n : 0) + (extra | 0);
  return n > 0 ? { ...w, n } : null;
}

// ---------------------------------------------------------------- models
// Every knife is built along -z from its grip origin. Both hands hold the
// handle at z = -0.06 and z = -0.2; the blade starts after z = -0.27.
export const GRIPS = [-0.06, -0.2];
const gc = {};
const G = (k, f) => gc[k] || (gc[k] = f());
const mc = {};
const M = (c, o = {}) => mc[c + JSON.stringify(o)] || (mc[c + JSON.stringify(o)] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0.2, ...o }));
const HOT = (c, k = 2.6, o = {}) => mc['h' + c + k + JSON.stringify(o)] || (mc['h' + c + k + JSON.stringify(o)] = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false, ...o }));
const STEEL = () => M('#d9dee6', { metalness: 1, roughness: 0.18 });
const DARK = () => M('#2a2d33', { metalness: 0.7, roughness: 0.35 });
const GRIP = () => M('#121316', { metalness: 0.1, roughness: 0.9 });
const GOLD = () => M('#d9a441', { metalness: 1, roughness: 0.28 });
const X = Math.PI / 2;
const box = (w, h, d) => G(`b${w}_${h}_${d}`, () => new THREE.BoxGeometry(w, h, d));
const rbox = (w, h, d, r = 0.015) => G(`rb${w}_${h}_${d}_${r}`, () => new RoundedBoxGeometry(w, h, d, 2, r));
const cyl = (a, b, h, s = 12) => G(`c${a}_${b}_${h}_${s}`, () => new THREE.CylinderGeometry(a, b, h, s));
const cone = (r, h, s = 4) => G(`k${r}_${h}_${s}`, () => new THREE.ConeGeometry(r, h, s));
const P = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = !(mat instanceof THREE.MeshBasicMaterial); return m;
};
const tag = (m, anim, extra = {}) => { Object.assign(m.userData, { anim }, extra); return m; };
// a straight blade from z0 to z0-len with a pointed tip and a glowing edge
function blade(g, z0, len, w, mat, edge, h = 0.07) {
  g.add(P(box(w, h, len), mat, 0, 0, z0 - len / 2));
  const tip = P(cone(h / 2, h * 1.7, 4), mat, 0, 0, z0 - len - h * 0.85, -X, 0, 0); tip.scale.set(w / h * 2.2, 1, 1); g.add(tip);
  if (edge) g.add(P(box(w + 0.004, 0.01, len), edge, 0, -h / 2 + 0.004, z0 - len / 2));
}
const handle = (g, mat = GRIP(), len = 0.26, z0 = 0.02) => g.add(P(rbox(0.05, 0.06, len), mat, 0, 0, z0 - len / 2));
const guard = (g, mat = STEEL(), w = 0.15) => g.add(P(box(w, 0.03, 0.03), mat, 0, 0, -0.26));

const BUILD = {
  combat(g) { handle(g); guard(g, DARK()); blade(g, -0.27, 0.42, 0.016, STEEL(), HOT('#e8f4ff', 1.6)); },
  cleaver(g) {
    handle(g, M('#5a3a22', { roughness: 0.8 })); g.add(P(box(0.06, 0.07, 0.03), DARK(), 0, 0, -0.26));
    g.add(P(box(0.018, 0.22, 0.36), STEEL(), 0, -0.06, -0.45));
    g.add(P(box(0.022, 0.012, 0.36), HOT('#ffe2b0', 1.8), 0, -0.17, -0.45));
    g.add(P(cyl(0.025, 0.025, 0.024, 14), DARK(), 0, 0.02, -0.58, 0, 0, X));
  },
  machete(g) {
    handle(g, M('#2f5a1f', { roughness: 0.85 })); guard(g, DARK(), 0.1);
    blade(g, -0.27, 0.6, 0.014, M('#b8c0c8', { metalness: 1, roughness: 0.3 }), HOT('#b6ff7a', 1.8), 0.09);
  },
  katana(g) {
    handle(g, M('#1a1a1f'), 0.34, 0.08);
    for (let i = 0; i < 5; i++) g.add(P(box(0.056, 0.064, 0.02), M('#b3122e', { roughness: 0.7 }), 0, 0, 0.04 - i * 0.065, 0, 0, i % 2 ? 0.5 : -0.5));
    g.add(P(cyl(0.075, 0.075, 0.018, 16), GOLD(), 0, 0, -0.27, X));
    // gently curved blade: three segments bending upward
    const seg = new THREE.Group(); seg.position.z = -0.28; g.add(seg);
    let z = 0, y = 0;
    for (let i = 0; i < 3; i++) {
      const a = 0.05 * (i + 1), L = 0.3;
      const s = P(box(0.011, 0.055, L), STEEL(), 0, y + Math.sin(a) * L / 2, z - Math.cos(a) * L / 2, a); seg.add(s);
      seg.add(P(box(0.013, 0.008, L), HOT('#ffffff', 1.7), 0, y + Math.sin(a) * L / 2 - 0.024, z - Math.cos(a) * L / 2, a));
      z -= Math.cos(a) * L; y += Math.sin(a) * L;
    }
    const tip = P(cone(0.028, 0.09, 4), STEEL(), 0, y + 0.02, z - 0.04, -X + 0.25); tip.scale.set(0.4, 1, 1); seg.add(tip);
  },
  chainsaw(g) {
    handle(g, M('#1b1c1f'), 0.26);
    g.add(P(rbox(0.13, 0.17, 0.2, 0.03), M('#ff8a1a', { roughness: 0.45 }), 0, 0.02, -0.33));
    g.add(P(box(0.02, 0.11, 0.56), DARK(), 0, 0, -0.69));
    const chain = tag(new THREE.Group(), 'saw'); g.add(chain);
    for (let i = 0; i < 18; i++) {
      const z = -0.42 - i * 0.03;
      chain.add(P(box(0.028, 0.02, 0.016), STEEL(), 0, 0.064, z), P(box(0.028, 0.02, 0.016), STEEL(), 0, -0.064, z));
    }
    g.add(P(cyl(0.055, 0.055, 0.026, 14), STEEL(), 0, 0, -0.97, 0, 0, X));
  },
  frost(g) {
    handle(g, M('#dff4ff', { roughness: 0.4 })); guard(g, M('#8fd8ff', { metalness: 0.6, roughness: 0.2 }), 0.17);
    const ice = M('#bfe8ff', { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.8, emissive: '#3a90c8', emissiveIntensity: 0.6 });
    const b = P(G('frostB', () => new THREE.OctahedronGeometry(0.1, 0)), ice, 0, 0, -0.58); b.scale.set(0.18, 0.75, 3.4); g.add(b);
    g.add(P(box(0.008, 0.012, 0.5), HOT('#8fe3ff', 2.2), 0, 0, -0.55));
    for (const [y, z, r] of [[0.06, -0.33, 0.6], [-0.06, -0.4, -0.6], [0.05, -0.5, 0.5]]) { const s = P(G('frostS', () => new THREE.OctahedronGeometry(0.04, 0)), ice, 0, y, z, r); s.scale.set(0.5, 1.6, 0.6); g.add(s); }
  },
  storm(g) {
    handle(g, M('#1d2b4a')); guard(g, GOLD(), 0.16);
    blade(g, -0.27, 0.5, 0.016, M('#c9d6e8', { metalness: 1, roughness: 0.15 }), null, 0.08);
    const z = HOT('#7cc8ff', 3);
    for (let i = 0; i < 6; i++) g.add(P(box(0.022, 0.012, 0.1), z, 0, -0.03 + (i % 2) * 0.03, -0.32 - i * 0.075, i % 2 ? 0.45 : -0.45));
    g.add(tag(P(G('stormO', () => new THREE.SphereGeometry(0.03, 10, 8)), z, 0, 0, -0.26), 'spark'));
  },
  axe(g) {
    g.add(P(rbox(0.055, 0.055, 0.78, 0.02), M('#5a3a22', { roughness: 0.8 }), 0, 0, -0.27));
    g.add(P(cyl(0.035, 0.035, 0.04, 10), DARK(), 0, 0, 0.12, X));
    const head = P(G('axeH', () => new THREE.CylinderGeometry(0.26, 0.26, 0.022, 20, 1, false, 0, Math.PI)), STEEL(), 0, 0.02, -0.56, 0, 0, X); g.add(head);
    g.add(P(box(0.05, 0.12, 0.16), DARK(), 0, 0.02, -0.58));
    const edge = P(G('axeE', () => new THREE.TorusGeometry(0.26, 0.008, 4, 20, Math.PI)), HOT('#ff8a3a', 2.2), 0, 0.02, -0.56, 0, X, 0); g.add(edge);
    g.add(P(cone(0.03, 0.1, 6), DARK(), 0, 0, -0.71, -X));
  },
  dragon(g) {
    handle(g, M('#3a0d0a', { roughness: 0.6 })); guard(g, GOLD(), 0.18);
    g.add(P(cone(0.03, 0.09, 6), GOLD(), 0.09, 0, -0.26, 0, 0, -X), P(cone(0.03, 0.09, 6), GOLD(), -0.09, 0, -0.26, 0, 0, X));
    blade(g, -0.27, 0.58, 0.018, M('#2a0f0c', { metalness: 0.8, roughness: 0.3 }), HOT('#ff6a1a', 2.6), 0.1);
    for (let i = 0; i < 5; i++) g.add(P(cone(0.018, 0.07, 5), M('#2a0f0c', { metalness: 0.8, roughness: 0.3 }), 0, 0.075, -0.33 - i * 0.1, 0.5));
    g.add(P(box(0.022, 0.012, 0.58), HOT('#ffd27a', 2.2), 0, 0.03, -0.56));
  },
  void(g) {
    handle(g, M('#120a1c')); guard(g, M('#2a1440', { metalness: 0.8, roughness: 0.3 }), 0.16);
    blade(g, -0.27, 0.55, 0.018, M('#09060f', { metalness: 0.6, roughness: 0.2 }), HOT('#b04dff', 3), 0.085);
    g.add(P(box(0.022, 0.01, 0.55), HOT('#b04dff', 3), 0, 0.038, -0.545));
    g.add(tag(P(G('voidO', () => new THREE.SphereGeometry(0.04, 12, 8)), HOT('#d08bff', 3), 0, 0, -0.26), 'pulse'));
  },
  scythe(g) {
    g.add(P(rbox(0.05, 0.05, 1.05, 0.02), M('#1f1a17', { roughness: 0.8 }), 0, 0, -0.4));
    g.add(P(cyl(0.04, 0.04, 0.05, 10), M('#9dffc8', { metalness: 0.6, roughness: 0.3 }), 0, 0, -0.9, X));
    // curved blade at the top, sweeping sideways
    const bl = new THREE.Group(); bl.position.set(0, 0, -0.92); bl.rotation.x = -X; g.add(bl);
    const arc = P(G('scyB', () => new THREE.TorusGeometry(0.8, 0.05, 4, 24, 0.9)), M('#cfd6dd', { metalness: 1, roughness: 0.2 }), 0, -0.8, 0, 0, 0, X); arc.scale.set(1, 1, 0.25); bl.add(arc);
    bl.add(P(G('scyE', () => new THREE.TorusGeometry(0.75, 0.012, 4, 24, 0.9)), HOT('#9dffc8', 2.6), 0, -0.8, 0, 0, 0, X));
  },
  plasma(g) {
    g.add(P(cyl(0.035, 0.035, 0.28, 14), M('#a7b0bc', { metalness: 1, roughness: 0.25 }), 0, 0, -0.12, X));
    for (const z of [-0.02, -0.12, -0.22]) g.add(P(cyl(0.039, 0.039, 0.02, 14), DARK(), 0, 0, z, X));
    g.add(P(cyl(0.045, 0.035, 0.05, 14), DARK(), 0, 0, -0.27, X));
    g.add(P(cyl(0.016, 0.016, 0.82, 10), HOT('#e8ffff', 3), 0, 0, -0.7, X));
    g.add(tag(P(cyl(0.04, 0.04, 0.86, 12), HOT('#3ff7ff', 1.8, { transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, -0.72, X), 'flick'));
  },
  thousand(g) {
    handle(g, M('#2a1030')); guard(g, M('#ff8cf0', { metalness: 0.7, roughness: 0.25 }), 0.17);
    const ghost = M('#ffc6f6', { transparent: true, opacity: 0.6, emissive: '#ff5ee6', emissiveIntensity: 0.8, roughness: 0.2 });
    blade(g, -0.27, 0.55, 0.016, ghost, HOT('#ff8cf0', 2.8), 0.08);
    // little ghost blades circling the big one
    const ring = tag(new THREE.Group(), 'orbit'); ring.position.z = -0.5; g.add(ring);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2, s = new THREE.Group(); s.position.set(Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0);
      s.add(P(box(0.008, 0.03, 0.18), ghost), P(box(0.01, 0.006, 0.18), HOT('#ff8cf0', 2.4), 0, -0.014, 0));
      ring.add(s);
    }
  },
};

// blade length to the tip (for particles / reach visuals)
export const TIP = { combat: 0.8, cleaver: 0.62, machete: 0.98, katana: 1.22, chainsaw: 0.98, frost: 0.92, storm: 0.88, axe: 0.72, dragon: 0.98, void: 0.92, scythe: 0.95, plasma: 1.12, thousand: 0.92 };

export function makeKnifeModel(kind) {
  const k = KNIVES[kind] || KNIVES[0];
  const g = new THREE.Group();
  BUILD[k.key](g);
  const tip = new THREE.Object3D(); tip.position.z = -TIP[k.key]; g.add(tip);
  const anims = [];
  g.traverse((o) => { if (o.userData.anim) anims.push(o); });
  g.userData = { tip, anims, kind };
  return g;
}
// spin chains, orbit ghost blades, flicker plasma
export function animateKnife(g, dt, t) {
  for (const o of g.userData.anims) {
    const a = o.userData.anim;
    if (a === 'saw') o.position.z = -((t * 1.6) % 0.03);
    else if (a === 'orbit') o.rotation.z += dt * 5;
    else if (a === 'flick') o.scale.setScalar(0.9 + Math.random() * 0.25);
    else if (a === 'spark') o.scale.setScalar(0.6 + Math.random() * 0.9);
    else if (a === 'pulse') o.scale.setScalar(1 + Math.sin(t * 9) * 0.3);
  }
}
