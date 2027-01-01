// ============================================================
//  STYLES — the moving part of the customization: animated body skins, gun styles,
//  trails you leave while running and effects around you. All of it is only looks.
//  Textures are painted here on small canvases; "live" materials slide or change with time.
// ============================================================
import * as THREE from 'three';

// ---- textures that repeat, painted the same way for everyone (own random numbers)
const tex = {};
function paint(key, draw, size = 128) {
  if (tex[key]) return tex[key];
  const c = document.createElement('canvas'); c.width = c.height = size;
  let s = 11 + key.length * 97 + key.charCodeAt(0) * 13;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  draw(c.getContext('2d', { willReadFrequently: true }), r, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 2;
  return (tex[key] = t);
}
const fill = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, 128, 128); };
// a shape that crosses the edge comes in again on the other side, so the picture tiles
const tile = (x, y, f) => { for (const dx of [-128, 0, 128]) for (const dy of [-128, 0, 128]) f(x + dx, y + dy); };
const blob = (g, c, x, y, r) => { g.fillStyle = c; tile(x, y, (a, b) => { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); }); };
const soft = (g, c, x, y, r) => tile(x, y, (a, b) => { const q = g.createRadialGradient(a, b, 0, a, b, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(a - r, b - r, 2 * r, 2 * r); });
const wavy = (g, c, y, amp, w) => { g.strokeStyle = c; g.lineWidth = w; for (const dy of [-128, 0, 128]) { g.beginPath(); for (let x = -4; x <= 132; x += 4) g.lineTo(x, y + dy + Math.sin((x / 128) * Math.PI * 4) * amp); g.stroke(); } };

const PICS = {
  rainbow: (g) => { const q = g.createLinearGradient(0, 0, 0, 128); for (let i = 0; i <= 12; i++) q.addColorStop(i / 12, `hsl(${i * 30},95%,58%)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); },
  galaxy: (g, r) => { fill(g, '#0b0626'); for (const c of ['rgba(150,60,255,.75)', 'rgba(40,120,255,.7)', 'rgba(255,70,190,.6)', 'rgba(60,220,255,.45)']) soft(g, c, r() * 128, r() * 128, 48); for (let i = 0; i < 70; i++) blob(g, i % 6 ? '#ffffff' : '#ffe9a8', r() * 128, r() * 128, 0.5 + r() * 1.4); },
  lava: (g, r) => { fill(g, '#ff7a12'); for (let i = 0; i < 9; i++) soft(g, 'rgba(255,232,90,.9)', r() * 128, r() * 128, 26); for (let i = 0; i < 26; i++) blob(g, '#2b0f0a', r() * 128, r() * 128, 7 + r() * 9); for (let i = 0; i < 14; i++) blob(g, '#4a1a0e', r() * 128, r() * 128, 3 + r() * 4); },
  ocean: (g, r) => { fill(g, '#0c6fd1'); for (let i = 0; i < 8; i++) wavy(g, i % 2 ? '#39b6ff' : '#0a4fa3', i * 16 + 8, 5, 7); for (let i = 0; i < 4; i++) wavy(g, 'rgba(255,255,255,.75)', i * 32 + 6, 5, 2); for (let i = 0; i < 16; i++) blob(g, 'rgba(210,245,255,.6)', r() * 128, r() * 128, 1 + r() * 2); },
  digital: (g, r) => { fill(g, '#02120a'); g.font = 'bold 12px monospace'; for (let x = 0; x < 11; x++) { const h = r() * 128; for (let k = 0; k < 9; k++) { g.fillStyle = k === 0 ? '#d8ffe6' : `rgba(40,255,120,${1 - k / 9})`; const y = (h - k * 13 + 256) % 128, ch = '0123456789+=<>'[(r() * 14) | 0]; for (const d of [-128, 0, 128]) g.fillText(ch, x * 12, y + d); } } },
  zebra: (g) => { fill(g, '#f7f7f7'); for (let i = 0; i < 6; i++) wavy(g, '#15151a', i * 21.33 + 10, 7, 10); },
  tiger: (g) => { fill(g, '#ff9a1f'); for (let i = 0; i < 5; i++) { wavy(g, '#221205', i * 25.6 + 12, 9, 7); wavy(g, '#fff1d6', i * 25.6 + 22, 9, 2); } },
  disco: (g) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(${((i * 5 + j * 3) % 8) * 45},95%,${(i + j) % 2 ? 62 : 48}%)`; g.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); } },
  slime: (g, r) => { fill(g, '#46d84a'); for (let i = 0; i < 14; i++) soft(g, 'rgba(200,255,120,.8)', r() * 128, r() * 128, 18); for (let i = 0; i < 18; i++) blob(g, 'rgba(20,130,50,.55)', r() * 128, r() * 128, 2 + r() * 6); },
  candy: (g) => { fill(g, '#ffffff'); g.strokeStyle = '#ff3b6b'; g.lineWidth = 16; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(i * 45.25 - 64, 160); g.lineTo(i * 45.25 + 128, -32); g.stroke(); } },
  storm: (g, r) => { fill(g, '#141a3a'); for (let i = 0; i < 5; i++) soft(g, 'rgba(80,110,255,.55)', r() * 128, r() * 128, 40); g.lineJoin = 'round'; for (let i = 0; i < 5; i++) { let x = 12 + i * 25, y = 0; const pts = [[x, 0]]; while (y < 128) { y += 16; pts.push([y >= 128 ? 12 + i * 25 : x + (r() - 0.5) * 22, y]); } for (const [c, w] of [['rgba(120,190,255,.7)', 5], ['#ffffff', 1.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p) => g.lineTo(p[0], p[1])); g.stroke(); } } },
  ice: (g, r) => { fill(g, '#a9e4ff'); for (let i = 0; i < 26; i++) { const x = r() * 128, y = r() * 128, a = 8 + r() * 18, k = r(); g.fillStyle = k > 0.5 ? 'rgba(255,255,255,.65)' : 'rgba(70,160,230,.45)'; tile(x, y, (p, q) => { g.beginPath(); g.moveTo(p, q - a); g.lineTo(p + a * 0.6, q + a * 0.3); g.lineTo(p - a * 0.5, q + a * 0.6); g.fill(); }); } },
  grid: (g) => { fill(g, '#0a0620'); g.fillStyle = '#ff2bd6'; for (let i = 0; i < 128; i += 32) { g.fillRect(i, 0, 3, 128); g.fillStyle = '#22e7ff'; g.fillRect(0, i, 128, 3); g.fillStyle = '#ff2bd6'; } },
  circuit: (g, r) => { fill(g, '#06281c'); g.strokeStyle = '#3dffa0'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const y = 6 + i * 10.6; let x = 0; g.beginPath(); g.moveTo(0, y); x = 20 + r() * 40; g.lineTo(x, y); g.lineTo(x + 5, y + 5); g.lineTo(100, y + 5); g.lineTo(105, y); g.lineTo(128, y); g.stroke(); blob(g, '#d8fff0', x, y, 2.6); } },
  camoPink: (g, r) => { fill(g, '#ff8fc4'); for (let i = 0; i < 40; i++) blob(g, ['#ffd0e6', '#d63f8c', '#a82a6d'][i % 3], r() * 128, r() * 128, 5 + r() * 11); },
  camoSand: (g, r) => { fill(g, '#cdb07a'); for (let i = 0; i < 40; i++) blob(g, ['#e6d3a6', '#9a7d4a', '#7d6238'][i % 3], r() * 128, r() * 128, 5 + r() * 11); },
  carbon: (g) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = (i + j) % 2 ? '#1a1c21' : '#33373f'; g.fillRect(i * 8, j * 8, 8, 8); } },
  dots: (g) => { fill(g, '#3b82f6'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) blob(g, '#ffe600', 16 + i * 32, 16 + j * 32, 8); },
  pixel: (g, r) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.fillStyle = ['#ff4d6d', '#ff9f1c', '#ffe600', '#4ade80', '#22d3ee', '#a855f7'][(r() * 6) | 0]; g.fillRect(i * 8, j * 8, 8, 8); } },
};

// ---- materials. sp = how the picture slides per second [across, up]; tick = anything else that changes
const mats = {}, moving = [];
function live(key, { pic, color = '#ffffff', glow = 0.25, rough = 0.5, metal = 0, sp = null, rep = 1, tick = null, ...rest }) {
  if (mats[key]) return mats[key];
  let map = null;
  if (pic) { map = paint(pic, PICS[pic]); if (sp || rep !== 1) { map = map.clone(); map.needsUpdate = true; map.repeat.set(rep, rep); } }
  const m = new THREE.MeshStandardMaterial({ color, map, roughness: rough, metalness: metal, emissive: pic ? '#ffffff' : color, emissiveMap: map, emissiveIntensity: glow, ...rest });
  if (sp || tick) moving.push((t) => { if (sp) map.offset.set((t * sp[0]) % 1, (t * sp[1]) % 1); if (tick) tick(m, t); });
  return (mats[key] = m);
}
let ticked = -1;
export function tickStyles(t) { if (t !== ticked) { ticked = t; for (const f of moving) f(t); } }

// ---------------------------------------------------------------- BODY SKINS (body, arms, legs, head; c = a colour that stands for it)
export const SKINS = [
  { n: 'Rainbow Flow', c: '#ff4d9d', m: () => live('s.rainbow', { pic: 'rainbow', sp: [0, 0.35], glow: 0.35 }) },
  { n: 'Galaxy Skin', c: '#6d3bff', m: () => live('s.galaxy', { pic: 'galaxy', sp: [0.04, 0.06], glow: 0.7, rough: 0.35 }) },
  { n: 'Living Lava', c: '#ff7a12', m: () => live('s.lava', { pic: 'lava', sp: [0.02, -0.09], glow: 0.75, rough: 0.7 }) },
  { n: 'Ocean Waves', c: '#0c8fe8', m: () => live('s.ocean', { pic: 'ocean', sp: [0.18, 0.05], glow: 0.3, rough: 0.2 }) },
  { n: 'Digital Rain', c: '#1fd86a', m: () => live('s.digital', { pic: 'digital', sp: [0, 0.28], glow: 0.9 }) },
  { n: 'Disco Fever', c: '#ff5ad1', m: () => live('s.disco', { pic: 'disco', glow: 0.6, rough: 0.2, metal: 0.4, tick: (m, t) => { m.map.offset.x = (Math.floor(t * 4) / 8) % 1; m.emissiveIntensity = 0.45 + 0.35 * Math.sin(t * 8); } }) },
  { n: 'Thunderstorm', c: '#4b6bff', m: () => live('s.storm', { pic: 'storm', sp: [0.03, 0.5], glow: 0.6, tick: (m, t) => { m.emissiveIntensity = Math.sin(t * 13) * Math.sin(t * 4.7) > 0.55 ? 1.6 : 0.5; } }) },
  { n: 'Candy Swirl', c: '#ff5c86', m: () => live('s.candy', { pic: 'candy', sp: [0.12, 0.12], glow: 0.18, rough: 0.25 }) },
  { n: 'Wobbly Slime', c: '#46d84a', m: () => live('s.slime', { pic: 'slime', sp: [0.03, -0.05], glow: 0.35, rough: 0.08, transparent: true, opacity: 0.86 }) },
  { n: 'Friendly Ghost', c: '#dff4ff', m: () => live('s.ghost', { color: '#dff4ff', glow: 0.5, rough: 0.2, transparent: true, opacity: 0.5, depthWrite: true, tick: (m, t) => { m.opacity = 0.42 + 0.2 * Math.sin(t * 2.2); } }) },
  { n: 'Colour Shifter', c: '#ffb300', m: () => live('s.shift', { color: '#ffffff', glow: 0.4, rough: 0.3, tick: (m, t) => { m.color.setHSL((t * 0.12) % 1, 0.9, 0.55); m.emissive.copy(m.color); } }) },
  { n: 'Ice Crystal', c: '#9fe0ff', m: () => live('s.ice', { pic: 'ice', glow: 0.3, rough: 0.05, metal: 0.25 }) },
  { n: 'Neon Grid Suit', c: '#ff2bd6', m: () => live('s.grid', { pic: 'grid', sp: [0, 0.2], glow: 1.1 }) },
  { n: 'Solid Gold', c: '#e0a93a', m: () => live('s.gold', { color: '#e8b03c', glow: 0.12, rough: 0.22, metal: 1 }) },
  { n: 'Mirror Chrome', c: '#cfd6de', m: () => live('s.chrome', { color: '#e6ecf2', glow: 0.05, rough: 0.04, metal: 1 }) },
  { n: 'Zebra Stripes', c: '#e8e8e8', m: () => live('s.zebra', { pic: 'zebra', glow: 0.12, rough: 0.8 }) },
  { n: 'Tiger Stripes', c: '#ff9a1f', m: () => live('s.tiger', { pic: 'tiger', glow: 0.12, rough: 0.8 }) },
];

// ---------------------------------------------------------------- GUN STYLES: [main, second, metal parts]
const plain = (key, color, o = {}) => live('g.' + key, { color, glow: 0.06, rough: 0.35, ...o });
export const GUN_STYLES = [
  { n: 'Gold Plated', m: () => [plain('gold', '#e8b03c', { metal: 1, rough: 0.22 }), plain('goldDark', '#8a6420', { metal: 1, rough: 0.35 }), plain('gold2', '#ffd97a', { metal: 1, rough: 0.18 })] },
  { n: 'Rainbow Wave', m: () => [live('g.rainbow', { pic: 'rainbow', sp: [0, 0.4], glow: 0.35 }), plain('white', '#f4f4f8'), live('g.rainbow', {})] },
  { n: 'Galaxy Blaster', m: () => [live('g.galaxy', { pic: 'galaxy', sp: [0.05, 0.05], glow: 0.8, rough: 0.3 }), plain('violet', '#2a145e'), plain('violet2', '#b06bff', { metal: 0.8 })] },
  { n: 'Lava Flow', m: () => [live('g.lava', { pic: 'lava', sp: [0.05, -0.1], glow: 0.9 }), plain('rock', '#2b1a16', { rough: 0.9 }), plain('ember', '#ff6a1a', { glow: 0.9 })] },
  { n: 'Neon Pulse', m: () => [live('g.grid', { pic: 'grid', sp: [0.3, 0], glow: 1.2 }), plain('black', '#0b0b12'), live('g.neon', { color: '#22e7ff', glow: 1, tick: (m, t) => { m.emissiveIntensity = 0.7 + 0.6 * Math.sin(t * 6); } })] },
  { n: 'Living Circuit', m: () => [live('g.circuit', { pic: 'circuit', sp: [0.25, 0], glow: 0.9 }), plain('green', '#0a3a28'), plain('copper', '#d98a4a', { metal: 1 })] },
  { n: 'Frozen', m: () => [live('g.ice', { pic: 'ice', glow: 0.35, rough: 0.05 }), plain('ice2', '#3f8fcf', { rough: 0.15 }), plain('ice3', '#e8f8ff', { rough: 0.05, metal: 0.3 })] },
  { n: 'Candy Cane', m: () => [live('g.candy', { pic: 'candy', glow: 0.15, rough: 0.25 }), plain('mint', '#7ef0c0'), plain('red', '#ff3b6b')] },
  { n: 'Toy Blaster', m: () => [plain('toyO', '#ff7a1a'), plain('toyB', '#1f7dff'), plain('toyY', '#ffe600')] },
  { n: 'Pink Camo', m: () => [live('g.pink', { pic: 'camoPink', glow: 0.08, rough: 0.7 }), plain('pink2', '#7d1f52'), plain('pink3', '#ffd0e6')] },
  { n: 'Desert Camo', m: () => [live('g.sand', { pic: 'camoSand', glow: 0.05, rough: 0.8 }), plain('sand2', '#6b5430'), plain('sand3', '#d9c08a')] },
  { n: 'Carbon Fibre', m: () => [live('g.carbon', { pic: 'carbon', rep: 2, glow: 0.04, rough: 0.25, metal: 0.3 }), plain('black', '#0b0b12'), plain('redTrim', '#ff2840', { glow: 0.5 })] },
  { n: 'Mirror Finish', m: () => [plain('chrome', '#eef3f8', { metal: 1, rough: 0.05 }), plain('grey', '#3a3f48'), plain('chrome2', '#b9c4d0', { metal: 1, rough: 0.12 })] },
  { n: 'Polka Dots', m: () => [live('g.dots', { pic: 'dots', glow: 0.12 }), plain('dotY', '#ffe600'), plain('white', '#f4f4f8')] },
  { n: 'Pixel Party', m: () => [live('g.pixel', { pic: 'pixel', glow: 0.35, tick: (m, t) => { m.map.offset.set((Math.floor(t * 3) * 5 / 16) % 1, (Math.floor(t * 3) * 3 / 16) % 1); } }), plain('black', '#0b0b12'), plain('white', '#f4f4f8')] },
];

// ---------------------------------------------------------------- TRAILS (while you run) and EFFECTS (always)
// e(P, p, t): one step of particles. P.glow / P.smoke = the game's particle clouds, p = the feet, t = seconds
const R = (a, b) => a + Math.random() * (b - a);
const hue = new THREE.Color();
const rgb = (h, k = 2, s = 1, l = 0.55) => { hue.setHSL(((h % 1) + 1) % 1, s, l); return [hue.r * k, hue.g * k, hue.b * k]; };
const dot = (P, p, dx, y, dz, v, c, size, life, grav = 0, end = 0, alpha = 1) => P.glow.spawn(p.x + dx, p.y + y, p.z + dz, v[0], v[1], v[2], c[0], c[1], c[2], size * 2, life * 1.25, grav, 0.6, end * 2, alpha);
const TWO = Math.PI * 2;
export const TRAILS = [
  { n: 'Rainbow Trail', rate: 40, e: (P, p, t) => { for (let i = 0; i < 6; i++) dot(P, p, 0, 0.25 + i * 0.2, 0, [0, 0, 0], rgb(i / 6, 1.6), 0.22, 0.7); } },
  { n: 'Stardust', rate: 26, e: (P, p) => dot(P, p, R(-0.4, 0.4), R(0.1, 1.6), R(-0.4, 0.4), [R(-0.3, 0.3), R(-0.2, 0.3), R(-0.3, 0.3)], Math.random() < 0.3 ? [3, 2.6, 1.2] : [2, 2.2, 3], R(0.06, 0.2), R(0.6, 1.3)) },
  { n: 'Fire Steps', rate: 34, e: (P, p) => dot(P, p, R(-0.25, 0.25), R(0, 0.2), R(-0.25, 0.25), [R(-0.4, 0.4), R(0.8, 2.4), R(-0.4, 0.4)], [3, R(0.7, 1.5), 0.2], R(0.2, 0.42), R(0.3, 0.6), -1) },
  { n: 'Bubble Stream', rate: 14, e: (P, p) => dot(P, p, R(-0.4, 0.4), R(0.2, 1.2), R(-0.4, 0.4), [R(-0.4, 0.4), R(0.6, 1.4), R(-0.4, 0.4)], [0.5, 1.3, 2], R(0.12, 0.3), R(0.8, 1.5), -0.4, 0.3, 0.7) },
  { n: 'Snowfall Trail', rate: 24, e: (P, p) => dot(P, p, R(-0.5, 0.5), R(0.8, 2), R(-0.5, 0.5), [R(-0.3, 0.3), R(-0.9, -0.3), R(-0.3, 0.3)], [1.9, 2.3, 2.8], R(0.06, 0.13), R(0.8, 1.5), 0.3, 0.05) },
  { n: 'Electric Dash', rate: 40, e: (P, p) => { const a = R(0, TWO); for (let i = 0; i < 3; i++) dot(P, p, Math.cos(a + i * 0.2) * R(0.2, 0.6), R(0, 1.5), Math.sin(a + i * 0.2) * R(0.2, 0.6), [R(-2, 2), R(-2, 2), R(-2, 2)], [1, 2.2, 3.4], R(0.05, 0.12), R(0.1, 0.25)); } },
  { n: 'Confetti Trail', rate: 22, e: (P, p) => dot(P, p, R(-0.3, 0.3), R(0.8, 1.8), R(-0.3, 0.3), [R(-1.5, 1.5), R(1, 3), R(-1.5, 1.5)], rgb(Math.random(), 2.4), R(0.1, 0.18), R(0.7, 1.3), 6, 0.08) },
  { n: 'Gold Dust', rate: 30, e: (P, p) => dot(P, p, R(-0.35, 0.35), R(0, 1.3), R(-0.35, 0.35), [R(-0.3, 0.3), R(-0.3, 0.4), R(-0.3, 0.3)], [3, 2.1, 0.6], R(0.05, 0.16), R(0.5, 1.1), 0.8) },
  { n: 'Toxic Slime Trail', rate: 22, e: (P, p) => dot(P, p, R(-0.3, 0.3), 0.08, R(-0.3, 0.3), [0, R(0, 0.5), 0], [0.6, 2.4, 0.4], R(0.2, 0.4), R(0.9, 1.6), 0, 0.5, 0.7) },
  { n: 'Shadow Smoke', rate: 18, e: (P, p) => P.smoke.spawn(p.x + R(-0.2, 0.2), p.y + R(0.1, 1.2), p.z + R(-0.2, 0.2), R(-0.3, 0.3), R(0.2, 0.7), R(-0.3, 0.3), 0.07, 0.04, 0.12, R(0.4, 0.7), R(0.6, 1.1), 0, 0.5, 1.2, 0.7) },
  { n: 'Comet Tail', rate: 60, e: (P, p, t) => { dot(P, p, 0, 1, 0, [R(-0.2, 0.2), R(-0.2, 0.2), R(-0.2, 0.2)], [2.6, 2.8, 3.4], 0.5, 0.35); dot(P, p, R(-0.2, 0.2), R(0.8, 1.2), R(-0.2, 0.2), [R(-0.5, 0.5), R(-0.5, 0.5), R(-0.5, 0.5)], [0.4, 0.9, 3], R(0.15, 0.3), 0.8); } },
  { n: 'Double Helix', rate: 55, e: (P, p, t) => { for (const s of [0, Math.PI]) dot(P, p, Math.cos(t * 9 + s) * 0.45, 0.95 + Math.sin(t * 9 + s) * 0.55, Math.sin(t * 9 + s) * 0.45, [0, 0, 0], s ? [3, 0.5, 2.2] : [0.4, 2.2, 3], 0.17, 0.8); } },
];

// effects that are particles (the ones with models are in cosmetics.js); b = models on the body
export const FX_DOTS = {
  'Fireflies': { rate: 7, e: (P, p) => { const a = R(0, TWO), r = R(0.6, 1.2); dot(P, p, Math.cos(a) * r, R(0.3, 2), Math.sin(a) * r, [R(-0.5, 0.5), R(-0.3, 0.5), R(-0.5, 0.5)], [1.8, 2.8, 0.5], R(0.07, 0.13), R(0.9, 1.7)); } },
  'Ember Glow': { rate: 14, e: (P, p) => { const a = R(0, TWO); dot(P, p, Math.cos(a) * 0.55, R(0, 0.5), Math.sin(a) * 0.55, [0, R(0.8, 1.8), 0], [3, R(0.6, 1.3), 0.15], R(0.07, 0.16), R(0.6, 1.2), -0.5); } },
  'Personal Snowfall': { rate: 16, e: (P, p) => { const a = R(0, TWO), r = R(0, 0.9); dot(P, p, Math.cos(a) * r, 2.7, Math.sin(a) * r, [R(-0.15, 0.15), R(-1.3, -0.8), R(-0.15, 0.15)], [2, 2.4, 2.8], R(0.05, 0.1), 2, 0, 0.05); } },
  'Static Shock': { rate: 16, e: (P, p) => { const a = R(0, TWO), y = R(0.2, 2); for (let i = 0; i < 4; i++) dot(P, p, Math.cos(a) * 0.65 + R(-0.12, 0.12), y + i * 0.08, Math.sin(a) * 0.65 + R(-0.12, 0.12), [0, 0, 0], [1.2, 2.2, 3.4], 0.07, 0.12); } },
  'Magic Sparkles': { rate: 18, e: (P, p, t) => { const a = t * 3, y = (t * 0.7) % 2.1; dot(P, p, Math.cos(a) * 0.8, y, Math.sin(a) * 0.8, [0, 0, 0], rgb(t * 0.2, 2.2), 0.14, 0.9); } },
};
