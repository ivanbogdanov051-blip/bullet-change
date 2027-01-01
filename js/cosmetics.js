// ============================================================
//  COSMETICS — hats, shirts, shoes, gloves, accessories, things on the back,
//  body skins, trails, effects and gun styles (the last four: styles.js).
//  Picked in the CUSTOMIZATION menu, saved in the profile and sent to
//  everyone as a short text: one character per slot (0 = nothing).
// ============================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SKINS, GUN_STYLES, TRAILS, FX_DOTS } from './styles.js';
import { outfitCode } from './store.js';

const gc = {};
const G = (k, f) => gc[k] || (gc[k] = f());
const mc = {};
const M = (color, o = {}) => {
  const k = color + JSON.stringify(o);
  return mc[k] || (mc[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o }));
};
const glowM = (c, k = 2.6) => mc['glow' + c + k] || (mc['glow' + c + k] = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false }));
const GOLD = () => M('#d9a441', { metalness: 1, roughness: 0.28 });
const STEEL = () => M('#9aa3ad', { metalness: 0.9, roughness: 0.3 });
const X = Math.PI / 2;
const P = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = !(mat instanceof THREE.MeshBasicMaterial); return m;
};
const on = (p, ...ms) => { for (const m of ms) m.userData.p = p; return ms; };
const sc = (m, x, y, z) => { m.scale.set(x, y, z); return m; };
const anim = (m, a, extra = {}) => { Object.assign(m.userData, { anim: a }, extra); return m; };

// pieces that belong together and move as one
const grp = (x, y, z, ...ms) => { const g = new THREE.Group(); g.position.set(x, y, z); if (ms.length) g.add(...ms); return g; };
const turn = (m, ax, sp) => anim(m, 'turn', { ax, sp });

// geometry shortcuts
const sph = (r, k = 'sph') => G(k + r, () => new THREE.SphereGeometry(r, 18, 12));
const dome = (r) => G('dome' + r, () => new THREE.SphereGeometry(r, 22, 10, 0, Math.PI * 2, 0, Math.PI / 2));
const cyl = (r0, r1, h, s = 20) => G(`cyl${r0}_${r1}_${h}_${s}`, () => new THREE.CylinderGeometry(r0, r1, h, s));
const cone = (r, h, s = 18) => G(`cone${r}_${h}_${s}`, () => new THREE.ConeGeometry(r, h, s));
const box = (w, h, d) => G(`box${w}_${h}_${d}`, () => new THREE.BoxGeometry(w, h, d));
const rbox = (w, h, d, r = 0.03) => G(`rb${w}_${h}_${d}_${r}`, () => new RoundedBoxGeometry(w, h, d, 2, r));
const tor = (r, t, arc = Math.PI * 2) => G(`tor${r}_${t}_${arc}`, () => new THREE.TorusGeometry(r, t, 8, 24, arc));

// canvas textures for patterned shirts
const tc = {};
function tex(key, draw) {
  if (tc[key]) return tc[key];
  const c = document.createElement('canvas'); c.width = c.height = 128;
  draw(c.getContext('2d', { willReadFrequently: true }));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return (tc[key] = t);
}
const texM = (key, draw, o = {}) => mc['tex' + key] || (mc['tex' + key] = new THREE.MeshStandardMaterial({ map: tex(key, draw), roughness: 0.75, ...o }));

// ---------------------------------------------------------------- HATS (on the head, head radius 0.34)
const HATS = [
  { n: 'Baseball Cap', b: () => on('head', sc(P(dome(0.355), M('#e23b3b')), 1, 0.75, 1), P(box(0.36, 0.03, 0.26), M('#e23b3b'), 0, 0.09, -0.38, -0.12), P(sph(0.03), M('#e23b3b'), 0, 0.27, 0)) },
  { n: 'Top Hat', b: () => on('head', P(cyl(0.22, 0.22, 0.42), M('#141418', { roughness: 0.5 }), 0, 0.5, 0), P(cyl(0.38, 0.38, 0.03, 28), M('#141418', { roughness: 0.5 }), 0, 0.29, 0), P(cyl(0.225, 0.225, 0.07), M('#b0182e'), 0, 0.34, 0)) },
  { n: 'Beanie', b: () => on('head', sc(P(dome(0.365), M('#2f9e5b', { roughness: 0.95 })), 1, 0.9, 1), P(tor(0.34, 0.05), M('#25804a', { roughness: 0.95 }), 0, 0.05, 0, X), P(sph(0.08), M('#f2f2f2', { roughness: 1 }), 0, 0.36, 0)) },
  { n: 'Cowboy Hat', b: () => on('head', P(cyl(0.56, 0.56, 0.03, 28), M('#8a5a2b'), 0, 0.25, 0), P(cyl(0.22, 0.26, 0.26), M('#8a5a2b'), 0, 0.39, 0), P(cyl(0.262, 0.262, 0.05), M('#3b2412'), 0, 0.29, 0)) },
  { n: 'Party Hat', b: () => on('head', P(cone(0.19, 0.48), texM('party', (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ff4d6d' : '#ffe600'; g.fillRect(0, i * 16, 128, 16); } }), 0, 0.52, 0), P(sph(0.06), M('#22d3ee'), 0, 0.78, 0)) },
  { n: 'Wizard Hat', b: () => on('head', P(cone(0.3, 0.8), M('#4b2a99'), 0, 0.66, 0, 0.12), P(cyl(0.5, 0.5, 0.03, 28), M('#4b2a99'), 0, 0.26, 0), P(sph(0.05), glowM('#ffd23f'), 0.12, 0.52, -0.25)) },
  { n: 'Chef Hat', b: () => on('head', P(cyl(0.26, 0.26, 0.28), M('#ffffff'), 0, 0.4, 0), sc(P(sph(0.32), M('#ffffff')), 1, 0.6, 1), P(sph(0.16), M('#ffffff'), 0.16, 0.58, 0), P(sph(0.16), M('#ffffff'), -0.16, 0.58, 0)).map((m, i) => { if (i === 1) m.position.y = 0.58; return m; }) },
  { n: 'Viking Helmet', b: () => on('head', P(dome(0.37), M('#8c949e', { metalness: 0.8, roughness: 0.35 }), 0, 0.02, 0), P(tor(0.36, 0.035), M('#6b4a26'), 0, 0.04, 0, X),
    ...[-1, 1].map((s) => P(cone(0.07, 0.36, 12), M('#f3ead8'), 0.36 * s, 0.32, 0, 0, 0, -s * 0.7))) },
  { n: 'Propeller Cap', b: () => {
    const prop = anim(new THREE.Group(), 'spin'); prop.position.set(0, 0.42, 0);
    prop.add(P(box(0.5, 0.012, 0.07), M('#ffe600')), P(box(0.07, 0.012, 0.5), M('#3b82f6')));
    return on('head', P(dome(0.36), texM('prop', (g) => { const c = ['#ff4d6d', '#ffe600', '#3b82f6', '#4ade80']; for (let i = 0; i < 4; i++) { g.fillStyle = c[i]; g.fillRect(i * 32, 0, 32, 128); } }), 0, 0.02, 0),
      P(cyl(0.012, 0.012, 0.08, 8), STEEL(), 0, 0.39, 0), prop);
  } },
  { n: 'Bunny Ears', b: () => on('head', ...[-1, 1].flatMap((s) => [sc(P(sph(0.09), M('#ffffff')), 0.8, 2.6, 0.5), sc(P(sph(0.05), M('#ffb3c7')), 0.8, 2.6, 0.4)]).map((m, i) => {
    const s = i < 2 ? -1 : 1; m.position.set(0.13 * s, 0.5, i % 2 ? -0.025 : 0); m.rotation.z = -s * 0.2; return m; })) },
  { n: 'Hard Hat', b: () => on('head', P(dome(0.37), M('#ffc400', { roughness: 0.4 }), 0, 0.04, 0), P(cyl(0.42, 0.42, 0.03, 28), M('#ffc400', { roughness: 0.4 }), 0, 0.05, -0.03), P(box(0.06, 0.06, 0.62), M('#e6b000'), 0, 0.37, 0)) },
  { n: 'Pirate Hat', b: () => on('head', P(cyl(0.3, 0.34, 0.2), M('#1c1c22'), 0, 0.36, 0), P(cyl(0.5, 0.5, 0.03, 3), M('#1c1c22'), 0, 0.27, 0, 0, Math.PI / 2),
    P(sph(0.06), M('#f2f2f2'), 0, 0.38, -0.3), P(box(0.36, 0.02, 0.02), M('#d9a441', { metalness: 1 }), 0, 0.29, -0.3)) },
  { n: 'Santa Hat', b: () => on('head', P(cone(0.33, 0.6), M('#d1202f'), 0, 0.5, 0.06, 0.35), P(tor(0.33, 0.07), M('#ffffff', { roughness: 1 }), 0, 0.2, 0, X), P(sph(0.08), M('#ffffff', { roughness: 1 }), 0, 0.74, 0.22)) },
  { n: 'Crown of Thorns', b: () => on('head', P(tor(0.3, 0.035), M('#5a3b22'), 0, 0.26, 0, X), ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return P(cone(0.03, 0.14, 6), M('#7a5332'), Math.sin(a) * 0.3, 0.32, Math.cos(a) * 0.3, Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); })) },
  { n: 'Cat Ears', b: () => on('head', ...[-1, 1].flatMap((s) => [P(cone(0.11, 0.22, 4), M('#2b2b33'), 0.19 * s, 0.36, 0, 0, 0.78, -s * 0.25), P(cone(0.06, 0.14, 4), M('#ff9fc0'), 0.185 * s, 0.35, -0.045, 0, 0.78, -s * 0.25)])) },
  { n: 'Floating Crown', b: () => { const c = GOLD(); const g = grp(0, 0.6, 0, P(tor(0.22, 0.035), c, 0, 0, 0, X), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return P(cone(0.045, 0.16, 8), c, Math.sin(a) * 0.22, 0.09, Math.cos(a) * 0.22); }), ...Array.from({ length: 6 }, (_, i) => { const a = (i + 0.5) / 6 * Math.PI * 2; return P(sph(0.028), glowM(['#ff3060', '#3fd0ff', '#6dff8a'][i % 3], 2), Math.sin(a) * 0.23, 0.01, Math.cos(a) * 0.23); }));
    return on('head', anim(grp(0, 0, 0, turn(g, 'y', 1.2)), 'bob')); } },
  { n: 'Fire Mohawk', b: () => on('head', ...Array.from({ length: 6 }, (_, i) => anim(P(cone(0.075, 0.34 - Math.abs(i - 2) * 0.04, 8), glowM(i % 2 ? '#ff6a1a' : '#ffb52e', 2.4), 0, 0.42 - Math.abs(i - 2) * 0.035, -0.22 + i * 0.1, (i - 2) * 0.16), 'flame', { ph: i * 1.3, h: 0.8 }))) },
  { n: 'Tiny UFO', b: () => { const lamps = turn(grp(0, 0, 0, ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return P(sph(0.03), glowM(['#ff3060', '#ffe600', '#4dff88', '#3fd0ff'][i % 4], 2.6), Math.sin(a) * 0.32, 0, Math.cos(a) * 0.32); })), 'y', 2.5);
    return on('head', anim(grp(0, 0.72, 0, sc(P(sph(0.36), STEEL()), 1, 0.28, 1), sc(P(sph(0.17), M('#8fe3ff', { transparent: true, opacity: 0.6, roughness: 0.05 }), 0, 0.09, 0), 1, 0.9, 1), lamps), 'bob')); } },
  { n: 'Disco Ball', b: () => on('head', P(cyl(0.008, 0.008, 0.2, 6), STEEL(), 0, 0.42, 0), turn(P(G('discoball', () => new THREE.IcosahedronGeometry(0.21, 2)), M('#e8eef6', { metalness: 1, roughness: 0.12, flatShading: true }), 0, 0.68, 0), 'y', 1.6)) },
  { n: 'Rubber Duck', b: () => on('head', anim(grp(0, 0.4, 0, sc(P(sph(0.17), M('#ffd500', { roughness: 0.25 }), 0, 0.05, 0.02), 1, 0.8, 1.25), P(sph(0.105), M('#ffd500', { roughness: 0.25 }), 0, 0.24, -0.1), P(cone(0.045, 0.1, 10), M('#ff7a1a'), 0, 0.23, -0.23, -X), ...[-1, 1].map((q) => P(sph(0.016), M('#111'), 0.05 * q, 0.27, -0.19)), P(cone(0.05, 0.12, 8), M('#ffd500'), 0, 0.12, 0.24, 1.9)), 'wobble')) },
  { n: 'Traffic Cone', b: () => on('head', P(cone(0.24, 0.6, 20), M('#ff6a13', { roughness: 0.5 }), 0, 0.58, 0), P(cyl(0.155, 0.185, 0.09), M('#ffffff'), 0, 0.5, 0), P(box(0.56, 0.04, 0.56), M('#ff6a13', { roughness: 0.5 }), 0, 0.28, 0)) },
  { n: 'Cactus Friend', b: () => on('head', P(cyl(0.16, 0.12, 0.16), M('#b5603a'), 0, 0.38, 0), anim(grp(0, 0.45, 0, sc(P(sph(0.11), M('#3aa655'), 0, 0.17, 0), 1, 1.8, 1), sc(P(sph(0.05), M('#3aa655'), 0.14, 0.2, 0), 1, 1.5, 1), sc(P(sph(0.045), M('#3aa655'), -0.13, 0.13, 0), 1, 1.5, 1), P(sph(0.05), M('#ff7ac0'), 0, 0.39, 0), ...[-1, 1].map((q) => P(sph(0.014), M('#111'), 0.04 * q, 0.22, -0.105))), 'wobble')) },
  { n: 'Rainbow Afro', b: () => on('head', sc(P(sph(0.44), M('#ffffff', { roughness: 1 }), 0, 0.22, 0.06), 1, 0.85, 1)).map((m) => { m.material = SKINS[0].m(); return m; }) },
];

// ---------------------------------------------------------------- SHIRTS (cover the cube body, the glowing belt stays visible)
const shirtBox = () => rbox(0.99, 0.64, 0.7, 0.07);
const shirt = (mat, extra = () => []) => () => on('torso', P(shirtBox(), mat, 0, 0.12, 0), ...extra());
const SHIRTS = [
  { n: 'White Tee', c: '#e8e8ea', b: shirt(M('#f1f1f3', { roughness: 0.9 })) },
  { n: 'Hoodie', c: '#5d6470', b: shirt(M('#6b7280', { roughness: 0.95 }), () => [sc(P(tor(0.25, 0.09), M('#5b616c', { roughness: 0.95 }), 0, 0.44, 0.2, X * 0.8), 1, 1, 1), P(box(0.5, 0.18, 0.02), M('#5b616c', { roughness: 0.95 }), 0, -0.04, -0.36),
    ...[-1, 1].map((s) => P(cyl(0.012, 0.012, 0.2, 6), M('#f1f1f3'), 0.08 * s, 0.3, -0.36))]) },
  { n: 'Tuxedo', c: '#1a1a20', b: shirt(texM('tux', (g) => { g.fillStyle = '#16161c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(44, 0); g.lineTo(84, 0); g.lineTo(64, 90); g.fill(); g.fillStyle = '#16161c'; for (const y of [40, 60]) { g.beginPath(); g.arc(64, y, 3, 0, 7); g.fill(); } }),
    () => [...[-1, 1].map((s) => P(cone(0.06, 0.12, 4), M('#111'), 0.06 * s, 0.4, -0.37, 0, 0, s * X)), P(sph(0.03), M('#111'), 0, 0.4, -0.37)]) },
  { n: 'Hawaiian', c: '#ff8a3d', b: shirt(texM('hawaii', (g) => { g.fillStyle = '#ff8a3d'; g.fillRect(0, 0, 128, 128); const fl = [[20, 20], [80, 30], [50, 70], [104, 90], [16, 100], [70, 118]];
    for (const [x, y] of fl) { g.fillStyle = '#fff1a8'; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; g.beginPath(); g.arc(x + Math.cos(a) * 7, y + Math.sin(a) * 7, 6, 0, 7); g.fill(); } g.fillStyle = '#ff3b6b'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    g.fillStyle = '#2f9e5b'; for (const [x, y] of [[50, 20], [100, 60], [20, 60], [90, 110]]) { g.beginPath(); g.ellipse(x, y, 10, 4, 0.6, 0, 7); g.fill(); } })) },
  { n: 'Striped Shirt', c: '#1f3a8a', b: shirt(texM('stripe', (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#1f3a8a'; g.fillRect(0, i * 16, 128, 16); } })) },
  { n: 'Hazard Vest', c: '#ff7a00', b: shirt(texM('vest', (g) => { g.fillStyle = '#ff7a00'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#e6e6e6'; g.fillRect(0, 40, 128, 12); g.fillRect(0, 80, 128, 12); }), () => [P(box(0.995, 0.05, 0.705), glowM('#e8ffe0', 1.6), 0, 0.02, 0)]) },
  { n: 'Jersey #10', c: '#c81e3a', b: shirt(texM('jersey', (g) => { g.fillStyle = '#c81e3a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff'; g.font = 'bold 64px Arial'; g.textAlign = 'center'; g.fillText('10', 64, 88); g.fillRect(0, 0, 128, 8); })) },
  { n: 'Camo', c: '#4b5a32', b: shirt(texM('camo', (g) => { g.fillStyle = '#5b6b3a'; g.fillRect(0, 0, 128, 128); const cs = ['#3e4a26', '#7a7146', '#2b301c']; let s = 7;
    const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 34; i++) { g.fillStyle = cs[i % 3]; g.beginPath(); g.ellipse(r() * 128, r() * 128, 8 + r() * 14, 5 + r() * 9, r() * 3, 0, 7); g.fill(); } })) },
  { n: 'Lab Coat', c: '#f4f6f8', b: () => on('torso', P(rbox(1.0, 0.98, 0.71, 0.07), M('#f4f6f8', { roughness: 0.85 }), 0, -0.05, 0), P(box(0.02, 0.8, 0.02), M('#c7ccd3'), 0, -0.05, -0.36), P(box(0.16, 0.12, 0.02), M('#e2e6ea'), 0.25, 0.2, -0.365)) },
  { n: 'Gold Suit', c: '#b8892f', b: shirt(GOLD()) },
  { n: 'Flannel', c: '#9b1c1c', b: shirt(texM('flannel', (g) => { g.fillStyle = '#9b1c1c'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(0,0,0,.55)'; for (let i = 0; i < 128; i += 32) { g.fillRect(i, 0, 12, 128); g.fillRect(0, i, 128, 12); } g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 16; i < 128; i += 32) { g.fillRect(i, 0, 3, 128); g.fillRect(0, i, 128, 3); } })) },
  { n: 'Space Suit', c: '#e9edf2', b: shirt(M('#e9edf2', { roughness: 0.5 }), () => [P(rbox(0.34, 0.2, 0.04), M('#2a2d35'), 0, 0.2, -0.36), ...['#ff3040', '#4dff88', '#5fd4ff'].map((c, i) => P(box(0.05, 0.05, 0.02), glowM(c), -0.1 + i * 0.1, 0.2, -0.385))]) },
  { n: 'Superhero', c: '#1d4ed8', b: shirt(texM('hero', (g) => { g.fillStyle = '#1d4ed8'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(64, 20); g.lineTo(100, 48); g.lineTo(64, 100); g.lineTo(28, 48); g.closePath(); g.fill(); g.fillStyle = '#d1202f'; g.font = 'bold 44px Arial'; g.textAlign = 'center'; g.fillText('B', 64, 72); })) },
  { n: 'Rainbow Shirt', c: '#ff5a9a', b: () => on('torso', P(shirtBox(), SKINS[0].m(), 0, 0.12, 0)) },
  { n: 'Starry Night', c: '#3a1f86', b: () => on('torso', P(shirtBox(), SKINS[1].m(), 0, 0.12, 0)) },
  { n: 'Knight Armor', c: '#9aa3ad', b: shirt(STEEL(), () => [P(rbox(0.5, 0.42, 0.05), STEEL(), 0, 0.16, -0.36), P(box(0.05, 0.34, 0.02), GOLD(), 0, 0.16, -0.39), P(box(0.26, 0.05, 0.02), GOLD(), 0, 0.22, -0.39), ...[-1, 1].map((q) => sc(P(sph(0.17), STEEL(), 0.5 * q, 0.32, 0), 1, 0.8, 1.2))]) },
  { n: 'Ninja Suit', c: '#15161c', b: shirt(M('#15161c', { roughness: 0.95 }), () => [P(box(0.09, 0.95, 0.02), M('#c81e3a'), 0, 0.12, -0.355, 0, 0, 0.75), P(box(1.0, 0.09, 0.72), M('#c81e3a'), 0, -0.17, 0)]) },
  { n: 'Pizza Shirt', c: '#f4b53a', b: shirt(texM('pizza', (g) => { g.fillStyle = '#f7c04a'; g.fillRect(0, 0, 128, 128); for (const [x, y] of [[24, 24], [80, 20], [52, 60], [104, 66], [20, 92], [78, 104]]) { g.fillStyle = '#c8281e'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.fillStyle = '#e4553f'; g.beginPath(); g.arc(x - 2, y - 2, 6, 0, 7); g.fill(); } g.fillStyle = '#3f9b3a'; for (const [x, y] of [[48, 28], [104, 38], [30, 60], [60, 88], [110, 100]]) g.fillRect(x, y, 9, 5); })) },
];

// ---------------------------------------------------------------- SHOES (on each leg pivot; the default shoe is hidden)
const pair = (build) => () => ['leg0', 'leg1'].flatMap((p) => on(p, ...build()));
const SHOES = [
  { n: 'Sneakers', b: pair(() => [P(rbox(0.33, 0.13, 0.44), M('#f5f5f7'), 0, -0.5, -0.05), P(box(0.34, 0.04, 0.45), M('#e23b3b'), 0, -0.56, -0.05), P(box(0.335, 0.03, 0.18), M('#3b82f6'), 0, -0.47, -0.08)]) },
  { n: 'Boots', b: pair(() => [P(rbox(0.34, 0.3, 0.44), M('#5a3b22', { roughness: 0.6 }), 0, -0.43, -0.05), P(box(0.35, 0.05, 0.45), M('#2a1c10'), 0, -0.57, -0.05)]) },
  { n: 'Flippers', b: pair(() => [P(rbox(0.32, 0.12, 0.3), M('#1f9e5b'), 0, -0.5, 0), P(box(0.42, 0.03, 0.5), M('#25c26e', { roughness: 0.4 }), 0, -0.55, -0.32)]) },
  { n: 'Roller Skates', b: pair(() => [P(rbox(0.32, 0.22, 0.42), M('#f2f2f2'), 0, -0.44, -0.05), P(box(0.2, 0.04, 0.44), STEEL(), 0, -0.57, -0.05),
    ...[-0.17, 0.07].flatMap((z) => [-1, 1].map((s) => P(cyl(0.06, 0.06, 0.05, 14), M('#ff4d6d', { roughness: 0.3 }), 0.1 * s, -0.62, z, 0, 0, X)))]) },
  { n: 'Bunny Slippers', b: pair(() => [sc(P(sph(0.2), M('#ffc6d9', { roughness: 1 })), 0.85, 0.5, 1.2), ...[-1, 1].map((s) => sc(P(sph(0.06), M('#ffc6d9', { roughness: 1 })), 0.7, 1.8, 0.5))].map((m, i) => {
    if (i === 0) m.position.set(0, -0.5, -0.06); else m.position.set(0.07 * (i === 1 ? -1 : 1), -0.38, -0.2); return m; })) },
  { n: 'Gold Kicks', b: pair(() => [P(rbox(0.33, 0.13, 0.44), GOLD(), 0, -0.5, -0.05), P(box(0.34, 0.04, 0.45), M('#ffffff'), 0, -0.56, -0.05)]) },
  { n: 'Clown Shoes', b: pair(() => [sc(P(sph(0.2), M('#e0182d', { roughness: 0.35 }), 0, -0.5, -0.2), 1.05, 0.6, 2.0), P(cyl(0.05, 0.05, 0.02, 10), M('#ffe600'), 0, -0.4, -0.3, X)]) },
  { n: 'Rocket Boots', b: pair(() => [P(rbox(0.34, 0.24, 0.44), M('#5f6670', { metalness: 0.7, roughness: 0.35 }), 0, -0.46, -0.05), P(cyl(0.07, 0.09, 0.08, 12), STEEL(), 0, -0.6, 0.12),
    anim(P(cone(0.07, 0.26, 10), glowM('#ff6a1a'), 0, -0.76, 0.12, Math.PI), 'flame', { ph: Math.random() * 6, h: 1 })]) },
  { n: 'Cowboy Boots', b: pair(() => [P(rbox(0.32, 0.34, 0.42), M('#7a4a22', { roughness: 0.5 }), 0, -0.42, -0.06), P(box(0.12, 0.08, 0.1), M('#3a2412'), 0, -0.6, 0.1), P(tor(0.05, 0.012), GOLD(), 0, -0.58, 0.2)]) },
  { n: 'High-Tops', b: pair(() => [P(rbox(0.34, 0.3, 0.44), M('#16161c'), 0, -0.43, -0.05), P(box(0.35, 0.05, 0.45), M('#ffffff'), 0, -0.57, -0.05), P(box(0.345, 0.04, 0.3), M('#ffffff'), 0, -0.36, -0.05)]) },
  { n: 'Ice Skates', b: pair(() => [P(rbox(0.32, 0.28, 0.42), M('#ffffff'), 0, -0.44, -0.05), P(box(0.03, 0.08, 0.5), STEEL(), 0, -0.62, -0.05)]) },
  { n: 'Neon Runners', b: pair(() => [P(rbox(0.33, 0.13, 0.44), M('#111114'), 0, -0.5, -0.05), P(box(0.345, 0.03, 0.455), glowM('#22d3ee'), 0, -0.56, -0.05), P(box(0.34, 0.02, 0.2), glowM('#f472b6'), 0, -0.46, -0.1)]) },
  { n: 'Flame Runners', b: pair(() => [P(rbox(0.33, 0.14, 0.44), M('#1a1a20'), 0, -0.5, -0.05), ...[-1, 1].map((q) => anim(P(cone(0.05, 0.26, 8), glowM('#ff7a1a'), 0.16 * q, -0.42, 0.14, 1.2), 'flame', { ph: q, h: 0.9 })), P(box(0.34, 0.03, 0.45), glowM('#ffb52e', 1.8), 0, -0.57, -0.05)]) },
  { n: 'Light-Up Sneakers', b: pair(() => [P(rbox(0.33, 0.15, 0.44), M('#ffffff'), 0, -0.49, -0.05), ...['#ff3060', '#3fd0ff', '#6dff8a'].map((c, i) => anim(P(box(0.35, 0.035, 0.12), glowM(c, 3), 0, -0.56, -0.2 + i * 0.15), 'blink', { ph: i * 2.1 }))]) },
  { n: 'Cloud Slippers', b: pair(() => [P(sph(0.13), M('#ffffff', { roughness: 1 }), 0, -0.5, -0.18), P(sph(0.15), M('#ffffff', { roughness: 1 }), 0.05, -0.48, -0.02), P(sph(0.14), M('#eef4ff', { roughness: 1 }), -0.06, -0.49, 0.08), P(sph(0.12), M('#ffffff', { roughness: 1 }), -0.05, -0.47, -0.1)]) },
  { n: 'Spring Shoes', b: pair(() => [P(rbox(0.33, 0.13, 0.42), M('#ff4d6d'), 0, -0.42, -0.05), ...[0, 1, 2].map((i) => P(tor(0.1, 0.018), STEEL(), 0, -0.5 - i * 0.045, -0.05, X)), P(box(0.3, 0.03, 0.36), M('#26262e'), 0, -0.62, -0.05)]) },
];

// ---------------------------------------------------------------- GLOVES (on both hands; c = first-person glove colour)
const hands = (build) => (av) => av.handPos.flatMap((h, i) => on('hand' + i, ...build())); // built around each hand
const GLOVES = [
  { n: 'Boxing Gloves', c: '#d1202f', b: hands(() => [sc(P(sph(0.16), M('#d1202f', { roughness: 0.35 })), 1, 1, 1.15), P(cyl(0.11, 0.11, 0.09, 14), M('#ffffff'), 0, 0, 0.14, X)]) },
  { n: 'Work Gloves', c: '#8a6a3b', b: hands(() => [P(sph(0.125), M('#8a6a3b', { roughness: 1 }))]) },
  { n: 'Rubber Gloves', c: '#ffd200', b: hands(() => [P(sph(0.125), M('#ffd200', { roughness: 0.25 })), P(cyl(0.1, 0.12, 0.1, 14), M('#ffd200', { roughness: 0.25 }), 0, 0, 0.12, X)]) },
  { n: 'Oven Mitts', c: '#e8e2d0', b: hands(() => [sc(P(sph(0.14), texM('mitt', (g) => { g.fillStyle = '#f1ead6'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#d1202f'; for (let i = 0; i < 128; i += 32) for (let j = 0; j < 128; j += 32) { g.fillRect(i, j, 16, 16); g.fillRect(i + 16, j + 16, 16, 16); } })), 1, 1, 1.3)]) },
  { n: 'Cartoon Gloves', c: '#ffffff', b: hands(() => [P(sph(0.13), M('#ffffff', { roughness: 0.5 })), P(tor(0.1, 0.03), M('#ffffff', { roughness: 0.5 }), 0, 0, 0.1)]) },
  { n: 'Gold Gauntlets', c: '#c9952f', b: hands(() => [P(rbox(0.22, 0.22, 0.26, 0.05), GOLD()), P(cyl(0.12, 0.14, 0.14, 14), GOLD(), 0, 0, 0.17, X)]) },
  { n: 'Spiked Gloves', c: '#1c1c22', b: hands(() => [P(sph(0.125), M('#1c1c22', { roughness: 0.6 })), ...[-1, 0, 1].map((i) => P(cone(0.025, 0.09, 6), STEEL(), i * 0.06, 0.12, -0.02))]) },
  { n: 'Winter Mittens', c: '#2563eb', b: hands(() => [sc(P(sph(0.135), M('#2563eb', { roughness: 1 })), 1, 1, 1.2), P(cyl(0.11, 0.11, 0.07, 14), M('#ffffff', { roughness: 1 }), 0, 0, 0.14, X)]) },
  { n: 'Robot Hands', c: '#8d949e', b: hands(() => [P(rbox(0.2, 0.18, 0.22, 0.03), STEEL()), P(box(0.05, 0.05, 0.02), glowM('#5fd4ff'), 0, 0.06, -0.11)]) },
  { n: 'Lava Gloves', c: '#ff6a1a', b: hands(() => [P(sph(0.13), glowM('#ff6a1a', 2.2)), P(sph(0.1), M('#2a1208'), 0, 0, 0.06)]) },
  { n: 'Slime Gloves', c: '#4ade80', b: hands(() => [P(sph(0.14), M('#4ade80', { roughness: 0.1, transparent: true, opacity: 0.75, emissive: '#1a6b3a', emissiveIntensity: 0.4 }))]) },
  { n: 'Frost Gloves', c: '#a9e4ff', b: hands(() => [P(sph(0.13), M('#a9e4ff', { roughness: 0.05, emissive: '#2f7fb0', emissiveIntensity: 0.4 })), ...[-1, 0, 1].map((i) => P(cone(0.03, 0.16, 5), M('#e8f8ff', { roughness: 0.05 }), i * 0.07, 0.13, 0, 0, 0, -i * 0.4))]) },
  { n: 'Cat Paws', c: '#f7b56a', b: hands(() => [P(sph(0.145), M('#f7b56a', { roughness: 1 })), ...[-1, 0, 1].map((i) => P(sph(0.035), M('#ff8fae'), i * 0.06, -0.06, -0.12))]) },
  { n: 'Magic Hands', c: '#b06bff', b: hands(() => [P(sph(0.12), M('#3a1f86', { roughness: 0.3 })), turn(P(tor(0.19, 0.012), glowM('#b06bff', 2.6)), 'y', 3), turn(P(tor(0.16, 0.01), glowM('#22e7ff', 2.6), 0, 0, 0, X), 'x', 4)]) },
];

// ---------------------------------------------------------------- ACCESSORIES
const ACCS = [
  { n: 'Sunglasses', b: () => on('head', ...[-1, 1].map((s) => P(rbox(0.17, 0.1, 0.03, 0.02), M('#0c0c10', { roughness: 0.1, metalness: 0.5 }), 0.12 * s, 0.06, -0.33)), P(box(0.1, 0.02, 0.02), M('#0c0c10'), 0, 0.08, -0.34)) },
  { n: 'Mustache', b: () => on('head', ...[-1, 1].map((s) => sc(P(sph(0.07), M('#3b2412', { roughness: 1 }), 0.06 * s, -0.08, -0.315, 0, 0, s * 0.35), 1.5, 0.6, 0.6))) },
  { n: 'Scarf', b: () => on('torso', P(tor(0.3, 0.08), M('#d1202f', { roughness: 1 }), 0, 0.46, 0, X), P(box(0.14, 0.4, 0.05), M('#d1202f', { roughness: 1 }), 0.18, 0.25, -0.36, 0, 0, 0.1)) },
  { n: 'Headphones', b: () => on('head', P(tor(0.37, 0.03, Math.PI), M('#16161c'), 0, 0.02, 0), ...[-1, 1].map((s) => P(cyl(0.11, 0.11, 0.08, 18), M('#ff4d6d', { roughness: 0.4 }), 0.37 * s, 0.02, 0, 0, 0, X))) },
  { n: 'Bow Tie', b: () => on('torso', ...[-1, 1].map((s) => P(cone(0.07, 0.14, 4), M('#e11d48'), 0.07 * s, 0.4, -0.37, 0, 0, s * X)), P(sph(0.035), M('#be123c'), 0, 0.4, -0.37)) },
  { n: 'Gold Chain', b: () => on('torso', sc(P(tor(0.26, 0.022), GOLD(), 0, 0.3, -0.33, 0.3), 1, 1.2, 1), P(cyl(0.07, 0.07, 0.02, 18), GOLD(), 0, 0.03, -0.37, X)) },
  { n: 'Clown Nose', b: () => on('head', P(sph(0.07), M('#ff1a2e', { roughness: 0.2 }), 0, -0.04, -0.35)) },
  { n: 'Eye Patch', b: () => on('head', P(cyl(0.08, 0.08, 0.02, 16), M('#0c0c10'), 0.12, 0.05, -0.335, X), P(tor(0.345, 0.012), M('#0c0c10'), 0, 0.08, 0, X * 0.85)) },
  { n: 'Bandana Mask', b: () => on('head', P(G('bandana', () => new THREE.CylinderGeometry(0.352, 0.352, 0.2, 24, 1, true, Math.PI - 1.4, 2.8)), M('#b91c1c', { side: THREE.DoubleSide, roughness: 1 }), 0, -0.12, 0)) },
  { n: 'Balloon', b: () => { const g = anim(new THREE.Group(), 'bob'); g.position.set(0.5, 0.4, 0.2);
    g.add(P(cyl(0.005, 0.005, 1.1, 4), M('#ffffff'), 0, 0.55, 0), sc(P(sph(0.22), M('#ff4d6d', { roughness: 0.2 }), 0, 1.25, 0), 1, 1.15, 1)); return on('torso', g); } },
  { n: 'Monocle', b: () => on('head', P(tor(0.07, 0.012), GOLD(), -0.12, 0.05, -0.34), P(box(0.01, 0.25, 0.01), GOLD(), -0.17, -0.08, -0.31)) },
  { n: 'Parrot', b: () => on('torso', sc(P(sph(0.13), M('#22c55e')), 0.9, 1.2, 1), P(sph(0.09), M('#22c55e'), 0, 0.17, -0.04), P(cone(0.035, 0.09, 8), M('#ffb000'), 0, 0.15, -0.14, -X),
    P(box(0.06, 0.24, 0.03), M('#e11d48'), 0, -0.12, 0.1, 0.4)).map((m) => { m.position.add(new THREE.Vector3(0.42, 0.56, 0.05)); return m; }) },
  { n: 'Flower', b: () => on('head', ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return P(sph(0.045), M('#f9a8d4'), 0.3, 0.2 + Math.sin(a) * 0.06, Math.cos(a) * 0.06); }), P(sph(0.04), M('#ffd23f'), 0.33, 0.2, 0)) },
  { n: 'Backpack Antenna', b: () => on('torso', P(cyl(0.01, 0.01, 0.6, 6), STEEL(), 0.2, 0.55, 0.45), anim(P(sph(0.05), glowM('#ff3040', 3)), 'blink').translateX(0.2).translateY(0.86).translateZ(0.45)) },
  { n: 'Pixel Shades', b: () => on('head', P(box(0.42, 0.05, 0.03), M('#0c0c10'), 0, 0.1, -0.35), ...[-1, 1].flatMap((q) => [P(box(0.17, 0.05, 0.03), M('#0c0c10'), 0.11 * q, 0.055, -0.35), P(box(0.1, 0.05, 0.03), M('#0c0c10'), 0.11 * q, 0.01, -0.35), P(box(0.035, 0.035, 0.032), M('#ffffff'), 0.11 * q - 0.04, 0.07, -0.352)])) },
  { n: 'Ninja Mask', b: () => on('head', P(sph(0.352), M('#15161c', { roughness: 1 })), P(box(0.5, 0.11, 0.1), M('#f0c8a0'), 0, 0.05, -0.31), ...[-1, 1].map((q) => P(sph(0.04), M('#111'), 0.11 * q, 0.05, -0.36)), ...[-1, 1].map((q) => P(box(0.05, 0.3, 0.02), M('#c81e3a'), 0.06 * q, -0.02, 0.38, 0.5, 0, q * 0.3))) },
  { n: 'Buddy Drone', b: () => { const rotors = [-1, 1].map((q) => anim(P(box(0.24, 0.01, 0.03), M('#22252c'), 0.16 * q, 0.08, 0), 'spin'));
    return on('torso', anim(grp(0.78, 0.9, 0, P(rbox(0.18, 0.12, 0.18), M('#e9edf2', { roughness: 0.4 })), P(box(0.4, 0.02, 0.03), STEEL(), 0, 0.06, 0), P(sph(0.045), glowM('#3fd0ff', 2.6), 0, 0, -0.09), ...rotors), 'bob')); } },
  { n: 'Pet Slime', b: () => on('torso', anim(grp(0.42, 0.44, 0, sc(P(dome(0.17), M('#4ade80', { roughness: 0.08, transparent: true, opacity: 0.85 })), 1, 0.95, 1), ...[-1, 1].map((q) => P(sph(0.024), M('#0b2a16'), 0.06 * q, 0.08, -0.14))), 'jelly')) },
  { n: 'Lucky Coin', b: () => on('head', anim(grp(0, 0.78, 0, turn(grp(0, 0, 0, P(cyl(0.16, 0.16, 0.035, 28), GOLD(), 0, 0, 0, X), P(cyl(0.11, 0.11, 0.045, 28), M('#ffe28a', { metalness: 1, roughness: 0.2 }), 0, 0, 0, X)), 'y', 3.4)), 'bob')) },
  { n: 'Bat Buddy', b: () => on('torso', anim(grp(-0.72, 0.95, 0, P(sph(0.1), M('#3a2a55')), ...[-1, 1].map((q) => P(cone(0.035, 0.09, 6), M('#3a2a55'), 0.05 * q, 0.11, 0)), ...[-1, 1].map((q) => P(sph(0.02), glowM('#ffe600', 2), 0.04 * q, 0.02, -0.09)),
    ...[-1, 1].map((q) => { const w = anim(grp(0.08 * q, 0.02, 0, P(box(0.24, 0.13, 0.012), M('#54407a'), 0.13 * q, 0.01, 0)), 'flap', { sx: q }); return w; })), 'bob')) },
  { n: 'Star Orbit', b: () => on('head', turn(grp(0, 0.1, 0, ...Array.from({ length: 5 }, (_, i) => { const a = i / 5 * Math.PI * 2; return P(G('oct', () => new THREE.OctahedronGeometry(0.055, 0)), glowM(['#ffe600', '#ff7ac0', '#3fd0ff', '#6dff8a', '#ffb52e'][i], 2.2), Math.sin(a) * 0.62, Math.sin(i * 2) * 0.08, Math.cos(a) * 0.62); })), 'y', 1.8)) },
];

// ---------------------------------------------------------------- BACK
const wingPair = (build) => [-1, 1].map((s) => { const g = anim(grp(0.1 * s, 0.12, 0.42), 'wing', { sx: s }); g.add(...build(s)); return g; });
const capeOf = (mat) => () => { const g = anim(grp(0, 0.42, 0.4), 'cape'); g.add(P(G('capeG', () => { const q = new THREE.BoxGeometry(0.86, 1.15, 0.025, 1, 6, 1); q.translate(0, -0.575, 0); return q; }), mat())); return on('torso', g, P(box(0.88, 0.06, 0.1), GOLD(), 0, 0.42, 0.36)); };
const shape = (k, pts) => G(k, () => { const q = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); return new THREE.ExtrudeGeometry(q, { depth: 0.03, bevelEnabled: false }); });
const BACKS = [
  { n: 'Hero Cape', b: capeOf(() => M('#d1202f', { roughness: 0.8, side: THREE.DoubleSide })) },
  { n: 'Rainbow Cape', b: capeOf(() => SKINS[0].m()) },
  { n: 'Galaxy Cape', b: capeOf(() => SKINS[1].m()) },
  { n: 'Butterfly Wings', b: () => on('torso', ...wingPair((s) => [sc(P(sph(0.3), M('#ff7ac0', { roughness: 0.3, emissive: '#ff3fa0', emissiveIntensity: 0.5 }), 0.36 * s, 0.26, 0), 1.15, 1, 0.06), sc(P(sph(0.22), M('#7a5cff', { roughness: 0.3, emissive: '#5a3cff', emissiveIntensity: 0.6 }), 0.28 * s, -0.16, 0), 1, 1.1, 0.06), sc(P(sph(0.1), glowM('#ffe600', 1.8), 0.42 * s, 0.28, 0.01), 1, 1, 0.12)])) },
  { n: 'Dragon Wings', b: () => on('torso', ...wingPair((s) => { const m = P(shape('dragonW', [[0, 0], [0.25, 0.55], [0.95, 0.75], [0.8, 0.4], [0.86, 0.12], [0.6, 0.14], [0.5, -0.16], [0.3, 0.02], [0.12, -0.26]]), M('#a3182a', { roughness: 0.5, side: THREE.DoubleSide }), 0, 0, 0); m.scale.x = s; return [m, P(cyl(0.02, 0.035, 0.62, 8), M('#4a0d16'), 0.13 * s, 0.28, 0.015, 0, 0, -s * 0.43)]; })) },
  { n: 'Jetpack', b: () => on('torso', ...[-1, 1].flatMap((s) => [P(cyl(0.13, 0.13, 0.55, 16), M('#e9edf2', { metalness: 0.4, roughness: 0.3 }), 0.17 * s, 0.08, 0.6), P(dome(0.13), M('#ff4d6d', { roughness: 0.3 }), 0.17 * s, 0.355, 0.6), P(cone(0.13, 0.14, 16), STEEL(), 0.17 * s, -0.24, 0.6), anim(P(cone(0.09, 0.42, 10), glowM('#ff7a1a', 2.4), 0.17 * s, -0.5, 0.6, Math.PI), 'flame', { ph: s * 2, h: 1 })])) },
  { n: 'Turtle Shell', b: () => on('torso', sc(P(sph(0.46), M('#2f8f4a', { roughness: 0.6 }), 0, 0.02, 0.4), 1, 1.05, 0.62), P(tor(0.45, 0.05), M('#e8d6a0'), 0, 0.02, 0.4), ...[[0, 0.02], [0.22, 0.2], [-0.22, 0.2], [0.22, -0.18], [-0.22, -0.18]].map(([x, y]) => sc(P(sph(0.13), M('#1f6b36'), x, y, 0.66 - (Math.abs(x) + Math.abs(y)) * 0.28), 1, 1, 0.35))) },
  { n: 'Electric Guitar', b: () => on('torso', ...[grp(0, 0, 0.6, sc(P(sph(0.22), M('#e0182d', { roughness: 0.15 }), 0.05, -0.28, 0), 1, 1, 0.28), sc(P(sph(0.17), M('#e0182d', { roughness: 0.15 }), -0.02, -0.06, 0), 1, 1, 0.32), P(box(0.07, 0.75, 0.04), M('#5a3b22'), 0, 0.36, 0), P(box(0.12, 0.17, 0.05), M('#15151a'), 0, 0.8, 0), P(box(0.2, 0.03, 0.05), STEEL(), 0.03, -0.22, 0.06))].map((g) => { g.rotation.z = 0.6; return g; })) },
  { n: 'Teddy Bear', b: () => on('torso', P(sph(0.22), M('#a8703f', { roughness: 1 }), 0, 0, 0.62), P(sph(0.17), M('#a8703f', { roughness: 1 }), 0, 0.33, 0.62), ...[-1, 1].flatMap((s) => [P(sph(0.065), M('#a8703f', { roughness: 1 }), 0.13 * s, 0.47, 0.62), P(sph(0.08), M('#a8703f', { roughness: 1 }), 0.2 * s, 0.1, 0.68), P(sph(0.02), M('#111'), 0.06 * s, 0.37, 0.77)]), P(sph(0.07), M('#e8c9a0', { roughness: 1 }), 0, 0.29, 0.76), P(sph(0.022), M('#111'), 0, 0.32, 0.83)) },
  { n: 'Wind-Up Key', b: () => on('torso', P(cyl(0.035, 0.035, 0.3, 10), GOLD(), 0, 0.05, 0.62, X), turn(grp(0, 0.05, 0.8, ...[-1, 1].map((s) => P(tor(0.11, 0.035), GOLD(), 0.12 * s, 0, 0))), 'z', 1.4)) },
  { n: 'Portal Ring', b: () => on('torso', turn(grp(0, 0.1, 0.62, P(tor(0.46, 0.03), glowM('#b06bff', 2.6)), ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return P(sph(0.045), glowM('#22e7ff', 2.6), Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0); })), 'z', 1.6), turn(grp(0, 0.1, 0.62, P(tor(0.34, 0.018, 4.6), glowM('#ff5ad1', 2.4))), 'z', -2.6)) },
  { n: 'Surfboard', b: () => on('torso', ...[sc(P(sph(0.3), M('#22c7e8', { roughness: 0.15 }), 0, 0.12, 0.6), 0.75, 2.7, 0.13), sc(P(sph(0.3), M('#ffffff', { roughness: 0.15 }), 0, 0.12, 0.605), 0.24, 2.6, 0.14)].map((m) => { m.rotation.z = 0.25; return m; })) },
  { n: 'Moon Rocket', b: () => on('torso', P(cyl(0.16, 0.18, 0.7, 18), M('#f4f6f8', { roughness: 0.3 }), 0, 0.1, 0.62), P(cone(0.16, 0.3, 18), M('#e23b3b'), 0, 0.6, 0.62), P(cyl(0.07, 0.07, 0.03, 16), M('#6fd3ff', { roughness: 0.05 }), 0, 0.25, 0.79, X), ...[0, 1, 2].map((i) => { const a = i / 3 * Math.PI * 2; return P(box(0.03, 0.26, 0.2), M('#e23b3b'), Math.sin(a) * 0.2, -0.2, 0.62 + Math.cos(a) * 0.2, 0, a, 0); }), anim(P(cone(0.12, 0.5, 12), glowM('#ffb52e', 2.4), 0, -0.52, 0.62, Math.PI), 'flame', { ph: 0, h: 1 })) },
];

// ---------------------------------------------------------------- EFFECTS around the player (models here, particles in styles.js)
const disc = (key, draw) => { const m = mc['disc' + key]; if (m) return m; const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d', { willReadFrequently: true })); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (mc['disc' + key] = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, color: new THREE.Color(1.9, 1.9, 1.9) })); };
const plane = (w) => G('plane' + w, () => new THREE.PlaneGeometry(w, w));
const AURAS = [
  { n: 'Magic Circle', b: () => { const m = disc('magic', (g) => { g.translate(128, 128); g.strokeStyle = '#b06bff'; g.lineWidth = 5; for (const r of [120, 100, 52]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.lineWidth = 3; for (const o of [0, Math.PI / 3]) { g.beginPath(); for (let i = 0; i < 4; i++) g.lineTo(Math.cos(o + i * 2.0944) * 100, Math.sin(o + i * 2.0944) * 100); g.stroke(); } g.fillStyle = '#e0c4ff'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 110, Math.sin(a) * 110, 4, 0, 7); g.fill(); } });
    return on('base', grp(0, 0.05, 0, turn(P(plane(2.4), m, 0, 0, 0, -X), 'z', 0.7))); } },
  { n: 'Rainbow Ring', b: () => { const m = disc('rainbow', (g) => { g.translate(128, 128); g.lineWidth = 9; for (let i = 0; i < 90; i++) { g.strokeStyle = 'hsl(' + i * 4 + ',95%,60%)'; g.beginPath(); g.arc(0, 0, 112, i / 90 * 6.2832, (i + 1.3) / 90 * 6.2832); g.stroke(); } });
    return on('base', grp(0, 0.05, 0, turn(P(plane(2.2), m, 0, 0, 0, -X), 'z', 1.6))); } },
  { n: 'Storm Cloud', b: () => on('base', anim(grp(0, 2.62, 0, ...[[0, 0, 0.24], [0.24, -0.02, 0.18], [-0.24, -0.02, 0.19], [0.1, 0.1, 0.18], [-0.12, 0.09, 0.17]].map(([x, y, r]) => P(sph(r), M('#6b7690', { roughness: 1 }), x, y, 0)), anim(P(box(0.035, 0.26, 0.02), glowM('#ffe600', 3), 0.06, -0.26, 0, 0, 0, 0.5), 'blink', { ph: 1 })), 'bob')), dots: { rate: 14, e: (Q, p) => Q.glow.spawn(p.x + (Math.random() - 0.5) * 0.7, p.y + 2.35, p.z + (Math.random() - 0.5) * 0.4, 0, -3, 0, 0.5, 1, 2, 0.06, 0.6, 4, 0, 0.05, 0.8) } },
  { n: 'Little Planets', b: () => on('base', turn(grp(0, 1.1, 0, P(sph(0.12), M('#ffb347', { emissive: '#a85a10', emissiveIntensity: 0.5 }), 1.05, 0.15, 0), sc(P(tor(0.2, 0.02), M('#ffe0a0'), 1.05, 0.15, 0, 1.2), 1, 1, 1)), 'y', 1.1), turn(grp(0, 1.1, 0, P(sph(0.09), M('#4d9bff', { emissive: '#1c4fb0', emissiveIntensity: 0.6 }), -0.95, -0.25, 0)), 'y', -1.7), turn(grp(0, 1.1, 0, P(sph(0.06), M('#ff5c7a', { emissive: '#a01c3a', emissiveIntensity: 0.6 }), 0, 0.55, 0.9)), 'y', 2.4)) },
  { n: 'Orbiting Crystals', b: () => on('base', ...[0, 1, 2, 3].map((i) => { const a = i / 4 * Math.PI * 2; const c = turn(sc(P(G('oct', () => new THREE.OctahedronGeometry(0.055, 0)), glowM(['#22e7ff', '#ff5ad1', '#ffe600', '#6dff8a'][i], 1.8)), 1.5, 2.8, 1.5), 'y', 4); c.position.set(Math.sin(a) * 1.0, Math.sin(i * 1.7) * 0.25, Math.cos(a) * 1.0); return turn(grp(0, 1.1, 0, c), 'y', 1.5); })) },
  { n: 'Fireflies' }, { n: 'Ember Glow' }, { n: 'Personal Snowfall' }, { n: 'Static Shock' }, { n: 'Magic Sparkles' },
];
for (const a of AURAS) if (FX_DOTS[a.n]) a.dots = FX_DOTS[a.n];

export const CATS = [
  { key: 'hat', name: 'Hats', items: HATS },
  { key: 'shirt', name: 'Shirts', items: SHIRTS },
  { key: 'shoes', name: 'Shoes', items: SHOES },
  { key: 'gloves', name: 'Gloves', items: GLOVES },
  { key: 'acc', name: 'Accessories', items: ACCS },
  { key: 'back', name: 'Back', items: BACKS },
  { key: 'skin', name: 'Skins', items: SKINS },
  { key: 'trail', name: 'Trails', items: TRAILS },
  { key: 'aura', name: 'Effects', items: AURAS },
  { key: 'gun', name: 'Gun Styles', items: GUN_STYLES },
];
const SLOT = Object.fromEntries(CATS.map((c, i) => [c.key, i]));
export const NO_OUTFIT = '0'.repeat(CATS.length);
// an outfit from anywhere (saved profile, another player, an older version): always a complete valid text
export const cleanOutfit = (code) => encodeOutfit(decodeOutfit(code));
// outfit as an array of item numbers per slot (0 = none, 1.. = items[n-1])

export function decodeOutfit(code) {
  const c = outfitCode(code) || NO_OUTFIT;
  return CATS.map((cat, i) => { const n = parseInt(c[i] || '0', 36); return n <= cat.items.length ? n : 0; });
}
export const encodeOutfit = (arr) => CATS.map((_, i) => (arr[i] | 0).toString(36)).join('');
export function randomOutfit(chance = 0.6) {
  return encodeOutfit(CATS.map((c) => (Math.random() < chance ? 1 + ((Math.random() * c.items.length) | 0) : 0)));
}
const pick = (code, key) => { const i = SLOT[key], n = decodeOutfit(code)[i]; return n ? CATS[i].items[n - 1] : null; };
export const gloveColor = (code) => pick(code, 'gloves')?.c || null;
export const shirtColor = (code) => pick(code, 'shirt')?.c || null;
export const skinMat = (code) => pick(code, 'skin')?.m() || null;
export const gunStyle = (code) => pick(code, 'gun')?.m() || null;
export const trailOf = (code) => pick(code, 'trail');
export const auraOf = (code) => pick(code, 'aura')?.dots || null;

// av needs: partRoots {base, torso, head, leg0, leg1, upper, hand0, hand1}, handPos [Vector3], shoes [Mesh], outfitParts {}, animParts []
export function applyOutfit(av, code) {
  code = cleanOutfit(code);
  if (av.outfit === code) return;
  av.outfit = code;
  const want = decodeOutfit(code);
  CATS.forEach((cat, ci) => {
    const cur = av.outfitParts[ci];
    if (cur && cur.item === want[ci]) return;
    if (cur) { for (const g of cur.groups) g.parent && g.parent.remove(g); av.animParts = av.animParts.filter((o) => !cur.anims.includes(o)); }
    av.outfitParts[ci] = null;
    const n = want[ci];
    if (n && cat.items[n - 1].b) {
      const groups = {}, anims = [];
      for (const m of cat.items[n - 1].b(av)) {
        const p = m.userData.p || 'torso';
        if (!groups[p]) { groups[p] = new THREE.Group(); av.partRoots[p].add(groups[p]); }
        groups[p].add(m);
        m.traverse((o) => { if (o.userData.anim) { anims.push(o); av.animParts.push(o); } });
      }
      av.outfitParts[ci] = { item: n, groups: Object.values(groups), anims };
    } else if (n) av.outfitParts[ci] = { item: n, groups: [], anims: [] };
    if (cat.key === 'back') { // it takes the place of the backpack
      for (const m of av.packMeshes || []) m.visible = !n;
      if (n > 5) for (const g of av.outfitParts[ci].groups) g.position.z = -0.14;
    }
    if (cat.key === 'shoes') for (const s of av.shoes) s.visible = !n;
    if (cat.key === 'gloves') for (const h of av.handMeshes) h.visible = !n;
  });
}
