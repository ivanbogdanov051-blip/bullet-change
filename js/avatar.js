// ============================================================
//  AVATAR — cube body, round head, two hands holding a cool gun
// ============================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const geoCache = {};
const G = (k, f) => geoCache[k] || (geoCache[k] = f());

const gunMetal = new THREE.MeshStandardMaterial({ color: 0x262a35, metalness: 0.9, roughness: 0.25 });
const gunMetal2 = new THREE.MeshStandardMaterial({ color: 0x6a7387, metalness: 0.95, roughness: 0.18 });
const gunGrip = new THREE.MeshStandardMaterial({ color: 0x15161b, metalness: 0.2, roughness: 0.7 });

export function makeGun(glowColor = '#00f0ff') {
  const g = new THREE.Group();
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(glowColor).multiplyScalar(3), toneMapped: false });
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
  add(G('gbody', () => new RoundedBoxGeometry(0.17, 0.22, 0.72, 2, 0.04)), gunMetal, 0, 0.04, -0.22);
  add(G('gshroud', () => new RoundedBoxGeometry(0.13, 0.07, 0.6, 2, 0.025)), gunMetal2, 0, 0.18, -0.25);
  add(G('gbarrel', () => new THREE.CylinderGeometry(0.045, 0.045, 0.5, 12)), gunMetal2, 0, 0.06, -0.78, Math.PI / 2);
  add(G('gbrake', () => new THREE.CylinderGeometry(0.07, 0.07, 0.12, 8)), gunMetal, 0, 0.06, -1.0, Math.PI / 2);
  const coil = G('gcoil', () => new THREE.TorusGeometry(0.06, 0.016, 6, 16));
  for (const z of [-0.62, -0.72, -0.82]) add(coil, glow, 0, 0.06, z);
  add(G('gstrip', () => new THREE.BoxGeometry(0.18, 0.03, 0.5)), glow, 0, 0.02, -0.2);
  add(G('ggrip', () => new RoundedBoxGeometry(0.1, 0.24, 0.13, 2, 0.03)), gunGrip, 0, -0.13, 0.04, 0.28);
  add(G('gmag', () => new THREE.BoxGeometry(0.09, 0.22, 0.14)), glow, 0, -0.13, -0.16, -0.12);
  add(G('gfore', () => new THREE.BoxGeometry(0.07, 0.15, 0.08)), gunGrip, 0, -0.1, -0.44);
  add(G('gscope', () => new THREE.CylinderGeometry(0.05, 0.05, 0.26, 12)), gunMetal, 0, 0.27, -0.15, Math.PI / 2);
  add(G('glens', () => new THREE.CircleGeometry(0.045, 12)), glow, 0, 0.27, -0.285, Math.PI);
  add(G('gstock', () => new RoundedBoxGeometry(0.11, 0.16, 0.28, 2, 0.03)), gunMetal, 0, 0.0, 0.26);
  const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0.06, -1.08); g.add(muzzle);
  return { group: g, muzzle, glow };
}

function limb(from, to, t, mat) {
  const d = new THREE.Vector3().subVectors(to, from), len = d.length();
  const m = new THREE.Mesh(new RoundedBoxGeometry(t, t, len, 2, t * 0.3), mat);
  m.position.copy(from).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize());
  m.castShadow = true;
  return m;
}

// ------------------------------------------------------------
//  FIRST-PERSON VIEW MODEL — the gun + both hands in front of the camera
//  (rendered in its own scene on top of the world so it never clips walls)
// ------------------------------------------------------------
export class ViewModel {
  constructor(color) {
    this.scene = new THREE.Scene();
    this.root = new THREE.Group();          // follows the camera
    this.scene.add(this.root);
    this.hold = new THREE.Group();          // bob / sway / recoil
    this.root.add(this.hold);
    this.base = new THREE.Vector3(0.2, -0.2, -0.56);
    this.hold.scale.setScalar(0.5);
    this.bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.1 });
    this.handMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35), roughness: 0.35 });
    this.cuffMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.4), toneMapped: false });
    const gun = makeGun(color);
    this.gun = gun.group; this.muzzle = gun.muzzle; this.glow = gun.glow;
    this.hold.add(this.gun);
    // hands on the grip and the foregrip, arms coming in from below the screen
    const rHand = new THREE.Vector3(0.02, -0.2, 0.05), lHand = new THREE.Vector3(-0.03, -0.17, -0.44);
    const rSh = new THREE.Vector3(0.45, -0.9, 1.1), lSh = new THREE.Vector3(-0.85, -0.95, 0.4);
    for (const [sh, h] of [[rSh, rHand], [lSh, lHand]]) {
      this.hold.add(limb(sh, h, 0.2, this.bodyMat));
      const d = new THREE.Vector3().subVectors(sh, h).normalize();
      const cuff = limb(h.clone().addScaledVector(d, 0.12), h.clone().addScaledVector(d, 0.18), 0.215, this.cuffMat);
      this.hold.add(cuff);
      const hand = new THREE.Mesh(G('vhand', () => new THREE.SphereGeometry(0.12, 16, 12)), this.handMat);
      hand.position.copy(h); this.hold.add(hand);
    }
    this.scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x6b5a48, 1.3));
    this.sun = new THREE.DirectionalLight(0xfff1dc, 2.6);
    this.scene.add(this.sun, this.sun.target);
    this.phase = 0; this.kick = 0; this.sprintK = 0; this.dip = 0; this.awayK = 0; this.reloadK = 0;
    this.sway = new THREE.Vector2(); this.swayV = new THREE.Vector2();
    this.color = color;
  }
  setColor(color) {
    if (color === this.color) return;
    this.color = color;
    this.bodyMat.color.set(color);
    this.handMat.color.set(color).lerp(new THREE.Color('#ffffff'), 0.35);
    this.cuffMat.color.set(color).multiplyScalar(2.4);
  }
  setGlow(color) { this.glow.color.set(color).multiplyScalar(3); }
  fire(strength = 1) { this.kick = Math.min(0.35, this.kick + 0.12 * strength); }
  look(dx, dy) { this.swayV.x += dx; this.swayV.y += dy; }
  land(v) { this.dip = Math.min(0.12, this.dip + v * 0.004); }
  // s: { camera, sunDir, speed, onGround, sprint, gunAway, reloading }
  update(dt, s) {
    const cam = s.camera;
    this.root.position.copy(cam.position);
    this.root.quaternion.copy(cam.quaternion);
    this.sun.position.copy(cam.position).addScaledVector(s.sunDir, 10);
    this.sun.target.position.copy(cam.position);
    const k = s.onGround ? Math.min(1, s.speed / 8) : 0;
    this.phase += dt * Math.min(s.speed, 30) * 1.15;
    this.sprintK += ((s.sprint ? 1 : 0) - this.sprintK) * Math.min(1, dt * 10);
    this.awayK += ((s.gunAway ? 1 : 0) - this.awayK) * Math.min(1, dt * 12);
    this.reloadK += ((s.reloading ? 1 : 0) - this.reloadK) * Math.min(1, dt * 10);
    this.kick = Math.max(0, this.kick - dt * 2.2);
    this.dip = Math.max(0, this.dip - dt * 0.5);
    // mouse sway springs back to center
    this.sway.addScaledVector(this.swayV, 1);
    this.swayV.set(0, 0);
    this.sway.multiplyScalar(Math.exp(-dt * 9));
    this.sway.clampScalar(-0.08, 0.08);
    const bob = 0.022 * (1 + this.sprintK * 0.8);
    const h = this.hold;
    const a = s.aim || 0;
    this.base.set(0.2 * (1 - a), -0.2 + 0.012 * a, -0.56 + 0.1 * a); // gun slides to the centre, just under the red dot
    h.position.set(
      this.base.x + Math.sin(this.phase) * bob * k - this.sway.x * 0.5 - this.sprintK * 0.05,
      this.base.y - Math.abs(Math.cos(this.phase)) * bob * k + this.sway.y * 0.5 - this.dip - this.awayK * 0.5 - this.reloadK * 0.06 - this.sprintK * 0.04,
      this.base.z + this.kick * 0.55,
    );
    h.rotation.set(
      this.kick * 1.1 - this.sprintK * 0.35 - this.reloadK * 0.5 + this.sway.y * 1.5,
      0.035 * (1 - a) + this.sprintK * 0.55 + this.sway.x * 1.5 * (1 - a * 0.7),
      Math.sin(this.phase * 0.5) * 0.02 * k + this.reloadK * 0.6 + this.sway.x * 1.2,
    );
    this.root.visible = s.visible;
  }
}

export class Avatar {
  constructor(scene, color, name, isLocal = false) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.inner = new THREE.Group();
    this.root.add(this.inner);
    scene.add(this.root);
    this.isLocal = isLocal;
    this.bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.15, envMapIntensity: 0.8 });
    this.darkMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.45), roughness: 0.6 });
    this.headMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35), roughness: 0.3, metalness: 0.05 });
    this.stripeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.4), toneMapped: false });
    const I = this.inner;
    // legs
    this.legs = [];
    for (const sx of [-0.23, 0.23]) {
      const pivot = new THREE.Group(); pivot.position.set(sx, 0.56, 0);
      const leg = new THREE.Mesh(G('leg', () => new RoundedBoxGeometry(0.3, 0.5, 0.32, 2, 0.06)), this.darkMat);
      leg.position.y = -0.28; leg.castShadow = true; pivot.add(leg);
      const shoe = new THREE.Mesh(G('shoe', () => new RoundedBoxGeometry(0.32, 0.12, 0.42, 2, 0.04)), gunGrip);
      shoe.position.set(0, -0.5, -0.05); shoe.castShadow = true; pivot.add(shoe);
      I.add(pivot); this.legs.push(pivot);
    }
    // cube body
    this.torso = new THREE.Group(); this.torso.position.y = 0.98; I.add(this.torso);
    const body = new THREE.Mesh(G('body', () => new RoundedBoxGeometry(0.95, 0.86, 0.66, 3, 0.09)), this.bodyMat);
    body.castShadow = true; body.receiveShadow = true; this.torso.add(body);
    const stripe = new THREE.Mesh(G('stripe', () => new THREE.BoxGeometry(0.97, 0.07, 0.68)), this.stripeMat);
    stripe.position.y = -0.22; this.torso.add(stripe);
    const pack = new THREE.Mesh(G('pack', () => new RoundedBoxGeometry(0.6, 0.55, 0.22, 2, 0.05)), this.darkMat);
    pack.position.set(0, 0.05, 0.42); pack.castShadow = true; this.torso.add(pack);
    const packGlow = new THREE.Mesh(G('packglow', () => new THREE.BoxGeometry(0.4, 0.08, 0.05)), this.stripeMat);
    packGlow.position.set(0, 0.12, 0.54); this.torso.add(packGlow);
    // round head
    this.head = new THREE.Group(); this.head.position.y = 1.76; I.add(this.head);
    const headM = new THREE.Mesh(G('head', () => new THREE.SphereGeometry(0.34, 28, 20)), this.headMat);
    headM.castShadow = true; this.head.add(headM);
    const eyeW = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
    const eyeB = new THREE.MeshBasicMaterial({ color: 0x0b0b12 });
    for (const sx of [-0.12, 0.12]) {
      const w = new THREE.Mesh(G('eyew', () => new THREE.SphereGeometry(0.085, 14, 10)), eyeW);
      w.position.set(sx, 0.05, -0.28); w.scale.z = 0.6; this.head.add(w);
      const p = new THREE.Mesh(G('eyep', () => new THREE.SphereGeometry(0.048, 10, 8)), eyeB);
      p.position.set(sx, 0.05, -0.33); this.head.add(p);
    }
    // upper (arms + gun) pivots at shoulder height with aim pitch
    this.upper = new THREE.Group(); this.upper.position.y = 1.25; I.add(this.upper);
    const gun = makeGun(color);
    this.gun = gun.group; this.muzzle = gun.muzzle; this.gunGlow = gun.glow;
    this.gunBase = new THREE.Vector3(0.2, -0.12, -0.38);
    this.gun.position.copy(this.gunBase);
    this.upper.add(this.gun);
    const rHand = new THREE.Vector3(0.2, -0.25, -0.33), lHand = new THREE.Vector3(0.2, -0.22, -0.82);
    this.upper.add(limb(new THREE.Vector3(0.5, 0, 0.02), rHand, 0.19, this.bodyMat));
    this.upper.add(limb(new THREE.Vector3(-0.5, 0, 0.02), lHand, 0.19, this.bodyMat));
    for (const h of [rHand, lHand]) {
      const hand = new THREE.Mesh(G('hand', () => new THREE.SphereGeometry(0.11, 12, 10)), this.headMat);
      hand.position.copy(h); hand.castShadow = true; this.upper.add(hand);
    }
    // spawn shield bubble
    this.shield = new THREE.Mesh(G('shield', () => new THREE.SphereGeometry(1.25, 24, 16)), new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(0.5), transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
    }));
    this.shield.position.y = 1; this.shield.visible = false; I.add(this.shield);
    // orbs
    this.orbGroup = new THREE.Group(); this.orbGroup.position.y = 1.1; this.root.add(this.orbGroup);
    this.orbs = [];
    this.orbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(4), toneMapped: false });
    // name label
    this.labelCanvas = document.createElement('canvas'); this.labelCanvas.width = 256; this.labelCanvas.height = 72;
    this.labelTex = new THREE.CanvasTexture(this.labelCanvas); this.labelTex.colorSpace = THREE.SRGBColorSpace;
    this.label = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.labelTex, transparent: true, depthWrite: false }));
    this.label.scale.set(2.3, 0.65, 1); this.label.position.y = 2.55;
    this.label.renderOrder = 10;
    if (!isLocal) this.root.add(this.label);
    this.name = name; this.color = color; this.hp = 100; this.maxHp = 100; this.tag = '';
    this.drawLabel();
    this.phase = 0; this.kick = 0; this.scale = 1; this.airT = 0;
    this.orbA = Math.random() * 6;
  }
  drawLabel() {
    const g = this.labelCanvas.getContext('2d');
    g.clearRect(0, 0, 256, 72);
    g.font = 'bold 28px Rubik, Arial, sans-serif'; g.textAlign = 'center';
    g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.75)';
    const txt = this.name + (this.tag ? ' ' + this.tag : '');
    g.strokeText(txt, 128, 30); g.fillStyle = '#fff'; g.fillText(txt, 128, 30);
    const f = Math.max(0, Math.min(1, this.hp / this.maxHp));
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(38, 44, 180, 14);
    g.fillStyle = f > 0.5 ? '#4ade80' : f > 0.25 ? '#fbbf24' : '#ef4444';
    g.fillRect(40, 46, 176 * f, 10);
    this.labelTex.needsUpdate = true;
  }
  setInfo(name, hp, maxHp, tag = '') {
    if (name === this.name && Math.round(hp) === Math.round(this.hp) && maxHp === this.maxHp && tag === this.tag) return;
    this.name = name; this.hp = hp; this.maxHp = maxHp; this.tag = tag;
    this.drawLabel();
  }
  setColor(color) {
    if (color === this.color) return;
    this.color = color;
    this.bodyMat.color.set(color);
    this.darkMat.color.set(color).multiplyScalar(0.45);
    this.headMat.color.set(color).lerp(new THREE.Color('#ffffff'), 0.35);
    this.stripeMat.color.set(color).multiplyScalar(2.4);
    this.orbMat.color.set(color).multiplyScalar(4);
    this.shield.material.color.set(color).multiplyScalar(0.5);
  }
  setGlow(color) { this.gunGlow.color.set(color).multiplyScalar(3); }
  setScale(s) { this.scale = s; this.inner.scale.setScalar(s); this.label.position.y = 2.55 * s; this.orbGroup.position.y = 1.1 * s; }
  setVisible(v) { this.root.visible = v; }
  setOrbs(n) {
    while (this.orbs.length < n) {
      const o = new THREE.Mesh(G('orb', () => new THREE.SphereGeometry(0.22, 14, 10)), this.orbMat);
      this.orbGroup.add(o); this.orbs.push(o);
    }
    while (this.orbs.length > n) this.orbGroup.remove(this.orbs.pop());
  }
  orbWorldPositions(out = []) {
    out.length = 0;
    for (const o of this.orbs) out.push(o.getWorldPosition(new THREE.Vector3()));
    return out;
  }
  fire(strength = 1) { this.kick = Math.min(0.25, this.kick + 0.09 * strength); }
  dispose() { this.scene.remove(this.root); }

  update(dt, s) {
    this.root.position.copy(s.pos);
    this.root.rotation.y = s.yaw;
    const sp = Math.min(s.speed, 30);
    this.phase += dt * sp * 1.5;
    const k = Math.min(1, sp / 7);
    if (s.onGround) {
      this.airT = 0;
      const sw = Math.sin(this.phase) * 0.75 * k;
      this.legs[0].rotation.x = sw; this.legs[1].rotation.x = -sw;
      this.torso.position.y = 0.98 + Math.abs(Math.cos(this.phase)) * 0.06 * k;
      this.torso.rotation.x = -(s.sprint ? 0.22 : 0.06) * k;
    } else {
      this.airT += dt;
      this.legs[0].rotation.x += (-0.6 - this.legs[0].rotation.x) * Math.min(1, dt * 10);
      this.legs[1].rotation.x += (0.35 - this.legs[1].rotation.x) * Math.min(1, dt * 10);
      this.torso.rotation.x *= 0.9;
    }
    this.head.position.y = this.torso.position.y + 0.78;
    this.head.rotation.x = s.pitch * 0.45;
    this.upper.position.y = this.torso.position.y + 0.27;
    this.upper.rotation.x = s.pitch;
    this.kick = Math.max(0, this.kick - dt * 1.6);
    this.gun.position.set(this.gunBase.x, this.gunBase.y + this.kick * 0.15, this.gunBase.z + this.kick);
    this.gun.rotation.x = this.kick * 1.4;
    this.gun.visible = !s.gunAway;
    this.shield.visible = !!s.shield;
    if (s.shield) this.shield.material.opacity = 0.12 + Math.sin(performance.now() * 0.012) * 0.06;
    // orbs
    this.orbA += dt * 3;
    const n = this.orbs.length;
    for (let i = 0; i < n; i++) {
      const a = this.orbA + (i / n) * Math.PI * 2;
      this.orbs[i].position.set(Math.cos(a) * 2.2 * this.scale, Math.sin(this.orbA * 2 + i) * 0.3, Math.sin(a) * 2.2 * this.scale);
    }
    this.orbGroup.rotation.y = -s.yaw;
  }
}
