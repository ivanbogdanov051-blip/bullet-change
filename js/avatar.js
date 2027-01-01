// ============================================================
//  AVATAR — cube body, round head, two hands holding a cool gun
// ============================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { applyOutfit, gloveColor, shirtColor, skinMat, gunStyle, trailOf, auraOf, NO_OUTFIT } from './cosmetics.js';
import { tickStyles } from './styles.js';
import { makeKnifeModel, animateKnife, GRIPS, KNIVES } from './knives.js';
import { makeGunModel } from './guns.js';
import { poseEmote } from './emotes.js';
import { setDir } from './i18n.js';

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
// Shotguns and snipers wear the parts that fit their barrel: fire vents, ice, tesla rings, antenna and void core
const ALT_PARTS = [5, 6, 8, 9];
function setAltLook(gun, mask) {
  if (gun.look === mask) return;
  gun.look = mask;
  for (const i of ALT_PARTS) {
    const want = (mask >> i) & 1;
    if (want && !gun.extras[i]) { const grp = new THREE.Group(); GUN_PARTS[i]().forEach((m) => grp.add(m)); gun.group.add(grp); gun.extras[i] = grp; }
    if (gun.extras[i]) gun.extras[i].visible = !!want;
  }
}
// ------------------------------------------------------------
//  WHICH GUN IS IN THE HANDS — rifle, shotgun or sniper. The holder keeps one group (o.gun) that moves with the
//  hands; the models live inside it and only the held one is visible. key = gun * 32 + kind (0 = the rifle).
// ------------------------------------------------------------
export const gunKey = (g, kind) => (g ? g * 32 + kind : 0);
function initGuns(o, rifle) {
  o.gun = new THREE.Group(); o.gun.add(rifle.group);
  o.gunObj = rifle; o.models = { 0: rifle }; o.held = rifle; o.heldKey = 0; o.gunSwap = 0; o.pumpT = 0; o.lookMask = 0; o.gunMats = null;
}
function showGun(o, key) {
  if (key === o.heldKey) return;
  o.held.group.visible = false;
  const m = o.models[key] || (o.models[key] = makeGunModel(key >> 5, key & 31));
  if (!m.group.parent) o.gun.add(m.group);
  m.group.visible = true;
  if (key) setAltLook(m, o.lookMask);
  o.held = m; restyleGun(o); o.heldKey = key; o.muzzle = m.muzzle; o.pumpT = 0;
}
// lowers the old gun, changes the model at the bottom, raises the new one; returns 0 (up) .. 1 (down)
function gunSwapAnim(o, dt, key, stowed, swap) {
  const sp = dt / Math.max(0.06, (swap || 0.5) * 0.45);
  if (key !== o.heldKey) {
    o.gunSwap = stowed ? 1 : Math.min(1, o.gunSwap + sp);
    if (o.gunSwap >= 1) { showGun(o, key); if (stowed) o.gunSwap = 0; }
  } else o.gunSwap = Math.max(0, o.gunSwap - sp);
  // pump / bolt: slides back and forward a moment after the shot
  if (o.held.pump) {
    if (o.pumpT > 0) o.pumpT = Math.max(0, o.pumpT - dt);
    const p = 1 - o.pumpT / PUMP_T, k = o.pumpT > 0 && p > 0.35 ? Math.sin(((p - 0.35) / 0.65) * Math.PI) : 0;
    o.held.pump.position.z = 0.13 * k; o.rack = k;
  } else o.rack = 0;
  return smooth(o.gunSwap);
}
const PUMP_T = 0.5;
function setLookOn(o, mask) { o.lookMask = mask; setGunLook(o.gunObj, mask); if (o.heldKey) setAltLook(o.held, mask); restyleGun(o); }
// GUN STYLE: other materials on the gun itself (lamps, glass and the parts upgrades bolt on stay as they are)
function restyleGun(o) {
  const G3 = o.gunMats, m = o.held;
  if (m.styled === G3 && m.styledLook === o.lookMask) return;
  m.styled = G3; m.styledLook = o.lookMask;
  if (m.meshes) { // the rifle
    const gold = (o.lookMask >> GUN_GOLD_BIT) & 1;
    m.meshes.metal.material = G3 ? G3[0] : gold ? xm.gold : gunMetal;
    m.meshes.poly.material = G3 ? G3[1] : gunPoly;
    m.meshes.steel.material = G3 ? G3[2] : gold ? xm.goldDark : gunSteel;
    return;
  }
  const parts = [m.group, m.pump].flatMap((g) => g.children.filter((x) => x.isMesh));
  let i = 0;
  for (const x of parts) {
    const own = x.userData.own || (x.userData.own = x.material);
    x.material = G3 && !own.isMeshBasicMaterial && !own.transparent ? G3[[0, 1, 2, 0][i++ % 4]] : own;
  }
}
function setGunStyleOn(o, code) { o.gunMats = gunStyle(code); restyleGun(o); }

// ------------------------------------------------------------
//  BODY LOOKS — upgrades also dress up the player (wings, horns, crown...).
//  Bitmask like the gun look; each piece says which body part it rides on
//  (userData.p = torso | head | leg0 | leg1) and may carry an animation tag.
// ------------------------------------------------------------
const bm = {
  feather: new THREE.MeshStandardMaterial({ color: 0xf6f3ec, roughness: 0.7, emissive: 0x6f6a60, emissiveIntensity: 0.25 }),
  horn: new THREE.MeshStandardMaterial({ color: 0x2a1612, roughness: 0.4, metalness: 0.15 }),
  plate: new THREE.MeshStandardMaterial({ color: 0x8d949e, metalness: 0.92, roughness: 0.3 }),
  spike: new THREE.MeshStandardMaterial({ color: 0xd8dde4, metalness: 0.9, roughness: 0.22 }),
  halo: hot('#ffd76a', 2.6), flame: hot('#ff6a1a', 2.6), flameCore: hot('#ffe27a', 2.4),
  visor: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff2840').multiplyScalar(2.6), toneMapped: false, side: THREE.DoubleSide }),
  belt: new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.8 }),
  bomb: new THREE.MeshStandardMaterial({ color: 0x34402c, roughness: 0.5, metalness: 0.35 }),
  led: hot('#ff3040', 3), green: hot('#4dff88', 2.4),
};
const on = (p, ...ms) => { for (const m of ms) m.userData.p = p; return ms; };
const tag = (m, anim, extra = {}) => { Object.assign(m.userData, { anim }, extra); return m; };
const BODY_PARTS = [
  // 0 angel wings (glide / many air jumps)
  () => [-1, 1].map((sx) => {
    const g = tag(new THREE.Group(), 'wing', { sx }); g.userData.p = 'torso';
    g.position.set(0.14 * sx, 0.2, 0.5);
    for (let i = 0; i < 4; i++) {
      const L = 0.95 - i * 0.17, f = new THREE.Group();
      f.rotation.z = sx * (0.55 - i * 0.24);
      const m = part(G('feather' + i, () => new RoundedBoxGeometry(L, 0.15, 0.04, 1, 0.02)), bm.feather, sx * L / 2, 0, 0);
      f.add(m); g.add(f);
    }
    return g;
  }),
  // 1 devil horns (berserk / huge damage)
  () => on('head', ...[-1, 1].map((sx) => part(G('horn', () => new THREE.ConeGeometry(0.07, 0.34, 12)), bm.horn, 0.19 * sx, 0.3, 0.02, 0.3, 0, -sx * 0.55))),
  // 2 armour: pauldrons + chest plate
  () => on('torso',
    ...[-1, 1].map((sx) => { const m = part(G('pauld', () => new THREE.SphereGeometry(0.25, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)), bm.plate, 0.48 * sx, 0.36, 0); m.scale.set(1, 0.7, 1.15); return m; }),
    part(G('chest', () => new RoundedBoxGeometry(0.72, 0.42, 0.07, 2, 0.03)), bm.plate, 0, 0.12, -0.35)),
  // 3 thorn spikes on shoulders and back
  () => on('torso', ...[-1, 1].flatMap((sx) => [-0.14, 0, 0.14].map((z, i) =>
    part(G('spike', () => new THREE.ConeGeometry(0.045, 0.22, 8)), bm.spike, (0.32 + i * 0.04) * sx, 0.52, z, 0, 0, -sx * 0.45))),
    ...[0.3, 0.1, -0.1].map((y) => part(G('spike', () => new THREE.ConeGeometry(0.045, 0.22, 8)), bm.spike, 0, y, 0.62, X))),
  // 4 crown (legendary / mythic)
  () => on('head', part(G('crown', () => new THREE.CylinderGeometry(0.22, 0.2, 0.11, 18, 1, true)), xm.gold, 0, 0.31, 0),
    ...[0, 1, 2, 3, 4].flatMap((i) => { const a = (i / 5) * Math.PI * 2;
      return [part(G('crP', () => new THREE.ConeGeometry(0.035, 0.11, 6)), xm.gold, Math.sin(a) * 0.21, 0.41, Math.cos(a) * 0.21),
              part(G('crG', () => new THREE.SphereGeometry(0.022, 8, 6)), bm.led, Math.sin(a) * 0.225, 0.31, Math.cos(a) * 0.225)]; })),
  // 5 glowing halo (big healing)
  () => on('head', tag(part(G('halo', () => new THREE.TorusGeometry(0.26, 0.025, 8, 36)), bm.halo, 0, 0.6, 0, X), 'halo')),
  // 6 flame hair (strong burn)
  () => on('head', ...[[0, 0.3, 0.02, 1.2], [-0.13, 0.27, 0.08, 0.9], [0.13, 0.27, 0.08, 0.9], [0, 0.26, 0.17, 0.8], [-0.08, 0.28, -0.1, 0.75], [0.08, 0.28, -0.1, 0.75]]
    .flatMap(([x, y, z, h], i) => [
      tag(part(G('flm', () => new THREE.ConeGeometry(0.1, 0.44, 8)), bm.flame, x, y + 0.2 * h, z), 'flame', { ph: i * 1.7, h }),
      tag(part(G('flmC', () => new THREE.ConeGeometry(0.055, 0.28, 8)), bm.flameCore, x, y + 0.12 * h, z), 'flame', { ph: i * 1.7 + 1, h: h * 0.8 })])),
  // 7 frost crystals (strong slow)
  () => on('torso', ...[[0.42, 0.48, 0.05, 0.3], [0.36, 0.5, -0.12, -0.4], [0.5, 0.42, -0.05, 0.9], [-0.42, 0.48, 0.0, -0.3], [-0.34, 0.5, 0.14, 0.5], [-0.5, 0.42, -0.08, -0.9], [0.2, 0.46, 0.2, 0.2]]
    .map(([x, y, z, r]) => { const m = part(G('ice', () => new THREE.OctahedronGeometry(0.045, 0)), xm.ice, x, y, z, r * 0.4, r, -Math.sign(x) * 0.4); m.scale.set(1.4, 3.2, 1.4); return m; })),
  // 8 tesla coils on the backpack (chain lightning)
  () => on('torso', ...[-1, 1].flatMap((sx) => [
    part(G('tcR', () => new THREE.CylinderGeometry(0.018, 0.022, 0.4, 8)), gunSteel, 0.2 * sx, 0.48, 0.42),
    ...[0.38, 0.47, 0.56].map((y) => part(G('tcC', () => new THREE.TorusGeometry(0.05, 0.012, 6, 16)), xm.tesla, 0.2 * sx, y, 0.42, X)),
    tag(part(G('tcB', () => new THREE.SphereGeometry(0.05, 12, 8)), xm.tesla, 0.2 * sx, 0.7, 0.42), 'spark', { ph: sx })])),
  // 9 jetpack (dash)
  () => on('torso', ...[-1, 1].flatMap((sx) => [
    part(G('jpT', () => new THREE.CylinderGeometry(0.1, 0.1, 0.5, 16)), gunSteel, 0.17 * sx, 0.04, 0.6),
    part(G('jpC', () => new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), gunSteel, 0.17 * sx, 0.29, 0.6),
    part(G('jpN', () => new THREE.CylinderGeometry(0.06, 0.09, 0.1, 14)), gunMetal, 0.17 * sx, -0.26, 0.6),
    tag(part(G('jpF', () => new THREE.ConeGeometry(0.06, 0.26, 10)), bm.flame, 0.17 * sx, -0.44, 0.6, Math.PI), 'flame', { ph: sx * 2, h: 1 })])),
  // 10 spring boots (jump / ground pound)
  () => ['leg0', 'leg1'].flatMap((p) => on(p,
    ...[-0.44, -0.38, -0.32].map((y) => part(G('spr', () => new THREE.TorusGeometry(0.075, 0.016, 6, 16)), gunSteel, 0, y, 0.2, X)),
    ...[-1, 1].map((sx) => part(G('sprL', () => new THREE.BoxGeometry(0.01, 0.04, 0.3)), bm.green, 0.165 * sx, -0.5, -0.05)))),
  // 11 sniper visor (crits / headshots)
  () => on('head', part(G('visor', () => new THREE.CylinderGeometry(0.355, 0.355, 0.1, 24, 1, true, Math.PI - 0.95, 1.9)), bm.visor, 0, 0.05, 0)),
  // 12 hero cape (air damage / kill novas)
  (av) => {
    av.capeMat ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(av.color).multiplyScalar(0.38), roughness: 0.75, side: THREE.DoubleSide });
    const g = tag(new THREE.Group(), 'cape'); g.userData.p = 'torso'; g.position.set(0, 0.4, 0.56);
    const m = part(G('cape', () => new THREE.PlaneGeometry(0.86, 1.15)), av.capeMat, 0, -0.56, 0);
    g.add(m); return [g];
  },
  // 13 void eyes (ghost bullets / black holes)
  () => on('head', ...[-0.12, 0.12].map((x) => part(G('vEye', () => new THREE.SphereGeometry(0.062, 12, 8)), xm.void, x, 0.05, -0.3))),
  // 14 bandolier of bullets (huge mag / gun throw)
  () => on('torso', part(G('band', () => new THREE.BoxGeometry(0.13, 1.2, 0.05)), bm.belt, 0, 0.02, -0.355, 0, 0, 0.75),
    ...[-0.4, -0.27, -0.13, 0, 0.13, 0.27, 0.4].map((t) => part(G('shell', () => new THREE.CylinderGeometry(0.025, 0.025, 0.1, 8)), xm.gold, -0.68 * t, 0.02 + 0.73 * t, -0.39, 0, 0, 0.75))),
  // 15 grenade belt (explosions / death bomb)
  () => on('torso', part(G('gBelt', () => new THREE.BoxGeometry(1.0, 0.09, 0.71)), bm.belt, 0, -0.33, 0),
    ...[[-0.22, -0.38], [0.22, -0.38], [0.52, 0], [-0.52, 0]].flatMap(([x, z]) => [
      part(G('gren', () => new THREE.SphereGeometry(0.08, 12, 8)), bm.bomb, x, -0.4, z),
      part(G('grenL', () => new THREE.SphereGeometry(0.02, 6, 4)), bm.led, x, -0.32, z)])),
];

export function setBodyLook(av, mask) {
  if (av.bodyLook === mask) return;
  av.bodyLook = mask;
  BODY_PARTS.forEach((build, i) => {
    const want = (mask >> i) & 1;
    if (want && !av.bodyParts[i]) {
      const groups = {};
      for (const m of build(av)) {
        const p = m.userData.p || 'torso';
        if (!groups[p]) { groups[p] = new THREE.Group(); av.partRoots[p].add(groups[p]); }
        groups[p].add(m);
        if (m.userData.anim) av.animParts.push(m);
      }
      av.bodyParts[i] = Object.values(groups);
    }
    if (av.bodyParts[i]) for (const g of av.bodyParts[i]) g.visible = !!want;
  });
}

// ------------------------------------------------------------
//  KNIFE MODE — F puts the rifle on your back and draws the knife
//  with both hands; F again swaps back. drawP: 0 = gun, 1 = knife.
// ------------------------------------------------------------
const SWIPE_T = 0.34;
// A slash follows a path: hands and blade direction at the wind-up (0), the middle of the cut (1) and
// the follow-through (2), in the rig's parent space (x right, y up, -z forward). x flips with the side.
// The blade's edge always leads, so the cut reads as a real diagonal slash.
const SLASH = {
  vm: { P: [[0.3, 0.0, -0.42], [0.02, -0.14, -0.62], [-0.3, -0.36, -0.46]], D: [[0.55, 0.85, 0.3], [0.0, 0.05, -1], [-0.8, -0.55, -0.35]] },
  av: { P: [[0.36, 0.12, -0.36], [0.0, -0.16, -0.72], [-0.36, -0.46, -0.48]], D: [[0.5, 0.9, 0.3], [0.0, 0.05, -1], [-0.8, -0.55, -0.35]] },
};
if (typeof window !== 'undefined') window.__SLASH = SLASH;
const _s0 = new THREE.Vector3(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3(), _sD = new THREE.Vector3(), _sT = new THREE.Vector3(), _sX = new THREE.Vector3(), _sY = new THREE.Vector3();
const _sM = new THREE.Matrix4(), _sQ = new THREE.Quaternion(), _sK = new THREE.Quaternion();
const bez = (k, t, side, out) => {
  const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
  return out.set((k[0][0] * a + k[1][0] * b + k[2][0] * c) * side, k[0][1] * a + k[1][1] * b + k[2][1] * c, k[0][2] * a + k[1][2] * b + k[2][2] * c);
};
// blend rig r (already in its rest pose) toward the slash pose; kq = the grip's own rotation inside the rig
function slashPose(r, K, kq, keys) {
  if (K.e <= 0.001) return;
  const t = (K.u + 1) / 2, side = K.d;
  bez(keys.P, t, side, _s0);
  bez(keys.D, t, side, _sD).normalize();
  // the direction the blade is moving (derivative of the path), made perpendicular to the blade
  _s1.set(keys.D[0][0] * side, keys.D[0][1], keys.D[0][2]); _s2.set(keys.D[1][0] * side, keys.D[1][1], keys.D[1][2]);
  _sT.set(keys.D[2][0] * side, keys.D[2][1], keys.D[2][2]);
  _sT.sub(_s2).multiplyScalar(2 * t).add(_s2.sub(_s1).multiplyScalar(2 * (1 - t)));
  _sT.addScaledVector(_sD, -_sT.dot(_sD)).normalize();
  // grip frame: blade along -z, edge along -y
  const z = _sX.copy(_sD).negate(), y = _sY.copy(_sT).negate();
  const x = _s1.crossVectors(y, z);
  _sQ.setFromRotationMatrix(_sM.makeBasis(x, y, z)).multiply(_sK.copy(kq).invert());
  r.quaternion.slerp(_sQ, K.e);
  r.position.lerp(_s0, K.e);
}
const _d = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1), _p = new THREE.Vector3(), _g = new THREE.Vector3(), _h = new THREE.Vector3();
const _e = new THREE.Euler(0, 0, 0, 'ZYX'), _vInv = new THREE.Matrix4();
// rifle pose in the hands: a = 0 aiming, 1 = lifted over the shoulder (about to go on the back)
function gunPose(av, a, kick, pos, rot) {
  pos.set(av.gunBase.x + a * 0.15, av.gunBase.y + kick * 0.15 + a * 0.6, av.gunBase.z + kick + a * 0.75);
  rot.set(kick * 1.4 + a * 1.4, 0, -a * 0.5);
}
const easeOut = (t) => 1 - (1 - t) * (1 - t);
const smooth = (t) => t * t * (3 - 2 * t);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
// shared knife-switch + swing animation; returns { a: gun stowed 0..1, k: knife out 0..1, u, e, d, arc, s }
// A swing is a real cut: wind up to one shoulder (u = -1), a fast diagonal strike across the body
// (u -> +1, ease-out so it snaps), then a follow-through and recovery (e fades to 0). d = forehand/backhand.
function knifeAnim(o, dt, s) {
  o.setKnifeKind(s.kind | 0);
  const sp = dt / Math.max(0.12, s.swap || 0.5);
  o.drawP = s.knifeOut ? Math.min(1, o.drawP + sp) : Math.max(0, o.drawP - sp);
  const r = { a: smooth(clamp01(o.drawP * 2)), k: smooth(clamp01(o.drawP * 2 - 1)), u: 0, e: 0, d: 1, arc: 0, s: 0 };
  o.cutting = false;
  if (o.swipeT > 0) {
    o.swipeT = Math.max(0, o.swipeT - dt);
    const p = 1 - o.swipeT / SWIPE_T;
    const wind = smooth(clamp01(p / 0.22));
    const sk = clamp01((p - 0.22) / 0.2), st = 1 - Math.pow(1 - sk, 3);
    const rec = smooth(clamp01((p - 0.52) / 0.48));
    r.d = o.swipeDir; r.u = -1 + 2 * st; r.e = wind * (1 - rec);
    r.s = st; r.arc = Math.sin(Math.PI * st) * (1 - rec);
    o.cutting = p > 0.2 && p < 0.6;
  }
  if (o.knifeModel) animateKnife(o.knifeModel, dt, performance.now() * 0.001);
  return r;
}
function setKnifeKindOn(o, kind) {
  if (o.kind === kind) return;
  o.kind = kind;
  if (o.knifeModel) o.knifeModel.visible = false;
  o.knifeModel = o.knives[kind] || (o.knives[kind] = makeKnifeModel(kind));
  if (!o.knifeModel.parent) o.kgrip.add(o.knifeModel);
  o.knifeModel.visible = true;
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
    this.hold.scale.setScalar(0.5); this.sleeves = [];
    // fabric sleeves in the player's colour (toned down), dark tactical gloves
    this.bodyMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).lerp(new THREE.Color('#3a3d42'), 0.6), roughness: 0.92, metalness: 0 });
    this.handMat = new THREE.MeshStandardMaterial({ color: 0x24262b, roughness: 0.8, metalness: 0.05 });
    this.cuffMat = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.85 });
    const gun = makeGun(color);
    initGuns(this, gun); this.muzzle = gun.muzzle; this.glow = gun.glow;
    this.hold.add(this.gun);
    // hands on the grip and the foregrip, arms coming in from below the screen
    const rHand = new THREE.Vector3(0.02, -0.2, 0.05), lHand = new THREE.Vector3(-0.03, -0.17, -0.44);
    const rSh = new THREE.Vector3(0.45, -0.9, 1.1), lSh = new THREE.Vector3(-0.85, -0.95, 0.4);
    for (const [sh, h] of [[rSh, rHand], [lSh, lHand]]) {
      const sleeve = limb(sh, h, 0.2, this.bodyMat); this.hold.add(sleeve); this.sleeves.push(sleeve);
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
    // knife rig: knife held up in front with both hands, arms coming in from below
    this.krig = new THREE.Group(); this.krig.scale.setScalar(0.5); this.krig.visible = false; this.root.add(this.krig);
    this.kgrip = new THREE.Group(); this.kgrip.rotation.set(1.0, 0, 1.1); this.krig.add(this.kgrip);
    // hands stay on the grip; the arms run from fixed shoulders (camera space) to the hands, so they
    // follow the knife through a full slash instead of swinging around with it
    this.kHands = [];
    GRIPS.forEach((z, i) => {
      const hp = new THREE.Vector3(0, 0, z).applyEuler(this.kgrip.rotation);
      const sh = i === 0 ? new THREE.Vector3(-0.05, -0.8, -0.15) : new THREE.Vector3(0.5, -0.78, -0.1);
      const hg = new THREE.Group(); hg.position.copy(hp); this.krig.add(hg);
      const cuff = new THREE.Mesh(G('vcuff', () => new RoundedBoxGeometry(0.215, 0.215, 0.06, 2, 0.05)), this.cuffMat); cuff.position.z = 0.15; hg.add(cuff);
      const hand = new THREE.Mesh(G('vhand', () => new RoundedBoxGeometry(0.17, 0.2, 0.24, 3, 0.07)), this.handMat); hand.scale.set(1, 0.9, 0.8); hg.add(hand);
      const arm = new THREE.Mesh(G('varmU', () => new RoundedBoxGeometry(0.1, 0.1, 1, 2, 0.03)), this.bodyMat); arm.visible = false; this.root.add(arm); this.sleeves.push(arm);
      this.kHands.push({ hp, sh, hg, arm });
    });
    this.knives = {}; this.kind = -1; this.knifeModel = null; this.drawP = 0;
    this.setKnifeKind(0);
    this.swipeT = 0; this.swipeDir = 1;
    this.phase = 0; this.kick = 0; this.sprintK = 0; this.dip = 0; this.awayK = 0; this.reloadK = 0;
    this.sway = new THREE.Vector2(); this.swayV = new THREE.Vector2();
    this.color = color;
    this.guard = makeGuard(); this.guard.position.set(0, -0.06, -0.15); this.guard.scale.setScalar(0.8); this.root.add(this.guard); this.guardK = 0;
  }
  setColor(color) {
    if (color === this.color) return;
    this.color = color;
    if (!this.shirt) this.bodyMat.color.set(color).lerp(new THREE.Color('#3a3d42'), 0.6);
  }
  setGlow(color) { this.glow.color.set(color).multiplyScalar(3); }
  setLook(mask) { setLookOn(this, mask); }
  swipe(dir = 1) { this.swipeT = SWIPE_T; this.swipeDir = dir; }
  setKnifeKind(k) { setKnifeKindOn(this, k); }
  // world position of the knife tip (for particles), null while it is away
  knifeTip(out) { return this.krig.visible && this.root.visible ? this.knifeModel.userData.tip.getWorldPosition(out) : null; }
  // blade base + tip in world space while the blade is cutting (for weapon trails)
  knifeEdge(b, t) { if (!this.cutting || !this.krig.visible || !this.root.visible) return false; this.knifeModel.userData.base.getWorldPosition(b); this.knifeModel.userData.tip.getWorldPosition(t); return true; }
  // gloves colour the first-person hands, shirts colour the sleeves
  setOutfit(code) {
    const gc = gloveColor(code), sc = shirtColor(code);
    this.handMat.color.set(gc || 0x24262b);
    this.bodyMat.color.set(sc || this.color); if (!sc) this.bodyMat.color.lerp(new THREE.Color('#3a3d42'), 0.6);
    this.shirt = sc;
    const skin = sc ? null : skinMat(code); // no shirt: the sleeves are your skin
    for (const m of this.sleeves) m.material = skin || this.bodyMat;
    setGunStyleOn(this, code);
  }
  fire(strength = 1) { this.kick = Math.min(0.42, this.kick + 0.12 * strength); this.pumpT = PUMP_T; }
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
    // knife mode: the rifle swings up over the shoulder onto your back, then both hands bring the knife up
    const K = knifeAnim(this, dt, s);
    // another gun: this one drops out of view, the new one comes up
    const G1 = gunSwapAnim(this, dt, s.gun | 0, K.a > 0.97, s.swap);
    h.position.y -= G1 * 0.6; h.rotation.x -= G1 * 0.9; h.rotation.z += G1 * 0.35;
    if (this.rack) { h.rotation.z += this.rack * 0.1; h.rotation.x += this.rack * 0.05; }
    // (zoomed in with a sniper your eye is at the scope: the gun itself is out of the picture, see h.visible)
    if (K.a > 0) {
      h.position.x += K.a * 0.3; h.position.y += Math.sin(K.a * Math.PI) * 0.2 + K.a * 0.1; h.position.z += K.a * 0.8;
      h.rotation.x += K.a * 1.3; h.rotation.z -= K.a * 0.6;
    }
    h.visible = K.a < 0.97 && !(s.scoped && a > 0.85);
    const r = this.krig;
    r.visible = K.k > 0.01;
    for (const H of this.kHands) H.arm.visible = r.visible;
    if (r.visible) {
      const n = 1 - K.k;
      r.position.set(
        0.22 + Math.sin(this.phase) * bob * k - this.sway.x * 0.5,
        -0.27 - Math.abs(Math.cos(this.phase)) * bob * k + this.sway.y * 0.5 - this.dip - n * 0.55 - this.sprintK * 0.04,
        -0.55,
      );
      r.rotation.set(n * 1.1 + this.sway.y * 1.5 - this.sprintK * 0.2, 0.1 + this.sway.x * 1.5 + this.sprintK * 0.3, 0.3 + this.sway.x * 1.2);
      slashPose(r, K, this.kgrip.quaternion, SLASH.vm);
      r.updateMatrix(); _vInv.copy(r.matrix).invert();
      for (const H of this.kHands) {
        _p.copy(H.hp).applyMatrix4(r.matrix); // hand, camera space
        _d.subVectors(_p, H.sh); const len = _d.length();
        H.arm.position.copy(H.sh).addScaledVector(_d, 0.5 - 0.04 / len); H.arm.scale.set(1, 1, Math.max(0.01, len - 0.08));
        H.arm.quaternion.setFromUnitVectors(_z, _d.normalize());
        _g.copy(H.sh).applyMatrix4(_vInv).sub(H.hp).normalize(); // toward the shoulder, rig space
        H.hg.quaternion.setFromUnitVectors(_z, _g);
      }
    }
    this.root.visible = s.visible;
    poseGuard(this, dt, s.guard);
    tickStyles(performance.now() * 0.001);
  }
}

// ---- the block shield: a curved energy pane of hexagons in front of the player
let guardTex = null;
function makeGuard() {
  if (!guardTex) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256;
    const g = c.getContext('2d', { willReadFrequently: true }), R = 21;
    g.fillStyle = 'rgba(70,190,255,.16)'; g.fillRect(0, 0, 512, 256);
    g.lineWidth = 3;
    for (let row = -1; row < 9; row++) for (let col = -1; col < 15; col++) {
      const x = col * R * 1.732 + (row & 1 ? R * 0.866 : 0), y = row * R * 1.5;
      g.strokeStyle = 'rgba(150,235,255,.75)'; g.beginPath();
      for (let i = 0; i < 6; i++) g.lineTo(x + Math.sin(i * 1.0472) * R, y + Math.cos(i * 1.0472) * R);
      g.closePath(); g.stroke();
    }
    g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.strokeRect(4, 4, 504, 248);
    guardTex = new THREE.CanvasTexture(c); guardTex.colorSpace = THREE.SRGBColorSpace;
  }
  const m = new THREE.Mesh(G('guard', () => new THREE.SphereGeometry(1.15, 24, 12, Math.PI * 1.5 - 1, 2, 0.95, 1.3)), new THREE.MeshBasicMaterial({ map: guardTex, color: new THREE.Color(0.75, 1.5, 1.9), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending }));
  m.visible = false; m.renderOrder = 6; return m;
}
// opens with a snap, flickers softly, fades when it ends
function poseGuard(o, dt, on) {
  o.guardK += ((on ? 1 : 0) - o.guardK) * Math.min(1, dt * (on ? 18 : 10));
  o.guard.visible = o.guardK > 0.02;
  if (!o.guard.visible) return;
  o.guard.material.opacity = o.guardK * (0.62 + 0.1 * Math.sin(performance.now() * 0.02));
  o.guard.scale.y = o.guard.scale.x * (0.3 + 0.7 * o.guardK);
}

let haloTex = null;
function haloTexture() {
  if (haloTex) return haloTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d', { willReadFrequently: true }), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  haloTex = new THREE.CanvasTexture(c); haloTex.colorSpace = THREE.SRGBColorSpace;
  return haloTex;
}

// speech bubble texture for chat messages
function drawBubble(cv, text) {
  const g = cv.getContext('2d', { willReadFrequently: true });
  g.clearRect(0, 0, cv.width, cv.height);
  g.font = '600 34px Rubik, Arial, sans-serif'; setDir(g, String(text));
  const words = String(text).split(' '), lines = [];
  let cur = '';
  for (const w0 of words) {
    let w = w0;
    while (g.measureText(w).width > 440) { // very long word: cut it
      let n = w.length; while (n > 1 && g.measureText(w.slice(0, n)).width > 440) n--;
      if (cur) { lines.push(cur); cur = ''; }
      lines.push(w.slice(0, n)); w = w.slice(n);
    }
    const t = cur ? cur + ' ' + w : w;
    if (g.measureText(t).width > 440 && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  if (lines.length > 3) { lines.length = 3; lines[2] = lines[2].replace(/.{0,2}$/, '…'); }
  const wMax = Math.max(...lines.map((l) => g.measureText(l).width)) + 44, h = lines.length * 40 + 26;
  const x0 = (cv.width - wMax) / 2, y0 = cv.height - h - 22;
  g.fillStyle = 'rgba(255,255,255,.94)'; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4;
  g.beginPath(); g.roundRect(x0, y0, wMax, h, 22); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(cv.width / 2 - 14, y0 + h - 1); g.lineTo(cv.width / 2, y0 + h + 18); g.lineTo(cv.width / 2 + 14, y0 + h - 1); g.fill();
  g.fillStyle = '#16121f'; g.textAlign = 'center'; g.textBaseline = 'top';
  lines.forEach((l, i) => g.fillText(l, cv.width / 2, y0 + 14 + i * 40));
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
    this.legs = []; this.legMeshes = [];
    this.shoes = [];
    for (const sx of [-0.23, 0.23]) {
      const pivot = new THREE.Group(); pivot.position.set(sx, 0.56, 0);
      const leg = new THREE.Mesh(G('leg', () => new RoundedBoxGeometry(0.3, 0.5, 0.32, 2, 0.06)), this.darkMat);
      leg.position.y = -0.28; leg.castShadow = true; pivot.add(leg); this.legMeshes.push(leg);
      const shoe = new THREE.Mesh(G('shoe', () => new RoundedBoxGeometry(0.32, 0.12, 0.42, 2, 0.04)), gunGrip);
      shoe.position.set(0, -0.5, -0.05); shoe.castShadow = true; pivot.add(shoe); this.shoes.push(shoe);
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
    this.packMeshes = [pack, packGlow];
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
    initGuns(this, gun); this.muzzle = gun.muzzle; this.gunGlow = gun.glow;
    this.gunBase = new THREE.Vector3(0.2, -0.12, -0.38);
    this.gun.position.copy(this.gunBase);
    this.gun.rotation.order = 'ZYX';
    this.upper.add(this.gun);
    const rHand = new THREE.Vector3(0.2, -0.25, -0.33), lHand = new THREE.Vector3(0.2, -0.22, -0.82);
    // hands live in their own groups (gloves ride on them) and the arms stretch from the shoulders to them
    this.handPos = [rHand, lHand]; this.handMeshes = []; this.handGroups = []; this.arms = [];
    this.gripOff = [rHand.clone().sub(this.gunBase), lHand.clone().sub(this.gunBase)];
    this.shoulders = [new THREE.Vector3(0.5, 0, 0.02), new THREE.Vector3(-0.5, 0, 0.02)];
    for (const h of [rHand, lHand]) {
      const arm = new THREE.Mesh(G('armU', () => new RoundedBoxGeometry(0.19, 0.19, 1, 2, 0.04)), this.bodyMat);
      arm.castShadow = true; this.upper.add(arm); this.arms.push(arm);
      const hg = new THREE.Group(); hg.position.copy(h); this.upper.add(hg); this.handGroups.push(hg);
      const hand = new THREE.Mesh(G('hand', () => new THREE.SphereGeometry(0.11, 12, 10)), this.headMat);
      hand.castShadow = true; hg.add(hand); this.handMeshes.push(hand);
    }
    // knife rig in front of the chest, held with both hands
    this.krig = new THREE.Group(); this.krig.position.set(0.05, -0.3, -0.55); this.krig.visible = false; this.upper.add(this.krig);
    this.kgrip = new THREE.Group(); this.kgrip.rotation.set(1.0, 0, 0); this.kgrip.scale.setScalar(1.3); this.krig.add(this.kgrip);
    this.knives = {}; this.kind = -1; this.knifeModel = null; this.drawP = 0; this.holstered = false;
    this.setKnifeKind(0);
    this.swipeT = 0; this.swipeDir = 1;
    this.poseArms();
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
    // chat bubble (your own one rides on your hidden body, so you only see it in the emote camera)
    this.bubbleCanvas = document.createElement('canvas'); this.bubbleCanvas.width = 512; this.bubbleCanvas.height = 192;
    this.bubbleTex = new THREE.CanvasTexture(this.bubbleCanvas); this.bubbleTex.colorSpace = THREE.SRGBColorSpace;
    this.bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.bubbleTex, transparent: true, depthWrite: false, depthTest: false }));
    this.bubble.scale.set(isLocal ? 2.5 : 3.6, isLocal ? 0.94 : 1.35, 1); this.bubble.position.y = isLocal ? 2.85 : 3.35; this.bubble.renderOrder = 11; this.bubble.visible = false;
    (isLocal ? this.inner : this.root).add(this.bubble);
    this.bubbleT = 0;
    this.emote = -1; this.emoteT = 0;
    this.name = name; this.color = color; this.hp = 100; this.maxHp = 100; this.tag = '';
    this.drawLabel();
    this.phase = 0; this.kick = 0; this.scale = 1; this.airT = 0;
    this.orbA = Math.random() * 6;
    this.bodyLook = 0; this.bodyParts = []; this.animParts = [];
    this.partRoots = { torso: this.torso, head: this.head, leg0: this.legs[0], leg1: this.legs[1], upper: this.upper, hand0: this.handGroups[0], hand1: this.handGroups[1] };
    this.partRoots.base = I;
    this.outfit = NO_OUTFIT; this.outfitParts = {}; this.trail = this.aura = null; this.emit = [0, 0];
    this.guard = makeGuard(); this.guard.position.y = 1; I.add(this.guard); this.guardK = 0; this.slideK = 0;
    this.skinned = [[body, this.bodyMat], ...this.arms.map((m) => [m, this.bodyMat]), ...this.legMeshes.map((m) => [m, this.darkMat]), [headM, this.headMat], ...this.handMeshes.map((m) => [m, this.headMat])];
  }
  // (canvases that become textures are kept in main memory, willReadFrequently: from a canvas on the graphics card the
  // browser has to bring the picture back first, and the game stood still for up to 0.3 s at every hit)
  drawLabel() {
    const g = this.labelCanvas.getContext('2d', { willReadFrequently: true });
    g.clearRect(0, 0, 256, 72);
    g.textAlign = 'center';
    g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.75)';
    const txt = this.name + (this.tag ? ' ' + this.tag : '');
    setDir(g, txt);
    let px = 28; do g.font = `bold ${px}px Rubik, Arial, sans-serif`; while (g.measureText(txt).width > 246 && --px > 12); // long names get smaller
    g.strokeText(txt, 128, 30); g.fillStyle = '#fff'; g.fillText(txt, 128, 30);
    const f = Math.max(0, Math.min(1, this.hp / this.maxHp));
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(38, 44, 180, 14);
    g.fillStyle = f > 0.5 ? '#4ade80' : f > 0.25 ? '#fbbf24' : '#ef4444';
    g.fillRect(40, 46, 176 * f, 10);
    // its smaller copies for players far away are made here too: made by the graphics card they held the game up at hits
    const small = this.labelSmall ||= [128, 64, 32, 16].map((w) => Object.assign(document.createElement('canvas'), { width: w, height: 72 * w / 256 | 0 }));
    small.forEach((c, i) => { const s = c.getContext('2d', { willReadFrequently: true }); s.clearRect(0, 0, c.width, c.height); s.drawImage(i ? small[i - 1] : this.labelCanvas, 0, 0, c.width, c.height); });
    this.labelTex.mipmaps = [this.labelCanvas, ...small];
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
    if (this.capeMat) this.capeMat.color.set(color).multiplyScalar(0.38);
  }
  setGlow(color) { this.gunGlow.color.set(color).multiplyScalar(3); }
  setLook(mask) { setLookOn(this, mask); }
  setBodyLook(mask) { setBodyLook(this, mask); }
  setOutfit(code) {
    applyOutfit(this, code);
    const skin = skinMat(this.outfit);
    for (const [m, own] of this.skinned) m.material = skin || own;
    setGunStyleOn(this, this.outfit);
    this.trail = trailOf(this.outfit); this.aura = auraOf(this.outfit);
  }
  // particles of the trail (while moving) and the effect; P = { glow, smoke }, near = how many to draw (0..1)
  emitStyle(P, dt, pos, speed, near) {
    if (!this.trail && !this.aura) return;
    const t = performance.now() * 0.001;
    [this.trail, this.aura].forEach((s, i) => {
      if (!s || (i === 0 && speed < 2.5)) return;
      this.emit[i] = Math.min(3, this.emit[i] + dt * s.rate * near);
      while (this.emit[i] >= 1) { this.emit[i]--; s.e(P, pos, t); }
    });
  }
  swipe(dir = 1) { this.swipeT = SWIPE_T; this.swipeDir = dir; }
  setKnifeKind(k) { setKnifeKindOn(this, k); }
  knifeTip(out) { return this.krig.visible && this.root.visible ? this.knifeModel.userData.tip.getWorldPosition(out) : null; }
  // blade base + tip in world space while the blade is cutting (for weapon trails)
  knifeEdge(b, t) { if (!this.cutting || !this.krig.visible || !this.root.visible) return false; this.knifeModel.userData.base.getWorldPosition(b); this.knifeModel.userData.tip.getWorldPosition(t); return true; }
  // stretch each arm from its shoulder to its hand
  poseArms() {
    for (let i = 0; i < 2; i++) {
      const a = this.arms[i], sh = this.shoulders[i], h = this.handGroups[i].position;
      _d.subVectors(h, sh); const len = Math.max(0.05, _d.length());
      a.position.copy(sh).addScaledVector(_d, 0.5);
      a.quaternion.setFromUnitVectors(_z, _d.divideScalar(len));
      a.scale.set(1, 1, len);
    }
  }
  // rifle on your back (torso) or in your hands (upper)
  holster(on) {
    if (this.holstered === on) return;
    this.holstered = on;
    if (on) { this.torso.add(this.gun); this.gun.position.set(0.02, 0.05, 0.62); this.gun.rotation.set(X, X, 0.65); }
    else { this.upper.add(this.gun); this.gun.rotation.set(0, 0, 0); }
  }
  setScale(s) { this.scale = s; this.inner.scale.setScalar(s); this.label.position.y = 2.55 * s; this.orbGroup.position.y = 1.1 * s; if (!this.isLocal) this.bubble.position.y = 3.35 * s; }
  say(text) { drawBubble(this.bubbleCanvas, text); this.bubbleTex.needsUpdate = true; this.bubbleT = 6; this.bubble.visible = true; }
  setEmote(i) { if (i === this.emote) return; this.emote = i; this.emoteT = 0; }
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
  fire(strength = 1) { this.kick = Math.min(0.3, this.kick + 0.09 * strength); this.pumpT = PUMP_T; }
  dispose() { this.scene.remove(this.root); this.labelTex.dispose(); this.bubbleTex.dispose(); }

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
    // sliding: leaning back with the feet first, close to the ground
    this.slideK += ((s.slide ? 1 : 0) - this.slideK) * Math.min(1, dt * 14);
    const L = this.slideK;
    this.inner.rotation.x = L * 0.85; this.inner.position.set(0, -0.12 * L * this.scale, -0.35 * L * this.scale);
    if (L > 0.01) { this.legs[0].rotation.x += (0.5 - this.legs[0].rotation.x) * L; this.legs[1].rotation.x += (0.15 - this.legs[1].rotation.x) * L; }
    this.head.position.y = this.torso.position.y + 0.78;
    this.head.rotation.set(s.pitch * 0.45, 0, 0); this.head.position.z = 0;
    this.torso.rotation.y = this.torso.rotation.z = 0;
    this.upper.rotation.y = this.upper.rotation.z = 0;
    this.upper.position.y = this.torso.position.y + 0.27;
    this.upper.rotation.x = s.pitch - L * 0.85; // (the gun still points where you aim)
    this.kick = Math.max(0, this.kick - dt * 1.6);
    const K = knifeAnim(this, dt, s);
    this.holster(this.drawP >= 0.5);
    this.gun.visible = !s.gunAway;
    const G1 = gunSwapAnim(this, dt, s.gun | 0, this.holstered, s.swap);
    const r = this.krig;
    r.visible = this.holstered && K.k > 0.01;
    if (!this.holstered) {
      // the rifle lifts up over the right shoulder on its way to the back; the hands keep holding it
      gunPose(this, K.a, this.kick, this.gun.position, this.gun.rotation);
      this.gun.position.y -= G1 * 0.35; this.gun.rotation.x -= G1 * 0.8;
      for (let i = 0; i < 2; i++) this.handGroups[i].position.copy(this.gripOff[i]).applyEuler(this.gun.rotation).add(this.gun.position);
    } else {
      // both hands come down from the shoulder and bring the knife up
      const n = 1 - K.k;
      r.position.set(0.05, -0.3 - n * 0.5, -0.55);
      r.rotation.set(n * 1.2, 0, 0);
      slashPose(r, K, this.kgrip.quaternion, SLASH.av);
      r.updateMatrix(); this.kgrip.updateMatrix();
      gunPose(this, 1, 0, _p, _e);
      for (let i = 0; i < 2; i++) {
        _g.set(0, 0, GRIPS[1 - i]).applyMatrix4(this.kgrip.matrix).applyMatrix4(r.matrix);
        _h.copy(this.gripOff[i]).applyEuler(_e).add(_p);
        this.handGroups[i].position.lerpVectors(_h, _g, K.k);
      }
    }
    // the scythe swing spins the whole body around once
    this.inner.rotation.y = KNIVES[this.kind].spin && this.swipeT > 0 ? this.swipeDir * K.s * Math.PI * 2 : 0;
    if (this.emote >= 0) { // emotes: rifle on the back, hands free
      this.emoteT += dt;
      this.holster(true); this.gun.visible = true; r.visible = false;
      poseEmote(this, this.emote, this.emoteT);
    }
    this.poseArms();
    if (this.bubbleT > 0) {
      this.bubbleT -= dt;
      this.bubble.material.opacity = Math.min(1, this.bubbleT / 0.5);
      if (this.bubbleT <= 0) this.bubble.visible = false;
    }
    this.shield.visible = !!s.shield;
    poseGuard(this, dt, s.guard);
    tickStyles(performance.now() * 0.001);
    if (s.shield) this.shield.material.opacity = 0.12 + Math.sin(performance.now() * 0.012) * 0.06;
    // orbs
    this.orbA += dt * 3;
    const n = this.orbs.length;
    for (let i = 0; i < n; i++) {
      const a = this.orbA + (i / n) * Math.PI * 2;
      this.orbs[i].position.set(Math.cos(a) * 2.2 * this.scale, Math.sin(this.orbA * 2 + i) * 0.3, Math.sin(a) * 2.2 * this.scale);
    }
    this.orbGroup.rotation.y = -s.yaw;
    // animated body pieces (only the visible ones)
    if (this.animParts.length && this.root.visible && this.inner.visible) {
      const t = performance.now() * 0.001;
      for (const o of this.animParts) {
        if (!o.parent.visible) continue;
        const u = o.userData;
        if (u.anim === 'wing') {
          const f = s.onGround ? Math.sin(t * 3) * 0.08 : Math.sin(t * 14) * 0.45;
          o.rotation.y = -u.sx * (0.45 + f); o.rotation.z = u.sx * (s.onGround ? -0.1 : 0.15);
        } else if (u.anim === 'flame') {
          o.scale.set(1, 1 + 0.3 * Math.sin(t * 18 + u.ph) * u.h, 1);
        } else if (u.anim === 'halo') {
          o.position.y = 0.6 + Math.sin(t * 2) * 0.03;
        } else if (u.anim === 'spark') {
          o.scale.setScalar(0.8 + Math.random() * 0.5);
        } else if (u.anim === 'spin') {
          o.rotation.y += dt * 22;
        } else if (u.anim === 'bob') {
          u.by ??= o.position.y;
          o.position.y = u.by + Math.sin(t * 2.2) * 0.08; o.rotation.z = Math.sin(t * 1.3) * 0.12;
        } else if (u.anim === 'blink') {
          o.visible = Math.sin(t * 6 + (u.ph || 0)) > -0.2;
        } else if (u.anim === 'turn') {
          u.r0 ??= o.rotation[u.ax]; o.rotation[u.ax] = u.r0 + ((t * u.sp) % (Math.PI * 2));
        } else if (u.anim === 'flap') {
          o.rotation.z = u.sx * (0.15 + Math.sin(t * 16) * 0.6);
        } else if (u.anim === 'wobble') {
          o.rotation.z = Math.sin(t * 5) * (0.05 + 0.12 * k); o.rotation.x = Math.sin(t * 4.1) * 0.06;
        } else if (u.anim === 'jelly') {
          const q = Math.sin(t * 5) * 0.13; o.scale.set(1 - q * 0.6, 1 + q, 1 - q * 0.6);
        } else if (u.anim === 'cape') {
          const tgt = -(0.12 + k * 0.7 + (s.onGround ? 0 : 0.5)) - Math.sin(t * 7) * 0.05 * (k + 0.3);
          o.rotation.x += (tgt - o.rotation.x) * Math.min(1, dt * 6);
        }
      }
    }
  }
}
