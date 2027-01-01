// ============================================================
//  FX — particles, explosions, debris, lights, rings, lightning
// ============================================================
import * as THREE from 'three';

const VERT = `
attribute float size; attribute float alpha; attribute vec3 color;
varying vec3 vColor; varying float vAlpha;
uniform float uScale;
void main(){
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = clamp(size * uScale / -mv.z, 0.0, 256.0);
  vColor = color; vAlpha = alpha;
}`;
const FRAG_ADD = `
varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d); a *= a;
  float core = smoothstep(0.18, 0.0, d);
  gl_FragColor = vec4(vColor * (a + core * 1.5), a * vAlpha);
}`;
const FRAG_SMOKE = `
varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.15, d);
  gl_FragColor = vec4(vColor, a * vAlpha);
}`;

// What changes every frame goes to the graphics card through several sets of buffers in turn: writing into a set that it
// is still drawing from made some drivers stop the game for up to 0.25 s, every time.
const TURNS = 4;
class Turns {
  // arrays: { name: [Float32Array, numbers per corner] } that change · fixed: attributes that stay the same · index
  constructor(arrays, fixed = {}, index = null) {
    this.sets = Array.from({ length: TURNS }, () => {
      const g = new THREE.BufferGeometry();
      for (const k in arrays) g.setAttribute(k, new THREE.BufferAttribute(arrays[k][0], arrays[k][1]).setUsage(THREE.DynamicDrawUsage));
      for (const k in fixed) g.setAttribute(k, fixed[k]);
      if (index) g.setIndex(index);
      g.setDrawRange(0, 0);
      return g;
    });
    this.names = Object.keys(arrays); this.i = 0;
  }
  get now() { return this.sets[this.i]; }
  // the first n corners have changed: the next set takes them
  send(n) {
    this.i = (this.i + 1) % TURNS;
    const g = this.now;
    for (const k of this.names) { const a = g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, Math.max(1, n) * a.itemSize); a.needsUpdate = true; }
    return g;
  }
  dispose() { for (const g of this.sets) g.dispose(); }
}

export class PointCloud {
  constructor(scene, max, additive) {
    this.max = max; this.n = 0;
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3);
    this.sz = new Float32Array(max); this.al = new Float32Array(max);
    this.vel = new Float32Array(max * 3); this.life = new Float32Array(max); this.maxLife = new Float32Array(max);
    this.s0 = new Float32Array(max); this.s1 = new Float32Array(max); this.grav = new Float32Array(max);
    this.drag = new Float32Array(max); this.a0 = new Float32Array(max);
    this.turns = new Turns({ position: [this.pos, 3], color: [this.col, 3], size: [this.sz, 1], alpha: [this.al, 1] });
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uScale: { value: 500 } }, vertexShader: VERT, fragmentShader: additive ? FRAG_ADD : FRAG_SMOKE,
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(this.turns.now, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = additive ? 5 : 4;
    scene.add(this.points);
  }
  spawn(x, y, z, vx, vy, vz, r, g, b, size, life, grav = 0, drag = 0, endSize = 0, alpha = 1) {
    let i;
    if (this.n < this.max) i = this.n++; else i = (Math.random() * this.max) | 0;
    const i3 = i * 3;
    this.pos[i3] = x; this.pos[i3 + 1] = y; this.pos[i3 + 2] = z;
    this.vel[i3] = vx; this.vel[i3 + 1] = vy; this.vel[i3 + 2] = vz;
    this.col[i3] = r; this.col[i3 + 1] = g; this.col[i3 + 2] = b;
    this.life[i] = this.maxLife[i] = life; this.s0[i] = size; this.s1[i] = endSize;
    this.grav[i] = grav; this.drag[i] = drag; this.a0[i] = alpha; this.sz[i] = size; this.al[i] = alpha;
  }
  kill(i) {
    const j = --this.n;
    if (i === j) return;
    const i3 = i * 3, j3 = j * 3;
    for (let k = 0; k < 3; k++) { this.pos[i3 + k] = this.pos[j3 + k]; this.vel[i3 + k] = this.vel[j3 + k]; this.col[i3 + k] = this.col[j3 + k]; }
    this.life[i] = this.life[j]; this.maxLife[i] = this.maxLife[j]; this.s0[i] = this.s0[j]; this.s1[i] = this.s1[j];
    this.grav[i] = this.grav[j]; this.drag[i] = this.drag[j]; this.a0[i] = this.a0[j]; this.sz[i] = this.sz[j]; this.al[i] = this.al[j];
  }
  update(dt) {
    for (let i = 0; i < this.n; i++) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) { this.kill(i); i--; continue; }
      const i3 = i * 3, dr = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[i3] *= dr; this.vel[i3 + 1] = this.vel[i3 + 1] * dr - this.grav[i] * dt; this.vel[i3 + 2] *= dr;
      this.pos[i3] += this.vel[i3] * dt; this.pos[i3 + 1] += this.vel[i3 + 1] * dt; this.pos[i3 + 2] += this.vel[i3 + 2] * dt;
      const t = 1 - this.life[i] / this.maxLife[i];
      this.sz[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * t;
      this.al[i] = this.a0[i] * (1 - t * t);
    }
    this.points.visible = this.n > 0;
    if (this.n) { this.points.geometry = this.turns.send(this.n); this.points.geometry.setDrawRange(0, this.n); } // (only the live part)
  }
}

// Many copies of one small shape (debris, bullet holes, shell casings) in a single mesh: their corners are worked out here
// and sent like the particles. (As an InstancedMesh, whose places change all the time, some drivers stopped the game for
// up to seconds to wait for the graphics card.)
export class Many extends THREE.Mesh {
  constructor(shape, mat, max) {
    const V = shape.attributes.position.count, idx = [], arr = () => new Float32Array(max * V * 3), P = arr(), N = arr(), C = mat.vertexColors ? arr() : null, fixed = {};
    for (let k = 0; k < max; k++) for (const v of shape.index.array) idx.push(k * V + v);
    if (mat.map) { const uv = new Float32Array(max * V * 2); for (let k = 0; k < max; k++) uv.set(shape.attributes.uv.array, k * V * 2); fixed.uv = new THREE.BufferAttribute(uv, 2); }
    const turns = new Turns({ position: [P, 3], normal: [N, 3], ...(C ? { color: [C, 3] } : {}) }, fixed, new THREE.BufferAttribute(new Uint16Array(idx), 1));
    super(turns.now, mat);
    Object.assign(this, { turns, V, P, N, C, per: shape.index.count, P0: shape.attributes.position.array, N0: shape.attributes.normal.array, n: 0 });
    this.frustumCulled = false; this.visible = false;
  }
  get count() { return this.n; }
  set count(n) { this.n = n; this.visible = n > 0; this.geometry.setDrawRange(0, n * this.per); }
  // copy k at matrix M (moved, turned, and scaled the same in all directions)
  put(k, M, c) {
    const V = this.V * 3, P = this.P, N = this.N, C = c && this.C, S = this.P0, T = this.N0, e = M.elements, s = 1 / (Math.hypot(e[0], e[1], e[2]) || 1);
    for (let v = 0, o = k * V; v < V; v += 3, o += 3) {
      const x = S[v], y = S[v + 1], z = S[v + 2], a = T[v] * s, b = T[v + 1] * s, d = T[v + 2] * s;
      for (let q = 0; q < 3; q++) { P[o + q] = e[q] * x + e[4 + q] * y + e[8 + q] * z + e[12 + q]; N[o + q] = e[q] * a + e[4 + q] * b + e[8 + q] * d; }
      if (C) { C[o] = c.r; C[o + 1] = c.g; C[o + 2] = c.b; }
    }
  }
  // once every frame, also when nothing changed: a buffer that stays the same for a while is moved to memory where the
  // next write waits for the graphics card (up to 0.9 s on Windows). All of it is only a few KB.
  send() {
    if (!this.n) return;
    this.geometry = this.turns.send(this.n * this.V); this.geometry.setDrawRange(0, this.n * this.per);
  }
}

const _c = new THREE.Color();
const rnd = (a, b) => a + Math.random() * (b - a);
function randDir(out, s = 1) {
  const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, q = Math.sqrt(1 - u * u);
  out[0] = Math.cos(a) * q * s; out[1] = u * s; out[2] = Math.sin(a) * q * s;
  return out;
}

// crescent: a unit-radius arc in the XY plane bulging toward +Y, thin at both ends and
// brightest near the end of the swing (left side), so it reads as a motion trail
const crescents = {};
export function crescentGeo(span, width = 0.42) {
  const key = span + '_' + width;
  if (crescents[key]) return crescents[key];
  const N = 40, pos = [], col = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = Math.PI / 2 - span / 2 + span * t;
    const w = width * Math.sin(Math.PI * Math.pow(t, 0.75)), ri = 1 - w;
    pos.push(Math.cos(a), Math.sin(a), 0, Math.cos(a) * ri, Math.sin(a) * ri, 0);
    const b = 0.15 + 0.85 * Math.pow(t, 1.4);
    col.push(b, b, b, 0, 0, 0);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return (crescents[key] = g);
}
const TRAIL_MAX = 72;
// Catmull-Rom between b and c (a, d = neighbours), written into arr at o
function crom(a, b, c, d, t, arr, o) {
  const t2 = t * t, t3 = t2 * t;
  const f = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  arr[o] = f(a.x, b.x, c.x, d.x); arr[o + 1] = f(a.y, b.y, c.y, d.y); arr[o + 2] = f(a.z, b.z, c.z, d.z);
}
const arcMat = (color, k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
const _bx = new THREE.Vector3(), _by = new THREE.Vector3(), _bz = new THREE.Vector3(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _qz = new THREE.Quaternion(), _Z = new THREE.Vector3(0, 0, 1);
// orientation for a crescent: X = right, Y = forward, rolled by tilt around forward
export function arcQuat(fwd, right, tilt, out = new THREE.Quaternion()) {
  _by.copy(fwd).normalize();
  _bx.copy(right).addScaledVector(_by, -right.dot(_by)).normalize();
  _bz.crossVectors(_bx, _by);
  out.setFromRotationMatrix(_m4.makeBasis(_bx, _by, _bz));
  return out.multiply(_qz.setFromAxisAngle(new THREE.Vector3(0, 1, 0), tilt));
}

export class FX {
  constructor(scene, world, quality) {
    this.scene = scene; this.world = world;
    this.q = quality === 'low' ? 0.45 : quality === 'medium' ? 0.75 : 1;
    this.glow = new PointCloud(scene, 9000, true);
    this.smoke = new PointCloud(scene, 3000, false);
    this.shake = 0;
    this.time = 0;
    // debris cubes
    this.debrisMax = 600;
    this.debris = new Many(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.2, vertexColors: true }), this.debrisMax);
    this.debris.castShadow = true; scene.add(this.debris);
    this.dl = [];
    this.nLights = 4;
    // light pool
    this.lights = [];
    const nL = 4;
    for (let i = 0; i < nL; i++) {
      const l = new THREE.PointLight(0xffaa55, 0, 18, 2);
      scene.add(l);
      this.lights.push({ l, t: 0, dur: 1, base: 0 });
    }
    // rings
    this.rings = [];
    const ringGeo = new THREE.RingGeometry(0.85, 1, 48);
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
      m.visible = false; scene.add(m);
      this.rings.push({ m, t: 0, dur: 1, r0: 0, r1: 1 });
    }
    // flash spheres
    this.flashes = [];
    const sg = new THREE.SphereGeometry(1, 20, 14);
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      m.visible = false; scene.add(m);
      this.flashes.push({ m, t: 0, dur: 1, r0: 0, r1: 1 });
    }
    // knife slash arcs
    this.arcs = [];
    // weapon trails (ribbons behind swinging blades) and glowing cut streaks
    this.trails = new Map();
    this.streaks = [];
    // lightning
    this.bolts = [];
    // black holes
    this.holes = [];
    const hg = new THREE.SphereGeometry(1, 24, 16);
    this.holeGeo = hg;
  }

  // fewer dynamic lights = much cheaper pixels (each light is paid by every lit pixel)
  setLightCount(n) { this.nLights = n; this.lights.forEach((L, i) => { L.l.visible = i < n; }); }
  setScale(px) { this.glow.mat.uniforms.uScale.value = px; this.smoke.mat.uniforms.uScale.value = px; }

  // ---------- primitives ----------
  light(pos, color, intensity, dur, dist = 18) {
    if (!this.nLights) return;
    const pool = this.lights.slice(0, this.nLights);
    let best = pool[0];
    for (const L of pool) if (L.t <= 0) { best = L; break; } else if (L.t < best.t) best = L;
    best.l.position.copy(pos); best.l.color.set(color); best.l.distance = dist;
    best.base = intensity; best.t = best.dur = dur; best.l.intensity = intensity;
  }
  ring(pos, color, r0, r1, dur, normal) {
    const R = this.rings.find((x) => x.t <= 0) || this.rings[0];
    R.m.position.copy(pos);
    if (normal) R.m.lookAt(pos.x + normal.x, pos.y + normal.y, pos.z + normal.z);
    else R.m.rotation.set(-Math.PI / 2, 0, 0);
    R.m.material.color.set(color).multiplyScalar(3);
    R.t = R.dur = dur; R.r0 = r0; R.r1 = r1; R.m.visible = true;
  }
  flash(pos, color, r0, r1, dur) {
    const F = this.flashes.find((x) => x.t <= 0) || this.flashes[0];
    F.m.position.copy(pos); F.m.material.color.set(color).multiplyScalar(2.5);
    F.t = F.dur = dur; F.r0 = r0; F.r1 = r1; F.m.visible = true;
  }
  burst(pos, color, n, speed, size, life, grav = 0, drag = 2) {
    _c.set(color);
    const d = [0, 0, 0];
    n = Math.ceil(n * this.q);
    for (let i = 0; i < n; i++) {
      randDir(d, speed * rnd(0.3, 1));
      const k = rnd(0.7, 1.6);
      this.glow.spawn(pos.x, pos.y, pos.z, d[0], d[1], d[2], _c.r * k, _c.g * k, _c.b * k, size * rnd(0.6, 1.3), life * rnd(0.6, 1.2), grav, drag, 0);
    }
  }
  smokePuff(pos, n, spread, size, life, dark = 0.25, rise = 1.5) {
    n = Math.ceil(n * this.q);
    for (let i = 0; i < n; i++) {
      const v = dark * rnd(0.7, 1.3);
      this.smoke.spawn(pos.x + rnd(-spread, spread), pos.y + rnd(-spread, spread) * 0.5, pos.z + rnd(-spread, spread),
        rnd(-1, 1), rnd(0.5, 1) * rise, rnd(-1, 1), v, v * 0.9, v * 1.1, size * rnd(0.6, 1.2), life * rnd(0.7, 1.3), -0.4, 0.8, size * 2.2, 0.6);
    }
  }
  debrisBurst(pos, color, n, speed, size = 0.25) {
    n = Math.ceil(n * this.q);
    for (let i = 0; i < n; i++) {
      if (this.dl.length >= this.debrisMax) this.dl.shift();
      const d = randDir([0, 0, 0], speed * rnd(0.4, 1));
      this.dl.push({
        p: new THREE.Vector3(pos.x + rnd(-0.4, 0.4), pos.y + rnd(-0.5, 0.5), pos.z + rnd(-0.4, 0.4)),
        v: new THREE.Vector3(d[0], Math.abs(d[1]) + speed * 0.4, d[2]),
        r: new THREE.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6)), w: new THREE.Vector3(rnd(-12, 12), rnd(-12, 12), rnd(-12, 12)),
        s: size * rnd(0.5, 1.4), t: rnd(2.5, 4), c: new THREE.Color(color).multiplyScalar(rnd(0.7, 1.2)),
      });
    }
  }

  // ---------- composite effects ----------
  muzzle(pos, dir, color, big = 1) {
    _c.set(color);
    const n = Math.ceil(10 * this.q);
    for (let i = 0; i < n; i++) {
      const s = rnd(4, 16) * big;
      this.glow.spawn(pos.x, pos.y, pos.z, dir.x * s + rnd(-2, 2), dir.y * s + rnd(-2, 2), dir.z * s + rnd(-2, 2), _c.r * 2, _c.g * 2, _c.b * 2, rnd(0.2, 0.45) * big, rnd(0.05, 0.14), 0, 6, 0);
    }
    this.glow.spawn(pos.x, pos.y, pos.z, 0, 0, 0, 3, 2.6, 2, 1.1 * big, 0.06, 0, 0, 0.4);
    this.light(pos, color, 6 * big, 0.07, 10);
  }
  sparks(pos, normal, color, n = 10) {
    _c.set(color);
    n = Math.ceil(n * this.q);
    for (let i = 0; i < n; i++) {
      const d = randDir([0, 0, 0], rnd(3, 12));
      if (normal) { d[0] += normal[0] * 6; d[1] += normal[1] * 6; d[2] += normal[2] * 6; }
      this.glow.spawn(pos.x, pos.y, pos.z, d[0], d[1], d[2], _c.r * 2, _c.g * 2, _c.b * 2, rnd(0.08, 0.2), rnd(0.15, 0.4), 18, 1, 0);
    }
    this.glow.spawn(pos.x, pos.y, pos.z, 0, 0, 0, _c.r * 2, _c.g * 2, _c.b * 2, 0.8, 0.08, 0, 0, 0.2);
  }
  explosion(pos, radius, color) {
    const r = Math.max(1, radius);
    this.flash(pos, '#fff3d0', r * 0.2, r * 1.1, 0.18);
    this.flash(pos, color, r * 0.4, r * 1.5, 0.35);
    this.ring(pos, color, 0.2, r * 2.2, 0.45);
    this.ring(pos.clone().add(new THREE.Vector3(0, 0.3, 0)), '#ffffff', 0.2, r * 1.5, 0.3);
    this.burst(pos, '#ffb347', 30 + r * 10, 8 + r * 4, 0.5 + r * 0.12, 0.7, 4, 2.5);
    this.burst(pos, color, 20 + r * 6, 10 + r * 5, 0.3, 0.9, 10, 1.5);
    this.burst(pos, '#ffffff', 10, 22 + r * 4, 0.15, 0.4, 20, 0.5);
    this.smokePuff(pos, 8 + r * 3, r * 0.6, 1.2 + r * 0.4, 1.6, 0.18, 2.5);
    this.debrisBurst(pos, '#2c2c34', Math.min(12, 3 + r * 2), 8 + r * 2, 0.18);
    this.light(pos, color, 30 + r * 10, 0.4, 10 + r * 5);
  }
  deathBurst(pos, color, scale = 1) {
    const p = pos.clone(); p.y += 0.9 * scale;
    this.debrisBurst(p, color, 34, 11, 0.28 * scale);
    this.debrisBurst(p, '#1d1f26', 10, 9, 0.18 * scale);
    this.burst(p, color, 60, 14, 0.5, 1, 4, 2);
    this.burst(p, '#ffffff', 25, 20, 0.2, 0.5, 10, 1);
    this.flash(p, color, 0.5, 3.5, 0.3);
    this.ring(p, color, 0.3, 6, 0.5);
    this.light(p, color, 25, 0.5, 14);
  }
  spawnBeam(pos, color) {
    _c.set(color);
    for (let i = 0; i < 40 * this.q; i++) {
      const a = Math.random() * 6.28, r = rnd(0.3, 1);
      this.glow.spawn(pos.x + Math.cos(a) * r, pos.y + rnd(0, 0.3), pos.z + Math.sin(a) * r, 0, rnd(4, 14), 0, _c.r * 1.5, _c.g * 1.5, _c.b * 1.5, rnd(0.15, 0.35), rnd(0.5, 1), 0, 1.5, 0);
    }
    this.ring(pos.clone().add(new THREE.Vector3(0, 0.1, 0)), color, 0.2, 2.5, 0.5);
    this.light(pos.clone().add(new THREE.Vector3(0, 1, 0)), color, 15, 0.5, 10);
  }
  jumpRing(pos, color) {
    this.ring(pos.clone().add(new THREE.Vector3(0, 0.08, 0)), color, 0.3, 1.6, 0.3);
    this.burst(pos, color, 8, 4, 0.2, 0.3, -2, 3);
  }
  landDust(pos, k = 1) {
    for (let i = 0; i < 10 * k * this.q; i++) {
      const a = Math.random() * 6.28, s = rnd(2, 5) * k;
      this.smoke.spawn(pos.x, pos.y + 0.1, pos.z, Math.cos(a) * s, rnd(0.2, 1), Math.sin(a) * s, 0.55, 0.5, 0.6, rnd(0.4, 0.7), rnd(0.4, 0.7), 0, 3, 1.4, 0.35);
    }
  }
  sprintTrail(pos, color) {
    _c.set(color);
    this.glow.spawn(pos.x + rnd(-0.3, 0.3), pos.y + rnd(0.1, 1.4), pos.z + rnd(-0.3, 0.3), rnd(-0.5, 0.5), rnd(0, 0.6), rnd(-0.5, 0.5), _c.r * 1.3, _c.g * 1.3, _c.b * 1.3, rnd(0.12, 0.3), rnd(0.25, 0.5), 0, 1, 0);
  }
  dashBurst(pos, dir, color) {
    _c.set(color);
    for (let i = 0; i < 40 * this.q; i++) {
      const s = rnd(4, 14);
      this.glow.spawn(pos.x + rnd(-0.4, 0.4), pos.y + rnd(0.2, 1.6), pos.z + rnd(-0.4, 0.4), -dir.x * s, rnd(-1, 1), -dir.z * s, _c.r * 1.5, _c.g * 1.5, _c.b * 1.5, rnd(0.2, 0.4), rnd(0.2, 0.5), 0, 4, 0);
    }
    this.ring(pos.clone().add(new THREE.Vector3(0, 1, 0)), color, 0.3, 2.5, 0.3, dir);
  }
  confetti(pos, n = 30) {
    const cols = [[3, 0.4, 0.6], [0.4, 3, 0.6], [0.4, 1.4, 3], [3, 2.4, 0.3], [2, 0.6, 3], [3, 3, 3]];
    for (let i = 0; i < n * this.q; i++) {
      const c = cols[(Math.random() * cols.length) | 0];
      const d = randDir([0, 0, 0], rnd(4, 12));
      this.glow.spawn(pos.x, pos.y, pos.z, d[0], Math.abs(d[1]) + 4, d[2], c[0], c[1], c[2], rnd(0.15, 0.3), rnd(1, 2), 9, 1.5, 0.1);
    }
  }
  heal(pos) {
    for (let i = 0; i < 16 * this.q; i++) this.glow.spawn(pos.x + rnd(-0.6, 0.6), pos.y + rnd(0, 1.8), pos.z + rnd(-0.6, 0.6), 0, rnd(1, 3), 0, 0.5, 3, 0.8, rnd(0.15, 0.3), rnd(0.5, 0.9), 0, 1, 0);
  }
  flames(pos, scale = 1) {
    for (let i = 0; i < 2; i++) this.glow.spawn(pos.x + rnd(-0.4, 0.4) * scale, pos.y + rnd(0.3, 1.8) * scale, pos.z + rnd(-0.4, 0.4) * scale, rnd(-0.4, 0.4), rnd(2, 4), rnd(-0.4, 0.4), 3, rnd(0.8, 1.4), 0.2, rnd(0.25, 0.45), rnd(0.25, 0.45), -2, 1, 0);
    if (Math.random() < 0.3) this.smoke.spawn(pos.x, pos.y + 2 * scale, pos.z, 0, 2, 0, 0.15, 0.13, 0.12, 0.4, 0.8, -1, 0.5, 1.2, 0.4);
  }
  frost(pos, scale = 1) {
    if (Math.random() < 0.6) this.glow.spawn(pos.x + rnd(-0.5, 0.5) * scale, pos.y + rnd(0.2, 1.8) * scale, pos.z + rnd(-0.5, 0.5) * scale, rnd(-0.3, 0.3), rnd(-0.5, 0.5), rnd(-0.3, 0.3), 0.6, 1.8, 3, rnd(0.1, 0.25), rnd(0.4, 0.8), 1, 1, 0);
  }
  trail(pos, color, size) {
    _c.set(color);
    this.glow.spawn(pos.x, pos.y, pos.z, rnd(-0.3, 0.3), rnd(-0.3, 0.3), rnd(-0.3, 0.3), _c.r, _c.g, _c.b, size, rnd(0.12, 0.25), 0, 0, 0);
  }
  // one of each kind of mesh made on the spot (lightning, slashes, blade trails, streaks, black holes), to build their shaders early
  samples() {
    const line = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 1, 0)]);
    const basic = (o) => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, ...o });
    return [
      new THREE.Line(line, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, toneMapped: false })),
      new THREE.Mesh(crescentGeo(2.4), arcMat('#ffffff')), new THREE.Mesh(crescentGeo(2.4), basic({ vertexColors: true, side: THREE.DoubleSide })),
      new THREE.Mesh(this.holeGeo, basic()), new THREE.Mesh(this.holeGeo, new THREE.MeshBasicMaterial({ color: 0x000000 })),
    ];
  }
  zap(points, color) {
    const pts = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      const segs = 8;
      for (let s = 0; s <= segs; s++) {
        const t = s / segs, j = s === 0 || s === segs ? 0 : 0.6;
        pts.push(new THREE.Vector3(a.x + (b.x - a.x) * t + rnd(-j, j), a.y + (b.y - a.y) * t + rnd(-j, j), a.z + (b.z - a.z) * t + rnd(-j, j)));
      }
      this.sparks(new THREE.Vector3(b.x, b.y, b.z), null, color, 8);
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.Line(g, new THREE.LineBasicMaterial({ color: new THREE.Color(color).multiplyScalar(4), transparent: true, blending: THREE.AdditiveBlending, toneMapped: false }));
    this.scene.add(m);
    this.bolts.push({ m, t: 0.18 });
    for (const p of pts) if (Math.random() < 0.4) this.trail(p, color, 0.35);
  }
  // a glowing slash arc around origin (the swinging player), sweeping in the swing direction
  slash(origin, fwd, right, radius, color, span = 2.4, tilt = 0, dir = 1, dur = 0.24) {
    let A = this.arcs.find((x) => x.t <= 0);
    if (!A) {
      if (this.arcs.length >= 14) A = this.arcs[0];
      else {
        const m = new THREE.Mesh(crescentGeo(2.4), arcMat('#ffffff')), e = new THREE.Mesh(crescentGeo(2.4, 0.07), arcMat('#ffffff', 4));
        m.add(e); m.frustumCulled = e.frustumCulled = false; m.renderOrder = e.renderOrder = 6; m.visible = false; this.scene.add(m);
        A = { m, e, t: 0 }; this.arcs.push(A);
      }
    }
    A.m.geometry = crescentGeo(span); A.e.geometry = crescentGeo(span, 0.07);
    A.m.material.color.set(color).multiplyScalar(5);
    A.m.position.copy(origin);
    A.q0 = arcQuat(fwd, right, tilt, A.q0 || new THREE.Quaternion());
    A.t = A.dur = dur; A.r = radius; A.dir = dir; A.m.visible = true;
    // sparks flung along the arc
    _c.set(color);
    const n = Math.ceil(26 * this.q);
    for (let i = 0; i < n; i++) {
      const t = Math.random(), a = Math.PI / 2 - span / 2 + span * t;
      const ca = Math.cos(a) * dir, sa = Math.sin(a), rr = radius * rnd(0.75, 1.02);
      _bx.set(ca * rr, sa * rr, 0).applyQuaternion(A.q0);
      _by.set(-sa * dir, Math.cos(a), 0).applyQuaternion(A.q0).multiplyScalar(rnd(3, 9)); // tangent, along the swing
      const k = rnd(1, 2.2);
      this.glow.spawn(origin.x + _bx.x, origin.y + _bx.y, origin.z + _bx.z, _by.x + _bx.x * 1.5, _by.y + _bx.y * 1.5 + 1, _by.z + _bx.z * 1.5,
        _c.r * k, _c.g * k, _c.b * k, rnd(0.07, 0.2), rnd(0.2, 0.45) * (0.4 + t), 6, 2.5, 0);
    }
  }
  // a slash wave: soft outer glow, a bright coloured crescent, a white-hot edge and two
  // fading afterimages trailing behind it (local +Z is behind). The caller moves and removes it.
  crescentMesh(color, span = 2.2) {
    const m = new THREE.Mesh(crescentGeo(span, 0.42), arcMat(color, 3.4));
    const glow = new THREE.Mesh(crescentGeo(span * 1.06, 0.9), arcMat(color, 0.9)); glow.scale.setScalar(1.14); glow.position.z = 0.02; m.add(glow);
    const edge = new THREE.Mesh(crescentGeo(span * 0.96, 0.09), arcMat('#ffffff', 3.2)); edge.position.z = -0.01; m.add(edge);
    for (let i = 1; i <= 2; i++) {
      const e = new THREE.Mesh(crescentGeo(span * (1 - i * 0.06), 0.3), arcMat(color, 1.5 / i));
      e.position.set(0, -0.06 * i, 0.32 * i); e.scale.setScalar(1 - i * 0.08); m.add(e);
    }
    m.renderOrder = 6; m.traverse((o) => { o.frustumCulled = false; o.renderOrder = 6; }); this.scene.add(m);
    return m;
  }
  // ---- weapon trail: call every frame while a blade swings; the ribbon from the blade's base to its
  // tip over the last ~0.15 s is smoothed with Catmull-Rom and fades from white-hot to the knife colour
  trailPoint(id, base, tip, color, scene = this.scene) {
    let T = this.trails.get(id);
    if (!T) {
      const MAX = TRAIL_MAX, idx = [];
      for (let i = 0; i < MAX - 1; i++) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      const turns = new Turns({ position: [new Float32Array(MAX * 2 * 3), 3], color: [new Float32Array(MAX * 2 * 3), 3] }, {}, new THREE.BufferAttribute(new Uint16Array(idx), 1));
      const m = new THREE.Mesh(turns.now, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
      m.frustumCulled = false; m.renderOrder = 7;
      T = { m, turns, pts: [], col: new THREE.Color(), idle: 0 };
      this.trails.set(id, T);
    }
    if (T.m.parent !== scene) scene.add(T.m);
    T.col.set(color); T.idle = 0;
    const last = T.pts[T.pts.length - 1];
    if (last && last.t.distanceToSquared(tip) < 1e-6) return;
    T.pts.push({ b: base.clone().lerp(tip, 0.45), t: tip.clone().lerp(base, -0.06), age: 0 });
    if (T.pts.length > 24) T.pts.shift();
  }
  _updateTrails(dt) {
    const LIFE = 0.16;
    for (const [id, T] of this.trails) {
      T.idle += dt;
      for (const p of T.pts) p.age += dt;
      while (T.pts.length && T.pts[0].age > LIFE) T.pts.shift();
      if (T.idle > 10) { T.m.parent && T.m.parent.remove(T.m); T.turns.dispose(); T.m.material.dispose(); this.trails.delete(id); continue; }
      const P = T.pts, n = P.length;
      if (n < 2) { T.m.visible = false; continue; }
      T.m.visible = true;
      const pos = T.m.geometry.attributes.position.array, col = T.m.geometry.attributes.color.array;
      const SUB = Math.max(1, Math.min(6, Math.floor((TRAIL_MAX - 1) / (n - 1))));
      let v = 0;
      for (let i = 0; i < n - 1 && v < TRAIL_MAX; i++) {
        const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(n - 1, i + 2)];
        for (let j = 0; j < SUB && v < TRAIL_MAX; j++) {
          const u = j / SUB;
          crom(p0.b, p1.b, p2.b, p3.b, u, pos, v * 6);
          crom(p0.t, p1.t, p2.t, p3.t, u, pos, v * 6 + 3);
          const age = p1.age + (p2.age - p1.age) * u, f = Math.max(0, 1 - age / LIFE), ff = f * f, hot = ff * ff * 0.7;
          // the outer edge is bright and turns white-hot near the blade; the inner edge fades out
          const r = T.col.r * ff * 1.5 + hot, g = T.col.g * ff * 1.5 + hot, b = T.col.b * ff * 1.5 + hot;
          col[v * 6] = 0; col[v * 6 + 1] = 0; col[v * 6 + 2] = 0;
          col[v * 6 + 3] = r; col[v * 6 + 4] = g; col[v * 6 + 5] = b;
          v++;
        }
      }
      if (v < TRAIL_MAX) { // newest sample, brightest
        const p = P[n - 1];
        pos.set([p.b.x, p.b.y, p.b.z, p.t.x, p.t.y, p.t.z], v * 6);
        col.set([0, 0, 0, T.col.r * 1.5 + 0.7, T.col.g * 1.5 + 0.7, T.col.b * 1.5 + 0.7], v * 6);
        v++;
      }
      T.m.geometry = T.turns.send(v * 2);
      T.m.geometry.setDrawRange(0, Math.max(0, (v - 1) * 6));
    }
  }
  // a glowing cut line from a to b (knife hits, dash-slash path); fades in dur seconds
  streak(a, b, color, width = 0.12, dur = 0.25) {
    const len = a.distanceTo(b);
    if (len < 0.01) return;
    const g = new THREE.Group();
    const core = new THREE.Mesh(this._streakGeo || (this._streakGeo = new THREE.BoxGeometry(1, 1, 1)), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    core.scale.set(width * 0.35, width * 0.35, len); g.add(core);
    const glow = new THREE.Mesh(this._streakGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    glow.scale.set(width, width, len * 1.02); g.add(glow);
    g.position.copy(a).lerp(b, 0.5); g.lookAt(b);
    this.scene.add(g);
    this.streaks.push({ g, t: dur, dur, w: width });
  }
  dropMesh(m) { this.scene.remove(m); m.traverse((o) => { if (o.material) o.material.dispose(); }); }
  blackHole(pos, dur, strength) {
    const m = new THREE.Mesh(this.holeGeo, new THREE.MeshBasicMaterial({ color: 0x000000 }));
    m.position.copy(pos); this.scene.add(m);
    const halo = new THREE.Mesh(this.holeGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.4, 3), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    halo.position.copy(pos); this.scene.add(halo);
    this.holes.push({ m, halo, p: pos.clone(), t: dur, dur, s: strength });
    this.light(pos, '#a06bff', 20, dur, 16);
  }

  // stop every effect that is still playing (leaving a round)
  clear() {
    for (const L of this.lights) L.t = 0;
    for (const l of [this.rings, this.flashes, this.arcs]) for (const x of l) { x.t = 0; x.m.visible = false; }
    for (const l of [this.streaks, this.bolts, this.holes]) for (const x of l) x.t = 0;
    for (const T of this.trails.values()) T.idle = Infinity;
    this.dl.length = 0; this.shake = 0;
    this.update(0); // removes and frees what just ended
    this.glow.n = this.smoke.n = 0;
    this.glow.update(0); this.smoke.update(0);
  }

  update(dt) {
    this.time += dt;
    this.glow.update(dt); this.smoke.update(dt);
    this.shake = Math.max(0, this.shake - dt * 2.5);
    for (const L of this.lights) {
      if (L.t > 0) { L.t -= dt; L.l.intensity = Math.max(0, L.base * (L.t / L.dur)); }
      else L.l.intensity = 0;
    }
    for (const R of this.rings) {
      if (R.t <= 0) continue;
      R.t -= dt;
      const k = 1 - R.t / R.dur, e = 1 - Math.pow(1 - k, 3);
      const s = R.r0 + (R.r1 - R.r0) * e;
      R.m.scale.set(s, s, s);
      R.m.material.opacity = 1 - k;
      if (R.t <= 0) R.m.visible = false;
    }
    for (const F of this.flashes) {
      if (F.t <= 0) continue;
      F.t -= dt;
      const k = 1 - F.t / F.dur, e = 1 - Math.pow(1 - k, 2);
      const s = F.r0 + (F.r1 - F.r0) * e;
      F.m.scale.set(s, s, s);
      F.m.material.opacity = (1 - k) * 0.9;
      if (F.t <= 0) F.m.visible = false;
    }
    this._updateTrails(dt);
    for (let i = this.streaks.length - 1; i >= 0; i--) {
      const S = this.streaks[i];
      S.t -= dt;
      const k = Math.max(0, S.t / S.dur);
      S.g.children.forEach((c, j) => { c.material.opacity = j ? k * 0.6 : k; c.scale.x = c.scale.y = S.w * (j ? 1 : 0.35) * (0.4 + 0.6 * k); });
      if (S.t <= 0) { this.scene.remove(S.g); S.g.children.forEach((c) => c.material.dispose()); this.streaks.splice(i, 1); }
    }
    for (const A of this.arcs) {
      if (A.t <= 0) continue;
      A.t -= dt;
      const k = 1 - Math.max(0, A.t) / A.dur, e = 1 - Math.pow(1 - k, 3);
      A.m.quaternion.copy(A.q0).multiply(_q.setFromAxisAngle(_Z, A.dir * -0.7 * (1 - e)));
      const s = A.r * (0.82 + 0.22 * e);
      A.m.scale.set(s * A.dir, s, s);
      A.m.material.opacity = A.e.material.opacity = Math.pow(1 - k, 1.5);
      if (A.t <= 0) A.m.visible = false;
    }
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const B = this.bolts[i];
      B.t -= dt; B.m.material.opacity = Math.max(0, B.t / 0.18);
      if (B.t <= 0) { this.scene.remove(B.m); B.m.geometry.dispose(); B.m.material.dispose(); this.bolts.splice(i, 1); }
    }
    for (let i = this.holes.length - 1; i >= 0; i--) {
      const H = this.holes[i];
      H.t -= dt;
      const k = H.t / H.dur, s = (0.6 + H.s * 0.8) * Math.min(1, (1 - k) * 6) * (k < 0.1 ? k * 10 : 1);
      H.m.scale.setScalar(Math.max(0.01, s));
      H.halo.scale.setScalar(Math.max(0.01, s * (1.6 + Math.sin(this.time * 20) * 0.15)));
      for (let j = 0; j < 4 * this.q; j++) {
        const d = randDir([0, 0, 0], 1), r = rnd(3, 7);
        this.glow.spawn(H.p.x + d[0] * r, H.p.y + d[1] * r, H.p.z + d[2] * r, -d[0] * r * 2.5, -d[1] * r * 2.5, -d[2] * r * 2.5, 1.4, 0.4, 3, rnd(0.1, 0.25), 0.4, 0, 0, 0);
      }
      if (H.t <= 0) {
        this.scene.remove(H.m); this.scene.remove(H.halo); H.m.material.dispose(); H.halo.material.dispose();
        this.holes.splice(i, 1);
      }
    }
    // debris
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
    let n = 0;
    for (let i = this.dl.length - 1; i >= 0; i--) {
      const d = this.dl[i];
      d.t -= dt;
      if (d.t <= 0) { this.dl.splice(i, 1); continue; }
      d.v.y -= 25 * dt;
      const nx = d.p.x + d.v.x * dt, ny = d.p.y + d.v.y * dt, nz = d.p.z + d.v.z * dt;
      if (this.world.pointInside(nx, ny, nz)) {
        if (!this.world.pointInside(d.p.x, ny, d.p.z)) { d.v.x *= -0.4; d.v.z *= -0.4; }
        else { d.v.y *= -0.35; d.v.x *= 0.7; d.v.z *= 0.7; d.w.multiplyScalar(0.6); }
      } else d.p.set(nx, ny, nz);
      d.r.x += d.w.x * dt; d.r.y += d.w.y * dt; d.r.z += d.w.z * dt;
      const sc = d.s * Math.min(1, d.t * 2);
      M.compose(d.p, Q.setFromEuler(d.r), S.set(sc, sc, sc));
      this.debris.put(n, M, d.c);
      n++;
    }
    this.debris.count = n; this.debris.send();
  }
}
