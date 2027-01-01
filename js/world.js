// ============================================================
//  WORLD — procedural skyscraper rooftop city + AABB collision
//  Same seed on every client => identical map for everyone.
// ============================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { t as text, fitFont, setDir } from './i18n.js';

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// The big city textures take about a second to paint. In the Arena build the 3D view is first drawn after the page has
// loaded (warmUp in main.js), so they are painted then, one after another, and the menu is there sooner. Same pixels.
const PAINT_LATER = typeof __ARENA__ !== 'undefined' && __ARENA__ === true && globalThis.IUArenaRecording !== true;
const jobs = [];
const paint = (fn) => { if (PAINT_LATER) jobs.push(fn); else fn(); };
export async function paintTextures() {
  while (jobs.length) { jobs.shift()(); await new Promise((r) => setTimeout(r, 0)); }
}

const STYLES = [
  { base: '#8a95a6', slab: '#59616e', glassA: '#b4d6f5', glassB: '#2f5b8f', lit: 0.12, lights: ['#ffe7b0', '#fff4d6'], pad: 5, padTop: 6 },
  { base: '#c2ae93', slab: '#85725c', glassA: '#a3c3e0', glassB: '#33475e', lit: 0.1, lights: ['#ffe7b0', '#fff4d6'], pad: 8, padTop: 8 },
  { base: '#76979a', slab: '#45605f', glassA: '#b0eeea', glassB: '#1f5f66', lit: 0.12, lights: ['#e8fff8', '#fff4d6'], pad: 3, padTop: 4 },
  { base: '#a8644d', slab: '#683f31', glassA: '#b8d2ea', glassB: '#2c3c50', lit: 0.1, lights: ['#ffe7b0', '#fff4d6'], pad: 6, padTop: 7 },
];

// tileable value noise (period = n cells) for procedural surface detail
function makeNoise(seed, n) {
  const r = mulberry32(seed), grid = new Float32Array(n * n).map(() => r());
  const sm = (t) => t * t * (3 - 2 * t);
  return (u, v) => {
    const gx = u * n, gy = v * n, x0 = Math.floor(gx), y0 = Math.floor(gy), tx = sm(gx - x0), ty = sm(gy - y0);
    const at = (i, j) => grid[((i % n) + n) % n + (((j % n) + n) % n) * n];
    const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    return a + (b - a) * tx + (c + (d - c) * tx - a - (b - a) * tx) * ty;
  };
}
// the same noise for every pixel (x, y) of an S*S texture: what depends only on the column or the row is worked out once
function pixelNoise(seed, n, S) {
  const r = mulberry32(seed), grid = new Float32Array(n * n).map(() => r());
  const i0 = new Int32Array(S), i1 = new Int32Array(S), t = new Float64Array(S);
  for (let x = 0; x < S; x++) { const gx = x / S * n, x0 = Math.floor(gx), f = gx - x0; i0[x] = x0 % n; i1[x] = (x0 + 1) % n; t[x] = f * f * (3 - 2 * f); }
  return (x, y) => {
    const l = i0[x], m = i1[x], p = i0[y] * n, q = i1[y] * n, tx = t[x], a = grid[l + p], b = grid[m + p], c = grid[l + q], d = grid[m + q];
    return a + (b - a) * tx + (c + (d - c) * tx - a - (b - a) * tx) * t[y];
  };
}
// height field (Float32Array S*S, 0..1) -> tangent-space normal map texture (wraps at edges)
function normalTex(h, S, strength, c = makeCanvas(S, S)) {
  const g = c.getContext('2d', { willReadFrequently: true }), img = g.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) {
    const yu = ((y - 1 + S) % S) * S, yd = ((y + 1) % S) * S, yc = y * S;
    for (let x = 0; x < S; x++) {
      const xl = x ? x - 1 : S - 1, xr = x + 1 < S ? x + 1 : 0;
      const dx = (h[yc + xr] - h[yc + xl]) * strength, dy = (h[yd + x] - h[yu + x]) * strength;
      const l = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (yc + x) * 4;
      d[i] = (-dx * l * 0.5 + 0.5) * 255; d[i + 1] = (dy * l * 0.5 + 0.5) * 255; d[i + 2] = (l * 0.5 + 0.5) * 255; d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return tex(c, false);
}
// rasterize a rect into a height field
function hRect(h, S, x, y, w, hh, v) {
  const x0 = Math.max(0, Math.round(x)), y0 = Math.max(0, Math.round(y)), x1 = Math.min(S, Math.round(x + w)), y1 = Math.min(S, Math.round(y + hh));
  for (let j = y0; j < y1; j++) h.fill(v, j * S + x0, j * S + x1);
}

function facadeTextures(seed, st, S = 1024) {
  const mc = makeCanvas(S, S), ec = makeCanvas(S, S), oc = makeCanvas(S, S), nc = makeCanvas(S, S);
  paint(() => paintFacade(seed, st, S, mc, ec, oc, nc));
  return { map: tex(mc), emissive: tex(ec), orm: tex(oc, false), normal: tex(nc, false) };
}
function paintFacade(seed, st, S, mc, ec, oc, nc) {
  const r = mulberry32(seed);
  const C = 16, cell = S / C, k = S / 512;
  const pad = st.pad * k, padTop = st.padTop * k, bot = 6 * k, fr = 1.5 * k;
  const g = mc.getContext('2d', { willReadFrequently: true }), e = ec.getContext('2d', { willReadFrequently: true }), o = oc.getContext('2d', { willReadFrequently: true });
  const h = new Float32Array(S * S).fill(0.6);
  o.fillStyle = 'rgb(255,215,15)'; o.fillRect(0, 0, S, S); // G = roughness, B = metalness
  g.fillStyle = st.base; g.fillRect(0, 0, S, S);
  // weathered wall: blotches + fine grain + rain streaks
  const nz = pixelNoise(seed * 7 + 1, 16, S), nf = pixelNoise(seed * 7 + 2, 128, S);
  {
    const img = g.getImageData(0, 0, S, S), d = img.data;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const fine = nf(x, y), n = nz(x, y) * 0.7 + fine * 0.3, f = 0.86 + n * 0.24 + (Math.random() - 0.5) * 0.05;
      const i = (y * S + x) * 4; d[i] *= f; d[i + 1] *= f; d[i + 2] *= f;
      h[y * S + x] = 0.58 + fine * 0.04;
    }
    g.putImageData(img, 0, 0);
  }
  e.fillStyle = '#000'; e.fillRect(0, 0, S, S);
  for (let y = 0; y < C; y++) {
    const rowLit = r() < 0.15 ? 0.85 : st.lit; // some fully-lit office floors
    for (let x = 0; x < C; x++) {
      const wx = x * cell + pad, wy = y * cell + padTop, ww = cell - pad * 2, wh = cell - padTop - bot;
      // frame (raised) and recessed glass
      g.fillStyle = st.slab; g.fillRect(wx - fr, wy - fr, ww + fr * 2, wh + fr * 2);
      hRect(h, S, wx - fr, wy - fr, ww + fr * 2, wh + fr * 2, 0.75);
      // Glass. Reflections come from the real sky (env map), so the colour here is only the
      // coating tint, or the room behind it. Each pane is tilted a tiny bit, like real glass,
      // so neighbouring panes reflect slightly different parts of the sky.
      const see = r() < 0.32; // see-through pane: you look into the room
      if (see) {
        g.fillStyle = '#20252b'; g.fillRect(wx, wy, ww, wh); // dim room
        g.fillStyle = 'rgba(190,195,200,0.35)'; g.fillRect(wx, wy, ww, wh * 0.12); // ceiling light panels
        g.fillStyle = 'rgba(120,118,112,0.35)'; g.fillRect(wx, wy + wh * 0.25, ww, wh * 0.45); // back wall
        if (r() < 0.6) { g.fillStyle = 'rgba(40,38,36,0.8)'; g.fillRect(wx + ww * r() * 0.5, wy + wh * 0.62, ww * (0.3 + r() * 0.3), wh * 0.38); } // furniture
        if (r() < 0.35) { // blinds, partly down
          const bh = wh * (0.15 + r() * 0.7);
          g.fillStyle = r() < 0.5 ? 'rgba(150,147,138,0.9)' : 'rgba(138,144,150,0.9)'; g.fillRect(wx, wy, ww, bh);
          g.fillStyle = 'rgba(0,0,0,0.18)'; for (let yy = wy + 2 * k; yy < wy + bh; yy += 2.5 * k) g.fillRect(wx, yy, ww, 0.7 * k);
        }
      } else {
        g.fillStyle = st.glassB; g.fillRect(wx, wy, ww, wh);
        g.globalAlpha = 0.45; g.fillStyle = st.glassA; g.fillRect(wx, wy, ww, wh); g.globalAlpha = 0.3; g.fillStyle = '#7c838b'; g.fillRect(wx, wy, ww, wh); g.globalAlpha = 1;
        const b = (r() - 0.5) * 0.16; g.fillStyle = b > 0 ? `rgba(255,255,255,${b})` : `rgba(0,0,0,${-b})`; g.fillRect(wx, wy, ww, wh);
      }
      { // slightly warped pane -> height slope
        const ax = (r() - 0.5) * 0.004, ay = (r() - 0.5) * 0.004;
        const x0 = Math.round(wx), y0 = Math.round(wy), x1 = Math.round(wx + ww), y1 = Math.round(wy + wh);
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) h[j * S + i] = 0.15 + (i - x0) * ax + (j - y0) * ay;
      }
      // grime along the bottom of the glass
      { const gg = g.createLinearGradient(0, wy + wh * 0.7, 0, wy + wh); gg.addColorStop(0, 'rgba(60,55,50,0)'); gg.addColorStop(1, 'rgba(60,55,50,0.25)'); g.fillStyle = gg; g.fillRect(wx, wy + wh * 0.7, ww, wh * 0.3); }
      // mullion in the middle + sill
      g.fillStyle = st.slab; g.fillRect(wx + ww / 2 - k, wy, 2 * k, wh);
      hRect(h, S, wx + ww / 2 - k, wy, 2 * k, wh, 0.7);
      hRect(h, S, wx - fr * 2, wy + wh + fr, ww + fr * 4, 2 * k, 0.85);
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(wx - fr * 2, wy + wh + fr, ww + fr * 4, k);
      o.fillStyle = see ? `rgb(255,${(8 + r() * 14) | 0},${(70 + r() * 40) | 0})` : `rgb(255,${(6 + r() * 26) | 0},${(185 + r() * 50) | 0})`; o.fillRect(wx, wy, ww, wh);
      { const gg = o.createLinearGradient(0, wy + wh * 0.7, 0, wy + wh); gg.addColorStop(0, 'rgba(255,40,0,0)'); gg.addColorStop(1, 'rgba(255,90,0,0.5)'); o.fillStyle = gg; o.fillRect(wx, wy + wh * 0.7, ww, wh * 0.3); }
      o.fillStyle = 'rgb(255,140,200)'; o.fillRect(wx + ww / 2 - k, wy, 2 * k, wh);
      // dirt streak under the sill
      if (r() < 0.5) {
        const sg = g.createLinearGradient(0, wy + wh, 0, wy + wh + cell * 0.6);
        sg.addColorStop(0, 'rgba(30,28,26,0.22)'); sg.addColorStop(1, 'rgba(30,28,26,0)');
        g.fillStyle = sg; g.fillRect(wx + r() * ww * 0.7, wy + wh + fr * 2, ww * (0.15 + r() * 0.25), cell * 0.6);
      }
      if (r() < rowLit) {
        const col = st.lights[(r() * st.lights.length) | 0];
        const kk = 0.35 + r() * 0.65;
        e.globalAlpha = kk; e.fillStyle = col; e.fillRect(wx, wy, ww, wh);
        if (r() < 0.35) { e.globalAlpha = 0.7; e.fillStyle = '#000'; e.fillRect(wx, wy, ww, wh * (0.2 + r() * 0.5)); }
        if (r() < 0.2) { e.globalAlpha = 0.6; e.fillStyle = '#000'; e.fillRect(wx + ww * 0.2, wy + wh * 0.4, ww * 0.25, wh * 0.6); } // silhouette
        e.globalAlpha = 1;
        e.fillStyle = '#000'; e.fillRect(wx + ww / 2 - k, wy, 2 * k, wh);
        g.globalAlpha = 0.3; g.fillStyle = col; g.fillRect(wx, wy, ww, wh); g.globalAlpha = 1;
      }
    }
    // floor slab band (raised)
    g.fillStyle = st.slab; g.fillRect(0, y * cell + cell - 5 * k, S, 5 * k);
    g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(0, y * cell + cell - 5 * k, S, k);
    hRect(h, S, 0, y * cell + cell - 5 * k, S, 5 * k, 0.9);
  }
  // pilasters every 4 windows
  g.fillStyle = st.slab; for (let x = 0; x < C; x += 4) { g.fillRect(x * cell, 0, 3 * k, S); hRect(h, S, x * cell, 0, 3 * k, S, 0.95); }
  normalTex(h, S, S / 64, nc);
}

function roofTexture(S = 1024) {
  const c = makeCanvas(S, S), nc = makeCanvas(S, S);
  paint(() => paintRoof(S, c, nc));
  return { map: tex(c), normal: tex(nc, false) };
}
function paintRoof(S, c, nc) {
  // tar / gravel membrane, 8 m per tile
  const g = c.getContext('2d', { willReadFrequently: true }), img = g.createImageData(S, S), d = img.data;
  const h = new Float32Array(S * S);
  const n1 = pixelNoise(77, 6, S), n2 = pixelNoise(78, 48, S), n3 = pixelNoise(79, 256, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const big = n1(x, y), mid = n2(x, y), fine = n3(x, y), grit = Math.random();
    const stone = grit > 0.86 ? (grit - 0.86) * 4 : 0; // pebbles
    let val = 92 + (big - 0.5) * 34 + (mid - 0.5) * 22 + (fine - 0.5) * 26 + stone * 60 - (grit < 0.08 ? 18 : 0);
    const i = (y * S + x) * 4;
    d[i] = val * 0.98; d[i + 1] = val * 0.98; d[i + 2] = val * 1.04; d[i + 3] = 255;
    h[y * S + x] = fine * 0.5 + mid * 0.3 + stone * 0.6;
  }
  g.putImageData(img, 0, 0);
  // water stains
  const r = mulberry32(77);
  for (let i = 0; i < 10; i++) {
    const x = r() * S, y = r() * S, rad = S * (0.04 + r() * 0.14);
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(25,25,30,.32)'); gr.addColorStop(0.7, 'rgba(25,25,30,.12)'); gr.addColorStop(1, 'rgba(25,25,30,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // membrane seams (raised welds)
  const step = S / 4, sw = Math.max(2, S / 256);
  g.fillStyle = 'rgba(30,30,36,.55)';
  for (let i = 0; i < S; i += step) {
    g.fillRect(i, 0, sw, S); g.fillRect(0, i, S, sw);
    for (let j = 0; j < S; j++) for (let t = -sw; t < sw * 2; t++) {
      const a = ((i + t + S) % S), fall = 0.35 * (1 - Math.abs(t - sw / 2) / (sw * 1.5));
      h[j * S + a] += fall; h[a * S + j] += fall;
    }
  }
  normalTex(h, S, S / 160, nc);
}

// plank crate and brushed-metal panel textures for the rooftop props
function crateTexture(S = 256) {
  const c = makeCanvas(S, S), g = c.getContext('2d', { willReadFrequently: true }), h = new Float32Array(S * S).fill(0.5), r = mulberry32(5);
  const nz = makeNoise(6, 64);
  const img = g.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const grain = nz(x / S * 0.25, y / S * 4) * 0.6 + nz(x / S, y / S) * 0.4, f = 0.8 + grain * 0.35;
    const i = (y * S + x) * 4; d[i] = 168 * f; d[i + 1] = 116 * f; d[i + 2] = 63 * f; d[i + 3] = 255;
    h[y * S + x] = 0.5 + grain * 0.1;
  }
  g.putImageData(img, 0, 0);
  const pl = S / 5;
  for (let i = 1; i < 5; i++) { g.fillStyle = 'rgba(40,22,10,.6)'; g.fillRect(0, i * pl - 1, S, 3); hRect(h, S, 0, i * pl - 1, S, 3, 0.2); }
  const b = S * 0.09;
  g.fillStyle = 'rgba(120,78,40,1)';
  for (const [x, y, w, hh] of [[0, 0, S, b], [0, S - b, S, b], [0, 0, b, S], [S - b, 0, b, S]]) { g.fillRect(x, y, w, hh); hRect(h, S, x, y, w, hh, 0.9); }
  g.strokeStyle = 'rgba(40,22,10,.6)'; g.lineWidth = 3; g.strokeRect(b, b, S - b * 2, S - b * 2);
  g.fillStyle = '#3a3a3a';
  for (const [x, y] of [[b / 2, b / 2], [S - b / 2, b / 2], [b / 2, S - b / 2], [S - b / 2, S - b / 2]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  void r;
  return { map: tex(c), normal: normalTex(h, S, 6) };
}
function metalTexture(S = 256) {
  const c = makeCanvas(S, S), g = c.getContext('2d', { willReadFrequently: true }), h = new Float32Array(S * S), img = g.createImageData(S, S), d = img.data;
  const nz = makeNoise(11, 32);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const brush = nz(x / S * 8, y / S * 0.25), f = 0.88 + brush * 0.2 + (Math.random() - 0.5) * 0.06;
    const i = (y * S + x) * 4; d[i] = d[i + 1] = d[i + 2] = 235 * f; d[i + 3] = 255;
    h[y * S + x] = brush * 0.15;
  }
  g.putImageData(img, 0, 0);
  // vent slats
  for (let y = S * 0.2; y < S * 0.8; y += S / 16) { g.fillStyle = 'rgba(20,22,26,.6)'; g.fillRect(S * 0.15, y, S * 0.7, S / 40); hRect(h, S, S * 0.15, y, S * 0.7, S / 40, -0.4); }
  g.strokeStyle = 'rgba(30,30,36,.5)'; g.lineWidth = 3; g.strokeRect(2, 2, S - 4, S - 4);
  return { map: tex(c), normal: normalTex(h, S, 4) };
}

// (drawn again when the language changes, see World.drawTexts)
function drawBillboard(c, text, sub, hue) {
  const g = c.getContext('2d', { willReadFrequently: true });
  setDir(g, text + sub);
  if (!NIGHT) {
    // daytime: a printed poster, no glow
    const gr = g.createLinearGradient(0, 0, 0, 224);
    gr.addColorStop(0, `hsl(${hue},42%,46%)`); gr.addColorStop(1, `hsl(${hue},40%,34%)`);
    g.fillStyle = gr; g.fillRect(0, 0, 512, 224);
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, 0, 512, 90);
    g.strokeStyle = '#e9e6df'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 214);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    fitFont(g, text, 76, 470); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillText(text, 259, 99);
    g.fillStyle = '#f7f4ec'; g.fillText(text, 256, 96);
    fitFont(g, sub, 32, 470, false); g.fillStyle = `hsl(${hue + 30},35%,88%)`; g.fillText(sub, 256, 168);
    return;
  }
  const gr = g.createLinearGradient(0, 0, 512, 224);
  gr.addColorStop(0, `hsl(${hue},90%,18%)`); gr.addColorStop(1, `hsl(${hue + 60},90%,10%)`);
  g.fillStyle = gr; g.fillRect(0, 0, 512, 224);
  g.globalAlpha = 0.25;
  for (let i = 0; i < 12; i++) { g.fillStyle = `hsl(${hue + i * 20},100%,60%)`; g.beginPath(); g.arc((i * 193 + hue * 7) % 512, (i * 97 + hue * 3) % 224, 10 + (i * 37) % 60, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  g.strokeStyle = `hsl(${hue},100%,65%)`; g.lineWidth = 8; g.strokeRect(10, 10, 492, 204);
  fitFont(g, text, 76, 460); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = `hsl(${hue},100%,60%)`; g.shadowBlur = 24; g.fillStyle = '#fff';
  g.fillText(text, 256, 96);
  fitFont(g, sub, 32, 460, false); g.shadowBlur = 10; g.fillStyle = `hsl(${hue + 40},100%,80%)`;
  g.fillText(sub, 256, 168);
  g.shadowBlur = 0;
}

function helipadTexture() {
  const c = makeCanvas(256, 256), g = c.getContext('2d', { willReadFrequently: true });
  g.clearRect(0, 0, 256, 256);
  g.strokeStyle = '#f5d742'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.stroke();
  g.fillStyle = '#f2f2f2'; g.font = 'bold 150px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', 128, 136);
  return tex(c);
}

function cloudTexture() {
  const S = 256, c = makeCanvas(S, S), g = c.getContext('2d', { willReadFrequently: true });
  const img = g.createImageData(S, S);
  const r = mulberry32(9);
  const N = 32, grid = new Float32Array(N * N).map(() => r());
  const smooth = (t) => t * t * (3 - 2 * t);
  const noise = (x, y, f) => {
    const gx = x * f, gy = y * f, x0 = Math.floor(gx), y0 = Math.floor(gy), tx = smooth(gx - x0), ty = smooth(gy - y0);
    const at = (i, j) => grid[((i % N) + N) % N + (((j % N) + N) % N) * N];
    const a = at(x0, y0), b = at(x0 + 1, y0), cc = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
    return (a + (b - a) * tx) + ((cc + (d - cc) * tx) - (a + (b - a) * tx)) * ty;
  };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S;
    let n = 0, amp = 0.55, f = 4;
    for (let o = 0; o < 4; o++) { n += noise(u, v, f) * amp; amp *= 0.5; f *= 2; }
    n = Math.max(0, (n - 0.42) * 2.4);
    const i = (y * S + x) * 4;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
    img.data[i + 3] = Math.min(255, n * 255);
  }
  g.putImageData(img, 0, 0);
  return tex(c);
}

// set UVs so window grid keeps a constant world size on every face
export function boxUV(geo, w, h, d, T, roofT, ou, ov) {
  const uv = geo.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    const [a, b] = dims[f], tt = f === 2 || f === 3 ? roofT : T;
    for (let k = 0; k < 4; k++) {
      const i = f * 4 + k;
      uv.setXY(i, uv.getX(i) * a / tt + ou, uv.getY(i) * b / tt + ov);
    }
  }
}

// split a BoxGeometry (with per-face groups) into side faces and the top face, already placed
export function splitBox(geo, x, y, z, sides, tops) {
  geo.translate(x, y, z);
  const g = geo.toNonIndexed();
  for (const grp of geo.groups) {
    if (grp.materialIndex === 3) continue; // bottom: never visible
    const sub = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'uv']) {
      const a = g.attributes[name];
      sub.setAttribute(name, new THREE.BufferAttribute(a.array.slice(grp.start * a.itemSize, (grp.start + grp.count) * a.itemSize), a.itemSize));
    }
    (grp.materialIndex === 2 ? tops : sides).push(sub);
  }
}

export const NIGHT = false;
export const NEON = ['#00f0ff', '#ff2bd6', '#ff8a00', '#7dff3a', '#9a5bff', '#ffe600'];

export class World {
  constructor(scene, quality = 'high') {
    this.scene = scene;
    this.quality = quality;
    this.boxes = [];
    this.grid = new Map();
    this.CS = 12;
    this.stamp = 0;
    this._q = [];
    this.roofs = [];
    this.towers = [];
    this.killY = 92; // roofs are ~140 high: fall into the clouds and you're out
    this.time = 0;
    this.billboards = []; // { k: text number, hue, bt: texture }
    this.build();
    this.drawTexts();
  }
  // the billboards in the current language
  drawTexts() {
    for (const { k, hue, bt } of this.billboards) { drawBillboard(bt.image, text(`bb.${k}.a`), text(`bb.${k}.b`), hue); bt.needsUpdate = true; }
  }
  texts() { return [...new Set(this.billboards.map((b) => b.k))].sort().map((k) => text(`bb.${k}.a`) + ' ' + text(`bb.${k}.b`)); }

  // ---------- collision ----------
  addCollider(x0, y0, z0, x1, y1, z1) {
    const b = { mn: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], mx: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], s: 0 };
    this.insertCollider(b);
    return b;
  }
  // the grid cells a box touches
  cellsOf(b) {
    const CS = this.CS, out = [];
    for (let ix = Math.floor(b.mn[0] / CS); ix <= Math.floor(b.mx[0] / CS); ix++)
      for (let iz = Math.floor(b.mn[2] / CS); iz <= Math.floor(b.mx[2] / CS); iz++) out.push((ix + 1000) * 4000 + (iz + 1000));
    return out;
  }
  insertCollider(b) {
    this.boxes.push(b);
    for (const k of this.cellsOf(b)) {
      let l = this.grid.get(k);
      if (!l) this.grid.set(k, (l = []));
      l.push(b);
    }
  }
  removeColliders(list) {
    const gone = new Set(list);
    this.boxes = this.boxes.filter((b) => !gone.has(b));
    for (const b of list) for (const k of this.cellsOf(b)) {
      const l = this.grid.get(k);
      if (!l) continue;
      const left = l.filter((x) => !gone.has(x));
      if (left.length) this.grid.set(k, left); else this.grid.delete(k);
    }
  }
  query(x0, z0, x1, z1, out = this._q) {
    this.stamp++;
    out.length = 0;
    const CS = this.CS, s = this.stamp;
    const ix0 = Math.floor(x0 / CS), ix1 = Math.floor(x1 / CS), iz0 = Math.floor(z0 / CS), iz1 = Math.floor(z1 / CS);
    if ((ix1 - ix0) * (iz1 - iz0) > 900) { for (const b of this.boxes) out.push(b); return out; }
    for (let ix = ix0; ix <= ix1; ix++)
      for (let iz = iz0; iz <= iz1; iz++) {
        const l = this.grid.get((ix + 1000) * 4000 + (iz + 1000));
        if (!l) continue;
        for (const b of l) if (b.s !== s) { b.s = s; out.push(b); }
      }
    return out;
  }
  // ray vs boxes. o,d: Vector3 (d normalized). returns {t, n:[x,y,z]} | null
  raycast(o, d, maxT) {
    const ex = o.x + d.x * maxT, ez = o.z + d.z * maxT;
    const list = this.query(Math.min(o.x, ex) - 0.1, Math.min(o.z, ez) - 0.1, Math.max(o.x, ex) + 0.1, Math.max(o.z, ez) + 0.1, []);
    let best = maxT, bn = null;
    const O = [o.x, o.y, o.z], D = [d.x, d.y, d.z];
    for (const b of list) {
      let tmin = 0, tmax = best, ax = -1, sg = 0, ok = true;
      for (let a = 0; a < 3; a++) {
        const oa = O[a], da = D[a], lo = b.mn[a], hi = b.mx[a];
        if (Math.abs(da) < 1e-9) { if (oa < lo || oa > hi) { ok = false; break; } }
        else {
          let t1 = (lo - oa) / da, t2 = (hi - oa) / da, s = -1;
          if (t1 > t2) { const tt = t1; t1 = t2; t2 = tt; s = 1; }
          if (t1 > tmin) { tmin = t1; ax = a; sg = s; }
          if (t2 < tmax) tmax = t2;
          if (tmin > tmax) { ok = false; break; }
        }
      }
      if (!ok) continue;
      if (ax === -1) { // origin inside box
        if (0 < best) { best = 0; bn = [0, 1, 0]; }
        continue;
      }
      if (tmin < best) { best = tmin; bn = [0, 0, 0]; bn[ax] = sg; }
    }
    return bn ? { t: best, n: bn } : null;
  }
  overlap(x0, y0, z0, x1, y1, z1, list) {
    list = list || this.query(x0, z0, x1, z1, []);
    for (const b of list)
      if (x0 < b.mx[0] && x1 > b.mn[0] && y0 < b.mx[1] && y1 > b.mn[1] && z0 < b.mx[2] && z1 > b.mn[2]) return b;
    return null;
  }
  pointInside(x, y, z) {
    const l = this.grid.get((Math.floor(x / this.CS) + 1000) * 4000 + (Math.floor(z / this.CS) + 1000));
    if (!l) return null;
    for (const b of l) if (x > b.mn[0] && x < b.mx[0] && y > b.mn[1] && y < b.mx[1] && z > b.mn[2] && z < b.mx[2]) return b;
    return null;
  }
  groundBelow(x, y, z, maxD = 200) {
    const h = this.raycast(new THREE.Vector3(x, y, z), new THREE.Vector3(0, -1, 0), maxD);
    return h ? y - h.t : -Infinity;
  }
  randomSpawn(r = Math.random) {
    for (let tries = 0; tries < 60; tries++) {
      const R = this.roofs[(r() * this.roofs.length) | 0];
      const x = R.x0 + 2.5 + r() * (R.x1 - R.x0 - 5), z = R.z0 + 2.5 + r() * (R.z1 - R.z0 - 5);
      if (!this.overlap(x - 0.6, R.y + 0.1, z - 0.6, x + 0.6, R.y + 2.2, z + 0.6)) return new THREE.Vector3(x, R.y + 0.05, z);
    }
    const R = this.roofs[0];
    return new THREE.Vector3((R.x0 + R.x1) / 2, R.y + 6, (R.z0 + R.z1) / 2);
  }
  roofAt(x, z) {
    for (const R of this.roofs) if (x >= R.x0 && x <= R.x1 && z >= R.z0 && z <= R.z1) return R;
    return null;
  }

  // ---------- building ----------
  build() {
    const scene = this.scene, r = mulberry32(1337);
    const hi = this.quality !== 'low';
    const facades = STYLES.map((s, i) => facadeTextures(100 + i, s, hi ? 1024 : 512));
    this.sideMats = facades.map((f) => new THREE.MeshStandardMaterial({
      map: f.map, emissiveMap: f.emissive, roughnessMap: f.orm, metalnessMap: f.orm, normalMap: f.normal, normalScale: new THREE.Vector2(1, 1),
      emissive: 0xffffff, emissiveIntensity: NIGHT ? 0.25 : 0.06, roughness: 1, metalness: 1, envMapIntensity: 1.15,
    }));
    const rt = roofTexture(hi ? 1024 : 512);
    const roofMat = new THREE.MeshStandardMaterial({ map: rt.map, normalMap: rt.normal, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.95, metalness: 0.02, envMapIntensity: 0.35 });
    this.roofMat = roofMat;
    const crT = crateTexture(), mt = metalTexture();
    const mats = {
      concrete: new THREE.MeshStandardMaterial({ color: 0x5d606b, roughness: 0.85, metalness: 0.05, map: rt.map, normalMap: rt.normal }),
      metal: new THREE.MeshStandardMaterial({ color: 0x9aa2b0, roughness: 0.38, metalness: 0.85, map: mt.map, normalMap: mt.normal }),
      dark: new THREE.MeshStandardMaterial({ color: 0x23262e, roughness: 0.5, metalness: 0.6 }),
      wood: new THREE.MeshStandardMaterial({ color: 0x9a7a5a, roughness: 0.8, map: crT.map, normalMap: crT.normal }),
      crate: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, map: crT.map, normalMap: crT.normal }),
      solar: new THREE.MeshStandardMaterial({ color: 0x1b2c6b, roughness: 0.15, metalness: 0.9, emissive: 0x0a1440, emissiveIntensity: 0.5 }),
      red: new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 0.2, 0.15), toneMapped: false }),
    };
    this.blinkMat = mats.red;
    // Daytime: the neon trims become muted painted-metal trim. Set NIGHT = true to bring the glowing neon back.
    NEON.forEach((c, i) => {
      mats['neon' + i] = NIGHT
        ? new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.9), toneMapped: false })
        : new THREE.MeshStandardMaterial({ color: new THREE.Color(c).lerp(new THREE.Color(0x5f636b), 0.85), roughness: 0.6, metalness: 0.4 });
    });
    const geos = {};
    const add = (key, geo, x, y, z, ry = 0, rx = 0) => {
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0)), new THREE.Vector3(1, 1, 1));
      const g = geo.clone().applyMatrix4(m);
      // normalize attributes for merge
      if (g.index) { /* keep */ }
      (geos[key] ||= []).push(g);
    };
    const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const cyl = (rt, rb, h, s = 12) => new THREE.CylinderGeometry(rt, rb, h, s);

    const N = 9;
    const BOTTOM = -80, LIFT = 80;
    // every row / column of buildings has its own gap: some are a short hop, some need a running double jump
    const GAPS = [4, 4, 5, 6, 7, 8, 9, 11, 13];
    const lineUp = () => { const a = [0]; for (let k = 1; k < N; k++) a.push(a[k - 1] + 27 + GAPS[(r() * GAPS.length) | 0]); const m = a[N - 1] / 2; return a.map((v) => v - m); };
    const XS = lineUp(), ZS = lineUp();
    // roof heights: from a few metres below the average to tall climbs (crate stairs are added for those)
    const HEIGHTS = [-6, -4, -3, -2, 0, 0, 0, 2, 3, 5, 7, 10, 13];
    const cells = [];
    const sideGeos = STYLES.map(() => []), roofGeos = [];
    this.bounds = { min: Math.min(XS[0], ZS[0]) - 32, max: Math.max(XS[N - 1], ZS[N - 1]) + 32 };
    for (let i = 0; i < N; i++) {
      cells.push([]);
      for (let j = 0; j < N; j++) {
        const cx = XS[i] + (r() - 0.5) * 3, cz = ZS[j] + (r() - 0.5) * 3;
        const w = 21 + r() * 6, d = 21 + r() * 6;
        const center = Math.abs(i - 4) <= 1 && Math.abs(j - 4) <= 1;
        const tall = !center && r() < 0.13;
        const top = LIFT + (tall ? 92 + r() * 70 : 60 + (center ? [-2, 0, 0, 2, 3, 5][(r() * 6) | 0] : HEIGHTS[(r() * HEIGHTS.length) | 0]));
        const style = (r() * STYLES.length) | 0;
        const neon = (r() * NEON.length) | 0;
        cells[i][j] = { cx, cz, w, d, top, tall, i, j, neon };
        // building body
        const h = top - BOTTOM;
        const geo = new THREE.BoxGeometry(w, h, d);
        boxUV(geo, w, h, d, 48, 8, r(), r());
        splitBox(geo, cx, BOTTOM + h / 2, cz, sideGeos[style], roofGeos);
        this.addCollider(cx - w / 2, BOTTOM, cz - d / 2, cx + w / 2, top, cz + d / 2);
        // corner neon strips
        if (r() < 0.45) {
          const len = 26 + r() * 20;
          for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add('neon' + neon, box(0.18, len, 0.18), cx + sx * (w / 2 + 0.05), top - len / 2 - 0.6, cz + sz * (d / 2 + 0.05));
        }
        // horizontal neon bands on face
        if (r() < 0.35) {
          const y = top - 6 - r() * 15;
          add('neon' + ((neon + 2) % NEON.length), box(w + 0.3, 0.25, d + 0.3), cx, y, cz);
        }
        if (tall) {
          this.towers.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, y: top });
          // crown + spire
          add('dark', box(w * 0.7, 3, d * 0.7), cx, top + 1.5, cz);
          add('neon' + neon, box(w * 0.7 + 0.2, 0.3, d * 0.7 + 0.2), cx, top + 3, cz);
          add('metal', cyl(0.25, 0.6, 18), cx, top + 12, cz);
          add('red', new THREE.SphereGeometry(0.5, 10, 8), cx, top + 21.5, cz);
          this.addCollider(cx - w * 0.35, top, cz - d * 0.35, cx + w * 0.35, top + 3, cz + d * 0.35);
          continue;
        }
        const R = { x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, y: top, neon };
        this.roofs.push(R);
        // parapets (low walls you can step over)
        const ph = 0.55, pt = 0.4;
        add('concrete', box(w, ph, pt), cx, top + ph / 2, cz - d / 2 + pt / 2);
        add('concrete', box(w, ph, pt), cx, top + ph / 2, cz + d / 2 - pt / 2);
        add('concrete', box(pt, ph, d), cx - w / 2 + pt / 2, top + ph / 2, cz);
        add('concrete', box(pt, ph, d), cx + w / 2 - pt / 2, top + ph / 2, cz);
        this.addCollider(cx - w / 2, top, cz - d / 2, cx + w / 2, top + ph, cz - d / 2 + pt);
        this.addCollider(cx - w / 2, top, cz + d / 2 - pt, cx + w / 2, top + ph, cz + d / 2);
        this.addCollider(cx - w / 2, top, cz - d / 2, cx - w / 2 + pt, top + ph, cz + d / 2);
        this.addCollider(cx + w / 2 - pt, top, cz - d / 2, cx + w / 2, top + ph, cz + d / 2);
        // neon edge trim
        const nk = 'neon' + neon;
        add(nk, box(w + 0.1, 0.1, 0.1), cx, top + ph, cz - d / 2 - 0.02);
        add(nk, box(w + 0.1, 0.1, 0.1), cx, top + ph, cz + d / 2 + 0.02);
        add(nk, box(0.1, 0.1, d + 0.1), cx - w / 2 - 0.02, top + ph, cz);
        add(nk, box(0.1, 0.1, d + 0.1), cx + w / 2 + 0.02, top + ph, cz);

        // ---- props ----
        const placed = [];
        const place = (pw, pd, margin = 1.2) => {
          for (let t = 0; t < 14; t++) {
            const x = cx - w / 2 + 2 + pw / 2 + r() * (w - 4 - pw), z = cz - d / 2 + 2 + pd / 2 + r() * (d - 4 - pd);
            let ok = true;
            for (const p of placed) if (Math.abs(p.x - x) < (p.w + pw) / 2 + margin && Math.abs(p.z - z) < (p.d + pd) / 2 + margin) { ok = false; break; }
            if (ok) { placed.push({ x, z, w: pw, d: pd }); return { x, z }; }
          }
          return null;
        };
        // setback tier with crate stairs
        if (r() < 0.3) {
          const tw = w * (0.32 + r() * 0.12), td = d * (0.32 + r() * 0.12), th = 4;
          const p = place(tw + 3, td + 3, 0.5);
          if (p) {
            const tgeo = new THREE.BoxGeometry(tw, th, td);
            boxUV(tgeo, tw, th, td, 48, 8, r(), r());
            splitBox(tgeo, p.x, top + th / 2, p.z, sideGeos[style], roofGeos);
            this.addCollider(p.x - tw / 2, top, p.z - td / 2, p.x + tw / 2, top + th, p.z + td / 2);
            add(nk, box(tw + 0.1, 0.12, td + 0.1), p.x, top + th, p.z);
            // stairs: crate (2 high) beside it
            const side = r() < 0.5 ? 1 : -1;
            const sx = p.x + side * (tw / 2 + 0.9), sz = p.z + (r() - 0.5) * (td - 2);
            add('crate', box(1.8, 2, 1.8), sx, top + 1, sz);
            this.addCollider(sx - 0.9, top, sz - 0.9, sx + 0.9, top + 2, sz + 0.9);
            // AC on top of tier
            if (r() < 0.6) { add('metal', box(2, 1.2, 1.4), p.x, top + th + 0.6, p.z); this.addCollider(p.x - 1, top + th, p.z - 0.7, p.x + 1, top + th + 1.2, p.z + 0.7); }
          }
        }
        // AC units
        const nAC = 1 + ((r() * 3) | 0);
        for (let k = 0; k < nAC; k++) {
          const rot = r() < 0.5;
          const aw = rot ? 1.8 : 2.4, ad = rot ? 2.4 : 1.8;
          const p = place(aw, ad); if (!p) continue;
          add('metal', box(aw, 1.4, ad), p.x, top + 0.7, p.z);
          add('dark', cyl(0.6, 0.6, 0.1, 16), p.x, top + 1.42, p.z);
          this.addCollider(p.x - aw / 2, top, p.z - ad / 2, p.x + aw / 2, top + 1.4, p.z + ad / 2);
        }
        // water tower
        if (r() < 0.28) {
          const p = place(3.6, 3.6);
          if (p) {
            for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add('dark', box(0.2, 2.4, 0.2), p.x + lx * 1.2, top + 1.2, p.z + lz * 1.2);
            add('wood', cyl(1.7, 1.7, 3.2, 16), p.x, top + 4, p.z);
            add('dark', new THREE.ConeGeometry(1.9, 1.2, 16), p.x, top + 6.2, p.z);
            this.addCollider(p.x - 1.7, top + 2.4, p.z - 1.7, p.x + 1.7, top + 5.6, p.z + 1.7);
          }
        }
        // crates
        if (r() < 0.55) {
          const n = 1 + ((r() * 3) | 0);
          for (let k = 0; k < n; k++) {
            const p = place(1.5, 1.5, 0.3); if (!p) continue;
            const stack = r() < 0.4 ? 2 : 1;
            for (let s = 0; s < stack; s++) add('crate', box(1.5, 1.5, 1.5), p.x, top + 0.75 + s * 1.5, p.z, r() * 0.3);
            this.addCollider(p.x - 0.75, top, p.z - 0.75, p.x + 0.75, top + 1.5 * stack, p.z + 0.75);
          }
        }
        // solar panels
        if (r() < 0.3) {
          const p = place(5, 3);
          if (p) {
            add('solar', box(5, 0.12, 2.6), p.x, top + 0.8, p.z, 0, -0.35);
            add('dark', box(4.8, 0.6, 0.15), p.x, top + 0.3, p.z + 0.9);
            this.addCollider(p.x - 2.5, top, p.z - 1.3, p.x + 2.5, top + 0.9, p.z + 1.3);
          }
        }
        // antenna with blinking light
        if (r() < 0.4) {
          const p = place(0.6, 0.6, 0.5);
          if (p) {
            const ah = 5 + r() * 5;
            add('metal', cyl(0.06, 0.12, ah, 6), p.x, top + ah / 2, p.z);
            add('red', new THREE.SphereGeometry(0.18, 8, 6), p.x, top + ah, p.z);
          }
        }
        // helipad
        if (r() < 0.16 && w > 22 && d > 22) {
          if (!this.heliTex) this.heliTex = helipadTexture();
          const hp = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshStandardMaterial({ map: this.heliTex, transparent: true, roughness: 0.7, depthWrite: false }));
          hp.rotation.x = -Math.PI / 2; hp.position.set(cx, top + 0.02, cz); hp.receiveShadow = true; scene.add(hp);
        }
        // billboard on an edge
        if (r() < 0.25) {
          const k = (r() * 6) | 0; // texts bb.0 ... bb.5
          const hue = (r() * 360) | 0;
          const bt = tex(makeCanvas(512, 224));
          this.billboards.push({ k, hue, bt });
          const along = r() < 0.5;
          const bw = 8, bh = 3.5;
          const bx = along ? cx + (r() - 0.5) * (w - bw - 4) : cx + (r() < 0.5 ? -1 : 1) * (w / 2 - 1.2);
          const bz = along ? cz + (r() < 0.5 ? -1 : 1) * (d / 2 - 1.2) : cz + (r() - 0.5) * (d - bw - 4);
          const ry = along ? 0 : Math.PI / 2;
          const bm = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), NIGHT ? new THREE.MeshBasicMaterial({ map: bt, side: THREE.DoubleSide, toneMapped: false, color: new THREE.Color(1.6, 1.6, 1.6) }) : new THREE.MeshStandardMaterial({ map: bt, side: THREE.DoubleSide, roughness: 0.75, metalness: 0 }));
          bm.position.set(bx, top + 3.6, bz); bm.rotation.y = ry; scene.add(bm);
          add('dark', box(along ? bw + 0.4 : 0.25, bh + 0.4, along ? 0.25 : bw + 0.4), bx + (along ? 0 : (bx > cx ? 0.14 : -0.14)), top + 3.6, bz + (along ? (bz > cz ? 0.14 : -0.14) : 0));
          for (const o of [-bw / 2 + 0.6, bw / 2 - 0.6]) add('dark', box(0.2, 1.8, 0.2), bx + (along ? o : 0), top + 0.9, bz + (along ? 0 : o));
          if (along) this.addCollider(bx - bw / 2, top + 1.85, bz - 0.25, bx + bw / 2, top + 5.4, bz + 0.25);
          else this.addCollider(bx - 0.25, top + 1.85, bz - bw / 2, bx + 0.25, top + 5.4, bz + bw / 2);
        }
      }
    }

    // ---- bridges + step crates between neighbours ----
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const A = cells[i][j];
      if (A.tall) continue;
      for (const [di, dj] of [[1, 0], [0, 1]]) {
        if (i + di >= N || j + dj >= N) continue;
        const B = cells[i + di][j + dj];
        if (B.tall) continue;
        const dh = B.top - A.top;
        if (Math.abs(dh) < 0.01 && r() < 0.45) {
          const bw = 2.4;
          if (di) {
            const x0 = A.cx + A.w / 2, x1 = B.cx - B.w / 2;
            const zlo = Math.max(A.cz - A.d / 2, B.cz - B.d / 2) + 2, zhi = Math.min(A.cz + A.d / 2, B.cz + B.d / 2) - 2;
            if (zhi - zlo < bw) continue;
            const z = zlo + r() * (zhi - zlo - bw) + bw / 2, len = x1 - x0 + 0.8;
            add('dark', box(len, 0.3, bw), (x0 + x1) / 2, A.top - 0.15, z);
            add('neon' + (A.neon ?? 0), box(len, 0.08, 0.08), (x0 + x1) / 2, A.top - 0.32, z - bw / 2);
            add('neon' + (A.neon ?? 0), box(len, 0.08, 0.08), (x0 + x1) / 2, A.top - 0.32, z + bw / 2);
            add('metal', box(len, 0.08, 0.08), (x0 + x1) / 2, A.top + 1, z - bw / 2);
            add('metal', box(len, 0.08, 0.08), (x0 + x1) / 2, A.top + 1, z + bw / 2);
            this.addCollider(x0 - 0.4, A.top - 0.3, z - bw / 2, x1 + 0.4, A.top, z + bw / 2);
          } else {
            const z0 = A.cz + A.d / 2, z1 = B.cz - B.d / 2;
            const xlo = Math.max(A.cx - A.w / 2, B.cx - B.w / 2) + 2, xhi = Math.min(A.cx + A.w / 2, B.cx + B.w / 2) - 2;
            if (xhi - xlo < bw) continue;
            const x = xlo + r() * (xhi - xlo - bw) + bw / 2, len = z1 - z0 + 0.8;
            add('dark', box(bw, 0.3, len), x, A.top - 0.15, (z0 + z1) / 2);
            add('neon' + (A.neon ?? 0), box(0.08, 0.08, len), x - bw / 2, A.top - 0.32, (z0 + z1) / 2);
            add('neon' + (A.neon ?? 0), box(0.08, 0.08, len), x + bw / 2, A.top - 0.32, (z0 + z1) / 2);
            add('metal', box(0.08, 0.08, len), x - bw / 2, A.top + 1, (z0 + z1) / 2);
            add('metal', box(0.08, 0.08, len), x + bw / 2, A.top + 1, (z0 + z1) / 2);
            this.addCollider(x - bw / 2, A.top - 0.3, z0 - 0.4, x + bw / 2, A.top, z1 + 0.4);
          }
        } else if (Math.abs(dh) > 3) {
          // crate stairs on the lower roof, next to the edge facing the higher one: each stack is one crate (2 m)
          // taller than the last, and from the top one a double jump reaches the higher roof
          const L = dh > 0 ? A : B, H = dh > 0 ? B : A, s = dh > 0 ? 1 : -1;
          const n = Math.min(8, Math.max(1, Math.ceil((Math.abs(dh) - 3) / 2)));
          const dirS = r() < 0.5 ? 1 : -1;
          let mid, lo, hi;
          if (di) { lo = Math.max(L.cz - L.d / 2, H.cz - H.d / 2) + 1.2; hi = Math.min(L.cz + L.d / 2, H.cz + H.d / 2) - 1.2; }
          else { lo = Math.max(L.cx - L.w / 2, H.cx - H.w / 2) + 1.2; hi = Math.min(L.cx + L.w / 2, H.cx + H.w / 2) - 1.2; }
          mid = (lo + hi) / 2;
          const span = Math.max(0, Math.min(hi - lo, (n - 1) * 1.8));
          // the stacks run along the edge, lowest first (they may overlap a bit on short edges: still a staircase)
          const steps = [];
          for (let k = 0; k < n; k++) {
            const along = n === 1 ? mid : mid + dirS * (span / 2 - (k * span) / (n - 1));
            steps.push({ x: di ? L.cx + s * (L.w / 2 - 1.6) : along, z: di ? along : L.cz + s * (L.d / 2 - 1.6), h: 2 * (k + 1) });
          }
          if (steps.some((p) => this.overlap(p.x - 0.9, L.top + 0.1, p.z - 0.9, p.x + 0.9, L.top + p.h, p.z + 0.9))) continue;
          for (const p of steps) {
            for (let c = 0; c < p.h / 2; c++) add('crate', box(1.8, 2, 1.8), p.x, L.top + 1 + c * 2, p.z, c % 2 ? 0.12 : 0);
            this.addCollider(p.x - 0.9, L.top, p.z - 0.9, p.x + 0.9, L.top + p.h, p.z + 0.9);
          }
        }
      }
    }

    // Depth first: the city is one big mesh per material, so without this a wall behind another building is painted in
    // full and then painted over, and that is most of the work of a frame. These copies only write how far away things
    // are; after them every pixel of the city is painted once. The picture is the same.
    // (pushed back a hair, so a graphics card that rounds differently in the two passes cannot punch holes)
    const depthMat = new THREE.MeshBasicMaterial({ colorWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
    const depthFirst = (m) => { const d = new THREE.Mesh(m.geometry, depthMat); d.renderOrder = -20; d.matrixAutoUpdate = m.matrixAutoUpdate = false; scene.add(d); };

    // ---- merged buildings: one draw call per facade style + one for all roofs ----
    sideGeos.forEach((list, i) => {
      const m = new THREE.Mesh(mergeGeometries(list, false), this.sideMats[i]);
      m.castShadow = m.receiveShadow = true; scene.add(m); depthFirst(m);
    });
    { const m = new THREE.Mesh(mergeGeometries(roofGeos, false), roofMat); m.castShadow = m.receiveShadow = true; scene.add(m); depthFirst(m); }

    // ---- merge static props per material ----
    for (const key in geos) {
      const list = geos[key].map((g) => (g.index ? g.toNonIndexed() : g));
      list.forEach((g) => { for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); });
      const merged = mergeGeometries(list, false);
      const m = new THREE.Mesh(merged, mats[key]);
      const glow = (NIGHT && key.startsWith('neon')) || key === 'red';
      m.castShadow = !glow; m.receiveShadow = !glow;
      scene.add(m); if (!glow) depthFirst(m);
    }

    // ---- distant skyline (no collision) ----
    const bg = [[], [], [], []];
    for (let k = 0; k < 340; k++) {
      const a = r() * Math.PI * 2, rad = 190 + r() * 520;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      const w = 14 + r() * 30, d = 14 + r() * 30, h = 150 + Math.pow(r(), 2) * 300 + rad * 0.08;
      const g = new THREE.BoxGeometry(w, h + 80, d);
      boxUV(g, w, h + 80, d, 48, 8, r(), r());
      g.translate(x, h / 2 - 40, z);
      bg[(r() * 4) | 0].push(g.toNonIndexed());
    }
    bg.forEach((list, i) => {
      if (!list.length) return;
      const m = new THREE.Mesh(mergeGeometries(list, false), this.sideMats[i]);
      scene.add(m); depthFirst(m);
    });

    // ---- clouds sea below the roofs ----
    const ct = cloudTexture();
    this.clouds = [];
    const layers = [[104, 0.6, '#ffffff'], [94, 0.8, '#f1f5fb'], [80, 0.95, '#dde7f3'], [62, 1, '#c6d5e8']];
    for (const [y, op, col] of layers) {
      const t = ct.clone(); t.needsUpdate = true; t.repeat.set(5, 5);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshBasicMaterial({ map: t, color: col, transparent: true, opacity: op, depthWrite: false, fog: true }));
      m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = -1;
      scene.add(m);
      this.clouds.push(m);
    }
    // solid haze floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: '#b9cbe0', fog: true }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = 40; scene.add(floor);
  }

  update(dt) {
    this.time += dt;
    const blink = Math.sin(this.time * 3) > 0.2 ? 4 : 0.4;
    this.blinkMat.color.setRGB(blink, 0.15, 0.1);
    this.clouds.forEach((c, i) => {
      c.material.map.offset.x += dt * (0.002 + i * 0.0012);
      c.material.map.offset.y += dt * 0.001 * (i % 2 ? 1 : -1);
    });
  }
}
