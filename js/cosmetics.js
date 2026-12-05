// ============================================================
//  COSMETICS — hats, shirts, shoes, gloves and accessories.
//  Picked in the CUSTOMIZATION menu, saved on the device and sent to
//  everyone as one number: 4 bits per slot (0 = nothing).
// ============================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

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
  draw(c.getContext('2d'));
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
];

export const CATS = [
  { key: 'hat', name: 'Hats', items: HATS },
  { key: 'shirt', name: 'Shirts', items: SHIRTS },
  { key: 'shoes', name: 'Shoes', items: SHOES },
  { key: 'gloves', name: 'Gloves', items: GLOVES },
  { key: 'acc', name: 'Accessories', items: ACCS },
];
// outfit = array of item numbers per slot (0 = none, 1.. = items[n-1])
export const decodeOutfit = (code) => CATS.map((_, i) => Math.min((code >> (i * 4)) & 15, CATS[i].items.length));
export const encodeOutfit = (arr) => arr.reduce((c, v, i) => c | ((v & 15) << (i * 4)), 0);
export function randomOutfit(chance = 0.6) {
  return encodeOutfit(CATS.map((c) => (Math.random() < chance ? 1 + ((Math.random() * c.items.length) | 0) : 0)));
}
export const gloveColor = (code) => { const g = decodeOutfit(code)[3]; return g ? GLOVES[g - 1].c : null; };
export const shirtColor = (code) => { const s = decodeOutfit(code)[1]; return s ? SHIRTS[s - 1].c : null; };

// av needs: partRoots {torso, head, leg0, leg1, upper, hand0, hand1}, handPos [Vector3], shoes [Mesh], outfitParts {}, animParts []
export function applyOutfit(av, code) {
  code = code | 0;
  if (av.outfit === code) return;
  av.outfit = code;
  const want = decodeOutfit(code);
  CATS.forEach((cat, ci) => {
    const cur = av.outfitParts[ci];
    if (cur && cur.item === want[ci]) return;
    if (cur) { for (const g of cur.groups) g.parent && g.parent.remove(g); av.animParts = av.animParts.filter((o) => !cur.anims.includes(o)); }
    av.outfitParts[ci] = null;
    const n = want[ci];
    if (n) {
      const groups = {}, anims = [];
      for (const m of cat.items[n - 1].b(av)) {
        const p = m.userData.p || 'torso';
        if (!groups[p]) { groups[p] = new THREE.Group(); av.partRoots[p].add(groups[p]); }
        groups[p].add(m);
        m.traverse((o) => { if (o.userData.anim) { anims.push(o); av.animParts.push(o); } });
      }
      av.outfitParts[ci] = { item: n, groups: Object.values(groups), anims };
    }
    if (cat.key === 'shoes') for (const s of av.shoes) s.visible = !n;
    if (cat.key === 'gloves') for (const h of av.handMeshes) h.visible = !n;
  });
}
