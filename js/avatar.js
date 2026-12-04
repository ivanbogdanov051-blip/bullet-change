// ============================================================
//  AVATAR — cube body, round head, two hands holding a cool gun
// ============================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const geoCache = {};
const G = (k, f) => geoCache[k] || (geoCache[k] = f());

// realistic rifle materials: anodized receiver, polymer furniture, bare steel, rubber
const gunMetal = new THREE.MeshStandardMaterial({ color: 0x2a2d32, metalness: 0.7, roughness: 0.42 });
const gunPoly = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, metalness: 0.05, roughness: 0.78 });
const gunSteel = new THREE.MeshStandardMaterial({ color: 0x50555d, metalness: 0.95, roughness: 0.28 });
const gunGrip = new THREE.MeshStandardMaterial({ color: 0x0e0f11, metalness: 0.1, roughness: 0.9 });
const gunGlass = new THREE.MeshStandardMaterial({ color: 0x6fa8ff, metalness: 0.9, roughness: 0.05, transparent: true, opacity: 0.45 });

// the rifle is built from many small parts, merged into one geometry per material (cheap to draw)
function gunGeometries() {
  return G('rifle', () => {
    const parts = { metal: [], poly: [], steel: [], grip: [], glow: [], glass: [] };
    const put = (key, geo, x, y, z, rx = 0, ry = 0, rz = 0) => {
      geo = geo.index ? geo.toNonIndexed() : geo;
      for (const a of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(a)) geo.deleteAttribute(a);
      geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
      parts[key].push(geo);
    };
    const RB = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 2, r);
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const CY = (r0, r1, l, s = 14) => new THREE.CylinderGeometry(r0, r1, l, s);
    const X = Math.PI / 2;
    // receivers
    put('metal', RB(0.15, 0.13, 0.44, 0.02), 0, 0.0, -0.12);           // lower
    put('metal', RB(0.14, 0.1, 0.52, 0.015), 0, 0.11, -0.16);          // upper
    put('grip', B(0.012, 0.045, 0.11), 0.071, 0.11, -0.1);              // ejection port
    put('steel', B(0.04, 0.02, 0.05), 0.0, 0.17, 0.08);                 // charging handle
    put('steel', B(0.02, 0.02, 0.03), 0.075, 0.12, 0.0);                // forward assist
    // picatinny rail
    put('metal', B(0.075, 0.022, 0.52), 0, 0.17, -0.16);
    for (let z = 0.08; z > -0.42; z -= 0.04) put('metal', B(0.088, 0.016, 0.018), 0, 0.186, z);
    // handguard with vents
    put('poly', RB(0.125, 0.125, 0.44, 0.03), 0, 0.09, -0.62);
    for (let z = -0.47; z > -0.8; z -= 0.065) put('grip', B(0.13, 0.022, 0.035), 0, 0.09, z);
    put('poly', B(0.07, 0.014, 0.4), 0, 0.158, -0.62);                  // top rail cover
    // barrel, gas block, front sight, muzzle brake
    put('steel', CY(0.022, 0.022, 0.3), 0, 0.06, -0.93, X);
    put('steel', B(0.06, 0.06, 0.05), 0, 0.07, -0.86);
    put('metal', B(0.014, 0.06, 0.014), 0, 0.125, -0.86);
    put('metal', CY(0.036, 0.036, 0.1, 8), 0, 0.06, -1.03, X);
    put('grip', B(0.08, 0.012, 0.05), 0, 0.06, -1.03);                 // brake ports
    // magazine (curved) + mag well
    put('metal', B(0.095, 0.06, 0.13), 0, -0.07, -0.19);
    put('steel', B(0.075, 0.17, 0.11), 0, -0.16, -0.2, -0.12);
    put('steel', B(0.075, 0.12, 0.1), 0, -0.29, -0.245, -0.32);
    put('poly', B(0.085, 0.025, 0.115), 0, -0.355, -0.27, -0.32);      // base plate
    // pistol grip, trigger guard, trigger
    put('poly', RB(0.08, 0.21, 0.11, 0.025), 0, -0.14, 0.05, 0.28);
    put('metal', B(0.02, 0.014, 0.14), 0, -0.1, -0.05);
    put('steel', B(0.012, 0.05, 0.014), 0, -0.07, -0.05, 0.2);
    // buffer tube + adjustable stock + rubber butt pad
    put('metal', CY(0.028, 0.028, 0.22), 0, 0.08, 0.2, X);
    put('poly', RB(0.09, 0.15, 0.22, 0.025), 0, 0.05, 0.34);
    put('grip', B(0.095, 0.17, 0.03), 0, 0.05, 0.46);
    // red-dot sight: mount, housing ring, glass
    put('metal', B(0.055, 0.035, 0.08), 0, 0.205, -0.12);
    put('metal', new THREE.TorusGeometry(0.042, 0.011, 8, 20), 0, 0.26, -0.15);
    put('metal', new THREE.TorusGeometry(0.042, 0.011, 8, 20), 0, 0.26, -0.09);
    put('metal', B(0.014, 0.03, 0.07), 0.042, 0.26, -0.12);
    put('metal', B(0.014, 0.03, 0.07), -0.042, 0.26, -0.12);
    put('glass', new THREE.CircleGeometry(0.036, 18), 0, 0.26, -0.15);
    // small accent light in the player's colour
    put('glow', B(0.152, 0.01, 0.22), 0, 0.0, -0.16);
    put('glow', new THREE.CircleGeometry(0.006, 8), 0, 0.26, -0.149, 0, 0);
    const out = {};
    for (const k in parts) out[k] = mergeGeometries(parts[k], false);
    return out;
  });
}

export function makeGun(glowColor = '#00f0ff') {
  const g = new THREE.Group();
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(glowColor).multiplyScalar(3), toneMapped: false });
  const geos = gunGeometries();
  const mats = { metal: gunMetal, poly: gunPoly, steel: gunSteel, grip: gunGrip, glow, glass: gunGlass };
  const meshes = {};
  for (const k in geos) {
    const m = new THREE.Mesh(geos[k], mats[k]);
    m.castShadow = k !== 'glow' && k !== 'glass';
    g.add(m); meshes[k] = m;
  }
  const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0.06, -1.08); g.add(muzzle);
  return { group: g, muzzle, glow, meshes, extras: {}, look: 0 };
}

// ------------------------------------------------------------
//  GUN LOOKS — upgrades bolt attachments onto the rifle.
//  'look' is a bitmask (see GUN_PARTS order); it is sent over the network too.
// ------------------------------------------------------------
const hot = (c, k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
const xm = {
  fire: hot('#ff6a1a', 2.6), tesla: hot('#5fd4ff', 2.6), void: hot('#b04dff', 3), tip: hot('#ff3040', 3),
  ice: new THREE.MeshStandardMaterial({ color: 0xbfe8ff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.75, emissive: 0x3a7aa8, emissiveIntensity: 0.5 }),
  cage: new THREE.MeshStandardMaterial({ color: 0x9fb4ff, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.3 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.28 }),
  goldDark: new THREE.MeshStandardMaterial({ color: 0x8a6420, metalness: 1, roughness: 0.35 }),
};
const X = Math.PI / 2;
const part = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = !(mat instanceof THREE.MeshBasicMaterial); return m; };
const GUN_PARTS = [
  // 0 sniper scope
  () => [part(G('scT', () => new THREE.CylinderGeometry(0.056, 0.056, 0.36, 16)), gunMetal, 0, 0.27, -0.12, X),
         part(G('scB', () => new THREE.CylinderGeometry(0.075, 0.056, 0.1, 16)), gunMetal, 0, 0.27, -0.33, X),
         part(G('scL', () => new THREE.CircleGeometry(0.068, 16)), gunGlass, 0, 0.27, -0.381),
         part(G('scK', () => new THREE.CylinderGeometry(0.02, 0.02, 0.05, 10)), gunSteel, 0, 0.335, -0.1)],
  // 1 drum magazine
  () => [part(G('drum', () => new THREE.CylinderGeometry(0.15, 0.15, 0.1, 22)), gunSteel, 0, -0.2, -0.21, 0, 0, X),
         part(G('drumC', () => new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12)), gunMetal, 0, -0.2, -0.21, 0, 0, X)],
  // 2 long barrel + suppressor
  () => [part(G('lbB', () => new THREE.CylinderGeometry(0.024, 0.024, 0.2, 12)), gunSteel, 0, 0.06, -1.17, X),
         part(G('lbS', () => new THREE.CylinderGeometry(0.045, 0.045, 0.26, 16)), gunMetal, 0, 0.06, -1.36, X)],
  // 3 triple barrel
  () => [-0.045, 0.045].flatMap((x) => [part(G('tbB', () => new THREE.CylinderGeometry(0.02, 0.02, 0.4, 10)), gunSteel, x, 0.015, -0.92, X),
         part(G('tbM', () => new THREE.CylinderGeometry(0.028, 0.028, 0.06, 10)), gunMetal, x, 0.015, -1.11, X)]),
  // 4 fire: glowing handguard vents + heated barrel tip
  () => [...[-0.47, -0.535, -0.6, -0.665, -0.73, -0.795].map((z) => part(G('fV', () => new THREE.BoxGeometry(0.134, 0.016, 0.026)), xm.fire, 0, 0.09, z)),
         part(G('fT', () => new THREE.CylinderGeometry(0.038, 0.038, 0.04, 10)), xm.fire, 0, 0.06, -1.06, X)],
  // 5 ice crystals
  () => [[0.06, 0.16, -0.55, 0.4], [-0.06, 0.15, -0.68, -0.5], [0.05, 0.03, -0.75, 1.2], [-0.02, 0.2, -0.78, 0.1], [-0.06, 0.05, -0.5, -1.1]].map(([x, y, z, r]) => {
    const m = part(G('ice', () => new THREE.OctahedronGeometry(0.045, 0)), xm.ice, x, y, z, r, r * 0.7, r * 1.3); m.scale.set(0.7, 1.6, 0.7); return m; }),
  // 6 tesla rings
  () => [-0.9, -0.96, -1.02].map((z, i) => part(G('tR', () => new THREE.TorusGeometry(0.058, 0.008, 6, 20)), xm.tesla, 0, 0.06, z - 0.0, 0, 0, i)),
  // 7 grenade launcher under the barrel
  () => [part(G('glT', () => new THREE.CylinderGeometry(0.05, 0.05, 0.36, 16)), gunMetal, 0, -0.035, -0.66, X),
         part(G('glR', () => new THREE.CylinderGeometry(0.056, 0.056, 0.04, 16)), gunSteel, 0, -0.035, -0.85, X),
         part(G('glG', () => new THREE.BoxGeometry(0.03, 0.08, 0.04)), gunPoly, 0, -0.1, -0.5)],
  // 8 homing antenna
  () => [part(G('anA', () => new THREE.CylinderGeometry(0.006, 0.008, 0.3, 6)), gunSteel, 0.065, 0.3, 0.02),
         part(G('anB', () => new THREE.BoxGeometry(0.03, 0.03, 0.04)), gunMetal, 0.065, 0.16, 0.02),
         part(G('anT', () => new THREE.SphereGeometry(0.014, 8, 6)), xm.tip, 0.065, 0.455, 0.02)],
  // 9 void core on the receiver side
  () => [part(G('vC', () => new THREE.CylinderGeometry(0.045, 0.045, 0.12, 14)), xm.cage, 0.1, 0.03, -0.18, X),
         part(G('vO', () => new THREE.SphereGeometry(0.03, 12, 10)), xm.void, 0.1, 0.03, -0.18),
         part(G('vE', () => new THREE.CylinderGeometry(0.05, 0.05, 0.015, 14)), gunSteel, 0.1, 0.03, -0.24, X),
         part(G('vE', () => new THREE.CylinderGeometry(0.05, 0.05, 0.015, 14)), gunSteel, 0.1, 0.03, -0.12, X)],
  // 10 cooling fins (rapid fire)
  () => [-0.46, -0.52, -0.58, -0.64, -0.7, -0.76].map((z) => part(G('fin', () => new THREE.BoxGeometry(0.19, 0.19, 0.012)), gunSteel, 0, 0.09, z)),
  // 11 bayonet
  () => [part(G('bayB', () => new THREE.BoxGeometry(0.008, 0.045, 0.28)), gunSteel, 0, 0.0, -1.16),
         part(G('bayM', () => new THREE.BoxGeometry(0.03, 0.05, 0.05)), gunMetal, 0, 0.02, -1.0)],
];
export const GUN_GOLD_BIT = GUN_PARTS.length; // last bit = gold plating

export function setGunLook(gun, mask) {
  if (gun.look === mask) return;
  gun.look = mask;
  GUN_PARTS.forEach((build, i) => {
    const want = (mask >> i) & 1;
    if (want && !gun.extras[i]) { const grp = new THREE.Group(); build().forEach((m) => grp.add(m)); gun.group.add(grp); gun.extras[i] = grp; }
    if (gun.extras[i]) gun.extras[i].visible = !!want;
  });
  const gold = (mask >> GUN_GOLD_BIT) & 1;
  gun.meshes.metal.material = gold ? xm.gold : gunMetal;
  gun.meshes.steel.material = gold ? xm.goldDark : gunSteel;
  gun.muzzle.position.z = (mask >> 2) & 1 ? -1.5 : -1.08; // suppressor pushes the muzzle forward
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
    // fabric sleeves in the player's colour (toned down), dark tactical gloves
    this.bodyMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#3a3d42'), 0.6), roughness: 0.92, metalness: 0 });
    this.handMat = new THREE.MeshStandardMaterial({ color: 0x24262b, roughness: 0.8, metalness: 0.05 });
    this.cuffMat = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.85 });
    const gun = makeGun(color);
    this.gun = gun.group; this.muzzle = gun.muzzle; this.glow = gun.glow; this.gunObj = gun;
    this.hold.add(this.gun);
    // hands on the grip and the foregrip, arms coming in from below the screen
    const rHand = new THREE.Vector3(0.02, -0.2, 0.05), lHand = new THREE.Vector3(-0.03, -0.17, -0.44);
    const rSh = new THREE.Vector3(0.45, -0.9, 1.1), lSh = new THREE.Vector3(-0.85, -0.95, 0.4);
    for (const [sh, h] of [[rSh, rHand], [lSh, lHand]]) {
      this.hold.add(limb(sh, h, 0.2, this.bodyMat));
      const d = new THREE.Vector3().subVectors(sh, h).normalize();
      const cuff = limb(h.clone().addScaledVector(d, 0.12), h.clone().addScaledVector(d, 0.18), 0.215, this.cuffMat);
      this.hold.add(cuff);
      const hand = new THREE.Mesh(G('vhand', () => new RoundedBoxGeometry(0.17, 0.2, 0.24, 3, 0.07)), this.handMat);
      hand.position.copy(h); hand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d); this.hold.add(hand);
      // fingers wrapped around the grip
      const fing = new THREE.Mesh(G('vfing', () => new RoundedBoxGeometry(0.16, 0.07, 0.15, 2, 0.03)), this.handMat);
      fing.position.copy(h).add(new THREE.Vector3(0, 0.04, -0.06)); fing.rotation.x = 0.3; this.hold.add(fing);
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
    this.bodyMat.color.set(color).lerp(new THREE.Color('#3a3d42'), 0.6);
  }
  setGlow(color) { this.glow.color.set(color).multiplyScalar(3); }
  setLook(mask) { setGunLook(this.gunObj, mask); }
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

let haloTex = null;
function haloTexture() {
  if (haloTex) return haloTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  haloTex = new THREE.CanvasTexture(c); haloTex.colorSpace = THREE.SRGBColorSpace;
  return haloTex;
}

export class Avatar {
  constructor(scene, color, name, isLocal = false) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.inner = new THREE.Group();
    this.root.add(this.inner);
    scene.add(this.root);
    this.isLocal = isLocal;
    // every player glows in their own colour: emissive body + a soft halo around them
    this.bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.38, metalness: 0.15, envMapIntensity: 0.8, emissive: color, emissiveIntensity: 0.22 });
    this.darkMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.45), roughness: 0.6, emissive: color, emissiveIntensity: 0.15 });
    this.headMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35), roughness: 0.3, metalness: 0.05, emissive: color, emissiveIntensity: 0.15 });
    this.haloMat = new THREE.SpriteMaterial({ map: haloTexture(), color, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
    this.halo = new THREE.Sprite(this.haloMat); this.halo.scale.set(3.2, 3.6, 1); this.halo.position.y = 1.1; this.inner.add(this.halo);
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
    this.gun = gun.group; this.muzzle = gun.muzzle; this.gunGlow = gun.glow; this.gunObj = gun;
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
    this.bodyMat.color.set(color); this.bodyMat.emissive.set(color);
    this.darkMat.color.set(color).multiplyScalar(0.45); this.darkMat.emissive.set(color);
    this.headMat.color.set(color).lerp(new THREE.Color('#ffffff'), 0.35); this.headMat.emissive.set(color);
    this.haloMat.color.set(color);
    this.stripeMat.color.set(color).multiplyScalar(2.4);
    this.orbMat.color.set(color).multiplyScalar(4);
    this.shield.material.color.set(color).multiplyScalar(0.5);
  }
  setGlow(color) { this.gunGlow.color.set(color).multiplyScalar(3); }
  setLook(mask) { setGunLook(this.gunObj, mask); }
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
