// ============================================================
//  Procedurally drawn upgrade icons (canvas vector art, no emoji)
// ============================================================
import { RARITY } from './upgrades.js';

const cache = new Map();

function star(g, cx, cy, spikes, r0, r1, rot = -Math.PI / 2) {
  g.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 ? r1 : r0;
    const a = rot + (i * Math.PI) / spikes;
    g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  g.closePath();
}
function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function bulletShape(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.beginPath();
  g.moveTo(-8, 18); g.lineTo(-8, -4); g.quadraticCurveTo(-8, -22, 0, -28); g.quadraticCurveTo(8, -22, 8, -4); g.lineTo(8, 18); g.closePath();
  g.fill(); g.stroke();
  g.fillRect(-9.5, 12, 19, 7); g.strokeRect(-9.5, 12, 19, 7);
  g.restore();
}

// Each glyph draws inside a 100x100 box. fill & stroke are pre-set.
const GLYPHS = {
  bullet(g) { bulletShape(g, 50, 52, 1.3, Math.PI / 4); },
  bullets(g) { bulletShape(g, 30, 56, 0.95, -0.25); bulletShape(g, 50, 50, 1.05, 0); bulletShape(g, 70, 56, 0.95, 0.25); },
  boom(g, c) {
    star(g, 50, 50, 12, 40, 22); g.fill(); g.stroke();
    g.fillStyle = '#fff'; star(g, 50, 50, 8, 22, 12, 0.3); g.fill();
  },
  bomb(g, c) {
    g.beginPath(); g.arc(46, 58, 28, 0, 7); g.fill(); g.stroke();
    g.fillRect(52, 24, 14, 12); g.strokeRect(52, 24, 14, 12);
    g.beginPath(); g.moveTo(60, 24); g.quadraticCurveTo(66, 10, 78, 14); g.stroke();
    g.fillStyle = '#fff'; star(g, 80, 13, 6, 9, 3); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(36, 48, 7, 0, 7); g.fill();
  },
  fire(g, c) {
    g.beginPath(); g.moveTo(50, 90); g.bezierCurveTo(16, 88, 14, 56, 30, 40); g.bezierCurveTo(30, 52, 38, 56, 40, 50);
    g.bezierCurveTo(34, 30, 48, 18, 56, 8); g.bezierCurveTo(58, 26, 84, 40, 82, 64); g.bezierCurveTo(80, 82, 66, 90, 50, 90); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(52, 86); g.bezierCurveTo(36, 84, 36, 66, 46, 56); g.bezierCurveTo(48, 64, 54, 64, 56, 58);
    g.bezierCurveTo(66, 66, 68, 84, 52, 86); g.fill();
  },
  ice(g) {
    g.lineWidth = 7; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      g.save(); g.translate(50, 50); g.rotate((i * Math.PI) / 3);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -38); g.moveTo(0, -22); g.lineTo(-10, -32); g.moveTo(0, -22); g.lineTo(10, -32); g.stroke();
      g.restore();
    }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(50, 50, 7, 0, 7); g.fill();
  },
  bolt(g) {
    g.beginPath(); g.moveTo(58, 6); g.lineTo(22, 56); g.lineTo(46, 56); g.lineTo(38, 94); g.lineTo(78, 40); g.lineTo(54, 40); g.lineTo(64, 6); g.closePath(); g.fill(); g.stroke();
  },
  heart(g) {
    g.beginPath(); g.moveTo(50, 86); g.bezierCurveTo(10, 60, 10, 22, 32, 20); g.bezierCurveTo(42, 19, 48, 26, 50, 32);
    g.bezierCurveTo(52, 26, 58, 19, 68, 20); g.bezierCurveTo(90, 22, 90, 60, 50, 86); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(34, 34, 7, 5, -0.6, 0, 7); g.fill();
  },
  skull(g) {
    g.beginPath(); g.arc(50, 44, 32, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(70, 78); g.lineTo(30, 78); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#111'; g.beginPath(); g.ellipse(37, 48, 9, 10, 0, 0, 7); g.ellipse(63, 48, 9, 10, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(50, 58); g.lineTo(45, 67); g.lineTo(55, 67); g.closePath(); g.fill();
    g.fillRect(38, 72, 3, 6); g.fillRect(48, 72, 3, 6); g.fillRect(58, 72, 3, 6);
  },
  shield(g) {
    g.beginPath(); g.moveTo(50, 8); g.lineTo(84, 20); g.bezierCurveTo(84, 56, 72, 78, 50, 92); g.bezierCurveTo(28, 78, 16, 56, 16, 20); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(50, 18); g.lineTo(50, 82); g.bezierCurveTo(32, 70, 25, 52, 25, 26); g.closePath(); g.fill();
  },
  boot(g) {
    g.beginPath(); g.moveTo(30, 14); g.lineTo(54, 14); g.lineTo(54, 56); g.lineTo(82, 66); g.quadraticCurveTo(90, 70, 88, 80); g.lineTo(24, 80); g.lineTo(24, 66); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(22, 80, 68, 8);
    g.lineWidth = 4; g.strokeStyle = '#fff';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(4, 30 + i * 14); g.lineTo(18, 30 + i * 14); g.stroke(); }
  },
  wing(g) {
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.moveTo(20, 70); g.quadraticCurveTo(40 + i * 8, 20 + i * 6, 90 - i * 4, 18 + i * 16); g.quadraticCurveTo(60, 50 + i * 4, 20, 70); g.fill(); g.stroke();
    }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(22, 70, 8, 0, 7); g.fill();
  },
  clock(g) {
    g.beginPath(); g.arc(50, 52, 36, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#16131f'; g.beginPath(); g.arc(50, 52, 28, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(50, 52); g.lineTo(50, 32); g.moveTo(50, 52); g.lineTo(64, 60); g.stroke();
    g.fillStyle = g.strokeStyle; g.fillRect(44, 8, 12, 10);
  },
  target(g) {
    g.lineWidth = 7;
    g.beginPath(); g.arc(50, 50, 34, 0, 7); g.stroke();
    g.beginPath(); g.arc(50, 50, 19, 0, 7); g.stroke();
    g.beginPath(); g.arc(50, 50, 6, 0, 7); g.fill();
    g.lineWidth = 5; g.beginPath(); g.moveTo(50, 4); g.lineTo(50, 24); g.moveTo(50, 76); g.lineTo(50, 96); g.moveTo(4, 50); g.lineTo(24, 50); g.moveTo(76, 50); g.lineTo(96, 50); g.stroke();
  },
  vortex(g) {
    g.lineWidth = 6; g.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      for (let i = 0; i < 60; i++) {
        const t = i / 60, a = t * 5 + (k * Math.PI * 2) / 3, r = 4 + t * 40;
        g.lineTo(50 + Math.cos(a) * r, 50 + Math.sin(a) * r);
      }
      g.stroke();
    }
    g.fillStyle = '#000'; g.beginPath(); g.arc(50, 50, 10, 0, 7); g.fill();
  },
  bounce(g) {
    g.lineWidth = 5; g.setLineDash([8, 7]);
    g.beginPath(); g.moveTo(8, 20); g.lineTo(30, 82); g.lineTo(56, 30); g.lineTo(74, 70); g.stroke(); g.setLineDash([]);
    g.fillRect(4, 86, 92, 6);
    g.beginPath(); g.arc(80, 66, 13, 0, 7); g.fill(); g.stroke();
  },
  homing(g) {
    g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(14, 82); g.bezierCurveTo(14, 30, 80, 70, 74, 24); g.stroke();
    g.beginPath(); g.moveTo(58, 26); g.lineTo(76, 8); g.lineTo(90, 30); g.closePath(); g.fill(); g.stroke();
  },
  split(g) {
    g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(10, 50); g.lineTo(44, 50); g.lineTo(78, 18); g.moveTo(44, 50); g.lineTo(84, 50); g.moveTo(44, 50); g.lineTo(78, 82); g.stroke();
    for (const [x, y] of [[80, 16], [88, 50], [80, 84]]) { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); }
  },
  drop(g) {
    g.beginPath(); g.moveTo(50, 6); g.bezierCurveTo(56, 26, 82, 46, 82, 64); g.arc(50, 64, 32, 0, Math.PI); g.bezierCurveTo(18, 46, 44, 26, 50, 6); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(38, 64, 6, 11, 0.3, 0, 7); g.fill();
  },
  star(g) {
    star(g, 50, 52, 5, 42, 18); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.7)'; star(g, 50, 52, 5, 16, 7); g.fill();
  },
  gun(g) {
    g.beginPath(); g.moveTo(8, 30); g.lineTo(86, 30); g.lineTo(86, 46); g.lineTo(46, 46); g.lineTo(40, 54); g.lineTo(34, 82); g.lineTo(16, 82); g.lineTo(24, 46); g.lineTo(8, 46); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(20, 34, 54, 5); g.fillRect(86, 34, 8, 8);
  },
  moon(g) {
    g.save(); g.beginPath(); g.rect(-50, -50, 200, 200); g.arc(68, 36, 32, 0, 7); g.clip('evenodd');
    g.beginPath(); g.arc(50, 50, 38, 0, 7); g.fill(); g.stroke(); g.restore();
    g.fillStyle = '#fff'; star(g, 76, 66, 4, 9, 3); g.fill(); star(g, 84, 26, 4, 6, 2); g.fill();
  },
  rocket(g) {
    g.save(); g.translate(50, 50); g.rotate(Math.PI / 4);
    g.beginPath(); g.moveTo(0, -42); g.quadraticCurveTo(16, -24, 14, 18); g.lineTo(-14, 18); g.quadraticCurveTo(-16, -24, 0, -42); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-14, 4); g.lineTo(-26, 26); g.lineTo(-12, 20); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(14, 4); g.lineTo(26, 26); g.lineTo(12, 20); g.closePath(); g.fill();
    g.fillStyle = '#16131f'; g.beginPath(); g.arc(0, -14, 7, 0, 7); g.fill();
    g.fillStyle = '#ffb02e'; g.beginPath(); g.moveTo(-9, 20); g.lineTo(0, 44); g.lineTo(9, 20); g.closePath(); g.fill();
    g.restore();
  },
  magnet(g) {
    g.lineWidth = 20; g.lineCap = 'butt';
    g.beginPath(); g.arc(50, 50, 26, Math.PI, 0, true); g.stroke();
    g.beginPath(); g.moveTo(24, 50); g.lineTo(24, 30); g.moveTo(76, 50); g.lineTo(76, 30); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(14, 14, 20, 16); g.fillRect(66, 14, 20, 16);
  },
  clover(g) {
    for (const [x, y] of [[50, 30], [70, 50], [50, 70], [30, 50]]) { g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.stroke(); }
    g.lineWidth = 7; g.beginPath(); g.moveTo(54, 58); g.quadraticCurveTo(70, 80, 84, 92); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(50, 50, 6, 0, 7); g.fill();
  },
  dice(g) {
    rr(g, 16, 16, 68, 68, 14); g.fill(); g.stroke();
    g.fillStyle = '#16131f';
    for (const [x, y] of [[32, 32], [68, 32], [50, 50], [32, 68], [68, 68]]) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); }
  },
  crown(g) {
    g.beginPath(); g.moveTo(12, 76); g.lineTo(12, 30); g.lineTo(32, 50); g.lineTo(50, 18); g.lineTo(68, 50); g.lineTo(88, 30); g.lineTo(88, 76); g.closePath(); g.fill(); g.stroke();
    g.fillRect(12, 80, 76, 8);
    g.fillStyle = '#fff'; for (const x of [30, 50, 70]) { g.beginPath(); g.arc(x, 66, 6, 0, 7); g.fill(); }
  },
  orbit(g) {
    g.lineWidth = 5;
    g.beginPath(); g.ellipse(50, 50, 42, 16, -0.4, 0, 7); g.stroke();
    g.beginPath(); g.arc(50, 50, 16, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(86, 34, 8, 0, 7); g.fill(); g.beginPath(); g.arc(14, 66, 6, 0, 7); g.fill();
  },
  confetti(g) {
    g.beginPath(); g.moveTo(10, 90); g.lineTo(30, 40); g.lineTo(60, 70); g.closePath(); g.fill(); g.stroke();
    const cols = ['#ff4d6d', '#4ade80', '#38bdf8', '#fbbf24', '#c084fc', '#fff'];
    for (let i = 0; i < 14; i++) {
      const a = -1.6 + i * 0.12, r = 30 + (i * 37) % 40;
      g.save(); g.translate(44 + Math.cos(a + 0.8) * r, 56 + Math.sin(a + 0.8) * r - 20); g.rotate(i);
      g.fillStyle = cols[i % cols.length]; g.fillRect(-5, -2.5, 10, 5); g.restore();
    }
  },
  ghost(g) {
    g.beginPath(); g.moveTo(20, 88); g.lineTo(20, 46); g.arc(50, 46, 30, Math.PI, 0); g.lineTo(80, 88);
    g.lineTo(70, 78); g.lineTo(60, 88); g.lineTo(50, 78); g.lineTo(40, 88); g.lineTo(30, 78); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#16131f'; g.beginPath(); g.ellipse(40, 46, 6, 9, 0, 0, 7); g.ellipse(62, 46, 6, 9, 0, 0, 7); g.fill();
  },
  feather(g) {
    g.beginPath(); g.moveTo(84, 8); g.bezierCurveTo(40, 14, 16, 50, 26, 78); g.bezierCurveTo(56, 76, 86, 50, 84, 8); g.fill(); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(84, 10); g.quadraticCurveTo(46, 44, 12, 94); g.stroke();
    g.lineWidth = 2; for (let i = 1; i < 6; i++) { const t = i / 6; g.beginPath(); g.moveTo(84 - 60 * t, 10 + 56 * t); g.lineTo(84 - 60 * t + 12, 10 + 56 * t + 4); g.stroke(); }
  },
  fist(g) { // dumbbell = strength
    rr(g, 8, 26, 16, 48, 5); g.fill(); g.stroke(); rr(g, 76, 26, 16, 48, 5); g.fill(); g.stroke();
    rr(g, 24, 34, 10, 32, 3); g.fill(); g.stroke(); rr(g, 66, 34, 10, 32, 3); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(34, 45, 32, 10);
  },
  eye(g) {
    g.beginPath(); g.moveTo(6, 50); g.quadraticCurveTo(50, 6, 94, 50); g.quadraticCurveTo(50, 94, 6, 50); g.fill(); g.stroke();
    g.fillStyle = '#16131f'; g.beginPath(); g.arc(50, 50, 18, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(57, 43, 6, 0, 7); g.fill();
  },
  spring(g) {
    g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(26, 84);
    for (let i = 0; i < 7; i++) g.lineTo(i % 2 ? 26 : 74, 76 - i * 9);
    g.stroke();
    rr(g, 18, 84, 64, 10, 3); g.fill(); rr(g, 18, 8, 64, 10, 3); g.fill();
  },
  knife(g) {
    // blade
    g.beginPath(); g.moveTo(22, 78); g.lineTo(70, 22); g.quadraticCurveTo(84, 10, 88, 14); g.quadraticCurveTo(86, 30, 76, 40); g.lineTo(32, 86); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(30, 74); g.lineTo(72, 26); g.lineTo(76, 28); g.lineTo(34, 78); g.closePath(); g.fill();
    // guard + handle
    g.fillStyle = '#2a2230'; g.strokeStyle = '#000';
    g.save(); g.translate(27, 80); g.rotate(-0.86); rr(g, -14, -4, 28, 8, 3); g.fill(); g.stroke(); g.restore();
    g.save(); g.translate(17, 90); g.rotate(-0.86); rr(g, -4, -12, 8, 22, 3); g.fill(); g.stroke(); g.restore();
  },
  saw(g) {
    star(g, 50, 50, 14, 44, 32, 0); g.fill(); g.stroke();
    g.fillStyle = '#16131f'; g.beginPath(); g.arc(50, 50, 10, 0, 7); g.fill();
  },
  sniper(g) {
    g.fillRect(6, 46, 84, 9); g.strokeRect(6, 46, 84, 9);
    rr(g, 30, 30, 34, 12, 5); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(6, 55); g.lineTo(24, 55); g.lineTo(18, 76); g.lineTo(6, 76); g.closePath(); g.fill(); g.stroke();
    g.fillRect(36, 55, 8, 14);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 36, 5, 0, 7); g.fill(); g.fillRect(88, 47, 8, 7);
  },
  shotgun(g) {
    g.lineWidth = 6; g.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(14, 50); g.lineTo(88, 50 + i * 16); g.stroke(); g.beginPath(); g.arc(88, 50 + i * 16, 6, 0, 7); g.fill(); }
    g.beginPath(); g.arc(14, 50, 11, 0, 7); g.fill();
  },
  battery(g) {
    rr(g, 14, 26, 66, 48, 8); g.fill(); g.stroke(); g.fillRect(80, 40, 8, 20);
    g.fillStyle = '#16131f'; rr(g, 22, 34, 50, 32, 4); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(52, 36); g.lineTo(36, 52); g.lineTo(48, 52); g.lineTo(42, 66); g.lineTo(60, 48); g.lineTo(48, 48); g.closePath(); g.fill();
  },
};

export function iconCanvas(icon, rarity, size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true });
  const col = RARITY[rarity]?.color || '#ccc';
  const s = size / 100;
  g.scale(s, s);
  // background tile
  const bg = g.createRadialGradient(50, 40, 4, 50, 50, 70);
  bg.addColorStop(0, shade(col, 0.45)); bg.addColorStop(1, '#0c0a14');
  rr(g, 2, 2, 96, 96, 16); g.fillStyle = bg; g.fill();
  g.lineWidth = 3; g.strokeStyle = col; g.stroke();
  // rays for high rarity
  if (rarity === 'l' || rarity === 'm' || rarity === 'e') {
    g.save(); g.globalAlpha = 0.18; g.fillStyle = col; g.translate(50, 50);
    for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(-7, -60); g.lineTo(7, -60); g.fill(); }
    g.restore();
  }
  // glyph
  g.save();
  g.translate(50, 50); g.scale(0.72, 0.72); g.translate(-50, -50);
  const fg = g.createLinearGradient(0, 0, 0, 100);
  fg.addColorStop(0, '#ffffff'); fg.addColorStop(1, col);
  g.fillStyle = fg; g.strokeStyle = shade(col, 0.35); g.lineWidth = 3; g.lineJoin = 'round';
  g.shadowColor = col; g.shadowBlur = 14;
  (GLYPHS[icon] || GLYPHS.star)(g, col);
  g.restore();
  return c;
}

export function iconURL(icon, rarity, size = 128) {
  const k = icon + rarity + size;
  if (!cache.has(k)) cache.set(k, iconCanvas(icon, rarity, size).toDataURL());
  return cache.get(k);
}

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) * k, g = ((n >> 8) & 255) * k, b = (n & 255) * k;
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
