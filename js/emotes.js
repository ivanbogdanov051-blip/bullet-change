// Emotes: short gestures and looping dances, posed on top of the normal avatar animation.
// Hands are placed in the avatar's "upper" space (shoulders at x = ±0.5, y = 0; forward is -z);
// hand 0 is the right hand (+x), hand 1 the left. The arms stretch to the hands by themselves.

export const EMOTES = [
  { key: 'wave', name: 'Wave', dur: 2.6 },
  { key: 'salute', name: 'Salute', dur: 2.4 },
  { key: 'point', name: 'Point', dur: 2.4 },
  { key: 'clap', name: 'Clap', dur: 2.6 },
  { key: 'cheer', name: 'Cheer', dur: 2.6 },
  { key: 'shrug', name: 'Shrug', dur: 2.2 },
  { key: 'facepalm', name: 'Facepalm', dur: 2.6 },
  { key: 'laugh', name: 'Laugh', dur: 2.8 },
  { key: 'disco', name: 'Disco', dur: 0, dance: true },
  { key: 'robot', name: 'Robot', dur: 0, dance: true },
  { key: 'chicken', name: 'Chicken', dur: 0, dance: true },
  { key: 'twirl', name: 'Twirl', dur: 0, dance: true },
];
// keys shown in the emote menu (B): 1-9, 0, -, =
export const EMOTE_KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];
export const EMOTE_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];

const S = Math.sin, C = Math.cos, A = Math.abs;
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));

// blend from the normal pose into the emote over the first 0.2 s
function hand(av, i, x, y, z, k) {
  const p = av.handGroups[i].position;
  p.set(p.x + (x - p.x) * k, p.y + (y - p.y) * k, p.z + (z - p.z) * k);
}
function body(av, { ty = 0, rx = 0, ry = 0, rz = 0, hx = 0, hy = 0, hz = 0, hpz = 0, l0 = 0, l1 = 0, spin = 0 }) {
  av.torso.position.y = 0.98 + ty;
  av.torso.rotation.set(rx, ry, rz);
  av.head.position.y = av.torso.position.y + 0.78;
  av.head.position.z = hpz;
  av.head.rotation.set(hx, hy, hz);
  av.upper.position.y = av.torso.position.y + 0.27;
  av.upper.rotation.set(rx * 0.8, ry, rz);
  av.legs[0].rotation.x = l0; av.legs[1].rotation.x = l1;
  av.inner.rotation.y = spin;
}

export function poseEmote(av, idx, t) {
  const e = EMOTES[idx];
  if (!e) return;
  const k = ease(t / 0.2);
  // fade back out at the end of a gesture
  const out = e.dur ? ease((e.dur - t) / 0.25) : 1;
  const w = Math.min(k, out);
  const rest0 = [0.55, -0.6, 0.05], rest1 = [-0.55, -0.6, 0.05];
  switch (e.key) {
    case 'wave': {
      body(av, { hz: S(t * 3) * 0.08 * w, rz: -0.04 * w });
      hand(av, 0, 0.62 + S(t * 11) * 0.18, 0.78, -0.12, w);
      hand(av, 1, ...rest1, w);
      break;
    }
    case 'salute': {
      body(av, { rx: 0.04 * w, hx: -0.05 * w });
      hand(av, 0, 0.2, 0.52, -0.3, w);
      hand(av, 1, -0.52, -0.62, 0.02, w);
      break;
    }
    case 'point': {
      body(av, { ry: -0.15 * w, hy: -0.1 * w });
      hand(av, 0, 0.32, 0.12 + S(t * 4) * 0.03, -0.92, w);
      hand(av, 1, -0.72, -0.3, 0.05, w);
      break;
    }
    case 'clap': {
      const c = 0.06 + 0.2 * (0.5 + 0.5 * S(t * 15));
      body(av, { ty: A(S(t * 7.5)) * 0.03 * w, hx: 0.06 * w });
      hand(av, 0, c, -0.02, -0.5, w);
      hand(av, 1, -c, -0.02, -0.5, w);
      break;
    }
    case 'cheer': {
      const b = A(S(t * 7));
      body(av, { ty: b * 0.08 * w, hx: -0.25 * w, l0: -b * 0.3 * w, l1: -b * 0.3 * w });
      hand(av, 0, 0.42, 0.82 + b * 0.18, -0.05, w);
      hand(av, 1, -0.42, 0.82 + b * 0.18, -0.05, w);
      break;
    }
    case 'shrug': {
      const u = ease(t / 0.4);
      body(av, { ty: 0.05 * u * w, hz: 0.22 * u * w, hx: -0.05 * w });
      hand(av, 0, 0.78, -0.12, -0.32, w);
      hand(av, 1, -0.78, -0.12, -0.32, w);
      break;
    }
    case 'facepalm': {
      body(av, { rx: 0.16 * w, hx: 0.42 * w, hz: S(t * 2.5) * 0.08 * w });
      hand(av, 0, 0.06, 0.48, -0.4, w);
      hand(av, 1, -0.5, -0.5, -0.05, w);
      break;
    }
    case 'laugh': {
      const b = S(t * 18);
      body(av, { rx: (-0.18 + b * 0.05) * w, hx: (-0.45 + b * 0.06) * w, ty: A(b) * 0.03 * w });
      hand(av, 0, 0.26, -0.38 + b * 0.03, -0.46, w);
      hand(av, 1, -0.26, -0.38 + b * 0.03, -0.46, w);
      break;
    }
    case 'disco': {
      // point up to the sky, then down across the body, hips swinging
      const beat = t * 2.2, up = S(beat * Math.PI) > 0;
      const sway = S(beat * Math.PI);
      body(av, { rz: sway * 0.12 * k, ty: A(sway) * 0.05 * k, hz: -sway * 0.1 * k, l0: Math.max(0, sway) * 0.35 * k, l1: Math.max(0, -sway) * 0.35 * k });
      if (up) hand(av, 0, 0.78, 0.88, -0.2, Math.min(1, k * 0.6 + 0.4));
      else hand(av, 0, -0.25, -0.5, -0.45, Math.min(1, k * 0.6 + 0.4));
      hand(av, 1, -0.75, -0.3, 0.05, k);
      break;
    }
    case 'robot': {
      // stiff moves that snap from pose to pose
      const step = Math.floor(t * 3) % 4;
      const P = [
        [[0.5, 0.0, -0.6], [-0.5, -0.45, -0.25], 0.35],
        [[0.5, -0.45, -0.25], [-0.5, 0.0, -0.6], -0.35],
        [[0.55, 0.45, -0.3], [-0.55, 0.45, -0.3], 0],
        [[0.5, 0.0, -0.6], [-0.5, 0.0, -0.6], 0.2],
      ][step];
      body(av, { ry: P[2] * 0.5 * k, hy: P[2] * k, ty: step === 2 ? 0.04 : 0, l0: step === 1 ? -0.25 : 0, l1: step === 0 ? -0.25 : 0 });
      hand(av, 0, ...P[0], k);
      hand(av, 1, ...P[1], k);
      break;
    }
    case 'chicken': {
      const f = A(S(t * 12));
      const step = S(t * 6);
      body(av, { rx: 0.25 * k, hpz: (-0.12 + S(t * 12) * 0.1) * k, hx: 0.15 * k, ty: A(step) * 0.05 * k, l0: Math.max(0, step) * 0.6 * k, l1: Math.max(0, -step) * 0.6 * k });
      hand(av, 0, 0.32 + f * 0.32, -0.05 + f * 0.12, 0.12, k);
      hand(av, 1, -0.32 - f * 0.32, -0.05 + f * 0.12, 0.12, k);
      break;
    }
    case 'twirl': {
      const b = S(t * 10);
      body(av, { spin: t * 7, ty: A(b) * 0.05 * k, hx: -0.2 * k, l0: b * 0.25 * k, l1: -b * 0.25 * k });
      hand(av, 0, 0.95, 0.12 + b * 0.08, 0, k);
      hand(av, 1, -0.95, 0.12 - b * 0.08, 0, k);
      break;
    }
  }
}
