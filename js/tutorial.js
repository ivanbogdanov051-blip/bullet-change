// ============================================================
//  TUTORIAL MAP — a row of rooftops far away from the arena city,
//  with glowing signs that teach the basics, a dummy range and a duel arena
// ============================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { boxUV, splitBox } from './world.js';

export const TUT_ORIGIN = new THREE.Vector3(0, 0, 1100);
const Y0 = 140;

// glowing sign: title + wrapped text on a dark panel with a neon frame
function signTexture(title, text, color) {
  const W = 1024, H = 560;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, '#120a26'); grd.addColorStop(1, '#07040f');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.strokeStyle = color; g.lineWidth = 18; g.shadowColor = color; g.shadowBlur = 30;
  g.strokeRect(14, 14, W - 28, H - 28);
  g.shadowBlur = 24;
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'top';
  g.font = '86px "Russo One", Arial, sans-serif';
  g.fillText(title, W / 2, 50);
  g.shadowBlur = 10; g.shadowColor = 'rgba(255,255,255,.6)';
  g.fillStyle = '#ffffff';
  g.font = '600 50px Rubik, Arial, sans-serif';
  const words = text.split(' '), lines = [];
  let cur = '';
  for (const w of words) {
    if (w === '|') { lines.push(cur); cur = ''; continue; } // forced line break
    const t = cur ? cur + ' ' + w : w;
    if (g.measureText(t).width > W - 110 && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  const top = 175 + Math.max(0, (5 - lines.length) * 28);
  lines.slice(0, 6).forEach((l, i) => g.fillText(l, W / 2, top + i * 64));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function padTexture(color, label) {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.strokeStyle = color; g.shadowColor = color; g.shadowBlur = 30; g.lineWidth = 26;
  g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 40, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 8; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 90, 0, Math.PI * 2); g.stroke();
  g.fillStyle = color; g.font = '78px "Russo One", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, S / 2, S / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Builds the training roofs once. The result starts hidden: show() puts them into the world and
// hide() takes them out again (meshes, collision, the duel roof), so a match never has them around.
export function buildTutorial(world, mainScene) {
  const O = TUT_ORIGIN;
  const scene = new THREE.Group(), boxes = []; // everything below goes in here
  const collide = (...a) => boxes.push(world.addCollider(...a));
  const sideGeos = [], roofGeos = [], props = { crate: [], dark: [], metal: [] };
  const mats = {
    crate: new THREE.MeshStandardMaterial({ color: 0x9a7a5a, roughness: 0.8 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x23262e, roughness: 0.5, metalness: 0.6 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x9aa2b0, roughness: 0.38, metalness: 0.85 }),
  };
  const box = (key, w, h, d, x, y, z, solid = true) => {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(O.x + x, y, O.z + z); props[key].push(g);
    if (solid) collide(O.x + x - w / 2, y - h / 2, O.z + z - d / 2, O.x + x + w / 2, y + h / 2, O.z + z + d / 2);
  };
  const plats = [];
  // a building whose roof spans local x0..x1, z0..z1 at height y
  const plat = (name, x0, x1, z0, z1, y, spawn) => {
    const w = x1 - x0, d = z1 - z0, cx = O.x + (x0 + x1) / 2, cz = O.z + (z0 + z1) / 2, BOTTOM = -80, h = y - BOTTOM;
    const g = new THREE.BoxGeometry(w, h, d);
    boxUV(g, w, h, d, 48, 8, Math.random(), Math.random());
    splitBox(g, cx, BOTTOM + h / 2, cz, sideGeos, roofGeos);
    collide(cx - w / 2, BOTTOM, cz - d / 2, cx + w / 2, y, cz + d / 2);
    // low walls you can step over
    const ph = 0.55, pt = 0.4;
    box('dark', w, ph, pt, (x0 + x1) / 2, y + ph / 2, z0 + pt / 2);
    box('dark', w, ph, pt, (x0 + x1) / 2, y + ph / 2, z1 - pt / 2);
    box('dark', pt, ph, d, x0 + pt / 2, y + ph / 2, (z0 + z1) / 2);
    box('dark', pt, ph, d, x1 - pt / 2, y + ph / 2, (z0 + z1) / 2);
    const P = { name, x0: O.x + x0, x1: O.x + x1, z0: O.z + z0, z1: O.z + z1, y, spawn: spawn ? new THREE.Vector3(O.x + spawn[0], y + 0.05, O.z + spawn[1]) : null };
    plats.push(P);
    return P;
  };
  const bridge = (x0, x1, z, y, w = 3) => {
    box('dark', x1 - x0 + 1, 0.3, w, (x0 + x1) / 2, y - 0.15, z);
    box('metal', x1 - x0 + 1, 0.08, 0.08, (x0 + x1) / 2, y + 1, z - w / 2, false);
    box('metal', x1 - x0 + 1, 0.08, 0.08, (x0 + x1) / 2, y + 1, z + w / 2, false);
  };

  // ---- the course: left (start) to right (duel arena) ----
  const P0 = plat('start', -12, 12, -10, 10, Y0, [-8, 0]);
  const P1 = plat('jump', 16, 30, -9, 9, Y0, [19, 0]);
  const P2 = plat('double', 31, 46, -9, 9, Y0 + 4, [34, 0]);
  const P3 = plat('gap', 58, 72, -9, 9, Y0 + 2, [61, 0]);
  const P4 = plat('range', 76, 124, -17, 17, Y0 + 2, [80, 0]);
  const P5 = plat('lobby', 130, 148, -10, 10, Y0 + 2, [133, 0]);
  const P6 = plat('arena', 156, 198, -19, 19, Y0 + 2, null);
  bridge(72, 76, 0, Y0 + 2);
  bridge(124, 130, 0, Y0 + 2);
  // arena cover: crates and low walls
  for (const [x, z, h] of [[168, -8, 2], [168, 9, 1], [177, 0, 2], [186, -9, 1], [186, 8, 2], [177, -14, 1], [177, 14, 1]]) {
    for (let k = 0; k < h; k++) box('crate', 1.8, 2, 1.8, x, Y0 + 2 + 1 + k * 2, z, false);
    collide(O.x + x - 0.9, Y0 + 2, O.z + z - 0.9, O.x + x + 0.9, Y0 + 2 + h * 2, O.z + z + 0.9);
  }
  box('dark', 0.5, 1.2, 7, 172, Y0 + 2.6, 0); box('dark', 0.5, 1.2, 7, 182, Y0 + 2.6, 0);
  // range: low shooting bench
  box('metal', 0.6, 1, 10, 86, Y0 + 2.5, 0);

  // ---- merge ----
  const sideMat = world.sideMats[2] || world.sideMats[0];
  const add = (geos, mat) => {
    if (!geos.length) return;
    const list = geos.map((g) => (g.index ? g.toNonIndexed() : g));
    list.forEach((g) => { for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); });
    const m = new THREE.Mesh(mergeGeometries(list, false), mat); m.castShadow = m.receiveShadow = true; scene.add(m);
  };
  add(sideGeos, sideMat); add(roofGeos, world.roofMat);
  for (const k in props) add(props[k], mats[k]);

  // ---- signs: [x, z, y, facing angle, title, text, color] ----
  const signs = [
    [-3, -7, Y0, 0.45, 'WELCOME!', 'This is the tutorial. | WASD to move, mouse to look around.', '#22d3ee'],
    [5, 7, Y0, -0.45, 'RUN', 'Tap SHIFT to switch between running and walking. Running uses stamina (the yellow bar).', '#ffd23f'],
    [11, -7, Y0, 0.45, 'JUMP', 'Press SPACE to jump over the gap.', '#4ade80'],
    [24, -7, Y0, 0.45, 'DOUBLE JUMP', 'Press SPACE again while in the air to jump a second time. Get up the wall!', '#a855f7'],
    [40, -7, Y0 + 4, 0.45, 'BIG GAP', 'Run (SHIFT), jump at the edge, then double jump. If you fall you come back here.', '#ff9f1c'],
    [66, -7, Y0 + 2, 0.45, 'NICE JUMPING!', 'Weapons training is across the bridge.', '#4ade80'],
    [84, -14, Y0 + 2, 0.3, 'UPGRADES', 'Stand on the green pad to get upgrade cards, pick with 1-5 (or tap). In a match every kill gives you one. You lose them when you die!', '#4ade80'],
    [84, 14, Y0 + 2, -0.3, 'SHOOTING', 'LEFT CLICK shoots, RIGHT CLICK zooms, R reloads. The dummies show your average DAMAGE and KNOCKBACK per second.', '#ff4d6d'],
    [104, -16, Y0 + 2, 0.15, 'KNIFE & ABILITIES', 'Got a knife upgrade? F draws the knife, click to slash. Some upgrades unlock abilities on Q, E and C.', '#e8f4ff'],
    [104, 16, Y0 + 2, -0.15, 'SHOTGUN & SNIPER', 'Their upgrades give you new guns! MOUSE WHEEL, X or 1-4 switches: rifle, shotgun, sniper, knife. Zoom with the sniper.', '#ffcf7a'],
    [134, -7, Y0 + 2, 0.45, 'DUEL A BOT', 'Step on the red pad: you pick 5 upgrades, the bot gets 5 too, then you fight 1 on 1!', '#ff4d6d'],
    [134, 7, Y0 + 2, -0.45, 'CHAT & EMOTES', 'ENTER (or T) to chat: your text shows above your head. B opens the emotes: wave, dance and more.', '#f472b6'],
    [144, -7, Y0 + 2, 0.6, 'READY?', 'Press Esc and click EXIT TUTORIAL at the top to go back to the menu and play for real.', '#22d3ee'],
  ];
  const signMeshes = [];
  for (const [x, z, y, a, title, text, color] of signs) {
    const grp = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ map: signTexture(title, text, color), toneMapped: false, color: new THREE.Color(1.25, 1.25, 1.25), side: THREE.DoubleSide });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.4), mat); panel.position.y = 2.6; grp.add(panel);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(4.75, 2.75), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2), toneMapped: false, side: THREE.DoubleSide }));
    glow.position.set(0, 2.6, -0.03); grp.add(glow);
    for (const sx of [-1.6, 1.6]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 0.16), mats.dark); post.position.set(sx, 0.75, -0.06); post.castShadow = true; grp.add(post); }
    // face the player coming from -x
    grp.rotation.y = -Math.PI / 2 + a;
    grp.position.set(O.x + x, y, O.z + z);
    scene.add(grp); signMeshes.push(grp);
  }
  // ---- pads ----
  const pad = (x, z, y, color, label) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: padTexture(color, label), transparent: true, toneMapped: false, color: new THREE.Color(1.8, 1.8, 1.8), depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI / 2; m.position.set(O.x + x, y + 0.03, O.z + z); scene.add(m);
    return { p: new THREE.Vector3(O.x + x, y, O.z + z), mesh: m, r: 1.6 };
  };
  const upPad = pad(80, -9, Y0 + 2, '#4ade80', 'UPGRADE');
  const resetPad = pad(80, 9, Y0 + 2, '#94a3b8', 'RESET');
  const duelPad = pad(141, 0, Y0 + 2, '#ff4d6d', 'DUEL');

  world.removeColliders(boxes); // hidden until show()
  let shown = false;
  return {
    show() {
      if (shown) return;
      shown = true;
      mainScene.add(scene);
      for (const b of boxes) world.insertCollider(b);
      world.roofs.push(P6); // lets the duel bot walk around the arena
    },
    hide() {
      if (!shown) return;
      shown = false;
      mainScene.remove(scene);
      world.removeColliders(boxes);
      world.roofs.splice(world.roofs.indexOf(P6), 1);
    },
    plats, checkpoints: [P0, P1, P2, P3, P4, P5],
    start: P0.spawn, startYaw: -Math.PI / 2,
    dummies: [[92, 5], [97, -6], [106, 3], [114, -9], [118, 10]].map(([x, z]) => new THREE.Vector3(O.x + x, Y0 + 2 + 0.05, O.z + z)),
    upPad, resetPad, duelPad,
    lobby: P5.spawn, arena: P6,
    duelMe: new THREE.Vector3(O.x + 160, Y0 + 2.05, O.z), duelBot: new THREE.Vector3(O.x + 194, Y0 + 2.05, O.z),
  };
}
