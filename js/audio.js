// ============================================================
//  AUDIO — every sound is synthesized live with WebAudio
// ============================================================
export class Sfx {
  constructor() { this.ctx = null; this.vol = 0.5; }
  init() {
    if (this.ctx) { this.ctx.resume(); return; }
    const C = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    this.master = C.createGain(); this.master.gain.value = this.vol;
    const comp = C.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6;
    this.master.connect(comp); comp.connect(C.destination);
    const len = C.sampleRate * 1.5;
    this.noiseBuf = C.createBuffer(1, len, C.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  get ok() { return !!this.ctx && this.ctx.state === 'running'; }
  env(g, t, a, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  tone(type, f0, f1, dur, vol, delay = 0) {
    if (!this.ok) return;
    const C = this.ctx, t = C.currentTime + delay;
    const o = C.createOscillator(), g = C.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    this.env(g, t, 0.005, vol, dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(dur, vol, freq, type = 'lowpass', f1 = null, q = 1, delay = 0) {
    if (!this.ok) return;
    const C = this.ctx, t = C.currentTime + delay;
    const s = C.createBufferSource(); s.buffer = this.noiseBuf;
    s.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = C.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = C.createGain(); this.env(g, t, 0.004, vol, dur);
    s.connect(f); f.connect(g); g.connect(this.master);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  shoot(v = 1, heavy = 1) {
    const p = 0.85 + Math.random() * 0.3;
    this.noise(0.12 * heavy, 0.5 * v, 4000 * p, 'lowpass', 400, 0.7);
    this.tone('square', 900 * p / heavy, 120, 0.09 * heavy, 0.12 * v);
    this.tone('sine', 160 / heavy, 40, 0.12 * heavy, 0.35 * v);
  }
  // shotgun: a wide thump with a tail, then the pump (not on automatic ones)
  shotgun(v = 1, heavy = 1, auto = false) {
    const p = 0.9 + Math.random() * 0.2;
    this.noise(0.28 * heavy, 0.85 * v, 2600 * p, 'lowpass', 160, 0.6);
    this.noise(0.5, 0.25 * v, 700, 'lowpass', 90, 0.8, 0.04);
    this.tone('sine', 120 * p, 32, 0.24 * heavy, 0.6 * v);
    this.tone('square', 420 * p, 70, 0.08, 0.12 * v);
    if (!auto) { this.noise(0.05, 0.14 * v, 2600, 'bandpass', 1800, 3, 0.24); this.noise(0.06, 0.16 * v, 1700, 'bandpass', 2600, 3, 0.36); }
  }
  // sniper: a hard crack, a deep body and an echo off the buildings
  sniper(v = 1, heavy = 1) {
    const p = 0.92 + Math.random() * 0.16;
    this.noise(0.07, 0.9 * v, 7000 * p, 'highpass', null, 0.7);
    this.noise(0.35 * heavy, 0.6 * v, 3200 * p, 'lowpass', 200, 0.7);
    this.tone('sine', 150, 30, 0.3 * heavy, 0.55 * v);
    this.tone('sawtooth', 1400 * p, 160, 0.09, 0.12 * v);
    this.noise(0.5, 0.16 * v, 1500, 'bandpass', 500, 1, 0.2); this.noise(0.5, 0.07 * v, 1100, 'bandpass', 400, 1, 0.42);
  }
  bow(v = 1) { this.noise(0.12, 0.18 * v, 1800, 'bandpass', 500, 2); this.tone('triangle', 260, 110, 0.14, 0.14 * v); }
  // another gun in the hands: cloth, then a rack (shotgun), a bolt (sniper) or a click (rifle)
  gunSwap(gun, half = 0.25, v = 1) {
    if (v <= 0.01) return;
    this.noise(0.14, 0.14 * v, 700, 'bandpass', 300, 1.5);
    if (gun === 1) { this.noise(0.06, 0.24 * v, 2400, 'bandpass', 1500, 3, half); this.noise(0.07, 0.26 * v, 1500, 'bandpass', 2600, 3, half + 0.11); }
    else if (gun === 2) { this.tone('square', 700, 660, 0.03, 0.06 * v, half); this.noise(0.05, 0.18 * v, 3600, 'bandpass', 2600, 4, half + 0.05); this.tone('square', 420, 400, 0.04, 0.07 * v, half + 0.14); }
    else { this.tone('square', 320, 300, 0.04, 0.07 * v, half); this.tone('square', 520, 500, 0.04, 0.07 * v, half + 0.09); }
  }
  boom(v = 1, size = 1) {
    this.noise(0.6 + size * 0.1, 0.9 * v, 1800, 'lowpass', 60, 0.8);
    this.tone('sine', 90, 25, 0.6, 0.8 * v);
    this.tone('triangle', 200, 40, 0.25, 0.3 * v);
  }
  hit(crit) {
    this.tone('square', crit ? 1800 : 1200, crit ? 2400 : 900, 0.06, 0.12);
    if (crit) this.tone('sine', 2600, 3200, 0.1, 0.12, 0.03);
  }
  hurt() { this.noise(0.15, 0.4, 900, 'bandpass', 300, 2); this.tone('sawtooth', 220, 90, 0.15, 0.12); }
  kill() { [660, 880, 1320].forEach((f, i) => this.tone('triangle', f, f * 1.01, 0.18, 0.18, i * 0.06)); }
  jump() { this.tone('sine', 300, 650, 0.12, 0.12); this.noise(0.1, 0.08, 2000, 'highpass'); }
  airJump() { this.tone('sine', 500, 1100, 0.15, 0.13); this.noise(0.15, 0.1, 3000, 'bandpass', 6000, 2); }
  land(k = 1) { this.noise(0.12, 0.2 * k, 500, 'lowpass', 100); }
  dash() { this.noise(0.3, 0.35, 600, 'bandpass', 4000, 1.5); this.tone('sawtooth', 200, 800, 0.2, 0.08); }
  pick(r = 0) { [523, 659, 784, 1046, 1318, 1568].slice(0, 3 + r).forEach((f, i) => this.tone('triangle', f, f, 0.16, 0.14, i * 0.05)); }
  death() { this.tone('sawtooth', 400, 60, 0.6, 0.2); this.noise(0.5, 0.4, 1500, 'lowpass', 100); }
  gunReload() { this.tone('square', 300, 280, 0.04, 0.06); this.tone('square', 500, 480, 0.04, 0.06, 0.12); }
  empty() { this.tone('square', 180, 160, 0.04, 0.08); }
  zap() { this.noise(0.18, 0.25, 3000, 'bandpass', 8000, 4); this.tone('sawtooth', 1500, 300, 0.15, 0.08); }
  slash(v = 1, hit = false) {
    this.noise(0.16, 0.32 * v, 2200, 'bandpass', 7000, 3);
    if (hit) { this.noise(0.12, 0.45 * v, 700, 'lowpass', 120); this.tone('sawtooth', 260, 90, 0.12, 0.12 * v); }
  }
  // gun onto the back + knife out (shiiing), or knife away + rifle click
  swap(toKnife, half = 0.25, v = 1) {
    if (v <= 0.01) return;
    if (toKnife) {
      this.noise(0.14, 0.18 * v, 700, 'bandpass', 300, 1.5);
      this.tone('square', 200, 170, 0.05, 0.05 * v, 0.08);
      this.noise(0.3, 0.16 * v, 5200, 'highpass', null, 1, half);
      this.tone('sine', 2600, 3900, 0.32, 0.06 * v, half);
      this.tone('sine', 5200, 6100, 0.2, 0.025 * v, half + 0.03);
    } else {
      this.noise(0.18, 0.12 * v, 4200, 'highpass', null, 1);
      this.tone('sine', 3400, 2400, 0.18, 0.04 * v);
      this.tone('square', 320, 300, 0.04, 0.07 * v, half);
      this.tone('square', 520, 500, 0.04, 0.07 * v, half + 0.09);
    }
  }
  wave(v = 1) {
    if (v <= 0.01) return;
    this.noise(0.4, 0.3 * v, 900, 'bandpass', 5000, 2.5);
    this.tone('sawtooth', 260, 1100, 0.22, 0.05 * v);
    this.tone('sine', 1800, 700, 0.3, 0.05 * v);
  }
  throwSnd() { this.noise(0.35, 0.25, 800, 'bandpass', 2500, 2); }
  slam() { this.tone('sine', 120, 30, 0.5, 0.6); this.noise(0.4, 0.6, 900, 'lowpass', 80); }
  hole() { this.tone('sine', 200, 30, 1.2, 0.35); this.noise(1.2, 0.2, 400, 'lowpass', 60); }
  spawn() { this.tone('sine', 300, 1200, 0.35, 0.15); this.tone('triangle', 600, 2400, 0.35, 0.08, 0.05); }
  slide(v = 1) { if (v < 0.02) return; this.noise(0.5, 0.3 * v, 900, 'bandpass', 300, 1.2); this.noise(0.25, 0.12 * v, 4000, 'highpass', 1500); }
  leap(v = 1) { if (v < 0.02) return; this.noise(0.4, 0.3 * v, 400, 'bandpass', 3500, 1.4); this.tone('sine', 220, 880, 0.3, 0.16 * v); }
  guard(v = 1) { if (v < 0.02) return; this.tone('triangle', 330, 660, 0.18, 0.16 * v); this.tone('sine', 990, 1320, 0.35, 0.07 * v, 0.05); }
  blocked(v = 1) { this.tone('triangle', 1400, 700, 0.12, 0.16 * v); this.noise(0.08, 0.18 * v, 5000, 'bandpass', 2500, 3); }
  warp(v = 1) { if (v > 0.01) this.tone('sine', 1700, 500, 0.12, 0.09 * v); }
  click() { this.tone('square', 800, 800, 0.03, 0.06); }
  casing() { const f = 3800 + Math.random() * 900; this.tone('sine', f, f * 0.97, 0.05, 0.025); this.tone('sine', f * 1.5, f * 1.45, 0.04, 0.015, 0.01); }
}
