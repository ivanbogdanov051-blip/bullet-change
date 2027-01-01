// ============================================================
//  BULLET CHANGE — rooftop free-for-all
// ============================================================
import { DEMO } from './demo-clock.js'; // first: in a video recording it fixes the random seed and the clock
import { installDemo } from './demo.js'; // (registers IUArenaDemo right away when recording)
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import { Lensflare, LensflareElement } from 'three/addons/objects/Lensflare.js';
import { paintTextures, World } from './world.js';
import { FX, PointCloud } from './fx.js';
import { UPGRADES, RARITY, RARITY_ORDER, computeStats, rollChoices, highestRarity, BASE } from './upgrades.js';
import { iconURL } from './icons.js';
import { Net } from './net.js';
import { Sfx } from './audio.js';
import { Avatar, ViewModel, makeGun, gunKey } from './avatar.js';
import { CATS, decodeOutfit, encodeOutfit, randomOutfit, cleanOutfit, NO_OUTFIT } from './cosmetics.js';
import { KNIVES, makeKnifeModel, knifeKind, waveSpec, SHARD_WAVE } from './knives.js';
import { RIFLE, SHOTGUN, SNIPER, SHOTGUNS, SNIPERS, gunInfo, gunKind, gunStats, makeGunModel } from './guns.js';
import { arcQuat, Many } from './fx.js';
import { EMOTES, EMOTE_KEYS, EMOTE_LABELS } from './emotes.js';
import { buildTutorial } from './tutorial.js';
import { safeChat } from './chat-safe.js';
import { loadProfile, saveProfile } from './store.js';
import { DICT } from './lang/text.js';
import { Lang, onLang, t as tr, th, tn, upText, upper, num, joinList, applyDom, loadFonts, fitFont, setDir, esc } from './i18n.js';

const $ = (id) => document.getElementById(id);
const V3 = THREE.Vector3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const now = () => performance.now() / 1000;
const r2 = (x) => Math.round(x * 100) / 100;
const UP = new V3(0, 1, 0);
const angLerp = (a, b, k) => { let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; return a + d * k; };

// ---------------------------------------------------------------- renderer
const canvas = $('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// Don't stop and wait for every shader to finish compiling just to read its error log: that wait is what
// made the game hitch the first time an explosion, a new gun effect or a new player showed up.
renderer.debug.checkShaderErrors = false;
const Loader = window.Loader || { active: false, show() {}, set() {}, hide() {} };
// IU Arena build (tools/build-arena.mjs defines __ARENA__): same game, different start-up, see warmUp()
const ARENA_BUILD = typeof __ARENA__ !== 'undefined' && __ARENA__ === true;

const scene = new THREE.Scene();
THREE.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth;\n varying float vFogY;\n#endif';
THREE.ShaderChunk.fog_vertex = '#ifdef USE_FOG\n vFogDepth = - mvPosition.z;\n vFogY = (inverse(viewMatrix) * mvPosition).y;\n#endif';
THREE.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor;\n varying float vFogDepth;\n varying float vFogY;\n #ifdef FOG_EXP2\n  uniform float fogDensity;\n #else\n  uniform float fogNear;\n  uniform float fogFar;\n #endif\n#endif';
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
 #ifdef FOG_EXP2
  float hd = fogDensity * (1.0 + 5.5 * smoothstep(130.0, 55.0, vFogY));
  float fogFactor = 1.0 - exp(- hd * hd * vFogDepth * vFogDepth);
 #else
  float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
 #endif
 gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, fogFactor);
#endif`;
const FOG = new THREE.Color().setRGB(0.56, 0.68, 0.84);
scene.fog = new THREE.FogExp2(FOG, 0.0026);
scene.background = FOG;
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 4000);
camera.rotation.order = 'YXZ';

// ---------------------------------------------------------------- sky
const SUN_DIR = new V3(-0.5, 0.72, -0.48).normalize();
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { sunDir: { value: SUN_DIR }, uTime: { value: 0 }, fogCol: { value: FOG } },
  vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `
  varying vec3 vDir; uniform vec3 sunDir; uniform float uTime; uniform vec3 fogCol;
  float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*n2(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return v; }
  float fbm3(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<3;i++){ v+=a*n2(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return v + 0.0625; }
  void main(){
    vec3 d = normalize(vDir); float h = d.y;
    vec3 top = vec3(0.09,0.26,0.72), mid = vec3(0.42,0.62,0.92);
    vec3 col = mix(mid, top, smoothstep(0.0, 0.6, h));
    float s = max(dot(d, sunDir), 0.0);
    if (h > 0.0) {
      vec2 uv = d.xz / (h + 0.08) * 1.1 + vec2(uTime * 0.006, uTime * 0.003);
      float c = smoothstep(0.48, 0.78, fbm(uv));
      float shade = smoothstep(0.45, 0.85, fbm3(uv + sunDir.xz * 0.12));      // thicker toward the sun = darker belly
      vec3 cc = mix(vec3(1.0, 0.99, 0.97), vec3(0.62, 0.68, 0.78), shade * 0.75);
      cc += vec3(1.0, 0.9, 0.75) * pow(s, 6.0) * 0.5 * (1.0 - shade);        // silver lining near the sun
      col = mix(col, cc, c * smoothstep(0.0, 0.22, h) * 0.92);
    }
    col = mix(fogCol, col, smoothstep(-0.05, 0.12, h));
    col += vec3(1.0,0.92,0.75) * pow(s, 8.0) * 0.35;
    col += vec3(1.0,0.95,0.8) * pow(s, 90.0) * 1.2;
    col += vec3(1.0,0.97,0.9) * smoothstep(0.9990, 0.9996, s) * 10.0;
    gl_FragColor = vec4(col, 1.0);
  }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 32, 16), skyMat);
sky.renderOrder = -10;
scene.add(sky);
// env map from the sky for reflections (the wardrobe draws with a renderer of its own and needs its own)
function skyEnv(rd) {
  const envScene = new THREE.Scene();
  envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat));
  return new THREE.PMREMGenerator(rd).fromScene(envScene, 0.02, 0.1, 200).texture;
}
scene.environment = skyEnv(renderer);

// ---------------------------------------------------------------- lights
const hemi = new THREE.HemisphereLight(0xcfe3ff, 0x6b5a48, 1.25);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1dc, 3.3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 1, far: 260 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0x9fc4ff, 0.45);
rim.position.set(0.6, 0.5, 0.7);
scene.add(rim);

// ---------------------------------------------------------------- post
// multisampled (MSAA) render target: smooth edges instead of jaggies
const MSAA = renderer.capabilities.isWebGL2 ? 4 : 0;
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: MSAA }));
composer.addPass(new RenderPass(scene, camera));
// first-person gun + hands, drawn over the world (depth cleared) so it never clips into walls
const vm = new ViewModel('#ffffff');
vm.scene.environment = scene.environment;
const vmPass = new RenderPass(vm.scene, camera);
vmPass.clear = false; vmPass.clearDepth = true;
composer.addPass(vmPass);
// the glow. The three.js pass paints it over the picture itself; here the last pass adds it (tBloom), which saves
// painting and smoothing the whole screen once more
class Glow extends UnrealBloomPass {
  render(rd, writeBuffer, readBuffer) {
    const auto = rd.autoClear, Q = this.fsQuad;
    rd.getClearColor(this._oldClearColor); const alpha = rd.getClearAlpha();
    rd.autoClear = false; rd.setClearColor(this.clearColor, 0);
    const draw = (mat, target) => { Q.material = mat; rd.setRenderTarget(target); rd.clear(); Q.render(rd); };
    this.highPassUniforms.tDiffuse.value = readBuffer.texture; this.highPassUniforms.luminosityThreshold.value = this.threshold;
    draw(this.materialHighPassFilter, this.renderTargetBright);
    let from = this.renderTargetBright;
    for (let i = 0; i < this.nMips; i++) {
      const B = this.separableBlurMaterials[i], U = B.uniforms;
      U.colorTexture.value = from.texture; U.direction.value = UnrealBloomPass.BlurDirectionX; draw(B, this.renderTargetsHorizontal[i]);
      U.colorTexture.value = this.renderTargetsHorizontal[i].texture; U.direction.value = UnrealBloomPass.BlurDirectionY; draw(B, this.renderTargetsVertical[i]);
      from = this.renderTargetsVertical[i];
    }
    const C = this.compositeMaterial.uniforms;
    C.bloomStrength.value = this.strength; C.bloomRadius.value = this.radius; C.bloomTintColors.value = this.bloomTintColors;
    draw(this.compositeMaterial, this.renderTargetsHorizontal[0]);
    rd.setClearColor(this._oldClearColor, alpha); rd.autoClear = auto;
  }
}
const bloom = new Glow(new THREE.Vector2(innerWidth, innerHeight), 0.35, 0.4, 0.95);
composer.addPass(bloom);
// the last look of the picture and the change to screen colours (three's OutputPass) in one go
const finalPass = new ShaderPass(new THREE.RawShaderMaterial({
  uniforms: { tDiffuse: { value: null }, tBloom: { value: bloom.renderTargetsHorizontal[0].texture }, uBloom: { value: 1 }, toneMappingExposure: { value: 1 }, uTime: { value: 0 }, uCA: { value: 0.0015 }, uVig: { value: 0.22 }, uDamage: { value: 0 }, uSpeed: { value: 0 }, uLow: { value: 0 } },
  vertexShader: `precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; attribute vec3 position; attribute vec2 uv;
  varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `precision highp float;
  #include <tonemapping_pars_fragment>
  #include <colorspace_pars_fragment>
  uniform sampler2D tDiffuse, tBloom; uniform float uTime,uCA,uVig,uDamage,uSpeed,uLow,uBloom; varying vec2 vUv;
  vec3 pic(vec2 p){ vec3 c = texture2D(tDiffuse, p).rgb; if(uBloom > 0.5) c += texture2D(tBloom, p).rgb; return c; }
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  void main(){
    vec2 c = vUv-0.5; float r = length(c);
    float ca = uCA + uSpeed*0.006;
    vec3 col;
    col.r = pic(vUv - c*ca).r;
    col.g = pic(vUv).g;
    col.b = pic(vUv + c*ca).b;
    if(uSpeed > 0.01){
      vec3 acc = col;
      for(int i=1;i<6;i++) acc += pic(vUv - c*float(i)*0.013*uSpeed);
      col = mix(col, acc/6.0, smoothstep(0.12,0.55,r)*uSpeed);
      float ang = atan(c.y,c.x)/6.2831*64.0;
      float h = hash(vec2(floor(ang), floor(uTime*16.0)));
      float line = step(0.8, h) * pow(1.0 - abs(fract(ang)-0.5)*2.0, 6.0) * smoothstep(0.28,0.75,r);
      col += vec3(0.9,0.95,1.0)*line*uSpeed*0.5;
    }
    col *= 1.0 - uVig*r*r*1.6;
    float lum = dot(col, vec3(0.2126,0.7152,0.0722));
    col = mix(vec3(lum), col, 1.14);                 // a bit more colour
    col *= mix(vec3(0.97,0.99,1.04), vec3(1.05,1.0,0.94), smoothstep(0.1, 0.9, lum)); // cool shadows, warm highlights
    float pulse = uLow*(0.5+0.5*sin(uTime*6.0));
    float edge = smoothstep(0.22,0.8,r);
    col = mix(col, col*vec3(1.3,0.25,0.25)+vec3(0.12,0.0,0.0), clamp(uDamage+pulse*0.6,0.0,1.0)*edge);
    col += (hash(vUv*vec2(1920.0,1080.0)+fract(uTime))-0.5)*0.006;
    gl_FragColor = sRGBTransferOETF(vec4(ACESFilmicToneMapping(col),1.0));
  }`,
}));
composer.addPass(finalPass);
const fxaa = new ShaderPass(FXAAShader);
composer.addPass(fxaa);

function flareTex(size, stops) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d', { willReadFrequently: true }), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const sunAnchor = new THREE.Object3D();
const flare = new Lensflare();
{
  const glowT = flareTex(256, [[0, 'rgba(255,255,255,1)'], [0.12, 'rgba(255,245,220,.9)'], [0.4, 'rgba(255,220,170,.25)'], [1, 'rgba(255,200,150,0)']]);
  const ringT = flareTex(128, [[0, 'rgba(255,255,255,0)'], [0.6, 'rgba(255,255,255,.0)'], [0.8, 'rgba(200,230,255,.35)'], [1, 'rgba(200,230,255,0)']]);
  const dotT = flareTex(64, [[0, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]);
  flare.addElement(new LensflareElement(glowT, 420, 0, new THREE.Color(1, 0.95, 0.85)));
  flare.addElement(new LensflareElement(dotT, 60, 0.35, new THREE.Color(0.7, 0.9, 1)));
  flare.addElement(new LensflareElement(ringT, 120, 0.55, new THREE.Color(1, 0.9, 0.7)));
  flare.addElement(new LensflareElement(dotT, 40, 0.75, new THREE.Color(0.8, 1, 0.8)));
  flare.addElement(new LensflareElement(ringT, 200, 1.0, new THREE.Color(0.7, 0.8, 1)));
}
sunAnchor.add(flare);
scene.add(sunAnchor);

// ---------------------------------------------------------------- systems
const world = new World(scene, matchMedia('(hover: none) and (pointer: coarse)').matches ? 'low' : 'high');
const fx = new FX(scene, world, 'high');
const sfx = new Sfx();
const net = new Net(onMessage, onNetStatus);
net.canHost = () => inGame && !tut && !document.hidden; // the host runs the bots, so it must be someone actually playing
// The room stays open while the player is back in the menu or in the tutorial, but only a match speaks in it,
// and what happens there is not shown again until the next PLAY.
let leftMatch = false;
function say(msg) { if (inGame && !tut) net.send(msg); }

// ---------------------------------------------------------------- entities
const COLORS = ['#ff4d6d', '#ff9f1c', '#ffe600', '#4ade80', '#22d3ee', '#3b82f6', '#a855f7', '#f472b6', '#ffffff', '#94a3b8'];
const BOT_NAMES = ['Botrick', 'Cubey', 'Sir Shootsalot', 'Roofus', 'Blocky McBlock', 'Pew Pew Pete', 'Ledge Lord', 'Squarebert', 'Captain Cube', 'Gravity Gary'];

// everything about a fighter that belongs to the round being played (a new round starts from exactly this)
const roundState = () => ({
  yaw: 0, pitch: 0, onGround: false, coyote: 0,
  hp: 100, alive: false, stamina: 100, exhausted: false, stamDelay: 0, upgrades: [], stats: computeStats([]),
  jumpsUsed: 0, ammo: 14, reload: 0, fireCd: 0, dashCd: 0, throwCd: 0, gunAway: 0, kills: 0, deaths: 0, streak: 0,
  lastAttacker: null, burn: null, slow: null, sprinting: false, respawnT: 0, spawnProt: 0, slamming: false,
  gun: 0, gunKinds: [0, 0, 0], gunSt: null, mags: [14, 0, 0], comboN: 0, comboT: 0, rushT: 0, swapBuffT: 0, // gun in hand (rifle / shotgun / sniper), its stats and the ammo in each
  slideT: 0, slideCd: 0, momT: 0, leapCd: 0, guardT: 0, guardCd: 0, guardN: 0, ramDmg: 0, thornCd: {}, // slide / leap / block
  magShot: 0, knifeCd: 0, knifeOut: false, swapT: 0, knifeKind: 0, swingDir: 1, shieldHp: 0, livesUsed: 0, lifeKills: 0, adrenT: 0, revealT: 0, cloaked: false, shotN: 0, auraT: 0, trailT: 0, strikeT: 4, dashHitT: 0, stompCd: 0, sdT: 0, orbCd: {}, scale: 1, gliding: false, pending: [], moveSpeed: 0, still: 0, dashFov: 0, emote: -1, emoteLeft: 0, calm: 0,
});
function makeEntity(id, name, color, isBot = false) {
  const e = { id, name, color, isBot, pos: new V3(), vel: new V3(), outfit: NO_OUTFIT, ...roundState() };
  e.avatar = new Avatar(scene, color, name, !isBot);
  e.avatar.setVisible(false);
  e.bulletColor = brighten(color);
  return e;
}
function brighten(c) { return '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.35).getHexString(); }

// saved profile: localStorage on the website, IUArena.storage ("progress.v1") in IU Arena
const loadedProfile = DEMO ? {} : loadProfile(); // a recording neither reads nor writes the player's profile
const saved = typeof loadedProfile.then === 'function' ? {} : loadedProfile;
// In IU Arena the name is the nickname of the player's IU profile: no random name, no renaming, not saved by the game.
// On the website the player types a name as before. An unknown name is shown as "Player" in the reader's language.
const IU_NAME = !DEMO && (ARENA_BUILD || !!globalThis.IUArena);
const iuName = () => (typeof globalThis.IUArena?.playerName === 'string' ? globalThis.IUArena.playerName.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, 32) : '');
const shownName = (n) => n || tr('player.anon');
const ownName = (p) => (IU_NAME ? iuName() : p.name || 'Player' + ((Math.random() * 900 + 100) | 0));
const me = makeEntity('p' + Math.random().toString(36).slice(2, 10), ownName(saved), saved.color || COLORS[(Math.random() * 8) | 0]);
me.avatar.inner.visible = false; // first person: hide own body (others still see it)
me.outfit = cleanOutfit(saved.outfit); me.avatar.setOutfit(me.outfit); vm.setOutfit(me.outfit);
const others = new Map();
const bots = [];
let botSeq = 0;
const bullets = [];
const thrown = [];
const holes = [];
let targets = [];
let inGame = false;
let tut = null; // tutorial state (null in a normal match)
// Delayed actions that belong to the round (a second knife hit, a bot's chat line, an announcement).
// Leaving the round cancels them, so nothing from it goes off in the menu or in the next round.
const roundTimers = new Set();
function later(fn, ms) {
  const id = setTimeout(() => { roundTimers.delete(id); fn(); }, ms);
  roundTimers.add(id);
}
function cancelRoundTimers() { for (const id of roundTimers) clearTimeout(id); roundTimers.clear(); }
// <html data-iu-playing>: "true" while a round is being played, "false" in the menu, while the player has
// freed the mouse (CLICK TO RESUME) and while the page is hidden. IU Arena counts play time from it.
let mouseFreed = false; // paused: the resume screen is up (Esc on a computer, the pause button on a phone)
function markPlaying() { document.documentElement.dataset.iuPlaying = String(inGame && !mouseFreed && !document.hidden); }
markPlaying();
document.addEventListener('visibilitychange', markPlaying);
const touchMode = matchMedia('(hover: none) and (pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));
if (touchMode) document.body.classList.add('touch');
let quality = saved.quality || (touchMode ? 'low' : 'high');
let sens = saved.sens || 1;

function entityById(id) {
  if (id === me.id) return me;
  return bots.find((b) => b.id === id) || others.get(id) || (tut && tut.dummies.find((d) => d.id === id)) || null;
}
const botById = (id) => bots.find((b) => b.id === id);
const isLocal = (e) => e === me || (e && e.isBot && bots.includes(e));
function nameOf(id) { const e = entityById(id); return e ? shownName(e.name) : shownName(''); }
function colorOf(id) { const e = entityById(id); return e ? e.color : '#fff'; }

// ---------------------------------------------------------------- input
const keys = {};
let mouseDown = false, locked = false, jumpPressed = false, sprintOn = false, aiming = false, aimK = 0;
let aimHold = false, aimToggle = false, aimDownT = 0; // right mouse: hold to zoom, quick click toggles zoom
addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  if (e.code === 'Tab') { e.preventDefault(); $('scoreboard').classList.remove('hidden'); renderScoreboard(); }
  if (keys[e.code]) return;
  if (inGame && (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'KeyT')) { e.preventDefault(); openChat(); return; }
  keys[e.code] = true;
  if (!inGame) return;
  if (e.code === 'KeyB') { toggleEmotes(); return; }
  if (emoteOpen && EMOTE_KEYS.includes(e.code)) { startEmote(me, EMOTE_KEYS.indexOf(e.code)); return; }
  if (e.code === 'Space') jumpPressed = true;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') sprintOn = !sprintOn; // tap to toggle run / walk
  if (e.code === 'KeyR') startReload(me);
  if (e.code === 'KeyQ') throwGun(me, aimDirFromMuzzle());
  if (e.code === 'KeyE') dash(me);
  if (e.code === 'KeyC') { if (me.onGround || me.stats.slam <= 0) slide(me); else slam(me); }
  if (e.code === 'KeyV') leap(me);
  if (e.code === 'KeyG') guard(me);
  if (e.code === 'KeyF') toggleKnife(me);
  if (e.code === 'KeyX') cycleWeapon(me, 1);
  if (/^Digit[1-5]$/.test(e.code)) { // number keys pick an upgrade card; with no cards on screen they choose a weapon
    const n = +e.code.slice(5) - 1;
    if (me.pending.length) pickUpgrade(n); else selectWeapon(me, n);
  }
});
let wheelT = 0;
addEventListener('wheel', (e) => { // mouse wheel: next / previous weapon
  if (!inGame || !locked || !e.deltaY || performance.now() - wheelT < 120) return;
  wheelT = performance.now();
  cycleWeapon(me, e.deltaY > 0 ? 1 : -1);
}, { passive: true });
addEventListener('keyup', (e) => { keys[e.code] = false; if (e.code === 'Tab') $('scoreboard').classList.add('hidden'); });
addEventListener('mousedown', (e) => {
  if (!inGame) return;
  if (e.button === 0 && locked) mouseDown = true;
  if (e.button === 2) {
    e.preventDefault();
    if (aimToggle) { aimToggle = false; aimDownT = -1; } else { aimHold = true; aimDownT = performance.now(); }
  }
});
addEventListener('mouseup', (e) => {
  if (e.button === 0) mouseDown = false;
  if (e.button === 2) {
    if (aimHold && aimDownT > 0 && performance.now() - aimDownT < 200) aimToggle = true; // tap = stay zoomed (touchpads)
    aimHold = false;
  }
});
addEventListener('contextmenu', (e) => { if (inGame) e.preventDefault(); });
addEventListener('mousemove', (e) => {
  if (aimHold && !(e.buttons & 2)) aimHold = false; // missed mouseup
  if (!locked || !me.alive) return;
  const s = 0.0022 * sens * (camera.fov / 75); // slower look while zoomed
  if (me.emote >= 0) { emoteCam.yaw -= e.movementX * s; return; } // emote camera: mouse orbits around you
  me.yaw -= e.movementX * s;
  vm.look(e.movementX * s * 0.6, e.movementY * s * 0.6);
  me.pitch = clamp(me.pitch - e.movementY * s, -1.45, 1.45);
});
canvas.addEventListener('click', () => { if (inGame && !locked) canvas.requestPointerLock()?.catch?.(() => {}); });
// the pause screen: resume with a click anywhere except on the language choice
$('clickToPlay').addEventListener('click', (e) => {
  if (!inGame || e.target.closest('.langRow, button')) return;
  if (touchMode) { mouseFreed = false; $('clickToPlay').classList.add('hidden'); markPlaying(); } else canvas.requestPointerLock()?.catch?.(() => {});
});
function openPause() {
  if (!inGame) return;
  if (document.pointerLockElement) document.exitPointerLock();
  mouseFreed = true; mouseDown = false;
  $('clickToPlay').classList.remove('hidden');
  markPlaying();
}
document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
  if (!locked) { mouseDown = false; aimHold = false; aimToggle = false; }
  $('clickToPlay').classList.toggle('hidden', locked || !inGame);
  mouseFreed = !locked && inGame;
  markPlaying();
});
// the browser may refuse to take the mouse (for example right after Esc): say that a click brings it back
document.addEventListener('pointerlockerror', () => { if (inGame && !locked) $('clickToPlay').classList.remove('hidden'); });
// ---------------------------------------------------------------- full screen
//  A button in the menu and in the pause. It is not shown where the browser cannot do it (iPhone, or a page that
//  shows the game in a frame without allowing full screen). Esc leaves full screen, as in every browser.
const rootEl = document.documentElement;
const fullNow = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
let autoFull = false; // full screen that PLAY / TUTORIAL asked for on a phone, not the player
function enterFull() {
  const ask = rootEl.requestFullscreen || rootEl.webkitRequestFullscreen;
  return Promise.resolve(ask.call(rootEl, { navigationUI: 'hide' })).then(() => { if (touchMode) return screen.orientation?.lock?.('landscape'); });
}
const leaveFull = () => Promise.resolve((document.exitFullscreen || document.webkitExitFullscreen).call(document));
function drawFull() {
  const key = fullNow() ? 'full.off' : 'full.on';
  document.querySelectorAll('.fullBtn').forEach((b) => { b.dataset.iuI18n = key; b.textContent = tr(key); });
}
if (document.fullscreenEnabled || document.webkitFullscreenEnabled) {
  document.querySelectorAll('.fullBtn').forEach((b) => {
    b.classList.remove('hidden');
    b.addEventListener('click', () => { autoFull = false; try { (fullNow() ? leaveFull() : enterFull()).catch(() => {}); } catch (e) {} });
  });
  for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, drawFull);
}
// ---------------------------------------------------------------- touch controls
const touch = { moveId: null, ox: 0, oy: 0, mx: 0, my: 0, lookId: null, fireId: null, last: new Map() };
function touchLook(t) {
  const L = touch.last.get(t.identifier);
  if (L && me.alive) {
    const s = 0.0055 * sens * (camera.fov / 75), dx = t.clientX - L.x, dy = t.clientY - L.y;
    if (me.emote >= 0) { emoteCam.yaw -= dx * s; touch.last.set(t.identifier, { x: t.clientX, y: t.clientY }); return; }
    me.yaw -= dx * s;
    me.pitch = clamp(me.pitch - dy * s, -1.45, 1.45);
    vm.look(dx * s * 0.6, dy * s * 0.6);
  }
  touch.last.set(t.identifier, { x: t.clientX, y: t.clientY });
}
function setupTouch() {
  const stick = $('stick'), knob = $('stickKnob'), R = 58;
  canvas.addEventListener('touchstart', (e) => {
    if (!inGame) return;
    if (e.cancelable) e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.clientX < innerWidth * 0.42 && touch.moveId === null) {
        touch.moveId = t.identifier; touch.ox = t.clientX; touch.oy = t.clientY; touch.mx = touch.my = 0;
        stick.style.left = t.clientX + 'px'; stick.style.top = t.clientY + 'px'; stick.classList.add('on'); knob.style.transform = '';
      } else if (touch.lookId === null) { touch.lookId = t.identifier; touch.last.set(t.identifier, { x: t.clientX, y: t.clientY }); }
    }
  }, { passive: false });
  addEventListener('touchmove', (e) => {
    if (!inGame || mouseFreed) return;
    if (e.cancelable) e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === touch.moveId) {
        let dx = t.clientX - touch.ox, dy = t.clientY - touch.oy;
        const l = Math.hypot(dx, dy);
        if (l > R) { dx *= R / l; dy *= R / l; }
        touch.mx = dx / R; touch.my = dy / R;
        knob.style.transform = `translate(${dx}px,${dy}px)`;
      } else if (t.identifier === touch.lookId || t.identifier === touch.fireId) touchLook(t);
    }
  }, { passive: false });
  const end = (e) => {
    for (const t of e.changedTouches) {
      touch.last.delete(t.identifier);
      if (t.identifier === touch.moveId) { touch.moveId = null; touch.mx = touch.my = 0; stick.classList.remove('on'); knob.style.transform = ''; }
      if (t.identifier === touch.lookId) touch.lookId = null;
      if (t.identifier === touch.fireId) { touch.fireId = null; mouseDown = false; $('tFire').classList.remove('press'); }
    }
  };
  addEventListener('touchend', end); addEventListener('touchcancel', end);
  const btn = (id, down, up) => {
    const el = $(id);
    el.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); e.stopPropagation(); if (inGame) down(e.changedTouches[0]); el.classList.add('press'); }, { passive: false });
    el.addEventListener('touchend', (e) => { if (e.cancelable) e.preventDefault(); el.classList.remove('press'); if (up) up(); }, { passive: false });
  };
  btn('tFire', (t) => { touch.fireId = t.identifier; touch.last.set(t.identifier, { x: t.clientX, y: t.clientY }); mouseDown = true; });
  btn('tJump', () => { jumpPressed = true; keys.Space = true; }, () => { keys.Space = false; });
  btn('tRun', () => { sprintOn = !sprintOn; });
  btn('tAim', () => { aiming = !aiming; });
  btn('tReload', () => startReload(me));
  btn('tQ', () => throwGun(me, aimDirFromMuzzle()));
  btn('tE', () => dash(me));
  btn('tC', () => { if (me.onGround || me.stats.slam <= 0) slide(me); else slam(me); });
  btn('tV', () => leap(me));
  btn('tCards', () => openCards(true));
  $('scoreboard').addEventListener('click', () => $('scoreboard').classList.add('hidden'));
  btn('tB', () => guard(me));
  btn('tK', () => toggleKnife(me));
  btn('tG', () => cycleGun(me));
  btn('tChat', () => openChat());
  btn('tEmote', () => toggleEmotes());
  btn('tPause', () => openPause());
  btn('tScore', () => { const sb = $('scoreboard'); sb.classList.toggle('hidden'); if (!sb.classList.contains('hidden')) renderScoreboard(); });
}
if (touchMode) setupTouch();
addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouseDown = false; });

// ---------------------------------------------------------------- language
const galleryCards = [];
// everything on the screen again in the current language (at the start and after every change)
function drawLanguage() {
  applyDom();
  document.querySelectorAll('.langSel').forEach((s) => {
    s.innerHTML = [['auto', tr('lang.auto')], ['ru', 'Русский'], ['en', 'English'], ['ar', 'العربية'], ['es', 'Español']].map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
    s.value = Lang.choice;
  });
  // menu
  if (!me.name) showName();
  const n = num(UPGRADES.length);
  $('galleryTitle').innerHTML = esc(tr('menu.gallery', { n: UPGRADES.length })).replace(n, `<b>${n}</b>`);
  for (const [d, u] of galleryCards) d.innerHTML = `<img src="${iconURL(u.icon, u.rarity, 96)}"><b>${esc(tn(u.name))}</b><i>${tr('rar.' + u.rarity)}</i>`;
  buildEmoteMenu();
  if (ward) renderWardrobe();
  // HUD: what is on the screen now
  for (const k in hudCache) delete hudCache[k];
  renderChoices(); renderOwned(); drawDeath(); $('death').classList.add('still'); // (the title does not fly in again)
  if (!$('scoreboard').classList.contains('hidden')) renderScoreboard();
  for (const id of ['killfeed', 'chatLog']) for (const el of $(id).children) if (el.redraw) el.redraw();
  if ($('announce').redraw) $('announce').redraw();
  drawTags();
  drawWorldTexts();
  loadFonts().then(drawWorldTexts); // (again once this language's letters are here)
}
// the name above your head (the others are written again with their next message)
function drawTags() {
  me.avatar.setInfo(shownName(me.name), me.avatar.hp, me.avatar.maxHp, me.avatar.tag);
}
// signs and billboards inside the 3D world. The label of the canvas says exactly what is written on them.
function drawWorldTexts() {
  world.drawTexts();
  if (tutKit) { tutKit.map.drawTexts(); for (const d of tutKit.dummies) d.redraw(); }
  labelCanvas();
}
function labelCanvas() {
  const l = tut ? [...tut.map.texts(), tr('dm.title') + ' ' + tr('dm.hit')] : world.texts();
  canvas.setAttribute('aria-label', l.join(' · '));
  canvas.dataset.iuI18n = tut ? 'sign.welcome' : 'bb.1.a';
}
document.addEventListener('change', (e) => { if (e.target.classList.contains('langSel')) Lang.set(e.target.value); });

// ---------------------------------------------------------------- menu
// the name in the menu: a field on the website, just the IU nickname in the Arena build
function showName() {
  const el = $('nameInput');
  if (el.tagName === 'INPUT') { el.value = shownName(me.name); el.readOnly = IU_NAME; } else el.textContent = shownName(me.name);
}
const SENS = [0.2, 3, 0.05]; // from, to, step
function setSens(v) {
  sens = clamp(Math.round(v / SENS[2]) * SENS[2], SENS[0], SENS[1]);
  const el = $('sens');
  el.setAttribute('aria-valuenow', sens.toFixed(2)); el.style.setProperty('--k', (sens - SENS[0]) / (SENS[1] - SENS[0]));
}
function setupSens() {
  const el = $('sens'), rtl = () => document.documentElement.dir === 'rtl';
  const at = (e) => { const r = el.getBoundingClientRect(), k = clamp((e.clientX - r.left - 9) / (r.width - 18), 0, 1); setSens(SENS[0] + (rtl() ? 1 - k : k) * (SENS[1] - SENS[0])); };
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); at(e); });
  el.addEventListener('pointermove', (e) => { if (el.hasPointerCapture(e.pointerId)) at(e); });
  el.addEventListener('keydown', (e) => {
    const side = rtl() ? -1 : 1, d = { ArrowRight: side, ArrowLeft: -side, ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10, Home: -99, End: 99 }[e.key];
    if (d) { e.preventDefault(); setSens(sens + d * SENS[2]); }
  });
  setSens(sens);
}
function buildMenu() {
  showName();
  const sw = $('swatches');
  COLORS.forEach((c) => {
    const d = document.createElement('div');
    d.className = 'swatch' + (c === me.color ? ' on' : '');
    d.style.background = c; d.dataset.c = c;
    d.onclick = () => { me.color = c; sw.querySelectorAll('.swatch').forEach((x) => x.classList.remove('on')); d.classList.add('on'); drawPreview(); };
    sw.appendChild(d);
  });
  $('quality').value = quality;
  setupSens();
  const gal = $('gallery');
  const pool = [...UPGRADES].sort(() => Math.random() - 0.5).slice(0, 14).sort((a, b) => RARITY[b.rarity].idx - RARITY[a.rarity].idx);
  for (const u of pool) {
    const d = document.createElement('div');
    d.className = 'gcard';
    d.style.setProperty('--rc', RARITY[u.rarity].color);
    gal.appendChild(d);
    galleryCards.push([d, u]);
  }
  $('playBtn').onclick = () => withProfile(() => startGame(false));
  $('tutBtn').onclick = () => withProfile(() => startGame(true));
  $('custBtn').onclick = openWardrobe;
  $('tutExit').onclick = $('pauseMenu').onclick = exitToMenu;
  $('nameInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') withProfile(() => startGame(false)); });
  setupChat();
  drawPreview();
}
// ---------------------------------------------------------------- customization (wardrobe)
let ward = null;
const WARD0 = new V3();
function saveOutfit() { saveProfile({ outfit: me.outfit }); }
function setMyOutfit(code) {
  me.outfit = code = cleanOutfit(code);
  me.avatar.setOutfit(code); vm.setOutfit(code);
  if (ward) ward.av.setOutfit(code);
  saveOutfit();
}
function openWardrobe() {
  $('wardrobe').classList.remove('hidden');
  if (!ward) {
    const cv = $('wardCanvas');
    const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    const sc = new THREE.Scene();
    sc.environment = skyEnv(r);
    sc.add(new THREE.HemisphereLight(0xdfe8ff, 0x4b3a5a, 0.8));
    const d1 = new THREE.DirectionalLight(0xffffff, 2.0); d1.position.set(-3, 5, -5); sc.add(d1);
    const d2 = new THREE.DirectionalLight(0x9fb4ff, 1.2); d2.position.set(4, 2, 4); sc.add(d2);
    const cam = new THREE.PerspectiveCamera(30, 0.75, 0.1, 50);
    const av = new Avatar(sc, me.color, me.name, true); av.setVisible(true);
    const dots = { glow: new PointCloud(sc, 700, true), smoke: new PointCloud(sc, 200, false) };
    ward = { r, sc, cam, av, cv, dots, yaw: 0.5, spin: 0.4, tab: 0, drag: null, open: false, last: 0 };
    cv.addEventListener('pointerdown', (e) => { ward.drag = e.clientX; ward.spin = 0; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (ward.drag === null) return; ward.yaw += (e.clientX - ward.drag) * 0.012; ward.drag = e.clientX; });
    const up = () => { ward.drag = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    $('wardDone').onclick = closeWardrobe;
    $('wardRandom').onclick = () => { setMyOutfit(randomOutfit(0.85)); renderWardrobe(); };
  }
  ward.av.setColor(me.color); ward.av.setOutfit(me.outfit);
  renderWardrobe();
  if (!ward.open) { ward.open = true; ward.last = performance.now(); requestAnimationFrame(wardLoop); }
}
function closeWardrobe() { $('wardrobe').classList.add('hidden'); if (ward) ward.open = false; }
function wardLoop(t) {
  if (!ward || !ward.open) return;
  requestAnimationFrame(wardLoop);
  const dt = Math.min(0.05, (t - ward.last) / 1000); ward.last = t;
  const cv = ward.cv, w = cv.clientWidth, h = cv.clientHeight;
  if (w && h && (cv.width !== Math.round(w * ward.r.getPixelRatio()) || cv.height !== Math.round(h * ward.r.getPixelRatio()))) {
    ward.r.setSize(w, h, false); ward.cam.aspect = w / h; ward.cam.updateProjectionMatrix();
  }
  // fit the whole player (plus a tall hat) in view
  const fit = Math.max(1.6, 1.25 / Math.max(0.4, ward.cam.aspect));
  ward.cam.position.set(0, 1.55, -6.4 * fit / 1.6); ward.cam.lookAt(0, 1.4, 0);
  ward.yaw += ward.spin * dt;
  const run = CATS[ward.tab].key === 'trail' ? 9 : 0; // trails: the player runs on the spot, the particles drift away behind
  ward.av.update(dt, { pos: new V3(), yaw: ward.yaw, pitch: 0, speed: run, onGround: true, sprint: false, gunAway: false, shield: false });
  ward.av.emitStyle(ward.dots, dt, WARD0, run, 1);
  for (const c of [ward.dots.glow, ward.dots.smoke]) {
    if (run) for (let i = 0; i < c.n; i++) { c.pos[i * 3] += Math.sin(ward.yaw) * 2.6 * dt; c.pos[i * 3 + 2] += Math.cos(ward.yaw) * 2.6 * dt; }
    c.update(dt); c.mat.uniforms.uScale.value = cv.height / (2 * Math.tan((ward.cam.fov * Math.PI) / 360));
  }
  ward.r.render(ward.sc, ward.cam);
}
function renderWardrobe() {
  const sel = decodeOutfit(me.outfit);
  $('wardTabs').innerHTML = CATS.map((c, i) => `<button class="${i === ward.tab ? 'on' : ''}" data-t="${i}">${tn(c.name)}${sel[i] ? ' •' : ''}</button>`).join('');
  const cat = CATS[ward.tab];
  $('wardItems').innerHTML = [tr('ward.none'), ...cat.items.map((it) => tn(it.n))].map((n, i) => `<button class="witem${sel[ward.tab] === i ? ' on' : ''}" data-i="${i}">${esc(n)}</button>`).join('');
  $('wardTabs').querySelectorAll('button').forEach((b) => b.onclick = () => { ward.tab = +b.dataset.t; if (CATS[ward.tab].key === 'back') { ward.yaw = 0.6 + Math.PI; ward.spin = 0; } renderWardrobe(); });
  $('wardItems').querySelectorAll('button').forEach((b) => b.onclick = () => {
    const s2 = decodeOutfit(me.outfit); s2[ward.tab] = +b.dataset.i;
    setMyOutfit(encodeOutfit(s2)); renderWardrobe();
  });
}
addEventListener('keydown', (e) => { if (e.code === 'Escape' && ward && ward.open) closeWardrobe(); });

function drawPreview() { $('playBtn').style.setProperty('--pc', me.color); }

// resolution = base for the quality level x an automatic scale that drops when the game runs slow
let basePR = 1, resScale = 1;
const tuned = new Map(), tuneKey = () => [quality, innerWidth, innerHeight].join();
function setPR() {
  const pr = basePR * resScale;
  if (Math.abs(renderer.getPixelRatio() - pr) < 0.01) return;
  renderer.setPixelRatio(pr); fitPictures();
}
// what the shaders depend on
function lightsFor(q) {
  sun.castShadow = q !== 'low';
  renderer.shadowMap.type = q === 'high' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  fx.setLightCount(q === 'high' ? 3 : q === 'medium' ? 1 : 0);
}
function applyQuality() {
  const dpr = DEMO ? 1 : devicePixelRatio || 1;
  basePR = quality === 'high' ? Math.min(dpr, touchMode ? 1.5 : 2) : quality === 'medium' ? Math.min(dpr, 1.25) : Math.min(dpr, 1);
  resScale = tuned.get(tuneKey()) || 1; // (what was measured for this quality and window before)
  setPR(); fitPictures();
  const ns = quality === 'low' ? 0 : MSAA;
  for (const t of [composer.renderTarget1, composer.renderTarget2]) if (t.samples !== ns) { t.samples = ns; t.dispose(); }
  fxaa.enabled = ns === 0; // FXAA only when MSAA is off
  lightsFor(quality);
  const ms = quality === 'high' ? 2048 : 1024;
  if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  bloom.enabled = quality !== 'low'; finalPass.uniforms.uBloom.value = bloom.enabled ? 1 : 0;
  flare.visible = quality === 'high';
  fx.q = quality === 'low' ? 0.45 : quality === 'medium' ? 0.75 : 1;
}
// Every change of the resolution makes new pictures on the graphics card and throws the old ones away, and some drivers
// answer that with a freeze of up to a few seconds a little later. So the right one is measured behind the loading screen
// (tune); during a round it only goes down, in as few steps as possible, and up again when the next round starts.
let frameMs = 16.7, resT = 0, slowChecks = 0, slowRes = 0;
const RES = [1, 0.9, 0.8, 0.7];
// the best step that should bring a frame of ms down to want (most of the work is per pixel)
const resFor = (ms, want) => RES.find((s) => s <= resScale * Math.sqrt(want / ms) + 0.02) || 0.7;
let lowering = false, qualityPicked = false; // picked: the player chose the quality in the menu since the page was opened
$('quality').addEventListener('change', () => { qualityPicked = true; });
// one step down; the shaders for it are built first, a little at a time, so the game does not stop for them
async function lowerQuality(far = false) {
  if (lowering) return;
  lowering = true;
  const q = quality === 'high' && !far ? 'medium' : 'low'; // far: Medium would be too slow as well (it is about half the work of High)
  warmFor = q;
  try { await warmShaders(q); } catch (e) {}
  lowering = false;
  quality = q;
  $('quality').value = quality;
  saveProfile({ quality });
  applyQuality();
  frameMs = 16.7;
  if (!Loader.active) tellQuality(); // (behind the loading screen tune() says it once, at the end)
}
function tellQuality() {
  const q = quality;
  if (inGame) later(() => addChatLine('', '#9ca3af', () => tr('msg.quality', { q: tr('menu.' + q) })), 0);
}
function adaptResolution(rawMs, dt) {
  if (DEMO || lowering || Loader.active || document.hidden) { resT = 0; return; } // loading hitches are not "this PC is slow"
  frameMs += (Math.min(rawMs, 100) - frameMs) * 0.05;
  resT += dt;
  if (resT < 1.2) return;
  resT = 0;
  if (frameMs > 22 && resScale > 0.71) { // for a few seconds, not just one busy moment
    if (++slowRes < 3) return;
    slowRes = slowChecks = 0;
    resScale = Math.min(RES[RES.indexOf(resScale) + 1] || 0.7, resFor(frameMs, 16)); setPR();
    tuned.set(tuneKey(), resScale); frameMs = 16.7; return;
  }
  slowRes = 0;
  // still slow at the lowest resolution: step the quality down (High -> Medium -> Low) and remember it
  // (only when well under 30 fps, so a screen or battery saver that caps the game at 30 fps does not count)
  if (frameMs > 36 && resScale < 0.71 && quality !== 'low') {
    if (++slowChecks >= 3) { slowChecks = 0; lowerQuality(); }
    return;
  }
  slowChecks = 0;
}
// Behind the loading screen: draw the view a few times, measure, and start the round with a resolution (and, on a very
// slow graphics card, a quality) that runs well, instead of finding out during the first fight.
async function tune() {
  if (DEMO) return;
  const t0 = performance.now();
  const gl = renderer.getContext(), px = new Uint8Array(4), q0 = quality;
  for (let round = 0; round < 3; round++) {
    let ms = 1e9;
    for (let i = 0; i < 7; i++) {
      const t = performance.now();
      composer.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // (waits until it is really drawn)
      if (i > 1) ms = Math.min(ms, performance.now() - t);
      await new Promise((r) => setTimeout(r, 0));
    }
    // too slow even at the lowest resolution (about half the work)?
    const most = qualityPicked ? 36 : 25;
    if (ms * 0.55 > most && quality !== 'low') { await lowerQuality(ms * 0.55 * 0.5 > most); continue; }
    // up again only when there is plenty of room, so that it does not go back and forth from round to round
    const s = ms > 15 ? resFor(ms, 14) : ms < 8 ? resFor(ms, 12) : resScale;
    if (s !== resScale) { resScale = s; setPR(); }
    tuned.set(tuneKey(), resScale);
    break;
  }
  if (quality !== q0) tellQuality();
  // after a change of quality the driver tidies up: let it do that while the loading screen is still there
  if (quality !== q0) for (let i = 0, calm = 0, t = performance.now(); i < 400 && calm < 40; i++) {
    await new Promise((r) => requestAnimationFrame(r));
    const n = performance.now(); calm = n - t < 45 ? calm + 1 : 0; if (n - t0 > 6000) break; t = n;
  }
}

// what is saved: in IU Arena without the name (it belongs to the IU profile)
const myProfile = () => ({ ...(IU_NAME ? {} : { name: me.name }), color: me.color, quality, sens, outfit: me.outfit });
let netStarted = false;
function startGame(tutorial = false) {
  if (inGame) return;
  Loader.show(tr(tutorial ? 'load.tutorial' : 'load.title'), tr(tutorial ? 'load.roofs' : 'load.join'));
  sfx.init();
  closeWardrobe();
  me.name = IU_NAME ? iuName() : ($('nameInput').value.trim() || me.name).slice(0, 16);
  quality = $('quality').value;
  if (profileHere) saveProfile(myProfile());
  me.avatar.setColor(me.color); me.avatar.setInfo(shownName(me.name), me.hp, me.stats.maxHp); vm.setColor(me.color);
  me.bulletColor = brighten(me.color);
  applyQuality();
  $('menu').classList.add('hidden');
  $('hud').classList.remove('hidden');
  inGame = true; mouseFreed = false; markPlaying();
  if (tutorial) startTutorial();
  else { leftMatch = false; if (!netStarted) { netStarted = true; net.start(); } }
  spawnEntity(me);
  if (touchMode) {
    $('touch').classList.remove('hidden');
    if (!fullNow()) { autoFull = true; try { enterFull().catch(() => {}); } catch (e) {} }
  } else canvas.requestPointerLock()?.catch?.(() => {});
  renderOwned();
  Loader.set(0.5, tr('load.shaders'));
  warmUp().then(tune).catch(() => {}).then(() => Loader.hide(1100));
}

// Compile every shader in the scene now, behind the loading screen, instead of the first time something
// appears in the middle of a fight. Hidden things (explosion flashes, rings, effects waiting in a pool) count too.
let warming = null, warmFor = ''; // warmFor: the quality whose shaders are wanted
// Arena build: the 3D view is first drawn once its shaders are built, so a slow GPU never freezes the menu
let shown3D = !ARENA_BUILD;
function warmUp() {
  if (warming) { const same = warmFor === quality; warmFor = quality; return same ? warming : warming.then(warmUp); } // (another quality was chosen meanwhile: that one is dropped)
  warmFor = quality;
  warming = (async () => {
    try {
      await paintTextures();
      camera.updateMatrixWorld();
      await warmShaders(quality);
    } catch (e) { console.warn('shader warm-up:', e); }
    shown3D = true;
    // a couple of real frames also builds the shadow, bloom and post-processing shaders
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  })().finally(() => { warming = null; });
  return warming;
}
// Builds every shader the way the game uses it: into the same kind of picture the game is painted in, and by really
// drawing one thing with it (many graphics drivers finish a shader only when something is drawn with it for the first
// time, and that used to freeze the game for up to a second in the middle of a fight).
// A pause after each, so the page keeps answering clicks and taps meanwhile.
const WARM = 30; // a layer that only the thing being warmed is on
const warmed = new Set();
// what decides which shader a material gets
const shaderKey = (m) => [m.type, m.isShaderMaterial ? m.uuid : '', m.transparent, m.side, m.blending, m.toneMapped, m.fog, m.flatShading, m.vertexColors, m.alphaTest, m.depthTest, m.depthWrite, m.colorWrite, m.premultipliedAlpha,
  ...['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'alphaMap', 'envMap'].map((k) => (m[k] ? 1 : 0))].join();
const drawKey = (o) => { const g = o.geometry; return [[].concat(o.material).map(shaderKey), o.type, g ? Object.keys(g.attributes).sort() : '', o.castShadow, o.receiveShadow, o.instanceColor ? 1 : 0].join(); };
// Looks that nobody wears yet (skins, clothes, gun styles, guns, knives, what upgrades put on a body) and effects that are
// thrown away after use: one sample of each kind stays in both scenes, never shown, so that its shader is ready and kept.
let closet = null;
async function fillCloset(pause) {
  if (closet) return;
  closet = [];
  const seen = new Set(), pictures = new Set(), bags = [scene, vm.scene].map((sc) => { const g = new THREE.Group(); g.visible = g.matrixWorldAutoUpdate = false; sc.add(g); return g; });
  const take = (o) => {
    if (!o.material || o.isSprite) return;
    for (const m of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'normalMap']) if (m[k] && m[k].image) pictures.add(m[k]);
    const key = drawKey(o);
    if (seen.has(key) || o.isInstancedMesh) return;
    seen.add(key);
    for (const g of bags) { const c = new o.constructor(o.geometry, o.material); c.castShadow = o.castShadow; c.receiveShadow = o.receiveShadow; g.add(c); }
  };
  const doll = new Avatar(scene, '#ffffff', '', false); doll.setVisible(false);
  const most = Math.max(...CATS.map((c) => c.items.length));
  for (let i = 1; i <= most; i++) { doll.setOutfit(encodeOutfit(CATS.map((c) => (i <= c.items.length ? i : 0)))); doll.root.traverse(take); if (i % 4 === 0) await pause(); }
  doll.setBodyLook(0x7fffffff); doll.setLook(0xffff); doll.root.traverse(take); await pause();
  for (let k = 0; k < KNIVES.length; k++) { makeKnifeModel(k).traverse(take); if (k % 4 === 3) await pause(); }
  for (const [g, list] of [[SHOTGUN, SHOTGUNS], [SNIPER, SNIPERS]]) for (let k = 0; k < list.length; k++) { makeGunModel(g, k).group.traverse(take); if (k % 4 === 3) await pause(); }
  doll.dispose();
  // and the pictures: a billboard, too, is sent to the graphics card now and not when it first comes into view
  scene.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap']) if (m[k] && m[k].image) pictures.add(m[k]); });
  fx.samples().forEach(take);
  for (const t of pictures) { renderer.initTexture(t); await pause(); }
}
async function warmShaders(q) {
  const gl = renderer.getContext(), done = new Set(renderer.info.programs), pause = () => new Promise((r) => setTimeout(r, 0));
  const target = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: composer.renderTarget1.samples });
  const settle = async () => {
    for (const p of renderer.info.programs) {
      if (done.has(p)) continue;
      done.add(p);
      if (!DEMO) for (let i = 0; i < 400 && p.isReady && !p.isReady(); i++) await new Promise((r) => setTimeout(r, 4)); // (the driver builds it beside the game)
      gl.getProgramParameter(p.program, gl.LINK_STATUS);
      await pause();
    }
  };
  // the lights of quality q for one moment, then back to those of the game
  const as = (fn) => { lightsFor(q); renderer.setRenderTarget(target); try { fn(); } finally { renderer.setRenderTarget(null); lightsFor(quality); } };
  await fillCloset(pause);
  for (const sc of [scene, vm.scene]) {
    const list = [], lights = [];
    sc.traverse((o) => { if (o.isLight) lights.push(o); else if (o.material && o !== flare) list.push(o); });
    // ask for all of them first: the driver builds several at the same time
    const todo = [], asked = new Set();
    for (const o of list) {
      if (q !== warmFor) return;
      const key = [q, sc === scene, drawKey(o)].join();
      if (warmed.has(key) || asked.has(key)) continue;
      asked.add(key); todo.push([key, o]);
      as(() => renderer.compile(o, camera, sc)); // (into the game's own picture: linear colours, not the screen's)
      await pause();
    }
    await settle();
    for (const [key, o] of todo) {
      if (q !== warmFor) return;
      warmed.add(key);
      const g = o.geometry;
      // draw it, alone, whatever its place in the city or in a pool
      as(() => {
        const shut = [], mask = o.layers.mask, seen = camera.layers.mask, cull = o.frustumCulled, count = o.count, range = g && g.drawRange.count;
        for (let p = o; p; p = p.parent) if (!p.visible) { shut.push(p); p.visible = true; }
        for (const l of lights) l.layers.enable(WARM);
        o.layers.set(WARM); camera.layers.set(WARM); o.frustumCulled = false;
        if (o.isInstancedMesh && !count) o.count = 1;
        if (g && !range) g.drawRange.count = 3;
        try { renderer.render(sc, camera); } finally {
          o.layers.mask = mask; camera.layers.mask = seen; o.frustumCulled = cull;
          if (o.isInstancedMesh) o.count = count;
          if (g) g.drawRange.count = range;
          for (const l of lights) l.layers.disable(WARM);
          for (const p of shut) p.visible = false;
        }
      });
      await pause();
    }
  }
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  for (const pass of composer.passes) for (const v of Object.values(pass)) for (const m of [].concat(v)) {
    if (!m || !m.isMaterial || pass.enabled === false) continue;
    quad.material = m;
    renderer.setRenderTarget(pass === fxaa || (pass === finalPass && !fxaa.enabled) ? null : target);
    renderer.compile(quad, camera); renderer.setRenderTarget(null); await settle();
  }
  quad.geometry.dispose(); target.dispose();
  // the driver works through all this on its own time: go on when it has finished
  const px = new Uint8Array(4), sync = !DEMO && gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
  if (sync) {
    gl.flush();
    for (let i = 0; i < 1500 && gl.clientWaitSync(sync, 0, 0) === gl.TIMEOUT_EXPIRED; i++) await new Promise((r) => setTimeout(r, 10));
    gl.deleteSync(sync);
  }
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
}

// ---------------------------------------------------------------- spawning & stats
function applyStats(e) {
  const oldMax = e.stats.maxHp, oldSt = e.gunSt || [e.stats, null, null];
  e.stats = computeStats(e.upgrades);
  const names = e.upgrades.map((id) => UPGRADES[id] ? UPGRADES[id].name : '');
  setGuns(e, names, oldSt);
  if (e.stats.maxHp > oldMax) e.hp += e.stats.maxHp - oldMax;
  e.hp = Math.min(e.hp, e.stats.maxHp);
  e.scale = e.stats.scale;
  e.avatar.setScale(e.scale);
  e.avatar.setOrbs(e.stats.orbit);
  const hr = highestRarity(e.upgrades);
  e.glow = e.color; // players always glow their own colour
  e.avatar.setGlow(e.glow);
  if (e === me) vm.setGlow(e.glow);
  e.look = gunLook(e.stats, hr);
  e.avatar.setLook(e.look);
  if (e === me) vm.setLook(e.look);
  e.bodyLook = bodyLook(e.stats, hr);
  e.avatar.setBodyLook(e.bodyLook);
  e.knifeKind = knifeKind(names);
  if (e.stats.knife <= 0) e.knifeOut = false;
}
// ---- the three guns: everyone has the rifle, shotgun and sniper upgrades add the other two.
// gst(e): the stats of the gun in hand (your stats with that gun's own damage, pellets, magazine...)
const gst = (e) => (e.gun && e.gunSt && e.gunSt[e.gun]) || e.stats;
const heldKey = (e) => gunKey(e.gun, e.gunKinds[e.gun]);
function setGuns(e, names, old) {
  const s = e.stats;
  e.mags[e.gun] = e.ammo;
  e.gunKinds = [0, gunKind(SHOTGUN, names), gunKind(SNIPER, names)];
  e.gunSt = [s, s.shotgun > 0 ? gunStats(s, SHOTGUN, e.gunKinds[1]) : null, s.sniper > 0 ? gunStats(s, SNIPER, e.gunKinds[2]) : null];
  for (let g = 0; g < 3; g++) { // a bigger magazine comes with its bullets; a new gun comes loaded
    const now = e.gunSt[g] ? e.gunSt[g].mag : 0, was = old[g] ? old[g].mag : 0;
    e.mags[g] = Math.min(now, e.mags[g] + Math.max(0, now - was));
  }
  if (!e.gunSt[e.gun]) { e.gun = RIFLE; e.reload = 0; }
  e.ammo = e.mags[e.gun];
}
function refillGuns(e) { e.mags = [0, 1, 2].map((g) => (e.gunSt && e.gunSt[g] ? e.gunSt[g].mag : 0)); e.ammo = e.mags[e.gun]; e.reload = 0; e.magShot = 0; }
// which body cosmetics the player wears (bit order = BODY_PARTS in avatar.js)
function bodyLook(s, hr) {
  const on = [
    s.glide > 0 || s.jumps >= 4,                    // 0 wings
    s.berserk >= 0.3 || s.dmg >= BASE.dmg * 2,      // 1 horns
    s.armor >= 0.15 || s.maxHp >= 200,              // 2 armour
    s.thorns > 0 || s.thornDmg > 0,                 // 3 spikes
    hr >= 4,                                        // 4 crown
    s.regen >= 5 || s.lifesteal >= 0.2,             // 5 halo
    s.burn >= 8,                                    // 6 flame hair
    s.freeze >= 0.3,                                // 7 frost crystals
    s.chain >= 2,                                   // 8 tesla coils
    s.dash > 0,                                     // 9 jetpack
    s.jump >= 1.3 || s.slam > 0,                    // 10 spring boots
    s.crit >= 0.2 || s.headMult >= 2.4,             // 11 visor
    s.airDmg >= 0.3 || s.nova > 0,                  // 12 cape
    s.ghost > 0 || s.hole > 0,                      // 13 void eyes
    s.mag >= 40 || s.throwN > 0,                    // 14 bandolier
    s.explode >= 1.5 || s.deathBomb > 0,            // 15 grenade belt
  ];
  return on.reduce((m, v, i) => m | (v ? 1 << i : 0), 0);
}
// which attachments the gun shows, from the current stats (bit order = GUN_PARTS in avatar.js)
function gunLook(s, hr) {
  const B = BASE;
  const on = [
    s.headMult >= 2.4 || s.stillDmg >= 0.5 || s.crit >= 0.2,   // 0 scope
    s.mag >= 28,                                              // 1 drum mag
    s.speed >= B.speed * 1.4 || s.accel >= 1.5,               // 2 long barrel
    s.pellets >= 4,                                           // 3 triple barrel
    s.burn > 0,                                               // 4 fire
    s.freeze > 0,                                             // 5 ice
    s.chain > 0,                                              // 6 tesla
    s.explode >= 1.5 || s.cluster >= 4,                       // 7 launcher
    s.homing > 0 || s.boomerang > 0,                          // 8 antenna
    s.hole > 0 || s.ghost > 0,                                // 9 void core
    s.rate >= B.rate * 1.8,                                   // 10 cooling fins
    s.pierce >= 3 || s.lifesteal >= 0.15,                     // 11 bayonet
    hr >= 4,                                                  // 12 gold (legendary/mythic)
  ];
  return on.reduce((m, v, i) => m | (v ? 1 << i : 0), 0);
}
// once anyone in the lobby has 20+ upgrades, everyone who spawns starts with 5 free ones
const FREE_AT = 20, FREE_N = 5;
function topUpgradeCount(skip) {
  let n = skip === me ? 0 : me.alive ? me.upgrades.length : 0;
  for (const b of bots) if (b !== skip && b.alive) n = Math.max(n, b.upgrades.length);
  for (const o of others.values()) if (o.alive) n = Math.max(n, o.ups || 0);
  return n;
}
function spawnEntity(e) {
  e.pos.copy(tut ? (e === me ? tut.cp.spawn : tut.map.duelBot) : world.randomSpawn());
  e.vel.set(0, 0, 0);
  e.upgrades = e.upgrades || [];
  const free = !e.upgrades.length && topUpgradeCount(e) >= FREE_AT;
  if (free) e.upgrades.push(...rollChoices(FREE_N));
  applyStats(e);
  e.hp = e.stats.maxHp; e.alive = true; e.stamina = e.stats.stam; e.exhausted = false;
  e.gun = RIFLE; refillGuns(e); e.fireCd = 0; e.spawnProt = 2; e.burn = e.slow = null; e.comboN = e.rushT = e.swapBuffT = 0;
  if (e.aware) { e.aware.clear(); e.hide = null; e.hideCd = 0; e.recentDmg = 0; e.dodgeT = 0; e.safe = null; }
  e.lastAttacker = null; e.slamming = false; e.gunAway = 0; e.knifeOut = false; e.swapT = 0; e.knifeCd = 0;
  e.slideT = e.slideCd = e.momT = e.leapCd = e.guardT = e.guardCd = 0; e.thornCd = {};
  e.shieldHp = e.stats.shield; e.livesUsed = 0; e.lifeKills = 0; e.adrenT = 0; e.revealT = 0; e.cloaked = false; e.strikeT = 4;
  e.yaw = tut ? (e === me ? -Math.PI / 2 : Math.PI / 2) : Math.random() * Math.PI * 2; e.pitch = 0;
  e.emote = -1;
  if (e === me) sprintOn = false;
  e.avatar.setVisible(true);
  fx.spawnBeam(e.pos, e.color);
  if (e === me) {
    sfx.spawn(); $('death').classList.add('hidden');
    if (free) { renderOwned(); announce(() => tr('an.free'), '#4ade80'); }
  }
}

// ---------------------------------------------------------------- physics
const HW = 0.35, HH = 1.85, STEP = 0.65;
const qList = [];
function axisMove(e, ax, d, hw, hh, canStep) {
  if (d === 0) return;
  const p = e.pos;
  p.setComponent(ax, p.getComponent(ax) + d);
  const list = world.query(p.x - hw - 0.5, p.z - hw - 0.5, p.x + hw + 0.5, p.z + hw + 0.5, qList).slice();
  for (const b of list) {
    if (!(p.x - hw < b.mx[0] && p.x + hw > b.mn[0] && p.y < b.mx[1] && p.y + hh > b.mn[1] && p.z - hw < b.mx[2] && p.z + hw > b.mn[2])) continue;
    if (ax === 1) {
      if (d < 0) { p.y = b.mx[1]; if (e.vel.y < 0) e.vel.y = 0; e.onGround = true; }
      else { p.y = b.mn[1] - hh - 0.001; if (e.vel.y > 0) e.vel.y = 0; }
    } else {
      const rise = b.mx[1] - p.y;
      if (canStep && rise > 0 && rise <= STEP && !world.overlap(p.x - hw, b.mx[1] + 0.01, p.z - hw, p.x + hw, b.mx[1] + hh, p.z + hw)) { p.y = b.mx[1] + 0.001; continue; }
      if (d > 0) p.setComponent(ax, b.mn[ax] - hw - 0.001); else p.setComponent(ax, b.mx[ax] + hw + 0.001);
      e.vel.setComponent(ax, 0);
    }
  }
}
function physics(e, dt, wx, wz, wantSprint, jump, glideHeld) {
  const st = e.stats, ev = {};
  const moving = wx * wx + wz * wz > 0.01;
  const sprint = wantSprint && moving && e.slideT <= 0 && !e.exhausted && e.stamina > 0;
  if (sprint) {
    e.stamina -= st.sprintCost * dt; e.stamDelay = 0.6;
    if (e.stamina <= 0) { e.stamina = 0; e.exhausted = true; }
  } else {
    e.stamDelay -= dt;
    if (e.stamDelay <= 0) e.stamina = Math.min(st.stam, e.stamina + st.stamRegen * dt);
    if (e.exhausted && e.stamina >= st.stam * 0.3) e.exhausted = false;
  }
  e.sprinting = sprint;
  let speed = 8.5 * st.move * (sprint ? st.sprintMult : 1);
  if (e.knifeOut) speed *= 1.1 * st.knifeSpd; // the knife is lighter than the rifle
  else if (e.gun) speed *= e.gun === SHOTGUN ? st.sgSpd : st.snSpd;
  if (e.rushT > 0) speed *= 1 + st.killSpeed;
  if (e.adrenT > 0) speed *= 1 + st.adrenaline;
  if (e.slow) speed *= 1 - e.slow.f;
  if (e.guardT > 0) speed *= 0.7;
  const k = 1 - Math.exp(-(e.onGround ? 14 : e.momT > 0 ? 0.6 : 3.2) * dt); // momT: after a leap or a slide jump the speed stays
  if (e.sdT > 0) e.vel.copy(e.sdDir).multiplyScalar(SD_SPEED); // flash step: straight line, no gravity
  else {
    if (e.slideT > 0 && e.onGround) { const f = Math.exp(-0.7 * dt); e.vel.x = e.vel.x * f + wx * 6 * dt; e.vel.z = e.vel.z * f + wz * 6 * dt; }
    else if (e.onGround || moving) { e.vel.x += (wx * speed - e.vel.x) * k; e.vel.z += (wz * speed - e.vel.z) * k; }
    e.vel.y -= 30 * st.grav * dt;
  }
  e.gliding = false;
  if (glideHeld && st.glide > 0 && !e.onGround && e.vel.y < -2.5) { e.vel.y = -2.5; e.gliding = true; }
  if (jump) {
    if (e.slideT > 0) { e.slideT = 0; e.momT = 0.9; } // jumping out of a slide keeps its speed
    if (e.onGround || e.coyote > 0) { e.vel.y = 12.5 * st.jump; e.onGround = false; e.coyote = 0; e.jumpsUsed = 0; ev.jumped = true; }
    else if (e.jumpsUsed < st.jumps) { e.vel.y = 11.5 * st.jump; e.jumpsUsed++; ev.airJumped = true; }
  }
  const wasGround = e.onGround, fallV = e.vel.y;
  const s = e.scale, hw = HW * s, hh = HH * s;
  e.onGround = false;
  const maxMove = Math.max(Math.abs(e.vel.x), Math.abs(e.vel.y), Math.abs(e.vel.z)) * dt;
  const steps = clamp(Math.ceil(maxMove / 0.35), 1, 10), h = dt / steps;
  for (let i = 0; i < steps; i++) {
    axisMove(e, 0, e.vel.x * h, hw, hh, wasGround || e.vel.y <= 0);
    axisMove(e, 2, e.vel.z * h, hw, hh, wasGround || e.vel.y <= 0);
    axisMove(e, 1, e.vel.y * h, hw, hh, false);
  }
  if (e.onGround) { e.coyote = 0.12; e.jumpsUsed = 0; if (!wasGround) { ev.landed = true; ev.landV = -fallV; } }
  else e.coyote -= dt;
  e.moveSpeed = Math.hypot(e.vel.x, e.vel.z);
  return ev;
}

// ---------------------------------------------------------------- geometry helpers
const _sr = { d2: 0, s: 0, t: 0 };
function segSeg(px, py, pz, qx, qy, qz, ax, ay, az, bx, by, bz) {
  const d1x = qx - px, d1y = qy - py, d1z = qz - pz, d2x = bx - ax, d2y = by - ay, d2z = bz - az;
  const rx = px - ax, ry = py - ay, rz = pz - az;
  const a = d1x * d1x + d1y * d1y + d1z * d1z, e = d2x * d2x + d2y * d2y + d2z * d2z, f = d2x * rx + d2y * ry + d2z * rz;
  let s, t;
  if (a <= 1e-9) { s = 0; t = clamp(f / e, 0, 1); }
  else {
    const c = d1x * rx + d1y * ry + d1z * rz;
    if (e <= 1e-9) { t = 0; s = clamp(-c / a, 0, 1); }
    else {
      const b = d1x * d2x + d1y * d2y + d1z * d2z, den = a * e - b * b;
      s = den !== 0 ? clamp((b * f - c * e) / den, 0, 1) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
    }
  }
  const cx = px + d1x * s - (ax + d2x * t), cy = py + d1y * s - (ay + d2y * t), cz = pz + d1z * s - (az + d2z * t);
  _sr.d2 = cx * cx + cy * cy + cz * cz; _sr.s = s; _sr.t = t;
  return _sr;
}
const isLow = (t) => t.slideT > 0 || !!(t.flags & 16); // sliding: harder to hit
// returns {s, t} if segment p->q touches target capsule
function segHitsEntity(p, q, t, br) {
  const s = t.scale || 1;
  const r = segSeg(p.x, p.y, p.z, q.x, q.y, q.z, t.pos.x, t.pos.y + 0.45 * s, t.pos.z, t.pos.x, t.pos.y + (isLow(t) ? 0.9 : 1.78) * s, t.pos.z);
  const rad = 0.55 * s + br;
  return r.d2 < rad * rad ? r : null;
}
function center(t, out = new V3()) { return out.set(t.pos.x, t.pos.y + (isLow(t) ? 0.6 : 1.0) * (t.scale || 1), t.pos.z); }
function jitter(dir, s) {
  if (s <= 0) return dir.clone();
  return new V3(dir.x + (Math.random() - 0.5) * 2 * s, dir.y + (Math.random() - 0.5) * 2 * s, dir.z + (Math.random() - 0.5) * 2 * s).normalize();
}
function randSphere() { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - u * u); return new V3(Math.cos(a) * q, u, Math.sin(a) * q); }
function hearVol(p) { return clamp(1 - camera.position.distanceTo(p) / 90, 0, 1); }

// ---------------------------------------------------------------- aiming
const aimOrigin = new V3(), aimDir = new V3(), aimPt = new V3();
function computeAim() {
  camera.getWorldDirection(aimDir);
  aimOrigin.copy(camera.position);
  let best = 320;
  const h = world.raycast(aimOrigin, aimDir, best);
  if (h) best = h.t;
  const far = aimOrigin.clone().addScaledVector(aimDir, best);
  for (const t of targets) {
    if (t === me) continue;
    const r = segHitsEntity(aimOrigin, far, t, 0);
    if (r && r.s * best < best) best = r.s * best;
  }
  aimPt.copy(aimOrigin).addScaledVector(aimDir, Math.max(best, 4));
}
function muzzlePos(e) { return (e === me && me.alive ? vm.muzzle : e.avatar.muzzle).getWorldPosition(new V3()); }
function aimDirFromMuzzle() {
  const m = muzzlePos(me);
  const d = aimPt.clone().sub(m);
  if (d.lengthSq() < 1 || d.dot(aimDir) < 0) return aimDir.clone();
  return d.normalize();
}

// ---------------------------------------------------------------- bullets
const bulletGeo = new THREE.SphereGeometry(1, 10, 8);
const bulletMats = new Map();
const meshPool = [];
const ZAX = new V3(0, 0, 1);
function bulletMat(hex) {
  let m = bulletMats.get(hex);
  if (!m) { m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(4), toneMapped: false }); bulletMats.set(hex, m); }
  return m;
}
function spawnBullet(b) {
  const mesh = meshPool.pop() || new THREE.Mesh(bulletGeo);
  mesh.material = bulletMat(b.color);
  mesh.position.copy(b.p);
  mesh.visible = true;
  scene.add(mesh);
  b.mesh = mesh; b.age = 0; b.hitSet = new Set(); b.q = b.p.clone(); b.seed = Math.random() * 6; b.stuck = false;
  bullets.push(b);
  return b;
}
function removeBullet(i) {
  const b = bullets[i];
  scene.remove(b.mesh); meshPool.push(b.mesh);
  bullets[i] = bullets[bullets.length - 1]; bullets.pop();
}
const outShots = new Map();
function queueShot(b) {
  let l = outShots.get(b.owner);
  if (!l) outShots.set(b.owner, (l = []));
  l.push([r2(b.p.x), r2(b.p.y), r2(b.p.z), r2(b.v.x), r2(b.v.y), r2(b.v.z), r2(b.size), b.color, r2(b.life), b.bgrav, b.homing, b.wave, b.bounce, b.pierce, b.ghost, b.boomerang, b.accel, b.grow, b.sticky, b.warp]);
}
function flushShots() {
  for (const [o, l] of outShots) { for (let i = 0; i < l.length; i += 40) say({ t: 'shot', o, b: l.slice(i, i + 40) }); }
  outShots.clear();
}
function onShot(m) {
  if (!m.b || !m.b.length) return;
  for (const a of m.b) {
    spawnBullet({ owner: m.o, local: false, p: new V3(a[0], a[1], a[2]), v: new V3(a[3], a[4], a[5]), size: a[6], color: a[7], life: a[8], bgrav: a[9], homing: a[10], wave: a[11], bounce: a[12], pierce: a[13], ghost: a[14], boomerang: a[15], accel: a[16], grow: a[17], sticky: a[18], warp: clamp(a[19] | 0, 0, 4) });
  }
  const o = others.get(m.o);
  const a = m.b[0], p = new V3(a[0], a[1], a[2]);
  const gk = o ? o.gunKey | 0 : 0, gi = gunInfo(gk >> 5, gk & 31);
  if (!gi.silent) makeNoise(m.o, p);
  if (o && o.alive && p.distanceTo(o.pos) < 4) {
    o.avatar.fire(1);
    fx.muzzle(p, new V3(a[3], a[4], a[5]).normalize(), a[7], 0.8);
  }
  gunSound(gk >> 5, gk & 31, 0.55 * hearVol(p), gk ? 1.4 : 1);
}
function makeBullet(e, origin, d, mult, o = {}) {
  const st = o.st || e.stats; // o.st: the stats of the gun that fired
  const color = st.rainbow ? '#' + new THREE.Color().setHSL(Math.random(), 1, 0.6).getHexString() : e.bulletColor;
  const b = spawnBullet({
    owner: e.id, local: true, p: origin.clone(), v: d.clone().multiplyScalar(st.speed * (o.speedMul || 1)),
    size: st.size * (o.sizeMul || 1), color, life: st.life * (o.lifeMul || 1),
    bounce: o.mini ? 0 : st.bounce, pierce: o.mini ? 0 : st.pierce, homing: st.homing, wave: o.mini ? 0 : st.wave,
    boomerang: o.mini ? 0 : st.boomerang, ghost: st.ghost, bgrav: st.bgrav, accel: st.accel, grow: o.mini ? 0 : st.grow,
    sticky: o.mini ? 0 : st.sticky, warp: o.mini ? 0 : st.warp, tp: !!o.tp, mini: !!o.mini, dmgMult: mult * (o.dmgMul || 1), st,
    from: origin.clone(), blast: o.blast || null, fxMul: o.fxMul ?? 1, hits: 0, bounced: 0,
  });
  queueShot(b);
  return b;
}
function makeMini(b, p, dir, dmgMul = 0.4) {
  const e = entityById(b.owner);
  const fake = e || { id: b.owner, stats: b.st, bulletColor: b.color };
  makeBullet(fake, p, dir, b.dmgMult, { st: b.st, mini: true, dmgMul, sizeMul: 0.6, speedMul: 0.65, lifeMul: 0.45 });
}
function nearestTarget(p, owner, maxD, ahead) {
  let best = null, bd = maxD;
  const c = new V3();
  for (const t of targets) {
    if (t.id === owner || !t.alive) continue;
    center(t, c);
    const d = c.distanceTo(p);
    if (d < bd) {
      if (ahead && c.clone().sub(p).dot(ahead) < 0) continue;
      bd = d; best = t;
    }
  }
  return best;
}

// ---------------------------------------------------------------- bullet holes + shell casings
const HOLES = 140;
const holeTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d', { willReadFrequently: true });
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 30);
  gr.addColorStop(0, 'rgba(8,8,10,1)'); gr.addColorStop(0.25, 'rgba(15,14,14,.95)'); gr.addColorStop(0.45, 'rgba(45,42,40,.6)'); gr.addColorStop(1, 'rgba(60,55,50,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(20,20,22,.55)'; g.lineWidth = 1.2;
  for (let i = 0; i < 7; i++) { const a = Math.random() * 6.28, l = 12 + Math.random() * 16; g.beginPath(); g.moveTo(32 + Math.cos(a) * 6, 32 + Math.sin(a) * 6); g.lineTo(32 + Math.cos(a + 0.2) * l * 0.6, 32 + Math.sin(a + 0.2) * l * 0.6); g.lineTo(32 + Math.cos(a) * l, 32 + Math.sin(a) * l); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const holeMesh = new Many(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({
  map: holeTex, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
}), HOLES);
holeMesh.renderOrder = 1;
scene.add(holeMesh);
let holeI = 0;
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _sc = new V3(), _hn = new V3(), _hp = new V3();
function wallHit(p, nArr, size = 1) {
  if (!nArr) return;
  _hn.fromArray(nArr);
  _hp.copy(p).addScaledVector(_hn, 0.02);
  _q.setFromUnitVectors(ZAX, _hn);
  _q.multiply(new THREE.Quaternion().setFromAxisAngle(ZAX, Math.random() * 6.28));
  const s = (0.16 + Math.random() * 0.06) * Math.min(3, Math.sqrt(size));
  holeMesh.put(holeI, _m4.compose(_hp, _q, _sc.set(s, s, s)));
  holeI = (holeI + 1) % HOLES; holeMesh.count = Math.max(holeMesh.count, holeI === 0 ? HOLES : holeI);
  fx.smokePuff(_hp, 2, 0.08, 0.25, 0.7, 0.5, 0.5);
}
const CASES = 30;
const caseMesh = new Many(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), new THREE.MeshStandardMaterial({ color: 0xc8a24a, metalness: 1, roughness: 0.3 }), CASES);
scene.add(caseMesh);
const cases = [];
let caseI = 0;
function ejectCase() {
  const right = new V3(1, 0, 0).applyQuaternion(camera.quaternion), up = new V3(0, 1, 0).applyQuaternion(camera.quaternion), fwd = new V3(0, 0, -1).applyQuaternion(camera.quaternion);
  const c = cases[caseI] || (cases[caseI] = { p: new V3(), v: new V3(), q: new THREE.Quaternion(), w: new V3(), t: 0 });
  c.p.copy(camera.position).addScaledVector(right, 0.12 * (1 - aimK) + 0.03).addScaledVector(up, -0.07).addScaledVector(fwd, 0.35);
  c.v.copy(me.vel).addScaledVector(right, 2.5 + Math.random()).addScaledVector(up, 1.8 + Math.random()).addScaledVector(fwd, -0.4);
  c.w.set(Math.random() * 30 - 15, Math.random() * 30 - 15, Math.random() * 30 - 15);
  c.t = 1.6; c.bounced = 0;
  caseI = (caseI + 1) % CASES; caseMesh.count = Math.max(caseMesh.count, caseI === 0 ? CASES : caseI);
}
const _dq = new THREE.Quaternion(), _e = new THREE.Euler();
function updateCases(dt) {
  holeMesh.send();
  if (!caseMesh.count) return;
  if (cases.every((c) => c.t <= 0)) { caseI = caseMesh.count = 0; return; } // all gone: nothing to draw or send
  for (let i = 0; i < caseMesh.count; i++) {
    const c = cases[i];
    if (!c || c.t <= 0) { caseMesh.put(i, _m4.makeScale(0, 0, 0)); continue; }
    c.t -= dt;
    c.v.y -= 22 * dt;
    const step = c.v.length() * dt;
    if (step > 1e-5) {
      const dir = _hn.copy(c.v).normalize();
      const h = world.raycast(c.p, dir, step + 0.02);
      if (h) {
        const n = _sc.fromArray(h.n);
        c.p.addScaledVector(dir, Math.max(0, h.t - 0.02));
        c.v.addScaledVector(n, -1.5 * c.v.dot(n)).multiplyScalar(0.45);
        c.w.multiplyScalar(0.6);
        if (c.bounced++ < 2 && i % 2 === 0) sfx.casing?.();
      } else c.p.addScaledVector(c.v, dt);
    }
    _dq.setFromEuler(_e.set(c.w.x * dt, c.w.y * dt, c.w.z * dt));
    c.q.multiply(_dq);
    caseMesh.put(i, _m4.compose(c.p, c.q, _sc.set(1, 1, 1)));
  }
  caseMesh.send();
}

const _n = new V3(), _perp = new V3(), _c = new V3();
function updateBullets(dt) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.age += dt;
    if (b.stuck) {
      b.fuse -= dt;
      b.mesh.scale.setScalar(0.15 * b.size * (1 + Math.sin(b.age * 30) * 0.3));
      if (b.fuse <= 0) { if (b.local) impact(b, b.p, null, null); removeBullet(i); }
      continue;
    }
    if (b.age >= b.life) { if (b.local) expire(b); removeBullet(i); continue; }
    if (b.accel) b.v.multiplyScalar(1 + b.accel * dt);
    if (b.grow) b.size = Math.min(8, b.size * (1 + b.grow * dt));
    if (b.bgrav) b.v.y -= b.bgrav * dt;
    const sp = b.v.length();
    if (b.homing) {
      const dirN = _n.copy(b.v).divideScalar(sp);
      const t = nearestTarget(b.p, b.owner, 45, dirN);
      if (t) { center(t, _c).sub(b.p).normalize(); dirN.lerp(_c, Math.min(1, b.homing * (botAir(b.owner, t) ? 0.15 : 1) * dt)).normalize(); b.v.copy(dirN).multiplyScalar(sp); }
    }
    if (b.warp > 0) { // teleport bullets: blink to just in front of an enemy they are flying toward
      const dirN = _n.copy(b.v).divideScalar(sp), t = warpTarget(b, dirN);
      if (t) {
        center(t, _c); const d = _c.clone().sub(b.p).normalize();
        warpBullet(b, _c.clone().addScaledVector(d, -2.2 * (t.scale || 1)));
        b.v.copy(d).multiplyScalar(sp);
      }
    }
    if (b.boomerang && b.age > b.life * 0.38) {
      const o = entityById(b.owner);
      if (o && o.alive) {
        center(o, _c).sub(b.p);
        if (_c.length() < 1.6) { removeBullet(i); continue; }
        _c.normalize();
        _n.copy(b.v).divideScalar(sp).lerp(_c, Math.min(1, 7 * dt)).normalize();
        b.v.copy(_n).multiplyScalar(sp);
      }
    }
    b.q.addScaledVector(b.v, dt);
    const next = b.q.clone();
    if (b.wave) {
      _perp.crossVectors(b.v, UP);
      if (_perp.lengthSq() < 1e-6) _perp.set(1, 0, 0);
      _perp.normalize();
      next.addScaledVector(_perp, Math.sin(b.age * 11 + b.seed) * b.wave * 0.8);
    }
    const seg = next.clone().sub(b.p), segLen = seg.length();
    if (segLen < 1e-6) continue;
    const dirN = seg.divideScalar(segLen);
    let tHit = Infinity, hitN = null, hitEnt = null, head = false;
    if (!b.ghost) { const h = world.raycast(b.p, dirN, segLen); if (h) { tHit = h.t; hitN = h.n; } }
    const br = 0.1 * b.size + 0.05;
    for (const t of targets) {
      if (t.id === b.owner || b.hitSet.has(t.id)) continue;
      const r = segHitsEntity(b.p, next, t, br);
      if (r && r.s * segLen < tHit) { tHit = r.s * segLen; hitEnt = t; head = r.t > 0.8; hitN = null; }
    }
    if (hitEnt) {
      const hp = b.p.clone().addScaledVector(dirN, tHit);
      b.hitSet.add(hitEnt.id);
      if (b.local) bulletHitEntity(b, hitEnt, hp, head);
      else fx.sparks(hp, null, b.color, 8);
      if (b.pierce > 0) { b.pierce--; b.hits++; b.p.copy(next); }
      else { if (b.local) impact(b, hp, null, hitEnt); removeBullet(i); continue; }
    } else if (hitN) {
      const hp = b.p.clone().addScaledVector(dirN, Math.max(0, tHit - 0.03));
      if (b.warp > 0) { // ... or out of the other side of a wall
        const out = wallExit(hp, dirN);
        if (out) { fx.sparks(hp, hitN, WARP_C, 5); warpBullet(b, out); continue; }
      }
      if (b.sticky) {
        b.stuck = true; b.fuse = 0.7; b.p.copy(hp); b.mesh.position.copy(hp);
        fx.sparks(hp, hitN, b.color, 6);
        continue;
      }
      if (b.bounce > 0) {
        b.bounce--; b.bounced++;
        const n = _n.fromArray(hitN);
        b.v.addScaledVector(n, -2 * b.v.dot(n));
        b.p.copy(hp); b.q.copy(hp);
        fx.sparks(hp, hitN, b.color, 5);
        wallHit(hp, hitN, b.size);
        continue;
      }
      fx.sparks(hp, hitN, b.color, 10);
      wallHit(hp, hitN, b.size);
      if (b.local) impact(b, hp, hitN, null);
      removeBullet(i); continue;
    } else b.p.copy(next);
    // visuals
    const r = 0.055 * b.size + 0.02;
    const L = Math.max(r * 2.5, Math.min(sp * 0.018, 6, b.age * sp)); // tracer length, never behind the muzzle
    _n.copy(b.v).normalize();
    b.mesh.position.copy(b.p).addScaledVector(_n, -L * 0.5);
    b.mesh.quaternion.setFromUnitVectors(ZAX, _n);
    b.mesh.scale.set(r, r, L * 0.5);
    if (Math.random() < 0.8 * fx.q) fx.trail(b.p, b.color, 0.25 * Math.sqrt(b.size));
  }
}
const WARP_C = '#b06bff';
function warpTarget(b, dirN) {
  let best = null, bd = 60;
  for (const t of targets) {
    if (t.id === b.owner || b.hitSet.has(t.id) || t.cloaked || (t.flags & 8) || botAir(b.owner, t)) continue;
    center(t, _c).sub(b.p);
    const d = _c.length();
    if (d < bd && d > 3.5 && _c.dot(dirN) / d > 0.985) { bd = d; best = t; }
  }
  return best;
}
function wallExit(p, d) {
  for (let s = 0.5; s <= 14; s += 0.5) if (!world.pointInside(p.x + d.x * s, p.y + d.y * s, p.z + d.z * s)) return p.clone().addScaledVector(d, s + 0.05);
  return null;
}
function warpBullet(b, to) {
  b.warp--;
  for (const p of [b.p, to]) { fx.burst(p, WARP_C, 6, 3, 0.18, 0.3); if (Math.random() < 0.5) fx.ring(p, WARP_C, 0.1, 0.9, 0.25); }
  fx.streak(b.p, to, WARP_C, 0.05, 0.16);
  if (b.owner === me.id && Math.random() < 0.5) sfx.warp(0.5); else sfx.warp(0.3 * hearVol(to));
  b.p.copy(to); b.q.copy(to);
}
// the last bullet of a teleport magazine: you appear where it landed, if there is room and something to stand on
function blinkTo(e, p, n, back) {
  const s = e.scale, hw = HW * s + 0.05, hh = HH * s;
  const from = center(e);
  for (const out of [0.8, 1.6, 2.6]) for (const y of [-1, 0.05, 1]) {
    const x = p.x + (n ? n[0] : -back.x) * out, z = p.z + (n ? n[2] : -back.z) * out, y0 = p.y + (n ? n[1] * 0.1 : 0) + y;
    if (world.overlap(x - hw, y0, z - hw, x + hw, y0 + hh, z + hw)) continue;
    const g = world.groundBelow(x, y0 + 0.5, z, 30);
    if (!(g > world.killY + 1)) continue;
    e.pos.set(x, y0, z); e.vel.set(0, 2, 0); e.slideT = 0;
    const to = center(e);
    fx.streak(from, to, WARP_C, 0.2, 0.3); fx.burst(from, WARP_C, 24, 5, 0.3, 0.5, 0, 2); fx.burst(to, WARP_C, 24, 5, 0.3, 0.5, 0, 2);
    say({ t: 'fx', k: 'kfx', a: from.toArray().map(r2), b: to.toArray().map(r2), c: WARP_C });
    if (e === me) { sfx.warp(1); floatText('an.blink', '#c9a2ff'); }
    return true;
  }
  return false;
}
function tpLand(b, p, n) {
  const e = entityById(b.owner);
  if (b.tp && e && isLocal(e) && e.alive) blinkTo(e, p, n, b.v.clone().normalize());
}
function impact(b, p, n, hitEnt) {
  const st = b.st;
  tpLand(b, p, n);
  if (!b.fxMul) return; // one of the many pellets of a blast: its share of the explosion is in the others
  if (st.explode > 0) explodeAt(p, st.explode * (b.mini ? 0.55 : 1), st.dmg * 0.85 * b.dmgMult * b.fxMul, b.owner, b.color, st.burn, 'boom');
  if (!b.mini && st.split > 0) {
    for (let k = 0; k < st.split; k++) {
      const d = randSphere();
      if (n && d.dot(_n.fromArray(n)) < 0) d.reflect(_n);
      if (hitEnt) d.add(b.v.clone().normalize().multiplyScalar(0.8)).normalize();
      makeMini(b, p.clone().add(d.clone().multiplyScalar(0.3)), d);
    }
  }
  if (!b.mini && st.hole > 0) createHole(p, st.hole, b.owner, true);
  if (st.confetti) { fx.confetti(p, 25); say({ t: 'fx', k: 'conf', p: p.toArray().map(r2) }); }
}
function expire(b) {
  const st = b.st;
  tpLand(b, b.p, null);
  if (!b.fxMul) return;
  if (st.expireBoom && st.explode > 0) explodeAt(b.p, st.explode, st.dmg * 0.85 * b.dmgMult * b.fxMul, b.owner, b.color, st.burn, 'boom');
  if (!b.mini && st.cluster > 0) for (let k = 0; k < st.cluster; k++) makeMini(b, b.p, randSphere(), 0.45);
}

// ---------------------------------------------------------------- damage
function condMult(e) {
  const st = e.stats;
  let m = 1;
  if (!e.onGround) m += st.airDmg;
  if (e.hp < e.stats.maxHp * 0.4) m += st.berserk;
  if (e.sprinting) m += st.sprintDmg;
  if (e.still > 0.4) m += st.stillDmg;
  if (st.momentum) m += st.momentum * Math.min(e.lifeKills || 0, 10); // stacks with kills this life
  if (st.swapDmg && e.swapBuffT > 0) m += st.swapDmg;
  if (st.combo && e.comboT > 0) m += st.combo * Math.min(e.comboN, 10);
  return m;
}
// fire rate bonuses that come and go (after a kill, in the air)
function rateMult(e) { const st = e.stats; return 1 + (e.rushT > 0 ? st.killRage : 0) + (e.onGround ? 0 : st.airRate); }
// bonus damage that depends on who you hit and from where; adds a share of their current HP
function hitBonus(st, t, dmg, dist, n = 1) {
  let m = 1;
  if (st.nearDmg && dist < 10) m += st.nearDmg;
  if (st.farDmg && dist > 35) m += st.farDmg;
  if (st.vsBurn && (t.burn || (t.flags & 1))) m += st.vsBurn;
  if (st.vsSlow && (t.slow || (t.flags & 2))) m += st.vsSlow;
  const mh = t.dummy ? 100 : t.stats ? t.stats.maxHp : t.maxHp || 100, hp = t.dummy ? 100 : t.hp || 0;
  if (st.opener && hp >= mh * 0.97) m += st.opener;
  return dmg * m + (st.hpDmg ? Math.min(hp, 500) * st.hpDmg * n : 0);
}
// a hit in a row: grows the combo (a whole shotgun blast counts once)
function comboHit(e, blast) {
  if (blast) { if (blast.counted) return; blast.counted = true; }
  e.comboN = e.comboT > 0 ? Math.min(10, e.comboN + 1) : 1; e.comboT = 2.5;
}
function bulletHitEntity(b, t, point, head) {
  const st = b.st;
  const weak = botById(b.owner) ? botDmg() : 1; // bots hit softer
  let dmg = st.dmg * b.dmgMult * weak * (1 + st.bounceDmg * b.bounced + st.pierceDmg * b.hits), crit = false;
  if (Math.random() < st.crit) { dmg *= st.critMult; crit = true; }
  const shooter = entityById(b.owner), stopped = !!shooter && blocks(t, shooter.pos);
  if (head) dmg *= st.headMult;
  dmg = hitBonus(st, t, dmg, b.from.distanceTo(point), b.mini ? 0.3 : b.blast ? 1 / b.blast.n : 1);
  const d = b.v.clone().normalize(), kbs = st.kb * (b.mini ? 0.35 : 1) * weak;
  const kb = [d.x * kbs, Math.abs(kbs) * 0.3 + (st.lift ?? 1), d.z * kbs];
  dealDamage(t.id, { dmg, kb, burn: st.burn, frz: st.freeze, from: b.owner, crit, head, how: head ? 'head' : st.gun === SHOTGUN ? 'shotgun' : st.gun === SNIPER ? 'sniper' : 'shot', ex: st.execute || undefined });
  if (stopped) return; // caught by their block shield
  if (crit && st.thunder && !b.mini) thunderStrike(t, st.thunder, b.owner);
  const sh = shooter;
  if (sh && isLocal(sh) && sh.alive) {
    comboHit(sh, b.blast);
    if (st.refund && !b.mini && (st.gun || 0) === sh.gun && sh.reload <= 0 && Math.random() < st.refund / (b.blast ? b.blast.n / 2 : 1)) sh.ammo = Math.min(gst(sh).mag, sh.ammo + 1);
    if (st.adrenaline) sh.adrenT = 2;
    if (st.lifesteal) heal(sh, dmg * st.lifesteal);
    const share = b.blast ? 1 / Math.sqrt(b.blast.n) : 1;
    if (st.hpOnHit) heal(sh, st.hpOnHit * share);
    if (st.stamOnHit) sh.stamina = Math.min(sh.stats.stam, sh.stamina + st.stamOnHit * share);
  }
  if (b.owner === me.id) { hitmarker(crit || head); dmgNumber(point, dmg, crit, head); sfx.hit(crit || head); }
  fx.sparks(point, null, b.color, 14);
  if (st.chain > 0 && !b.mini) {
    if (!b.blast) chainLightning(t, dmg * 0.6, st.chain, b.owner, b.color);
    else if (!b.blast.zapped) { b.blast.zapped = true; chainLightning(t, dmg * 0.6 * Math.sqrt(b.blast.n), st.chain, b.owner, b.color); } // one bolt per blast
  }
}
function chainLightning(from, dmg, n, owner, color) {
  const hit = new Set([from.id, owner]);
  const pts = [center(from)];
  let cur = from;
  for (let i = 0; i < n; i++) {
    let best = null, bd = 16;
    for (const t of targets) {
      if (hit.has(t.id)) continue;
      const d = center(t).distanceTo(center(cur));
      if (d < bd) { bd = d; best = t; }
    }
    if (!best) break;
    hit.add(best.id);
    pts.push(center(best));
    dealDamage(best.id, { dmg, kb: [0, 2, 0], from: owner, frz: 0.2, how: 'zap' });
    if (owner === me.id) dmgNumber(center(best), dmg, false, false);
    cur = best;
  }
  if (pts.length > 1) {
    fx.zap(pts, '#9fd8ff'); sfx.zap();
    say({ t: 'fx', k: 'zap', pts: pts.map((p) => p.toArray().map(r2)) });
  }
}
function heal(e, x) { e.hp = Math.min(e.stats.maxHp, e.hp + x); }
function dealDamage(id, p) {
  if (id === me.id) return receiveHit(me, p);
  if (tut && id.startsWith('dummy-')) { const d = tut.dummies.find((x) => x.id === id); if (d) dummyHit(d, p); return; }
  const b = botById(id);
  if (b) return receiveHit(b, p);
  say({ t: 'hit', to: id, ...p, kb: (p.kb || [0, 0, 0]).map(r2), dmg: r2(p.dmg) });
}
// the block shield (G) stops everything that comes from the front
function blocks(t, from) {
  if (!(t.guardT > 0 || (t.flags & 32))) return false;
  const dx = from.x - t.pos.x, dz = from.z - t.pos.z, l = Math.hypot(dx, dz);
  return l < 0.3 || (-Math.sin(t.yaw) * dx - Math.cos(t.yaw) * dz) / l > 0.2;
}
const GUARD_C = '#7fe3ff';
function blockFx(p, d) { fx.sparks(p, d ? d.toArray() : null, GUARD_C, 12); fx.ring(p, GUARD_C, 0.15, 1.1, 0.22, d || undefined); sfx.blocked(Math.max(0.15, hearVol(p))); }
function receiveHit(e, p) {
  if (!e.alive || e.spawnProt > 0) return;
  const st = e.stats;
  if (e.guardT > 0 && !p.nt && p.dmg > 0 && p.from && p.from !== e.id) {
    const foe = entityById(p.from);
    if (foe && blocks(e, foe.pos)) {
      const d = new V3(foe.pos.x - e.pos.x, 0, foe.pos.z - e.pos.z).normalize(), at = center(e).addScaledVector(d, 1.1);
      blockFx(at, d); say({ t: 'fx', k: 'block', p: at.toArray().map(r2) });
      e.lastAttacker = { id: p.from, t: now() }; if (e.isBot && e.aware) e.aware.set(p.from, now() + 15);
      if (!e.guardN++) { if (st.guardHeal) heal(e, st.guardHeal); if (e === me) floatText('an.block', GUARD_C); }
      if (st.parry) dealDamage(p.from, { dmg: Math.min(50, p.dmg * st.parry), from: e.id, nt: 1, kb: [0, 0, 0], how: 'thorns' });
      return;
    }
  }
  if (st.dodge && p.dmg > 0 && Math.random() < st.dodge) { // dodged!
    fx.burst(center(e), '#ffffff', 12, 6, 0.2, 0.3); fx.ring(center(e), '#ffffff', 0.3, 1.6, 0.2);
    if (e === me) { sfx.click(); floatText('an.dodge', '#ffffff'); }
    return;
  }
  let dmg = p.dmg * (1 - st.armor) * (e.knifeOut ? 1 - st.knifeArmor : e.gun === SHOTGUN ? 1 - st.sgArmor : 1);
  const raw = dmg;
  if (p.ex && e.hp - dmg > 0 && e.hp - dmg < st.maxHp * p.ex) { dmg = e.hp + 1; fx.flash(center(e), '#ff2840', 0.3, 2.2, 0.25); } // executed
  if (e.shieldHp > 0 && dmg > 0) { const a = Math.min(e.shieldHp, dmg); e.shieldHp -= a; dmg -= a; fx.sparks(center(e), null, '#5fd4ff', 8); }
  e.revealT = 1; e.cloaked = false;
  e.hp -= dmg;
  e.calm = 0;
  if (p.from && p.from !== e.id) {
    e.lastAttacker = { id: p.from, t: now() };
    if (e.isBot && e.aware) e.aware.set(p.from, now() + 15); // you shot me: I know where you are
  }
  if (e.isBot) e.recentDmg = (e.recentDmg || 0) + dmg;
  if (p.kb) { const sc = (1 - st.kbRes) / Math.max(0.6, e.scale); e.vel.x += p.kb[0] * sc; e.vel.y += p.kb[1] * sc; e.vel.z += p.kb[2] * sc; }
  if (p.burn) e.burn = { dps: Math.max(e.burn ? e.burn.dps : 0, p.burn), t: 3, src: p.from };
  if (p.frz) e.slow = { f: Math.min(0.8, p.frz), t: 1.6 };
  if (!p.nt && p.from && p.from !== e.id && raw > 0) { // thorns and mirrors: a small share goes back, the fixed part at most twice a second per attacker
    let back = Math.min(raw, st.maxHp) * (st.thorns + st.reflect);
    if (st.thornDmg > 0 && !(e.thornCd[p.from] > now())) { e.thornCd[p.from] = now() + 0.5; back += st.thornDmg; }
    if (back > 0) dealDamage(p.from, { dmg: back, from: e.id, nt: 1, kb: [0, 0, 0], how: 'thorns' });
  }
  if (e === me && raw >= 2) {
    damageFlash = Math.min(1, damageFlash + 0.25 + dmg / 80);
    fx.shake = Math.min(1, fx.shake + 0.15 + dmg / 120);
    sfx.hurt();
    const src = entityById(p.from);
    if (src) showDamageDir(src.pos);
  }
  if (e.hp <= 0) killEntity(e, p.from, p.how || 'shot');
}
function explodeAt(p, r, dmg, ownerId, color, burn = 0, how = 'boom', broadcast = true) {
  fx.explosion(p, r, color);
  sfx.boom(hearVol(p), r);
  fx.shake = Math.max(fx.shake, clamp(1 - camera.position.distanceTo(p) / (r * 8 + 10), 0, 1) * 0.9);
  if (broadcast) say({ t: 'fx', k: 'boom', p: p.toArray().map(r2), r: r2(r), c: color });
  for (const t of targets) {
    const c = center(t);
    const d = c.distanceTo(p), reach = r + 0.6 * t.scale;
    if (d > reach) continue;
    const f = 1 - d / (reach + 0.01);
    const dir = c.sub(p); if (dir.lengthSq() < 1e-4) dir.set(0, 1, 0); dir.normalize();
    if (t.id === ownerId) {
      if (isLocal(t)) { t.vel.addScaledVector(dir, (8 + r * 2) * f); t.vel.y += 5 * f; }
      continue;
    }
    const dd = dmg * (0.4 + 0.6 * f);
    dealDamage(t.id, { dmg: dd, kb: [dir.x * (5 + r * 1.5) * f, 4 * f + dir.y * 3, dir.z * (5 + r * 1.5) * f], from: ownerId, burn: burn * 0.5, how });
    if (ownerId === me.id) { dmgNumber(center(t), dd, false, false); hitmarker(false); }
  }
}
function createHole(p, s, owner, broadcast) {
  fx.blackHole(p, 1.6, s);
  holes.push({ p: p.clone(), t: 1.6, s, owner });
  sfx.hole();
  if (broadcast) say({ t: 'fx', k: 'hole', p: p.toArray().map(r2), s, o: owner });
}
function updateHoles(dt) {
  for (let i = holes.length - 1; i >= 0; i--) {
    const H = holes[i];
    H.t -= dt;
    for (const e of [me, ...bots]) {
      if (!e.alive || e.id === H.owner) continue;
      const c = center(e), d = c.distanceTo(H.p);
      if (d < 13 && d > 0.3) e.vel.addScaledVector(c.sub(H.p).normalize(), -H.s * 55 * (1 - d / 13) * dt);
    }
    if (H.t <= 0) {
      holes.splice(i, 1);
      const o = entityById(H.owner);
      if (o && isLocal(o)) explodeAt(H.p, 3.5, 30 * H.s, H.owner, '#a06bff', 0, 'boom');
    }
  }
}

// ---------------------------------------------------------------- death & kills
let damageFlash = 0;
function killEntity(e, killerId, how) {
  if (!e.alive) return;
  if (isLocal(e) && how !== 'fell' && e.livesUsed < e.stats.extraLife) { // extra life: back up with half HP
    e.livesUsed++; e.hp = e.stats.maxHp * 0.5; e.spawnProt = 1.5; e.burn = null; e.shieldHp = e.stats.shield;
    reviveFx(e.pos); say({ t: 'fx', k: 'revive', p: e.pos.toArray().map(r2) });
    if (e === me) { const n = e.stats.extraLife - e.livesUsed; announce(() => tr('an.life', { n }), '#ffd23f'); }
    return;
  }
  e.alive = false; e.hp = 0; e.deaths++; e.streak = 0; e.respawnT = tut ? 2.5 : 5; e.emote = -1;
  if (tut && e === me && tut.duel && tut.duel.phase !== 'end') { tut.duel.phase = 'end'; tut.duel.t = 2.4; tut.duel.lost = true; }
  if (e.isBot && bots.includes(e) && killerId === me.id && Math.random() < 0.3) botSay(e, BOT_DEATH_LINES);
  if (!killerId && e.lastAttacker && now() - e.lastAttacker.t < 8) killerId = e.lastAttacker.id;
  if (killerId === e.id) killerId = null;
  const msg = { t: 'death', id: e.id, killer: killerId || null, p: e.pos.toArray().map(r2), c: e.color, n: e.name, kn: killerId ? nameOf(killerId) : null, kc: killerId ? colorOf(killerId) : null, how, sc: e.scale, u: e.upgrades.length };
  const bomb = e.stats.deathBomb;
  const lost = e.upgrades.slice();
  onDeath(msg);
  say(msg);
  if (bomb > 0) explodeAt(e.pos.clone().add(new V3(0, 1, 0)), 5 + bomb * 2.5, 50 * bomb, e.id, e.color, 0, 'boom');
  e.upgrades = []; e.pending = [];
  applyStats(e);
  e.burn = e.slow = null;
  e.avatar.setVisible(false);
  for (const T of thrown) if (T.owner === e.id) T.t = 99;
  if (e === me) {
    mouseDown = false;
    showDeath(msg, lost);
    renderOwned(); renderChoices();
  }
}
function onDeath(msg) {
  if (msg.killer === me.id) msg.kn = me.name;
  const pos = new V3().fromArray(msg.p);
  fx.deathBurst(pos, msg.c, msg.sc || 1);
  sfx.death();
  fx.shake = Math.max(fx.shake, clamp(1 - camera.position.distanceTo(pos) / 40, 0, 1) * 0.5);
  addKillfeed(msg);
  const o = others.get(msg.id);
  if (o) { o.alive = false; o.avatar.setVisible(false); o.deadAt = now(); }
  if (msg.killer && msg.killer !== msg.id) {
    if (msg.killer === me.id) onKill(me, msg);
    else { const b = botById(msg.killer); if (b) onKill(b, msg); }
  }
}
const STREAKS = [2, 3, 4, 5, 7, 10]; // texts an.s2 ... an.s10
function onKill(e, msg) {
  e.kills++; e.streak++;
  if (!e.alive) return;
  e.hp = e.stats.maxHp; fx.heal(e.pos); // every kill is a full heal
  e.lifeKills = (e.lifeKills || 0) + 1;
  if (e.stats.killReload) refillGuns(e);
  if (e.stats.killSpeed || e.stats.killRage) e.rushT = 5;
  if (e.stats.killShield) e.shieldHp = Math.max(e.shieldHp, Math.min(e.stats.shield + e.stats.killShield, e.shieldHp + e.stats.killShield));
  if (e.stats.killHole && msg.p) createHole(new V3().fromArray(msg.p).add(new V3(0, 1, 0)), e.stats.killHole, e.id, true);
  if (e.stats.nova) fireRing(e, 12 * e.stats.nova);
  // killing someone stronger (more upgrades than you) is worth two picks
  const picks = (msg.u || 0) > e.upgrades.length ? 2 : 1;
  if (e === me) {
    for (let i = 0; i < picks; i++) me.pending.push(rollChoices(5, 1 + Math.min(me.streak, 6) * 0.12));
    renderChoices();
    sfx.kill();
    if (picks > 1) announce(() => tr('an.giant'), '#b06bff');
    else {
      const key = STREAKS.includes(me.streak) ? 'an.s' + me.streak : ['fell', 'knife', 'shotgun', 'sniper', 'head'].includes(msg.how) ? 'an.' + msg.how : 'an.elim';
      announce(() => tr(key, { name: shownName(msg.n) }), msg.how === 'head' ? '#ffd23f' : '#ff4d6d');
    }
  } else {
    for (let i = 0; i < picks; i++) { const c = rollChoices(3); e.upgrades.push(c[(Math.random() * c.length) | 0]); }
    applyStats(e);
    if (e.isBot && bots.includes(e)) {
      if (msg.id === me.id && Math.random() < 0.35) botSay(e, BOT_KILL_LINES);
      if (Math.random() < 0.35) startEmote(e, [0, 4, 8, 9, 10, 11][(Math.random() * 6) | 0]);
    }
  }
}
function fireRing(e, n) {
  const c = center(e);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    makeBullet(e, c, new V3(Math.cos(a), 0.05, Math.sin(a)).normalize(), 1, { mini: true, dmgMul: 0.5, sizeMul: 0.8, lifeMul: 0.6 });
  }
  fx.ring(c, e.color, 0.5, 8, 0.4);
}

// ---------------------------------------------------------------- weapons & abilities
const noises = []; // recent gunshots bots can hear: {id, p, t}
function makeNoise(id, p) { noises.push({ id, p: p.clone(), t: now() }); if (noises.length > 40) noises.shift(); }
// free: a repeated shot (echo): no ammo used, never repeats again
function shoot(e, origin, dir, free = false) {
  const st = gst(e), g = st.gun || RIFLE;
  if (!st.silent) makeNoise(e.id, origin);
  let mult = condMult(e);
  const tp = !free && st.tpLast > 0 && e.ammo === 1; // the bullet that takes you with it
  if (st.lowAmmo) mult *= 1 + st.lowAmmo * (1 - clamp(e.ammo / st.mag, 0, 1));
  if (!free) {
    e.magShot++;
    if (e.ammo === 1 && st.lastShot) mult *= 1 + st.lastShot;
    if (e.magShot === 1 && st.firstShot) mult *= 1 + st.firstShot;
    e.ammo--;
  }
  let n = st.pellets;
  if (Math.random() < st.luck) n += 4;
  const scoped = e === me ? aimK : 0.9; // (bots have their own aim error)
  const aimF = e === me ? 1 - 0.6 * aimK : 1; // aiming down the scope = tighter shots
  if (g === SNIPER && st.snCharge && scoped > 0.7) mult *= 1 + st.snCharge;
  const hip = g === SNIPER ? 0.05 * st.snSteady * (1 - scoped) : 0; // a sniper is only accurate when zoomed in
  const moveSpread = (e.sprinting ? 0.01 : 0) + (e.onGround ? 0 : 0.006);
  if (g === SHOTGUN) {
    // a cone of pellets. They share one blast record: one chain bolt, one combo hit; explosions, splits and black holes
    // come from every third pellet with the damage of three, so a blast stays readable (and fast on slow PCs)
    const blast = { n }, cone = (st.spread + moveSpread) * aimF, every = n > 3 ? 3 : 1, carriers = Math.ceil(n / every);
    for (let i = 0; i < n; i++) {
      const a = i * 2.399963 + Math.random() * 0.5, r = Math.sqrt((i + 0.5) / n) * cone * rand(0.85, 1.15); // evenly filled circle
      _sx.crossVectors(dir, Math.abs(dir.y) > 0.95 ? ZAX : UP).normalize(); _sy.crossVectors(_sx, dir);
      const d = dir.clone().addScaledVector(_sx, Math.cos(a) * r).addScaledVector(_sy, Math.sin(a) * r).normalize();
      makeBullet(e, origin, n === 1 ? jitter(dir, cone) : d, mult, { st, blast, fxMul: i % every ? 0 : n / carriers, tp: tp && i === 0 });
    }
  } else {
    const spread = (st.spread + hip + (n > 1 && !st.fan ? 0.012 * Math.sqrt(n - 1) : 0) + moveSpread) * aimF;
    for (let i = 0; i < n; i++) {
      let d;
      if (st.fan && n > 1) d = jitter(dir.clone().applyAxisAngle(UP, (i / (n - 1) - 0.5) * Math.min(1.3, 0.13 * (n - 1))), st.spread * 0.5);
      else d = jitter(dir, i === 0 ? (st.spread + hip) * aimF : spread);
      makeBullet(e, origin, d, mult, { st, tp: tp && i === 0 });
    }
  }
  for (let k = 0; k < st.back; k++) makeBullet(e, origin, jitter(dir.clone().negate(), 0.03), mult, { st });
  if (!free) e.shotN = (e.shotN || 0) + 1;
  if (st.bigShot && !free && e.shotN % 5 === 0) { makeBullet(e, origin, dir, mult * (1 + st.bigShot), { st, sizeMul: 2.6 }); fx.muzzle(origin, dir, e.bulletColor, 2.2); }
  e.revealT = 0.8; e.cloaked = false;
  if (st.recoil) { e.vel.addScaledVector(dir, -st.recoil); if (dir.y < -0.5) e.onGround = false; }
  const K = gunInfo(g, st.kind), heavy = g ? clamp(Math.sqrt((st.dmg * (g === SHOTGUN ? n : 1)) / (g === SHOTGUN ? 40 : 45)), 1.2, 2.4) : clamp(Math.sqrt(st.dmg / 18), 0.8, 2);
  fx.muzzle(origin, dir, g ? K.c : e.bulletColor, Math.min(g ? 2.6 : 2, (g ? 1.5 : 0.8) + st.size * 0.2));
  if (g === SHOTGUN && (e === me || hearVol(origin) > 0.3)) fx.smokePuff(origin, 3, 0.15, 0.5, 0.8, 0.5, 1.2);
  e.avatar.fire(heavy);
  if (e === me) { vm.fire(heavy); ejectCase(); }
  const v = e === me ? 0.7 : 0.6 * hearVol(origin);
  gunSound(g, st.kind, v, heavy);
  if (e === me) { me.pitch = Math.min(1.45, me.pitch + (g ? 0.011 : 0.004) * heavy); recoilKick = Math.min(1, recoilKick + (g ? 0.6 : 0.25)); if (g) fx.shake = Math.min(1, fx.shake + 0.22); }
  if (!free && st.echo && Math.random() < st.echo) later(() => { // the shot repeats by itself
    if (!e.alive || e.knifeOut || e.swapT > 0 || gst(e) !== st || !inGame) return;
    shoot(e, muzzlePos(e), e === me ? aimDirFromMuzzle() : dir, true);
  }, 110);
}
const _sx = new V3(), _sy = new V3();
function gunSound(g, kind, v, heavy) {
  if (v <= 0.01) return;
  if (g === SHOTGUN) sfx.shotgun(v, heavy, gunInfo(g, kind).rate > 2.5);
  else if (g === SNIPER) { if (gunInfo(g, kind).silent) sfx.bow(v); else sfx.sniper(v, heavy); }
  else sfx.shoot(v, heavy);
}
function startReload(e) {
  const st = gst(e);
  if (e.reload > 0 || e.ammo >= st.mag || !e.alive) return;
  e.reload = st.reload;
  if (e.stats.reloadNova) fireRing(e, e.stats.reloadNova);
  for (let i = 0; i < e.stats.mine; i++) { const a = (i / Math.max(1, e.stats.mine)) * Math.PI * 2; dropMine(e, e.pos.clone().add(i ? new V3(Math.cos(a) * 1.6, 0, Math.sin(a) * 1.6) : new V3())); }
  if (e === me) sfx.gunReload();
}
// where a move goes: the direction you are walking in, or straight ahead
function heading(e) {
  const d = new V3();
  if (e === me) d.copy(wishVec); else if (e.goDir) d.copy(e.goDir);
  if (d.lengthSq() < 0.01) d.set(-Math.sin(e.yaw), 0, -Math.cos(e.yaw));
  return d.normalize();
}
const SLIDE_T = 0.75, SLIDE_CD = 0.55, LEAP_CD = 7, GUARD_CD = 12;
// SLIDE (C): a fast, low slide. Faster than running, harder to hit; jump out of it to keep the speed.
function slide(e) {
  if (!e.alive || !e.onGround || e.slideT > 0 || e.slideCd > 0 || e.sdT > 0 || e.emote >= 0) return false;
  const st = e.stats, d = heading(e), cur = Math.hypot(e.vel.x, e.vel.z);
  const sp = Math.max(cur, 15 * st.slide, Math.min(cur * 1.25 * Math.sqrt(st.slide), 30 * st.slide)) * (e.slow ? 1 - e.slow.f : 1);
  e.vel.x = d.x * sp; e.vel.z = d.z * sp;
  e.slideT = SLIDE_T * Math.sqrt(st.slide); e.slideCd = e.slideT + SLIDE_CD * st.slideCd;
  if (st.slideDmg) { e.dashHitT = e.slideT; e.dashHits = new Set(); e.ramDmg = st.slideDmg; }
  fx.landDust(e.pos, 1);
  sfx.slide(e === me ? 1 : 0.6 * hearVol(e.pos));
  return true;
}
// LEAP (V): up and forward, and your air jumps are back
function leap(e) {
  if (!e.alive || e.leapCd > 0 || e.sdT > 0 || e.emote >= 0) return false;
  const st = e.stats, d = heading(e), sp = Math.max(Math.hypot(e.vel.x, e.vel.z), 14 * st.leap) * (e.slow ? 1 - e.slow.f : 1);
  e.vel.set(d.x * sp, 18.5 * Math.sqrt(st.leap), d.z * sp);
  e.onGround = e.slamming = false; e.coyote = 0; e.jumpsUsed = 0; e.slideT = 0; e.momT = 1.1;
  e.leapCd = LEAP_CD * st.leapCd;
  const up = new V3(d.x * 0.5, 1, d.z * 0.5).normalize();
  fx.jumpRing(e.pos, e.color); fx.dashBurst(e.pos, up, e.color);
  say({ t: 'fx', k: 'dash', p: e.pos.toArray().map(r2), d: up.toArray().map(r2), c: e.color });
  if (st.leapBoom) shockwave(e, e.pos.clone().add(new V3(0, 0.4, 0)), 5.5, st.leapBoom, e.color);
  sfx.leap(e === me ? 1 : 0.6 * hearVol(e.pos));
  if (e === me) me.dashFov = 0.8;
  return true;
}
// BLOCK (G): an energy shield in front of you for a moment; no shooting meanwhile, long cooldown
function guard(e) {
  if (!e.alive || e.guardCd > 0 || e.guardT > 0 || e.emote >= 0) return false;
  e.guardT = e.stats.guard; e.guardCd = GUARD_CD * e.stats.guardCd; e.guardN = 0;
  e.revealT = 0.8; e.cloaked = false;
  if (e === me) aiming = aimToggle = aimHold = false;
  sfx.guard(e === me ? 1 : 0.6 * hearVol(e.pos));
  return true;
}
function dash(e) {
  const st = e.stats;
  if (st.dash <= 0 || e.dashCd > 0 || !e.alive) return;
  const d = new V3();
  if (e === me) { d.copy(wishVec); if (d.lengthSq() < 0.01) d.set(-Math.sin(me.yaw), 0, -Math.cos(me.yaw)); }
  else d.copy(heading(e));
  d.normalize();
  e.vel.x = d.x * 32; e.vel.z = d.z * 32; e.vel.y = Math.max(e.vel.y, 3.5);
  e.dashCd = 2.4 / (1 + (st.dash - 1) * 0.6);
  if (st.dashHit) { e.dashHitT = 0.4; e.dashHits = new Set(); e.ramDmg = st.dashHit; }
  fx.dashBurst(e.pos, d, e.color);
  say({ t: 'fx', k: 'dash', p: e.pos.toArray().map(r2), d: d.toArray().map(r2), c: e.color });
  if (e === me) { sfx.dash(); me.dashFov = 1; }
}
function slam(e) {
  if (e.stats.slam <= 0 || e.onGround || e.slamming || !e.alive) return;
  e.slamming = true;
  e.vel.set(e.vel.x * 0.3, -50, e.vel.z * 0.3);
  if (e === me) sfx.dash();
}
// ---------------------------------------------------------------- pack 8 mechanics
// overshield, adrenaline, cloak, cold aura, fire trail, orbital strike, dash hits, stomps (local entities only)
function tickMechanics(e, dt) {
  const st = e.stats;
  if (st.shield && e.calm > 2.5 && e.shieldHp < st.shield) e.shieldHp = Math.min(st.shield, e.shieldHp + st.shield * 0.4 * dt);
  e.adrenT = Math.max(0, e.adrenT - dt);
  if (e.adrenT > 0 && Math.random() < 0.5) fx.trail(e.pos.clone().add(new V3(rand(-0.3, 0.3), rand(0.2, 1.6), rand(-0.3, 0.3))), '#ffe600', 0.2);
  e.revealT = Math.max(0, e.revealT - dt);
  const was = e.cloaked;
  e.cloaked = st.cloak > 0 && e.revealT <= 0 && e.still > 3 / (1 + st.cloak);
  if (e.cloaked !== was) { fx.burst(center(e), '#bfe8ff', 16, 3, 0.25, 0.4); if (e === me && e.cloaked) sfx.airJump(); }
  if (st.coldAura) {
    e.auraT -= dt;
    if (Math.random() < 0.4 * fx.q) { const a = rand(0, 6.28), r = rand(1, 6); fx.glow.spawn(e.pos.x + Math.cos(a) * r, e.pos.y + rand(0.1, 1.5), e.pos.z + Math.sin(a) * r, 0, rand(0.2, 0.6), 0, 0.7, 1.6, 3, rand(0.08, 0.16), 0.8, 0, 0.5, 0); }
    if (e.auraT <= 0) {
      e.auraT = 0.5;
      for (const t of targets) if (t.id !== e.id && t.pos.distanceTo(e.pos) < 7) dealDamage(t.id, { dmg: 1, frz: st.coldAura, from: e.id, nt: 1, how: 'aura' });
    }
  }
  if (st.fireTrail && e.onGround && e.moveSpeed > 4) {
    e.trailT -= dt;
    if (e.trailT <= 0) { e.trailT = 0.22; addFirePatch(e.pos.clone(), e.id, st.fireTrail, true); }
  }
  if (st.strike) {
    e.strikeT -= dt;
    if (e.strikeT <= 0) {
      e.strikeT = 6;
      let best = null, bd = 70;
      for (const t of targets) { if (t.id === e.id || t.cloaked || (t.flags & 8) || t.spawnProt > 0) continue; const d = t.pos.distanceTo(e.pos); if (d < bd) { bd = d; best = t; } }
      if (best) {
        const p = best.pos.clone(), dmg = st.strike, id = e.id;
        strikeTele(p); say({ t: 'fx', k: 'tele', p: p.toArray().map(r2) });
        later(() => {
          fx.zap([p.clone().add(new V3(rand(-3, 3), 40, rand(-3, 3))), p.clone().add(new V3(0, 0.5, 0))], '#ff5a6e');
          say({ t: 'fx', k: 'zap', pts: [p.clone().add(new V3(0, 40, 0)), p].map((v) => v.toArray().map(r2)) });
          explodeAt(p.clone().add(new V3(0, 0.6, 0)), 4, dmg, id, '#ff3040', 0, 'boom');
        }, 900);
      }
    }
  }
  if (e.dashHitT > 0) {
    e.dashHitT -= dt;
    const c0 = center(e);
    for (const t of targets) {
      if (t.id === e.id || e.dashHits.has(t.id) || center(t).distanceTo(c0) > 1.6 * (t.scale || 1) + 0.4) continue;
      e.dashHits.add(t.id);
      const d = new V3(e.vel.x, 0, e.vel.z).normalize();
      dealDamage(t.id, { dmg: e.ramDmg * condMult(e), kb: [d.x * 20, 8, d.z * 20], from: e.id, how: 'shot' });
      fx.sparks(center(t), null, e.color, 20); fx.ring(center(t), e.color, 0.3, 2.5, 0.25, d);
      if (e === me) { hitmarker(true); dmgNumber(center(t), e.ramDmg, false, false); sfx.hit(true); fx.shake = Math.min(1, fx.shake + 0.3); }
    }
  }
  if (e.sdT > 0) tickSlashDash(e, dt);
  e.stompCd = Math.max(0, e.stompCd - dt);
  if (st.stomp && !e.onGround && e.vel.y < -3 && e.stompCd <= 0) {
    for (const t of targets) {
      if (t.id === e.id) continue;
      const s = t.scale || 1, dy = e.pos.y - t.pos.y;
      if (Math.hypot(t.pos.x - e.pos.x, t.pos.z - e.pos.z) > 0.6 * s + 0.45 || dy < 1.2 * s || dy > 2.5 * s) continue;
      dealDamage(t.id, { dmg: st.stomp * condMult(e), kb: [0, -8, 0], from: e.id, how: 'shot' });
      e.vel.y = 15; e.jumpsUsed = 0; e.stompCd = 0.3;
      shockwave(e, t.pos.clone().add(new V3(0, 1.8 * s, 0)), 0, 0, '#ffd23f');
      fx.debrisBurst(center(t), t.color || '#ffffff', 6, 6, 0.12);
      if (e === me) { hitmarker(true); dmgNumber(center(t), st.stomp, true, false); sfx.slam(); floatText('an.stomp', '#ffd23f'); }
      break;
    }
  }
}
// a ring-shaped push around p (air-jump shockwave / stomp flash); dmg 0 = just the visual
function shockwave(e, p, r, dmg, color) {
  fx.ring(p, color, 0.4, Math.max(2, r), 0.35); fx.burst(p, color, 24, 9, 0.3, 0.35, 0, 3);
  say({ t: 'fx', k: 'pulse', p: p.toArray().map(r2), c: color, r: Math.max(2, r) });
  if (!dmg) return;
  for (const t of targets) {
    if (t.id === e.id) continue;
    const c = center(t), d = c.distanceTo(p);
    if (d > r) continue;
    const dir = c.sub(p).setY(0).normalize();
    dealDamage(t.id, { dmg: dmg * condMult(e), kb: [dir.x * 16, 7, dir.z * 16], from: e.id, how: 'shot' });
    if (e === me) { hitmarker(false); dmgNumber(center(t), dmg, false, false); }
  }
  if (e === me) sfx.dash();
}
function reviveFx(p) {
  fx.spawnBeam(p, '#ffd23f'); fx.ring(p.clone().add(new V3(0, 0.2, 0)), '#ffd23f', 0.5, 6, 0.6);
  fx.burst(p.clone().add(new V3(0, 1, 0)), '#fff3b0', 50, 10, 0.3, 0.8, -2, 2); fx.light(p, '#ffd23f', 20, 0.6, 12); sfx.spawn();
}
function thunderStrike(t, dmg, owner) {
  const c = center(t), top = c.clone().add(new V3(rand(-2, 2), 30, rand(-2, 2)));
  fx.zap([top, c], '#bfe0ff'); fx.light(c, '#9fd8ff', 18, 0.2, 12); sfx.zap();
  say({ t: 'fx', k: 'zap', pts: [top, c].map((v) => v.toArray().map(r2)) });
  dealDamage(t.id, { dmg, kb: [0, 4, 0], from: owner, how: 'zap' });
  if (owner === me.id) dmgNumber(c.clone().add(new V3(0, 0.6, 0)), dmg, true, false);
}
function strikeTele(p) {
  const g = p.clone().add(new V3(0, 0.1, 0));
  fx.ring(g, '#ff3040', 3.5, 0.5, 0.9); fx.ring(g, '#ff3040', 4, 3.8, 0.9);
  fx.light(g, '#ff3040', 8, 0.9, 8);
}
const floatText = (key, color) => announce(() => tr(key), color);
// ---- mines: dropped on reload, blow up when an enemy walks near (owner's game decides)
const mines = [];
let mineSeq = 0;
const mineGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.12, 16), mineMat = new THREE.MeshStandardMaterial({ color: 0x2c3328, roughness: 0.6, metalness: 0.4 });
function addMineMesh(id, p, color) {
  if (mines.some((m) => m.id === id)) return null;
  const g = new THREE.Group(); g.position.copy(p).add(new V3(0, 0.06, 0));
  const body = new THREE.Mesh(mineGeo, mineMat); body.castShadow = true; g.add(body);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(3), toneMapped: false }));
  led.position.y = 0.09; g.add(led);
  scene.add(g);
  const M = { id, p: p.clone(), g, led, t: 0, local: false };
  mines.push(M);
  return M;
}
function removeMine(id) {
  const i = mines.findIndex((m) => m.id === id);
  if (i < 0) return;
  scene.remove(mines[i].g); mines[i].led.material.dispose();
  mines.splice(i, 1);
}
function dropMine(e, p) {
  const g = world.groundBelow(p.x, p.y + 1, p.z, 3);
  if (g === -Infinity) return; // not over the edge
  p.y = g;
  const mine = mines.filter((m) => m.local && m.owner === e.id);
  if (mine.length >= 8) { removeMine(mine[0].id); say({ t: 'fx', k: 'mineX', id: mine[0].id }); }
  const id = e.id + '-m' + mineSeq++;
  const M = addMineMesh(id, p, e.color);
  Object.assign(M, { local: true, owner: e.id, dmg: 50 + e.stats.dmg * 0.6, r: 3.6 + e.stats.explode * 0.8, color: e.color });
  say({ t: 'fx', k: 'mine', id, p: p.toArray().map(r2), c: e.color });
}
function updateMines(dt) {
  for (let i = mines.length - 1; i >= 0; i--) {
    const M = mines[i];
    M.t += dt;
    M.led.visible = M.t < 1 ? true : Math.sin(M.t * 8) > 0;
    if (!M.local) { if (M.t > 40) removeMine(M.id); continue; }
    let boom = M.t > 40;
    if (M.t > 1) for (const t of targets) if (t.id !== M.owner && t.pos.distanceTo(M.p) < 2.2 * (t.scale || 1)) boom = true;
    if (!boom) continue;
    removeMine(M.id); say({ t: 'fx', k: 'mineX', id: M.id });
    explodeAt(M.p.clone().add(new V3(0, 0.5, 0)), M.r, M.dmg, M.owner, M.color, 0, 'boom');
  }
}
// ---- fire trail patches: burn whoever walks through (owner's game decides)
const fires = [];
function addFirePatch(p, owner, burn, local) {
  fires.push({ p, owner, burn, local, t: 3, cd: {} });
  if (local) say({ t: 'fx', k: 'fire', p: p.toArray().map(r2), o: owner });
}
function updateFire(dt) {
  for (let i = fires.length - 1; i >= 0; i--) {
    const F = fires[i];
    F.t -= dt;
    if (F.t <= 0) { fires.splice(i, 1); continue; }
    if (Math.random() < 0.5 * fx.q) fx.glow.spawn(F.p.x + rand(-0.4, 0.4), F.p.y + 0.1, F.p.z + rand(-0.4, 0.4), 0, rand(1, 2.5), 0, 3, rand(0.6, 1.2), 0.15, rand(0.2, 0.4) * Math.min(1, F.t), rand(0.3, 0.5), -2, 1, 0);
    if (!F.local) continue;
    const now0 = now();
    for (const t of targets) {
      if (t.id === F.owner || (F.cd[t.id] || 0) > now0) continue;
      if (Math.hypot(t.pos.x - F.p.x, t.pos.z - F.p.z) > 1.1 || Math.abs(t.pos.y - F.p.y) > 1.5) continue;
      F.cd[t.id] = now0 + 0.5;
      dealDamage(t.id, { dmg: 2, burn: F.burn, from: F.owner, nt: 1, how: 'burn' });
    }
  }
}

// ---------------------------------------------------------------- knife
// F swaps: the rifle goes on your back and you draw the knife with both hands (and back again).
// With the knife out, the fire button swings it. Which knife you hold comes from your best knife upgrade.
function toggleKnife(e) {
  if (e.stats.knife <= 0 || !e.alive || e.swapT > 0 || e.gunAway > 0) return;
  e.knifeOut = !e.knifeOut;
  e.swapT = 0.5 * e.stats.knifeSwap;
  e.knifeCd = Math.max(e.knifeCd, e.swapT); e.swapBuffT = 3;
  if (e === me) { sfx.swap(e.knifeOut, e.swapT / 2); aimToggle = aimHold = false; }
  else sfx.swap(e.knifeOut, e.swapT / 2, hearVol(e.pos) * 0.6);
}
// ---- changing weapons: 1 rifle, 2 shotgun, 3 sniper, 4 knife (only the ones you have)
const KNIFE_SLOT = 3;
const hasWeapon = (e, w) => (w === KNIFE_SLOT ? e.stats.knife > 0 : w === RIFLE || !!(e.gunSt && e.gunSt[w]));
const weaponNow = (e) => (e.knifeOut ? KNIFE_SLOT : e.gun);
const weapons = (e) => [RIFLE, SHOTGUN, SNIPER, KNIFE_SLOT].filter((w) => hasWeapon(e, w));
function selectWeapon(e, w) {
  if (!e.alive || w < 0 || w > KNIFE_SLOT || !hasWeapon(e, w) || w === weaponNow(e) || e.swapT > 0 || e.gunAway > 0) return;
  if (w === KNIFE_SLOT || w === e.gun) { toggleKnife(e); return; } // draw the knife, or back to the gun you had
  e.mags[e.gun] = e.ammo;
  e.gun = w; e.ammo = e.mags[w]; e.reload = 0;
  e.magShot = e.ammo >= gst(e).mag ? 0 : 1;
  e.knifeOut = false;
  e.swapT = 0.5 * e.stats.knifeSwap; e.fireCd = Math.max(e.fireCd > 0.5 ? 0.5 : e.fireCd, e.swapT); e.swapBuffT = 3;
  sfx.gunSwap(w, e.swapT / 2, e === me ? 1 : hearVol(e.pos) * 0.6);
  if (e === me) aiming = aimToggle = aimHold = false;
}
function cycleWeapon(e, dir) { const l = weapons(e); if (l.length > 1) selectWeapon(e, l[(l.indexOf(weaponNow(e)) + dir + l.length) % l.length]); }
// phones: one button goes through the guns, the knife has its own
function cycleGun(e) { const l = weapons(e).filter((w) => w !== KNIFE_SLOT); selectWeapon(e, e.knifeOut ? e.gun : l[(l.indexOf(e.gun) + 1) % l.length]); }
const _r = new V3();
const SD_SPEED = 62, SD_TIME = 0.2;
function knifeSwipe(e) {
  const st = e.stats;
  if (st.knife <= 0 || !e.knifeOut || e.guardT > 0 || e.swapT > 0 || e.knifeCd > 0 || e.sdT > 0 || !e.alive) return;
  const K = KNIVES[e.knifeKind] || KNIVES[0];
  e.knifeCd = Math.max(0.2, st.knifeCd * (K.cdMul || 1)) * (K.dash ? 1.6 : 1);
  e.revealT = 0.8; e.cloaked = false;
  e.swingDir = -(e.swingDir || 1); // forehand, backhand, forehand...
  const cp = Math.cos(e.pitch);
  const fwd = new V3(-Math.sin(e.yaw) * cp, Math.sin(e.pitch), -Math.cos(e.yaw) * cp);
  const flat = new V3(fwd.x, 0, fwd.z).normalize();
  const c0 = center(e);
  const weak = botById(e.id) ? botDmg() : 1;
  const base = st.knife * condMult(e) * weak * (K.dmgMul || 1);
  const reach = st.knifeRange * (K.spin ? 1.15 : 1) + (K.reach || 0);
  const minDot = K.spin ? -2 : K.wide ? -0.1 : 0.3;
  const hitPts = [], hitIds = new Set();
  const v = e === me ? 1 : hearVol(e.pos);
  e.avatar.swipe(e.swingDir);
  if (e === me) vm.swipe(e.swingDir);
  // Flash Step: you become the slash. Dash forward, cutting everyone on the way; waves fly at the end.
  if (K.dash) {
    startSlashDash(e, fwd, base);
    sfx.slash(v, false);
    say({ t: 'fx', k: 'knife', o: e.id, h: 0, kk: e.knifeKind, sd: e.swingDir, p: e.pos.toArray().map(r2), f: fwd.toArray().map(r2), r: r2(reach), sc: e.scale, hp: [] });
    return;
  }
  for (const t of targets) {
    if (t.id === e.id || !t.alive) continue;
    const c = center(t), d = c.clone().sub(c0), dist = d.length();
    if (dist > reach + 0.55 * (t.scale || 1) * 1.2) continue;
    if (dist > 0.7 && d.normalize().dot(fwd) < minDot) continue; // only what is in front of you (the scythe hits all around)
    let dmg = base, crit = false;
    if (Math.random() < st.crit + (st.knifeCrit || 0)) { dmg *= st.critMult; crit = true; }
    dmg = hitBonus(st, t, dmg, dist); if (isLocal(e)) comboHit(e, hitIds);
    const kd = K.spin ? new V3(c.x - c0.x, 0, c.z - c0.z).normalize() : flat;
    const kbs = (22 + st.knife * 0.06) * st.knifeKb * weak * (K.heavy ? 1.35 : 1);
    dealDamage(t.id, { dmg, kb: [kd.x * kbs, 6 + 3 * st.knifeKb, kd.z * kbs], burn: st.burn, frz: st.freeze, from: e.id, crit, how: 'knife' });
    const leech = (st.lifesteal || 0) + (st.knifeLeech || 0) + (K.leech || 0);
    if (isLocal(e) && e.alive && leech) { heal(e, dmg * leech); if (K.leech) bloodDrain(c, e); }
    if (e === me) { hitmarker(true); dmgNumber(c, dmg, crit, false); fx.shake = Math.min(1, fx.shake + (K.heavy || K.quake ? 0.4 : 0.25)); }
    knifeHitFx(c, K, fwd, e.swingDir);
    hitPts.push(c.toArray().map(r2)); hitIds.add(t.id);
    // chainsaw keeps chewing: two more quick hits; twin fang: the second blade lands a beat later
    const extra = K.saw ? [[90, 0.3], [180, 0.3]] : K.twin ? [[110, 0.6]] : [];
    for (const [ms, f] of extra) later(() => {
      if (!t.alive || !e.alive) return;
      const cc = center(t);
      dealDamage(t.id, { dmg: dmg * f, kb: [flat.x * 3, 1, flat.z * 3], from: e.id, how: 'knife' });
      if (K.twin) knifeHitFx(cc, K, fwd, -e.swingDir); else { fx.sparks(cc, null, K.c, 14); fx.sparks(cc, null, '#ffe27a', 6); }
      if (e === me) { dmgNumber(cc, dmg * f, false, false); sfx.hit(false); }
    }, ms);
    if (K.chain) chainZap(e, t, dmg * 0.45, K.chain);
    if (K.boom) explodeAt(c.clone(), 2.4, dmg * 0.45, e.id, K.c, 10, 'knife');
    if (K.thunder) thunderStrike(t, dmg * 0.6, e.id);
    if (K.shards) crystalShards(e, t, dmg, K);
  }
  // shadow kunai: vanish and reappear behind the first enemy you cut
  if (K.blink && hitIds.size) blinkBehind(e, entityById([...hitIds][0]), flat);
  // the axe slams the roof: a shockwave in front of you
  if (K.quake) {
    const p = e.pos.clone().addScaledVector(flat, 2.2);
    for (const t of targets) {
      if (t.id === e.id || !t.alive || hitIds.has(t.id)) continue;
      const dx = t.pos.x - p.x, dz = t.pos.z - p.z, dd = Math.hypot(dx, dz);
      if (dd > 4.5 || Math.abs(t.pos.y - p.y) > 2.5) continue;
      dealDamage(t.id, { dmg: base * 0.5, kb: [dx / (dd || 1) * 10, 15, dz / (dd || 1) * 10], from: e.id, how: 'knife' });
      if (e === me) { hitmarker(false); dmgNumber(center(t), base * 0.5, false, false); }
    }
  }
  // slash waves leave the blade mid-swing
  fireWaves(e, fwd, base, 100);
  sfx.slash(v, hitPts.length > 0);
  if (K.quake) sfx.slam();
  knifeVisual(e.pos, e.scale, fwd, e.knifeKind, e.swingDir, reach, e === me);
  say({ t: 'fx', k: 'knife', o: e.id, h: hitPts.length ? 1 : 0, kk: e.knifeKind, sd: e.swingDir, p: e.pos.toArray().map(r2), f: fwd.toArray().map(r2), r: r2(reach), sc: e.scale, hp: hitPts });
}
// where a wielder's blade tip is right now (view model for you, avatar for everyone else)
const _bt = new V3();
function bladeTip(e, fwd) {
  if (e === me && vm.knifeTip(_bt)) return _bt.clone();
  if (e.avatar && e.avatar.knifeTip(_bt)) return _bt.clone();
  return center(e).addScaledVector(fwd, 0.8);
}
// fire this swing's slash waves from the blade tip (after delay ms). from: a fixed start point instead
function fireWaves(e, fwd, base, delay, from) {
  const st = e.stats, kind = e.knifeKind, ws = waveSpec(kind, st.knifeWave, st);
  if (!ws) return;
  const sd = e.swingDir || 1, K = KNIVES[kind] || KNIVES[0];
  const go = () => {
    if (!e.alive) return;
    const tip = from || bladeTip(e, fwd), dirs = [];
    for (let i = 0; i < ws.n; i++) {
      const ang = ws.n > 1 ? (i / (ws.n - 1) - 0.5) * (ws.fan ? 0.9 : Math.min(0.9, 0.14 * (ws.n - 1))) : 0;
      const d = fwd.clone().applyAxisAngle(UP, ang);
      dirs.push(d.toArray().map(r2));
      addWave({ owner: e.id, local: true, p: tip.clone(), d, kind, spec: ws, dmg: base * ws.dmg * (st.waveDmg || 1), tilt: sd * 0.5, st });
    }
    waveLaunchFx(tip, K, e === me);
    sfx.wave(e === me ? 1 : hearVol(tip));
    say({ t: 'fx', k: 'kwave', o: e.id, kk: kind, sd, p: tip.toArray().map(r2), w: dirs, sz: r2(ws.size), sp: r2(ws.speed), pc: ws.pierce ? 1 : 0 });
  };
  if (delay) later(go, delay); else go();
}
function waveLaunchFx(tip, K, mine) {
  const z = mine ? 0.35 : 1;
  if (!mine) fx.flash(tip, K.c, 0.05, 0.7, 0.12);
  fx.light(tip, K.c, 7, 0.18, 7);
  fx.burst(tip, K.c, Math.ceil(14 * z), 6 * z, 0.2 * z, 0.3, 0, 2);
}
// ---- flash step (dash-slash)
function startSlashDash(e, fwd, base) {
  const K = KNIVES[e.knifeKind] || KNIVES[0];
  const d = fwd.clone(); d.y = clamp(d.y, -0.2, 0.35); d.normalize();
  e.sdT = SD_TIME; e.sdDir = d; e.sdHits = new Set(); e.sdBase = base; e.sdFrom = center(e);
  e.vel.copy(d).multiplyScalar(SD_SPEED);
  fx.dashBurst(e.pos, d, K.c); fx.light(center(e), K.c, 10, 0.25, 10);
  if (e === me) { sfx.dash(); me.dashFov = 1.6; fx.shake = Math.min(1, fx.shake + 0.2); }
}
function tickSlashDash(e, dt) {
  const K = KNIVES[e.knifeKind] || KNIVES[0], st = e.stats;
  e.sdT -= dt;
  const c0 = center(e), d = e.sdDir;
  // afterimages: streaks of light and sparks left in the air
  for (let i = 0; i < 4 * fx.q; i++) fx.trail(c0.clone().add(new V3(rand(-0.35, 0.35), rand(-0.8, 0.7), rand(-0.35, 0.35))), K.c, 0.45);
  fx.glow.spawn(c0.x, c0.y, c0.z, -d.x * 6 + rand(-2, 2), rand(-1, 2), -d.z * 6 + rand(-2, 2), 3, 2.8, 1.6, rand(0.1, 0.2), 0.3, 0, 2, 0);
  for (const t of targets) {
    if (t.id === e.id || !t.alive || e.sdHits.has(t.id)) continue;
    const c = center(t);
    if (c.distanceTo(c0) > 1.7 * (t.scale || 1) + 0.3) continue;
    e.sdHits.add(t.id);
    let dmg = e.sdBase * 1.3, crit = false;
    if (Math.random() < st.crit + (st.knifeCrit || 0)) { dmg *= st.critMult; crit = true; }
    dmg = hitBonus(st, t, dmg, 1); comboHit(e, e.sdHits);
    dealDamage(t.id, { dmg, kb: [d.x * 14, 9, d.z * 14], burn: st.burn, frz: st.freeze, from: e.id, crit, how: 'knife' });
    const leech = (st.lifesteal || 0) + (st.knifeLeech || 0);
    if (isLocal(e) && leech) heal(e, dmg * leech);
    knifeHitFx(c, K, d, e.swingDir);
    say({ t: 'fx', k: 'knife', o: e.id, h: 1, kk: e.knifeKind, sd: e.swingDir, hp: [c.toArray().map(r2)] });
    if (e === me) { hitmarker(true); dmgNumber(c, dmg, crit, false); sfx.hit(true); fx.shake = Math.min(1, fx.shake + 0.35); }
  }
  if (e.sdT <= 0) {
    e.sdT = 0;
    e.vel.multiplyScalar(0.2); e.vel.y = Math.max(e.vel.y, 2);
    const c1 = center(e);
    fx.streak(e.sdFrom, c1, K.c, 0.32, 0.35);
    fx.burst(c1, K.c, 20, 6, 0.25, 0.4, 0, 2);
    say({ t: 'fx', k: 'kfx', a: e.sdFrom.toArray().map(r2), b: c1.toArray().map(r2), c: K.c });
    e.swingDir = -e.swingDir; e.avatar.swipe(e.swingDir); if (e === me) vm.swipe(e.swingDir);
    fireWaves(e, d, e.sdBase, 60);
  }
}
// ---- knife specials
function bloodDrain(from, e) {
  const to = center(e);
  for (let i = 0; i < 12 * fx.q; i++) {
    const p = from.clone().add(new V3(rand(-0.3, 0.3), rand(-0.3, 0.3), rand(-0.3, 0.3)));
    const vv = to.clone().sub(p).multiplyScalar(rand(1.8, 2.6));
    fx.glow.spawn(p.x, p.y, p.z, vv.x, vv.y + 1, vv.z, 2.6, 0.15, 0.25, rand(0.08, 0.16), 0.45, 0, 0.3, 0);
  }
}
function blinkBehind(e, t, flat) {
  if (!t || !isLocal(e)) return;
  const from = center(e), dest = t.pos.clone().addScaledVector(flat, 1.7);
  const dc = dest.clone(); dc.y += 1;
  const dir = dc.clone().sub(from), dist = dir.length();
  if (world.raycast(from, dir.normalize(), dist)) return; // a wall in the way
  e.pos.copy(dest); e.vel.set(0, 3, 0);
  e.yaw = Math.atan2(t.pos.x - dest.x, t.pos.z - dest.z) + Math.PI; // face them
  fx.streak(from, center(e), '#9b5cff', 0.2, 0.3);
  fx.smokePuff(from, 6, 0.5, 0.8, 0.6, 0.2, 2); fx.burst(from, '#9b5cff', 24, 5, 0.3, 0.5, 0, 2); fx.burst(center(e), '#9b5cff', 24, 5, 0.3, 0.5, 0, 2);
  say({ t: 'fx', k: 'kfx', a: from.toArray().map(r2), b: center(e).toArray().map(r2), c: '#9b5cff' });
  if (e === me) { sfx.airJump(); floatText('an.blink', '#c9a2ff'); }
}
function crystalShards(e, t, dmg, K) {
  const c = center(t), dirs = [], n = K.shards, a0 = rand(0, 6.28), spec = { ...SHARD_WAVE };
  for (let i = 0; i < n; i++) {
    const a = a0 + (i / n) * Math.PI * 2, d = new V3(Math.cos(a), rand(-0.1, 0.25), Math.sin(a)).normalize();
    const W = { owner: e.id, local: true, p: c.clone(), d, kind: e.knifeKind, spec, dmg: dmg * spec.dmg, tilt: rand(-1, 1), st: e.stats };
    addWave(W); W.hit.add(t.id); // shards fly out of the target, not back into it
    dirs.push(d.toArray().map(r2));
  }
  fx.burst(c, '#ffffff', 20, 8, 0.15, 0.3, 4, 2);
  say({ t: 'fx', k: 'kwave', o: e.id, kk: e.knifeKind, sh: 1, p: c.toArray().map(r2), w: dirs });
}
// storm blade: lightning jumps from the target to the next ones nearby
function chainZap(e, first, dmg, n) {
  const pts = [center(first)], done = new Set([e.id, first.id]);
  let from = pts[0];
  for (let k = 0; k < n; k++) {
    let best = null, bd = 9;
    for (const t of targets) { if (done.has(t.id) || !t.alive) continue; const d = center(t).distanceTo(from); if (d < bd) { bd = d; best = t; } }
    if (!best) break;
    done.add(best.id);
    const c = center(best);
    dealDamage(best.id, { dmg, kb: [0, 3, 0], from: e.id, how: 'knife' });
    if (e === me) dmgNumber(c, dmg, false, false);
    pts.push(c); from = c;
  }
  if (pts.length > 1) { fx.zap(pts, '#9fd8ff'); say({ t: 'fx', k: 'zap', pts: pts.map((p) => p.toArray().map(r2)) }); sfx.zap(); }
  else fx.sparks(pts[0], null, '#9fd8ff', 16);
}
// a knife hit: a glowing cut line across the target along the swing, sparks and a flash
function knifeHitFx(c, K, f, sd = 1) {
  fx.sparks(c, null, K.c, 22);
  fx.sparks(c, null, '#ffffff', 8);
  fx.flash(c, K.c, 0.15, 1.1, 0.1);
  fx.light(c, K.c, 8, 0.12, 7);
  if (f) {
    // the cut runs diagonally across the body, in the direction the blade travelled
    const fl = _cf.set(f.x, 0, f.z); if (fl.lengthSq() < 1e-6) fl.set(0, 0, -1); fl.normalize(); const right = _cr.set(-fl.z, 0, fl.x);
    const along = right.clone().multiplyScalar(-sd).applyAxisAngle(fl, sd * 0.55);
    const L = K.heavy || K.wide ? 1.1 : 0.8;
    const back = c.clone().addScaledVector(fl, -0.25);
    fx.streak(back.clone().addScaledVector(along, -L), back.clone().addScaledVector(along, L), K.c, 0.1, 0.22);
    for (let i = 0; i < 10 * fx.q; i++) {
      const p = back.clone().addScaledVector(along, rand(-L, L));
      fx.glow.spawn(p.x, p.y, p.z, along.x * rand(-4, 4) + fl.x * 3, rand(0, 3), along.z * rand(-4, 4) + fl.z * 3, 2.6, 2.6, 2.6, rand(0.04, 0.09), rand(0.15, 0.3), 8, 2, 0);
    }
  }
  if (K.key === 'dragon' || K.key === 'sun') { fx.burst(c, K.key === 'sun' ? '#ffcf4a' : '#ff6a1a', 24, 6, 0.35, 0.5, -4, 2); fx.smokePuff(c, 4, 0.4, 0.6, 0.8, 0.15, 2); }
  else if (K.key === 'frost') fx.burst(c, '#cfefff', 22, 7, 0.2, 0.7, 10, 1.5);
  else if (K.key === 'void' || K.key === 'shadow') fx.burst(c, K.c, 26, 9, 0.3, 0.4, 0, 4);
  else if (K.key === 'plasma') fx.burst(c, '#3ff7ff', 30, 12, 0.25, 0.35, 0, 3);
  else if (K.key === 'thousand' || K.key === 'crystal') fx.burst(c, K.c, 30, 10, 0.2, 0.5, 0, 2);
  else if (K.key === 'blood') { fx.burst(c, '#ff1020', 30, 7, 0.22, 0.55, 12, 1.5); fx.burst(c, '#7a0010', 16, 4, 0.3, 0.6, 10, 1); }
  else if (K.key === 'wind') fx.burst(c, '#e8fff2', 20, 10, 0.2, 0.4, -2, 3);
  else if (K.key === 'hammer' || K.key === 'flash') fx.burst(c, K.c, 26, 11, 0.2, 0.35, 0, 3);
  else if (K.heavy || K.quake) fx.debrisBurst(c, '#8a1a2a', 6, 7, 0.12);
}
const _cf = new V3(), _cr = new V3();
// what everyone sees when someone swings. The blade itself leaves the weapon trail (knifeTrails);
// this adds the knife's own particles in front of you, the scythe's spin arc and the axe's quake.
function knifeVisual(pos, scale, fwd, kind, dir, reach, mine) {
  const K = KNIVES[kind] || KNIVES[0];
  const o = pos.clone(); o.y += 1.2 * (scale || 1);
  const flatF = new V3(fwd.x, 0, fwd.z).normalize(), right = _r.set(-flatF.z, 0, flatF.x);
  if (K.spin) {
    if (!mine) fx.slash(o, flatF, right, reach * 1.05, K.c, 6.1, 0, dir, 0.4);
    fx.ring(pos.clone().add(new V3(0, 0.15, 0)), K.c, 0.5, reach + 1.5, 0.4);
  }
  if (K.wide && !mine) fx.slash(o, fwd, right, reach * 0.95, K.c, 2.6, dir * 0.6, dir, 0.2); // big blades push a gust of air
  const ahead = o.clone().addScaledVector(fwd, reach * 0.7);
  fx.light(ahead, K.c, 4, 0.12, 6);
  if (K.key === 'dragon' || K.key === 'sun') { fx.burst(ahead, K.key === 'sun' ? '#ffb81f' : '#ff6a1a', 22, 5, 0.4, 0.55, -3, 2); fx.burst(ahead, '#ffd27a', 10, 7, 0.2, 0.3, 0, 2); }
  else if (K.key === 'frost') fx.burst(ahead, '#cfefff', 18, 5, 0.18, 0.8, 6, 1.5);
  else if (K.key === 'storm' || K.key === 'hammer') { const a = ahead.clone().addScaledVector(right, -1.2), b = ahead.clone().addScaledVector(right, 1.2); fx.zap([a, ahead, b], '#9fd8ff'); }
  else if (K.key === 'void' || K.key === 'shadow') fx.burst(ahead, K.c, 20, 3, 0.3, 0.5, 0, 0.5);
  else if (K.key === 'chainsaw') fx.burst(ahead, '#ffb02e', 18, 9, 0.12, 0.4, 18, 1);
  else if (K.key === 'plasma') fx.burst(ahead, '#3ff7ff', 18, 6, 0.25, 0.3, 0, 2);
  else if (K.key === 'wind') for (let i = 0; i < 16 * fx.q; i++) fx.glow.spawn(ahead.x + rand(-1, 1), ahead.y + rand(-0.6, 0.6), ahead.z + rand(-1, 1), flatF.x * 10 + rand(-1, 1), rand(-0.5, 1), flatF.z * 10 + rand(-1, 1), 1.6, 2.4, 1.9, rand(0.06, 0.14), 0.35, 0, 1.5, 0);
  if (K.quake) {
    const p = pos.clone().addScaledVector(flatF, 2.2); p.y += 0.1;
    fx.ring(p, K.c, 0.3, 4.8, 0.45); fx.ring(p, '#ffffff', 0.2, 3, 0.3);
    fx.debrisBurst(p, '#3a3a42', 10, 9, 0.18); fx.landDust(p, 1.8);
    fx.burst(p, K.c, 25, 9, 0.3, 0.5, 8, 1.5); fx.light(p, K.c, 14, 0.3, 10);
    fx.shake = Math.max(fx.shake, clamp(1 - camera.position.distanceTo(p) / 25, 0, 1) * 0.55);
  }
}
function onKnifeFx(m) {
  const K = KNIVES[m.kk | 0] || KNIVES[0];
  const o = others.get(m.o);
  if (m.f && o) { o.avatar.swipe(m.sd || 1); sfx.slash(hearVol(o.pos), !!m.h); }
  if (m.hp) for (const a of m.hp) knifeHitFx(new V3().fromArray(a), K, m.f ? new V3().fromArray(m.f) : null, m.sd || 1);
  if (!m.p || !m.f) return; // a dash-slash hit (or an older client)
  const p = new V3().fromArray(m.p), f = new V3().fromArray(m.f), kk = m.kk | 0;
  if (K.dash) { fx.dashBurst(p, f, K.c); return; }
  knifeVisual(p, m.sc || 1, f, kk, m.sd || 1, m.r || 2.8, false);
  if (K.quake) sfx.slam();
}
// someone else's slash waves (they start at that player's blade tip, as you see it)
function onWaveFx(m) {
  const kk = m.kk | 0, K = KNIVES[kk] || KNIVES[0];
  const o = others.get(m.o);
  let p = new V3().fromArray(m.p);
  if (!m.sh && o && o.avatar.knifeTip(_bt)) p = _bt.clone();
  const spec = m.sh ? { ...SHARD_WAVE } : { ...(waveSpec(kk, 1) || SHARD_WAVE) };
  if (m.sz) spec.size = m.sz;
  if (m.sp) spec.speed = m.sp;
  if (m.pc) spec.pierce = 1;
  for (const a of m.w) addWave({ owner: m.o, local: false, p: p.clone(), d: new V3().fromArray(a), kind: kk, spec, dmg: 0, tilt: m.sh ? rand(-1, 1) : (m.sd || 1) * 0.5 });
  if (!m.sh) { waveLaunchFx(p, K, false); sfx.wave(hearVol(p)); }
}
// weapon trails: every blade that is mid-cut leaves a ribbon (yours is drawn in the view-model layer)
const _kb = new V3(), _kt = new V3();
function knifeTrails() {
  const col = (k) => (KNIVES[k | 0] || KNIVES[0]).c;
  if (me.alive && vm.knifeEdge(_kb, _kt)) fx.trailPoint('vm', _kb, _kt, col(me.knifeKind), vm.scene);
  if (me.alive && me.avatar.knifeEdge(_kb, _kt)) fx.trailPoint(me.id, _kb, _kt, col(me.knifeKind));
  for (const b of bots) if (b.alive && b.avatar.knifeEdge(_kb, _kt)) fx.trailPoint(b.id, _kb, _kt, col(b.knifeKind));
  for (const o of others.values()) if (o.alive && o.avatar.knifeEdge(_kb, _kt)) fx.trailPoint(o.id, _kb, _kt, col(o.knifeKind));
}
// ---- slash waves: glowing crescents that leave the blade and cut through the air
const waves = [];
function addWave(W) {
  const K = KNIVES[W.kind] || KNIVES[0];
  W.K = K; W.mesh = fx.crescentMesh(K.c, W.spec.spin ? 4.2 : 2.0); W.t = 0; W.hit = W.hit || new Set();
  W.d = W.d.clone().normalize();
  W.right = new V3(-W.d.z, 0, W.d.x);
  if (W.right.lengthSq() < 1e-4) W.right.set(1, 0, 0);
  W.right.normalize();
  W.up = new V3().crossVectors(W.right, W.d).normalize();
  W.right.applyAxisAngle(W.d, W.tilt || 0); W.up.applyAxisAngle(W.d, W.tilt || 0);
  W.q = arcQuat(W.up, W.right, 0);
  W.mesh.quaternion.copy(W.q);
  W.mesh.scale.setScalar(0.01);
  waves.push(W);
}
const _wa = new V3(), _wb = new V3(), _wc = new V3(), _wq = new THREE.Quaternion(), _wz = new V3(0, 0, 1);
function updateWaves(dt) {
  for (let i = waves.length - 1; i >= 0; i--) {
    const W = waves[i], sp = W.spec, K = W.K;
    W.t += dt;
    let dead = W.t > sp.life;
    // moon glaive: flies out, then turns around and homes back to its owner
    if (sp.ret) {
      const o = entityById(W.owner);
      if (!W.back && W.t > sp.life * 0.38) { W.back = true; W.hit.clear(); }
      if (W.back && o) {
        const to = center(o).sub(W.p), dd = to.length();
        if (dd < 1.2) dead = true;
        W.d.lerp(to.normalize(), 1 - Math.exp(-9 * dt)).normalize();
      }
    }
    const step = sp.speed * dt, h = world.raycast(W.p, W.d, step);
    if (h) { W.p.addScaledVector(W.d, h.t); dead = true; } else W.p.addScaledVector(W.d, step);
    // it grows out of the blade in the first moments, then keeps widening as it flies
    const size = sp.size * (1 + W.t * 0.7) * Math.min(1, 0.15 + W.t * 7);
    if (sp.spin) {
      W.mesh.position.copy(W.p);
      W.mesh.quaternion.copy(W.q).multiply(_wq.setFromAxisAngle(_wz, W.t * 22));
    } else W.mesh.position.copy(W.p).addScaledVector(W.up, -size);
    W.mesh.scale.setScalar(size);
    const fade = (1 - Math.pow(W.t / sp.life, 2)) * (0.85 + Math.random() * 0.15); // a slight shimmer
    W.mesh.traverse((o) => { if (o.material) o.material.opacity = Math.max(0, fade); });
    // trail: particles along the arc and sparks streaming off both tips
    for (let k = 0; k < 3 * fx.q; k++) {
      const s = rand(-0.9, 0.9);
      _wa.copy(W.p).addScaledVector(W.right, s * size).addScaledVector(W.up, -s * s * size * 0.5);
      fx.trail(_wa, K.c, 0.3 * sp.size);
    }
    if (!sp.spin && Math.random() < 0.8 * fx.q) for (const sg of [-1, 1]) {
      _wb.copy(W.p).addScaledVector(W.right, sg * size * 0.97).addScaledVector(W.up, -size * 0.75);
      fx.glow.spawn(_wb.x, _wb.y, _wb.z, -W.d.x * 4 + rand(-1, 1), rand(-1, 1), -W.d.z * 4 + rand(-1, 1), 2.6, 2.6, 2.6, rand(0.05, 0.1) * sp.size, 0.25, 0, 2, 0);
    }
    if (K.key === 'dragon' && Math.random() < 0.7) fx.flames(_wa.clone().add(new V3(0, -1, 0)), 0.6);
    if (K.key === 'frost' && Math.random() < 0.6) fx.glow.spawn(_wa.x, _wa.y, _wa.z, rand(-1, 1), rand(-2, 0), rand(-1, 1), 0.8, 1.8, 3, rand(0.1, 0.22), 0.7, 6, 1, 0);
    if (K.key === 'void' && Math.random() < 0.6) fx.glow.spawn(_wa.x + rand(-2, 2), _wa.y + rand(-1, 1), _wa.z + rand(-2, 2), (W.p.x - _wa.x) * 3, 0, (W.p.z - _wa.z) * 3, 1.6, 0.4, 3, 0.2, 0.3, 0, 0, 0);
    if (K.key === 'wind' && Math.random() < 0.8) fx.glow.spawn(_wa.x, _wa.y, _wa.z, rand(-3, 3), rand(0, 2), rand(-3, 3), 1.4, 2.4, 1.8, rand(0.08, 0.16), 0.4, 0, 2, 0);
    // hits (only the owner's game deals the damage)
    const half = sp.spin ? 1 : 0.9;
    _wb.copy(W.p).addScaledVector(W.right, -half * size); _wc.copy(W.p).addScaledVector(W.right, half * size);
    for (const t of targets) {
      if (t.id === W.owner || !t.alive || W.hit.has(t.id)) continue;
      const c = center(t);
      if (distToSeg(c, _wb, _wc) > 0.7 * (t.scale || 1) + 0.45) continue;
      W.hit.add(t.id);
      knifeHitFx(c, K, W.d, W.tilt > 0 ? 1 : -1);
      if (W.local) {
        let kb;
        if (sp.pull) { const o = entityById(W.owner), op = o ? o.pos : W.p; const d = new V3(op.x - c.x, 0, op.z - c.z).normalize(); kb = [d.x * 18, 5, d.z * 18]; }
        else if (sp.push) kb = [W.d.x * sp.push, sp.lift || 4, W.d.z * sp.push];
        else kb = [W.d.x * 14 * W.st.knifeKb, 4, W.d.z * 14 * W.st.knifeKb];
        dealDamage(t.id, { dmg: W.dmg, kb, burn: (sp.burn || 0) + W.st.burn, frz: Math.max(sp.frz || 0, W.st.freeze), from: W.owner, how: 'knife' });
        if (W.owner === me.id) { hitmarker(false); dmgNumber(c, W.dmg, false, false); sfx.hit(false); }
      }
      if (!sp.pierce) { dead = true; break; }
    }
    if (dead) { fx.burst(W.p, K.c, 22, 7, 0.3, 0.4, 0, 2); fx.flash(W.p, K.c, 0.2, 1.2 * sp.size, 0.12); fx.dropMesh(W.mesh); waves.splice(i, 1); }
  }
}
function distToSeg(p, a, b) {
  const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z;
  const l2 = abx * abx + aby * aby + abz * abz || 1;
  const t = clamp(((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / l2, 0, 1);
  return Math.hypot(p.x - (a.x + abx * t), p.y - (a.y + aby * t), p.z - (a.z + abz * t));
}
// knives that glow, burn, freeze or crackle give off particles while they are out
const _tip = new V3();
function knifeAuras(dt) {
  const list = [];
  if (me.alive && me.knifeOut && vm.knifeTip(_tip)) list.push([_tip.clone(), me.knifeKind, true]);
  for (const b of bots) if (b.alive && b.knifeOut && b.avatar.knifeTip(_tip)) list.push([_tip.clone(), b.knifeKind, false]);
  for (const o of others.values()) if (o.alive && o.knifeOut && o.avatar.knifeTip(_tip)) list.push([_tip.clone(), o.knifeKind | 0, false]);
  for (const [p, kind, near] of list) {
    const K = KNIVES[kind] || KNIVES[0], z = near ? 0.25 : 1; // tiny when it is right in front of your eyes
    const n = Math.random() < dt * 30 * fx.q ? 1 : 0;
    if (!n) continue;
    if (K.key === 'dragon') fx.glow.spawn(p.x, p.y, p.z, rand(-0.2, 0.2) * z, rand(0.6, 1.6) * z, rand(-0.2, 0.2) * z, 3, rand(0.7, 1.3), 0.2, rand(0.1, 0.22) * z, rand(0.25, 0.45), -2 * z, 1, 0);
    else if (K.key === 'frost') fx.glow.spawn(p.x, p.y, p.z, rand(-0.3, 0.3) * z, -0.4 * z, rand(-0.3, 0.3) * z, 0.8, 1.8, 3, rand(0.06, 0.14) * z, rand(0.4, 0.8), 1 * z, 1, 0);
    else if (K.key === 'storm') fx.glow.spawn(p.x, p.y, p.z, rand(-3, 3) * z, rand(-3, 3) * z, rand(-3, 3) * z, 1, 2.2, 3, rand(0.05, 0.12) * z, 0.12, 0, 4, 0);
    else if (K.key === 'void') { const a = rand(0, 6.28), r = 0.6 * z; fx.glow.spawn(p.x + Math.cos(a) * r, p.y + rand(-r, r), p.z + Math.sin(a) * r, -Math.cos(a) * r * 3, 0, -Math.sin(a) * r * 3, 1.6, 0.4, 3, 0.12 * z, 0.3, 0, 0, 0); }
    else if (K.key === 'plasma') fx.glow.spawn(p.x, p.y, p.z, rand(-0.3, 0.3) * z, rand(-0.3, 0.3) * z, rand(-0.3, 0.3) * z, 0.6, 2.6, 3, rand(0.08, 0.18) * z, 0.25, 0, 1, 0);
    else if (K.key === 'thousand') fx.glow.spawn(p.x, p.y, p.z, rand(-0.6, 0.6) * z, rand(0, 0.8) * z, rand(-0.6, 0.6) * z, 3, 1.1, 2.8, rand(0.06, 0.14) * z, 0.5, 0, 1, 0);
    else if (K.key === 'chainsaw') fx.glow.spawn(p.x, p.y, p.z, rand(-2, 2) * z, rand(0, 2) * z, rand(-2, 2) * z, 3, 1.6, 0.3, rand(0.04, 0.09) * z, 0.25, 12 * z, 1, 0);
    else if (Math.random() < 0.15) fx.glow.spawn(p.x, p.y, p.z, 0, 0, 0, 2.4, 2.4, 2.6, 0.25 * z, 0.12, 0, 0, 0); // a little glint
  }
}
function throwGun(e, dir) {
  const st = e.stats;
  if (st.throwN <= 0 || e.guardT > 0 || e.throwCd > 0 || e.gunAway > 0 || e.knifeOut || e.swapT > 0 || !e.alive) return;
  const p = muzzlePos(e);
  const v = dir.clone().multiplyScalar(32).add(new V3(0, 5, 0)).add(e.vel.clone().multiplyScalar(0.5));
  addThrown({ owner: e.id, local: true, p, v, n: st.throwN, st, color: e.color, conf: st.confetti, g: heldKey(e) });
  say({ t: 'fx', k: 'throw', o: e.id, g: heldKey(e), p: p.toArray().map(r2), v: v.toArray().map(r2), c: e.color });
  e.gunAway = 1.3; e.throwCd = st.throwCd;
  sfx.throwSnd();
}
function addThrown(T) {
  const gk = T.g | 0, g = (gk >> 5 === SHOTGUN || gk >> 5 === SNIPER ? makeGunModel(gk >> 5, gk & 31) : makeGun(T.color)).group;
  g.scale.setScalar(1.6);
  g.position.copy(T.p);
  scene.add(g);
  T.mesh = g; T.t = 0; T.spin = new V3(rand(8, 14), rand(-4, 4), rand(-3, 3));
  thrown.push(T);
}
function updateThrown(dt) {
  for (let i = thrown.length - 1; i >= 0; i--) {
    const T = thrown[i];
    T.t += dt;
    T.v.y -= 22 * dt;
    const len = T.v.length() * dt, d = T.v.clone().normalize();
    let det = T.t > 1.6;
    const h = world.raycast(T.p, d, len);
    if (h) { T.p.addScaledVector(d, Math.max(0, h.t - 0.1)); det = true; }
    else T.p.addScaledVector(T.v, dt);
    for (const t of targets) if (t.id !== T.owner && center(t).distanceTo(T.p) < 1.4 * t.scale) det = true;
    T.mesh.position.copy(T.p);
    T.mesh.rotation.x += T.spin.x * dt; T.mesh.rotation.y += T.spin.y * dt; T.mesh.rotation.z += T.spin.z * dt;
    if (Math.random() < 0.8) fx.trail(T.p, T.color, 0.4);
    if (!det) continue;
    scene.remove(T.mesh);
    thrown.splice(i, 1);
    if (!T.local || T.t >= 99) continue;
    const owner = entityById(T.owner);
    explodeAt(T.p, 4.5, 45, T.owner, T.color, 0, 'boom');
    const fake = owner || { id: T.owner, stats: T.st, bulletColor: brighten(T.color) };
    for (let k = 0; k < T.n; k++) makeBullet(fake, T.p, randSphere(), 1, { mini: true, dmgMul: 0.55, sizeMul: 0.8, speedMul: 0.6, lifeMul: 0.7 });
    if (T.conf) { fx.confetti(T.p, 60); say({ t: 'fx', k: 'conf', p: T.p.toArray().map(r2) }); }
  }
}
const _orbPos = [];
function orbDamage(e) {
  if (!e.stats.orbit || !e.alive) return;
  e.avatar.orbWorldPositions(_orbPos);
  const t0 = now();
  for (const op of _orbPos) for (const t of targets) {
    if (t.id === e.id) continue;
    if ((e.orbCd[t.id] || 0) > t0) continue;
    if (center(t).distanceTo(op) < 0.35 + 0.7 * t.scale) {
      e.orbCd[t.id] = t0 + 0.45;
      const dmg = 10 + e.stats.dmg * 0.3;
      const dir = center(t).sub(e.pos).setY(0).normalize();
      dealDamage(t.id, { dmg, kb: [dir.x * 4, 2, dir.z * 4], from: e.id, how: 'orb' });
      fx.sparks(op, null, e.color, 10);
      if (e === me) { hitmarker(false); dmgNumber(op, dmg, false, false); sfx.hit(false); }
    }
  }
}

// timers & status effects for locally controlled entities
function tickEntity(e, dt) {
  if (!e.alive) return;
  const st = e.stats;
  e.fireCd = Math.max(-0.1, e.fireCd - dt);
  e.dashCd = Math.max(0, e.dashCd - dt);
  e.slideCd = Math.max(0, e.slideCd - dt); e.leapCd = Math.max(0, e.leapCd - dt); e.guardCd = Math.max(0, e.guardCd - dt);
  e.guardT = Math.max(0, e.guardT - dt); e.momT = Math.max(0, e.momT - dt);
  if (e.slideT > 0) { e.slideT = Math.max(0, e.slideT - dt); if (!e.onGround) e.momT = Math.max(e.momT, 0.4); else slideFx(e.pos, e.color); }
  e.throwCd = Math.max(0, e.throwCd - dt);
  e.knifeCd = Math.max(0, e.knifeCd - dt);
  e.swapT = Math.max(0, e.swapT - dt);
  tickMechanics(e, dt);
  e.spawnProt = Math.max(0, e.spawnProt - dt);
  if (e.gunAway > 0) { e.gunAway -= dt; if (e.gunAway <= 0) fx.burst(muzzlePos(e), e.color, 15, 4, 0.2, 0.3); }
  if (e.reload > 0) { e.reload -= dt; if (e.reload <= 0) { e.reload = 0; e.ammo = gst(e).mag; e.magShot = 0; if (e === me) sfx.click(); } }
  e.comboT = Math.max(0, e.comboT - dt); e.rushT = Math.max(0, e.rushT - dt); e.swapBuffT = Math.max(0, e.swapBuffT - dt);
  if (st.regen && e.hp < st.maxHp) heal(e, st.regen * dt);
  // 5 seconds without getting hurt (less with some upgrades) -> back to full health
  e.calm = e.burn ? 0 : (e.calm || 0) + dt;
  if (e.calm >= 5 - st.calmFast && e.hp < st.maxHp) { e.hp = st.maxHp; fx.heal(e.pos); if (e === me) sfx.pick(0); }
  if (e.slow) { e.slow.t -= dt; if (e.slow.t <= 0) e.slow = null; else fx.frost(e.pos, e.scale); }
  if (e.burn) {
    e.burn.t -= dt;
    e.hp -= e.burn.dps * dt;
    fx.flames(e.pos, e.scale);
    if (e.hp <= 0) { killEntity(e, e.burn ? e.burn.src : null, 'burn'); return; }
    if (e.burn.t <= 0) e.burn = null;
  }
  if (e.pos.y < world.killY) { killEntity(e, null, 'fell'); return; }
  if (e.sprinting && Math.random() < 0.9 * fx.q) fx.sprintTrail(e.pos, e.color);
  if (e.gliding && Math.random() < 0.5) fx.trail(e.pos.clone().add(new V3(0, 1.8 * e.scale, 0)), '#ffffff', 0.3);
}
function slideFx(p, color) {
  if (Math.random() > 0.8 * fx.q) return;
  fx.smokePuff(p, 1, 0.12, 0.45, 0.6, 0.25, 1);
  fx.glow.spawn(p.x + rand(-0.3, 0.3), p.y + 0.06, p.z + rand(-0.3, 0.3), rand(-1, 1), rand(1, 3), rand(-1, 1), 2.4, 1.5, 0.5, rand(0.05, 0.1), rand(0.15, 0.35), 9, 0, 0, 1);
}
function handleMoveEvents(e, ev) {
  if (ev.jumped) { if (e === me) sfx.jump(); fx.landDust(e.pos, 0.5); }
  if (ev.airJumped) { fx.jumpRing(e.pos, e.color); if (e === me) sfx.airJump(); if (e.stats.jumpBoom) shockwave(e, e.pos.clone(), 5.5, e.stats.jumpBoom, e.color); }
  if (ev.landed) {
    if (e.slamming) {
      e.slamming = false;
      explodeAt(e.pos.clone().add(new V3(0, 0.3, 0)), 4 + 2.5 * e.stats.slam, 30 * e.stats.slam, e.id, e.color, 0, 'boom');
      fx.ring(e.pos.clone().add(new V3(0, 0.15, 0)), e.color, 0.5, 10 + 3 * e.stats.slam, 0.6);
      if (e === me) sfx.slam();
    } else if (ev.landV > 13) {
      fx.landDust(e.pos, Math.min(2, ev.landV / 15));
      if (e === me) { vm.land(ev.landV); sfx.land(Math.min(1, ev.landV / 25)); fx.shake = Math.max(fx.shake, Math.min(0.4, ev.landV / 80)); }
    }
  }
}

// ---------------------------------------------------------------- local player update
const wishVec = new V3();
let recoilKick = 0;
function updateMe(dt) {
  if (!me.alive) {
    me.respawnT -= dt;
    aimToggle = aimHold = false;
    if (me.respawnT <= 0) spawnEntity(me);
    else $('deathTimer').textContent = Math.ceil(me.respawnT);
    return;
  }
  const wantAim = (aiming || aimHold || aimToggle) && me.guardT <= 0 && me.gunAway <= 0 && !me.knifeOut;
  if (wantAim) sprintOn = false;
  aimK += ((wantAim ? 1 : 0) - aimK) * Math.min(1, dt * 14);
  const f = new V3(-Math.sin(me.yaw), 0, -Math.cos(me.yaw)), r = new V3(Math.cos(me.yaw), 0, -Math.sin(me.yaw));
  wishVec.set(0, 0, 0);
  if (keys.KeyW || keys.ArrowUp) wishVec.add(f);
  if (keys.KeyS || keys.ArrowDown) wishVec.sub(f);
  if (keys.KeyD || keys.ArrowRight) wishVec.add(r);
  if (keys.KeyA || keys.ArrowLeft) wishVec.sub(r);
  if (wishVec.lengthSq() > 0) wishVec.normalize();
  if (touch.moveId !== null) {
    const l = Math.hypot(touch.mx, touch.my), m = clamp((l - 0.15) / 0.6, 0, 1);
    if (l > 0.001) wishVec.addScaledVector(f, -touch.my / l * m).addScaledVector(r, touch.mx / l * m);
    if (wishVec.lengthSq() > 1) wishVec.normalize();
  }
  if (me.emote >= 0) {
    me.emoteLeft -= dt;
    if (me.emoteLeft <= 0 || wishVec.lengthSq() > 0.01 || jumpPressed || mouseDown || !me.onGround || me.knifeOut !== me.emoteKnife) me.emote = -1;
  }
  if (tut && tut.duel && tut.duel.phase === 'count') wishVec.set(0, 0, 0); // wait for the countdown
  const ev = physics(me, dt, wishVec.x, wishVec.z, sprintOn, jumpPressed, keys.Space);
  if (me.exhausted) sprintOn = false; // out of stamina: back to walking
  if (aimK > 0.5 && me.onGround) { me.vel.x *= 1 - dt * 4; me.vel.z *= 1 - dt * 4; } // move slower while aiming
  jumpPressed = false;
  handleMoveEvents(me, ev);
  me.still = wishVec.lengthSq() === 0 && me.onGround ? me.still + dt : 0;
  tickEntity(me, dt);
  if (!me.alive) return;
  // shooting
  if (me.knifeOut) { if (mouseDown && (locked || touchMode)) knifeSwipe(me); }
  else if (mouseDown && (locked || touchMode) && me.guardT <= 0 && me.gunAway <= 0 && me.reload <= 0 && me.swapT <= 0) {
    let guard = 0;
    while (me.fireCd <= 0 && guard++ < 3) {
      if (me.ammo <= 0) { startReload(me); sfx.empty(); break; }
      shoot(me, muzzlePos(me), aimDirFromMuzzle());
      me.fireCd += 1 / (gst(me).rate * rateMult(me));
    }
  }
  if (me.ammo <= 0 && me.reload <= 0) startReload(me);
  me.dashFov = Math.max(0, me.dashFov - dt * 2.5);
}

// ---------------------------------------------------------------- bots (run by the host)
let botTimer = 0;
function manageBots(dt) {
  if (DEMO) return; // the demo places its own bots
  botTimer -= dt;
  if (botTimer > 0) return;
  botTimer = 2;
  updateBotDifficulty();
  // The host runs the bots. But if we're in the game and nobody's bots have shown up for a while
  // (the host is idle, in the background, or on an old version), we run them ourselves.
  // Only the lowest-id up-to-date player does this, so there is never a double set.
  const host = inGame && (net.isHost || net.offline);
  let foreign = 0;
  for (const o of others.values()) if (o.bot && !o.id.startsWith('bot-' + me.id + '-')) foreign++;
  noBotsT = !inGame || host || foreign ? 0 : noBotsT + 2;
  const authority = host || (inGame && noBotsT >= 6 && amBotLeader());
  if (!authority) { while (bots.length) removeBot(bots.pop()); return; }
  let humans = 1;
  for (const o of others.values()) if (!o.bot) humans++;
  const want = clamp(9 - humans, 2, 8); // fill the lobby to ~9 fighters, always keep at least 2 bots
  while (bots.length < want) addBot();
  while (bots.length > want) removeBot(bots.pop());
}
let noBotsT = 0;
function amBotLeader() {
  for (const o of others.values()) if (!o.bot && o.fb && o.id < me.id) return false;
  return true;
}
function addBot() {
  const used = new Set(bots.map((x) => x.name));
  const free = BOT_NAMES.filter((n) => !used.has(n));
  const name = free.length ? free[(Math.random() * free.length) | 0] : BOT_NAMES[botSeq % BOT_NAMES.length];
  const b = makeEntity('bot-' + me.id + '-' + botSeq++, name, COLORS[(Math.random() * 8) | 0], true);
  b.strafe = 1; b.think = 0; b.target = null; b.wander = null;
  b.aware = new Map(); b.recentDmg = 0; b.hide = null; b.hideCd = 0; b.dodgeT = 0; b.dodgeCd = 0; b.dodgeDir = new V3(); b.goDir = new V3(); b.safe = null;
  b.outfit = randomOutfit(); b.avatar.setOutfit(b.outfit);
  b.skill = rand(0.2, 0.6); b.react = 0; b.aimOff = new V3(); b.aimGoal = new V3(); // each bot aims a bit differently
  bots.push(b);
  spawnEntity(b);
  b.spawnProt = 2;
}
function removeBot(b) { b.avatar.dispose(); say({ t: 'leave', id: b.id }); }
function los(a, b) {
  const d = b.clone().sub(a), l = d.length();
  return !world.raycast(a, d.divideScalar(l), l - 0.5);
}
// ---- adaptive bots ----
// botD goes 0 -> 1 as the best human gets more upgrades (current life) or kills (whole session).
let botD = 0, topUps = 0;
function updateBotDifficulty() {
  let ups = me.upgrades.length, kills = me.kills;
  for (const o of others.values()) if (!o.bot) { ups = Math.max(ups, o.ups || 0); kills = Math.max(kills, o.kills || 0); }
  topUps = ups;
  botD = clamp(Math.max(ups / 20, kills / 40), 0, 1);
}
const botDmg = () => 0.6 + 0.5 * botD; // bot bullet damage/knockback multiplier: 0.6 easy -> 1.1 hardest
function botCatchUp(b, dt) {
  // a human who runs away with upgrades makes the bots power up too, so they can still fight back
  b.boostT = (b.boostT ?? rand(3, 6)) - dt;
  if (b.boostT > 0 || !b.alive) return;
  b.boostT = rand(4, 8) * (1.2 - botD * 0.6);
  if (b.upgrades.length >= Math.round(topUps * 0.75)) return;
  const c = rollChoices(3, 1 + botD * 0.6);
  b.upgrades.push(c[(Math.random() * c.length) | 0]);
  applyStats(b);
  fx.ring(b.pos.clone().add(new V3(0, 0.1, 0)), b.color, 0.3, 4, 0.6);
}
// bots only fight someone they have seen (inside their view cone), heard shooting nearby, or who hit them
const BOT_FOV = Math.cos((115 / 2) * Math.PI / 180), BOT_SIGHT = 70, BOT_HEAR = 32;
function botSees(b, head, t, d) {
  const c = center(t), dx = c.x - b.pos.x, dz = c.z - b.pos.z, l = Math.hypot(dx, dz) || 1;
  const fx_ = -Math.sin(b.yaw), fz = -Math.cos(b.yaw);
  const dot = (dx * fx_ + dz * fz) / l;
  if (dot < BOT_FOV) return false;
  // sprinting / shooting targets are easier to spot far away, still ones in the edge of vision less so
  const range = BOT_SIGHT * (dot > 0.85 ? 1 : 0.55);
  return d < range && los(head, c);
}
// ---- where a bot can go ----
// the roof (or a lower one) under a point, -Infinity over a gap
const groundAt = (x, y, z, drop = 9) => { const g = world.groundBelow(x, y + 0.7, z, drop + 0.7); return g > world.killY + 1 ? g : -Infinity; };
const _eye = new V3(), _dir = new V3();
// can it walk this way: something to stand on all along, and no wall right in front
function walkable(b, dx, dz, dist) {
  const p = b.pos;
  for (let d = Math.min(0.9, dist); ; d = Math.min(dist, d + 2)) {
    if (groundAt(p.x + dx * d, p.y, p.z + dz * d) === -Infinity) return false;
    if (d >= dist) break;
  }
  return !world.raycast(_eye.set(p.x, p.y + 0.8, p.z), _dir.set(dx, 0, dz), 1.1);
}
const TURNS = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.14];
// the wished direction, or the closest one to it that is safe; null = stay where you are
function safeDir(b, wx, wz, look) {
  for (const a of TURNS) {
    const c = Math.cos(a), q = Math.sin(a) * b.strafe, x = wx * c - wz * q, z = wx * q + wz * c;
    if (walkable(b, x, z, look)) return [x, z, a];
  }
  return null;
}
// would a jump / leap in this direction at this speed come down on a roof?
function canLand(b, dx, dz, sp, up) {
  const T = (2 * up) / (30 * b.stats.grav), p = b.pos;
  for (const k of [0.6, 1, 1.15]) if (groundAt(p.x + dx * sp * T * k, p.y + 1, p.z + dz * sp * T * k, 8) === -Infinity) return false;
  return true;
}
// a spot on this roof the enemy cannot see (behind a hut, a tank, a billboard...), the closest one that does not lead past them
function findCover(b, foe) {
  const R = world.roofAt(b.pos.x, b.pos.z);
  if (!R || Math.abs(R.y - b.pos.y) > 6) return null;
  const eye = new V3(foe.pos.x, foe.pos.y + 1.6, foe.pos.z);
  let best = null, bs = 1e9;
  for (let i = 0; i < 18; i++) {
    const a = rand(0, 6.283), r = rand(1.5, 20), x = clamp(b.pos.x + Math.cos(a) * r, R.x0 + 1.3, R.x1 - 1.3), z = clamp(b.pos.z + Math.sin(a) * r, R.z0 + 1.3, R.z1 - 1.3);
    const d = Math.hypot(x - b.pos.x, z - b.pos.z), fd = Math.hypot(x - foe.pos.x, z - foe.pos.z);
    const score = d + (fd < 7 ? 25 : 0);
    if (score >= bs || world.overlap(x - 0.45, R.y + 0.1, z - 0.45, x + 0.45, R.y + 1.9, z + 0.45)) continue;
    const p = new V3(x, R.y, z);
    if (los(eye, new V3(x, R.y + 1.6, z)) || los(eye, new V3(x, R.y + 0.8, z))) continue;
    best = p; bs = score;
  }
  return best;
}
// is someone aiming at it, or a (slow) bullet about to hit?
function inDanger(b) {
  const c = center(b, _c);
  for (const s of bullets) {
    if (s.owner === b.id || s.stuck) continue;
    const rx = c.x - s.p.x, ry = c.y - s.p.y, rz = c.z - s.p.z, v2 = s.v.lengthSq(), t = (rx * s.v.x + ry * s.v.y + rz * s.v.z) / v2;
    if (t <= 0 || t > 0.5) continue;
    if (Math.hypot(rx - s.v.x * t, ry - s.v.y * t, rz - s.v.z * t) < 1.3 * b.scale + 0.1 * s.size) return 1;
  }
  const f = b.target;
  if (!f || !f.alive || f.knifeOut) return 0;
  const dx = b.pos.x - f.pos.x, dz = b.pos.z - f.pos.z, l = Math.hypot(dx, dz) || 1;
  return (-Math.sin(f.yaw) * dx - Math.cos(f.yaw) * dz) / l > Math.cos(Math.min(0.12, 0.8 / l + 0.02)) ? 0.4 : 0;
}
// jump aside, slide, block or change direction. Better bots do it more often.
function botDodge(b, wx, wz) {
  const danger = inDanger(b);
  if (!danger || Math.random() > danger * (0.25 + b.skill * 0.6 + botD * 0.4)) return;
  const f = b.target, dx = f ? f.pos.x - b.pos.x : -Math.sin(b.yaw), dz = f ? f.pos.z - b.pos.z : -Math.cos(b.yaw), l = Math.hypot(dx, dz) || 1;
  const side = Math.random() < 0.5 ? 1 : -1, go = safeDir(b, (-dz / l) * side, (dx / l) * side, 2.5);
  const hurt = b.hp < b.stats.maxHp * 0.6 || b.recentDmg > b.stats.maxHp * 0.2, x = Math.random();
  b.dodgeCd = rand(0.5, 1.1) * (1.3 - 0.5 * botD);
  if (hurt && f && b.guardCd <= 0 && !b.knifeOut && x < 0.55) { b.yaw = Math.atan2(-dx, -dz); guard(b); return; }
  if (!go) return;
  b.dodgeDir.set(go[0], 0, go[1]); b.strafe = -b.strafe;
  if (x > 0.7 && b.slideCd <= 0 && walkable(b, go[0], go[1], 11)) { b.goDir.copy(b.dodgeDir); slide(b); b.dodgeT = 0.6; }
  else if (x > 0.4 && canLand(b, go[0], go[1], 8.5 * b.stats.move, 12.5 * b.stats.jump)) { b.wantJump = true; b.dodgeT = 0.5; }
  else b.dodgeT = rand(0.25, 0.45);
}
// Someone who jumps, leaps or falls is hard to hit: a bot's shot goes wide by up to this much (metres), more the farther
// and faster they are. Its homing and teleport bullets do not make up for that either (botAir).
const inAir = (t) => !!t && !t.dummy && !t.onGround && !(t.slideT > 0);
const airMiss = (t, dist) => (inAir(t) ? (1.2 + dist * 0.05 + (t.vel ? t.vel.length() : 0) * 0.05) * (1 - 0.3 * botD) : 0);
const botAir = (owner, t) => /^bot-/.test(owner) && inAir(t);
function updateBot(b, dt) {
  botCatchUp(b, dt);
  if (!b.alive) { if (tut) return; b.respawnT -= dt; if (b.respawnT <= 0) spawnEntity(b); return; } // duel bots stay dead
  const head = b.pos.clone().add(new V3(0, 1.5 * b.scale, 0));
  b.think -= dt;
  // ---- being careful: hurt or out of bullets with the enemy watching -> behind cover to heal and reload
  b.recentDmg *= Math.exp(-dt / 3);
  b.hideCd -= dt; b.dodgeCd -= dt; b.dodgeT -= dt;
  const mh = b.stats.maxHp;
  if (b.hide) {
    const H = b.hide;
    H.t -= dt;
    const near = H.foe.alive && H.foe.pos.distanceTo(b.pos) < 5; // found: fight back
    if (H.t <= 0 || !H.foe.alive || near || (H.hurt ? b.hp >= mh * 0.8 : b.reload <= 0 && b.ammo > 0)) { b.hide = null; b.hideCd = H.hurt ? rand(3, 6) : rand(1, 3); if (H.hurt) b.recentDmg = 0; }
  } else if (b.hideCd <= 0 && b.onGround) {
    const hurt = b.hp < mh * 0.4 || b.recentDmg > mh * 0.45, dry = b.reload > 0.6 && !b.knifeOut;
    if (hurt || dry) {
      const la = b.lastAttacker && now() - b.lastAttacker.t < 6 ? entityById(b.lastAttacker.id) : null, foe = la && la.alive ? la : b.target;
      const p = foe && foe.alive && !foe.dummy && foe.pos.distanceTo(b.pos) > 5 ? findCover(b, foe) : null;
      if (p) {
        b.hide = { p, foe, hurt, t: hurt ? 9 : 4, look: 0 };
        if (hurt && b.knifeOut && b.swapT <= 0) toggleKnife(b);
        if (b.ammo < gst(b).mag && b.reload <= 0) startReload(b);
      } else b.hideCd = 0.6;
    }
  }
  if (b.think <= 0) {
    b.think = rand(0.3, 0.6);
    const tn = now();
    for (const [id, exp] of b.aware) if (exp < tn) b.aware.delete(id);
    for (const n of noises) { // heard a gunshot nearby: they know roughly who it was
      if (n.id !== b.id && tn - n.t < 1.2 && n.p.distanceTo(b.pos) < BOT_HEAR) b.aware.set(n.id, Math.max(b.aware.get(n.id) || 0, tn + 5));
    }
    let best = null, bd = BOT_SIGHT;
    for (const t of targets) {
      if (t === b || t.dummy || t.spawnProt > 0 || t.cloaked || (t.flags & 8)) continue;
      const d = t.pos.distanceTo(b.pos);
      if (d >= bd) continue;
      if (botSees(b, head, t, d)) { b.aware.set(t.id, tn + 6); best = t; bd = d; }
      else if (b.aware.has(t.id) && los(head, center(t))) { best = t; bd = d; } // knows about you: turns around
    }
    if (best !== b.target) b.react = rand(0.5, 1.0) * (1.5 - b.skill) * (1 - 0.55 * botD); // reaction time before the first shot
    b.target = best;
    if (best) { // pick a new aim error: worse at range, against moving targets and while moving
      const dist = best.pos.distanceTo(b.pos), tsp = best.vel ? Math.hypot(best.vel.x, best.vel.z) : 0;
      const err = (0.55 + dist * 0.035 + tsp * 0.12 + (b.onGround ? 0 : 0.5)) * Math.max(0.35, 1.5 - b.skill - 0.5 * botD);
      b.aimGoal.copy(randSphere()).multiplyScalar(err * Math.cbrt(Math.random()));
    }
    if (Math.random() < 0.3) b.strafe = -b.strafe;
    if (!best && (!b.wander || b.wander.distanceTo(b.pos) < 2 || Math.random() < 0.05)) {
      const R = world.roofAt(b.pos.x, b.pos.z);
      b.wander = R ? new V3(rand(R.x0 + 2.5, R.x1 - 2.5), R.y, rand(R.z0 + 2.5, R.z1 - 2.5)) : null;
    }
    b.wantJump = b.onGround && !b.hide && Math.random() < 0.1;
    if (b.onGround && walkable(b, 1, 0, 1) && walkable(b, -1, 0, 1) && walkable(b, 0, 1, 1) && walkable(b, 0, -1, 1)) b.safe = b.pos.clone(); // the way back if it gets knocked off
    if (b.hide && b.hide.foe.alive && Math.hypot(b.hide.p.x - b.pos.x, b.hide.p.z - b.pos.z) < 1.2 && los(b.hide.foe.pos.clone().add(new V3(0, 1.6, 0)), head)) { const p = findCover(b, b.hide.foe); if (p) b.hide.p = p; } // seen: another spot
  }
  let wx = 0, wz = 0, sprint = false;
  if (b.hide) {
    const H = b.hide, foe = H.foe, dx = H.p.x - b.pos.x, dz = H.p.z - b.pos.z, d = Math.hypot(dx, dz), dist = foe.pos.distanceTo(b.pos);
    if (d > 0.6) { wx = dx / d; wz = dz / d; sprint = d > 3; if (d > 9 && b.slideCd <= 0 && b.onGround && walkable(b, wx, wz, 9)) { b.goDir.set(wx, 0, wz); slide(b); } }
    const backShot = dist < 40 && b.guardT <= 0 && b.fireCd <= 0 && b.reload <= 0 && b.ammo > 0 && b.gunAway <= 0 && !b.knifeOut && b.swapT <= 0 && Math.random() < 0.03 && los(head, center(foe));
    if (backShot) {
      const c = center(foe);
      b.yaw = Math.atan2(-(c.x - b.pos.x), -(c.z - b.pos.z));
      const m = muzzlePos(b);
      shoot(b, m, jitter(c.add(b.aimOff).addScaledVector(randSphere(), Math.cbrt(Math.random()) * airMiss(foe, dist)).sub(m).normalize(), 0.06));
      b.fireCd = 1 / (gst(b).rate * 0.3) + rand(0.2, 0.5);
    } else b.yaw = angLerp(b.yaw, d > 0.6 ? Math.atan2(-wx, -wz) : Math.atan2(b.pos.x - foe.pos.x, b.pos.z - foe.pos.z), 1 - Math.exp(-6 * dt)); // in cover: watch where they come from
    b.pitch *= 0.9;
  } else if (b.target && b.target.alive) {
    const c = center(b.target);
    const dx = c.x - b.pos.x, dz = c.z - b.pos.z, dist = Math.hypot(dx, dz) || 1;
    b.yaw = angLerp(b.yaw, Math.atan2(-dx, -dz), 1 - Math.exp(-8 * dt));
    b.pitch += (Math.atan2(c.y - head.y, dist) - b.pitch) * (1 - Math.exp(-8 * dt));
    // bots with a knife pull it out up close (or at mid range if it throws slash waves) and put it away when far
    const bws = b.stats.knife > 0 ? waveSpec(b.knifeKind, b.stats.knifeWave) : null;
    if (b.stats.knife > 0 && b.swapT <= 0 && b.react <= 0) {
      const want = dist < (bws ? 12 : 8) ? true : dist > (bws ? 18 : 13) ? false : b.knifeOut;
      if (want !== b.knifeOut) toggleKnife(b);
    }
    // the right gun for the distance: shotgun close, sniper far, rifle between (with some slack so they don't flip-flop)
    if (!b.knifeOut && b.swapT <= 0 && b.gunAway <= 0 && b.reload <= 0) {
      const g = b.gun, want = hasWeapon(b, SHOTGUN) && dist < (g === SHOTGUN ? 17 : 12) ? SHOTGUN : hasWeapon(b, SNIPER) && dist > (g === SNIPER ? 20 : 28) ? SNIPER : RIFLE;
      if (want !== g) selectWeapon(b, want);
    }
    const fk = b.knifeOut ? (bws && dist < 5 ? 0.3 : 1) : b.stats.knife > 0 && dist < 14 ? 1 : dist > 26 ? (b.gun === SNIPER ? 0 : 1) : b.gun === SHOTGUN ? (dist > 6 ? 0.8 : 0) : dist < 10 ? -0.7 : 0;
    wx = (dx / dist) * fk + (-dz / dist) * b.strafe * 0.8;
    wz = (dz / dist) * fk + (dx / dist) * b.strafe * 0.8;
    b.aimOff.lerp(b.aimGoal, 1 - Math.exp(-3 * dt)); // aim drifts instead of snapping
    b.react -= dt;
    if (b.hp < mh * 0.5 && !b.knifeOut && dist < 22) { wx -= (dx / dist) * 0.8; wz -= (dz / dist) * 0.8; } // hurt: keeps its distance
    if (b.react <= 0 && b.guardT <= 0 && b.fireCd <= 0 && b.reload <= 0 && b.ammo > 0 && b.gunAway <= 0 && !b.knifeOut && b.swapT <= 0) {
      const m = muzzlePos(b);
      const tv = b.target.vel || new V3();
      const lead = c.clone().addScaledVector(tv, Math.min(0.5, m.distanceTo(c) / gst(b).speed) * rand(0.2, 0.9)).add(b.aimOff).addScaledVector(randSphere(), Math.cbrt(Math.random()) * airMiss(b.target, dist));
      shoot(b, m, jitter(lead.sub(m).normalize(), 0.02));
      b.fireCd = 1 / (gst(b).rate * rateMult(b) * (0.38 + 0.27 * botD)) + rand(0.05, 0.3) * (1 - botD * 0.6);
      if (inAir(b.target)) b.fireCd *= 1.4; // and it takes more care before the next one
    }
    if (b.stats.throwN > 0 && Math.random() < 0.005) throwGun(b, c.clone().sub(muzzlePos(b)).normalize());
    if (b.knifeOut && b.swapT <= 0 && b.knifeCd <= 0 && (center(b).distanceTo(c) < b.stats.knifeRange + 0.5 || (bws && dist < 15 && Math.random() < 0.04))) {
      knifeSwipe(b);
      b.knifeCd += rand(0.15, 0.6) * (1 - botD * 0.6); // bots swing a bit slower than you can
    }
  } else if (b.wander) {
    const dx = b.wander.x - b.pos.x, dz = b.wander.z - b.pos.z, d = Math.hypot(dx, dz) || 1;
    wx = dx / d; wz = dz / d;
    b.yaw = angLerp(b.yaw, Math.atan2(-wx, -wz), 1 - Math.exp(-5 * dt));
    b.pitch *= 0.95;
  }
  if (b.emote >= 0) {
    b.emoteLeft -= dt;
    if (b.emoteLeft <= 0 || (b.target && b.target.alive) || b.hide) b.emote = -1;
    else { wx = wz = 0; b.pitch *= 0.9; }
  }
  if (tut && tut.duel && tut.duel.phase === 'count') { wx = wz = 0; }
  const wl = Math.hypot(wx, wz);
  if (wl > 1) { wx /= wl; wz /= wl; }
  const waiting = tut && tut.duel && tut.duel.phase === 'count';
  if (!waiting && b.onGround && b.dodgeCd <= 0 && b.emote < 0) { b.dodgeCd = 0.12; botDodge(b, wx, wz); }
  if (b.dodgeT > 0 && !waiting) { wx = b.dodgeDir.x; wz = b.dodgeDir.z; }
  // ---- never off the roof on its own: look ahead, brake, come back when knocked off
  const sp = Math.hypot(b.vel.x, b.vel.z), n = Math.hypot(wx, wz);
  if (b.onGround) {
    if (sp > 1 && groundAt(b.pos.x + b.vel.x * (b.slideT > 0 ? 0.35 : 0.13), b.pos.y, b.pos.z + b.vel.z * (b.slideT > 0 ? 0.35 : 0.13)) === -Infinity) { // sliding toward the edge: brake
      b.slideT = 0; sprint = false; b.wantJump = false; wx = -b.vel.x / sp; wz = -b.vel.z / sp; b.dodgeT = 0;
      if (!walkable(b, wx, wz, 0.9)) wx = wz = 0;
    } else if (n > 0.01) {
      const go = safeDir(b, wx / n, wz / n, 1.2 + 0.16 * 8.5 * b.stats.move * (sprint ? b.stats.sprintMult : 1));
      if (go) { wx = go[0] * n; wz = go[1] * n; if (Math.abs(go[2]) > 1.2) { b.strafe = -b.strafe; b.dodgeT = 0; } } else wx = wz = 0;
    }
    if (b.wantJump) { const v = Math.max(sp, 8.5 * b.stats.move * (sprint ? b.stats.sprintMult : 1)) * (n > 0.01 || sp > 2 ? 1 : 0); const q = n > 0.01 ? n : 1; if (!canLand(b, wx / q, wz / q, v, 12.5 * b.stats.jump)) b.wantJump = false; }
  } else {
    const T = clamp((b.vel.y + Math.sqrt(Math.max(0, b.vel.y * b.vel.y + 120))) / 30, 0.2, 1.2); // where it will come down
    if (groundAt(b.pos.x + b.vel.x * T, b.pos.y, b.pos.z + b.vel.z * T, 14) === -Infinity) {
      const R = b.safe && world.roofAt(b.safe.x, b.safe.z), hx = b.safe ? b.safe.x + (R ? clamp((R.x0 + R.x1) / 2 - b.safe.x, -2.5, 2.5) : 0) : b.pos.x - b.vel.x, hz = b.safe ? b.safe.z + (R ? clamp((R.z0 + R.z1) / 2 - b.safe.z, -2.5, 2.5) : 0) : b.pos.z - b.vel.z;
      const dx = hx - b.pos.x, dz = hz - b.pos.z, d = Math.hypot(dx, dz) || 1;
      wx = dx / d; wz = dz / d; sprint = true; b.momT = 0; b.goDir.set(wx, 0, wz);
      if (b.vel.y < 3 && groundAt(b.pos.x, b.pos.y, b.pos.z, 14) === -Infinity) {
        if (b.jumpsUsed < b.stats.jumps && (!b.safe || b.pos.y > b.safe.y - 1.5)) b.wantJump = true;
        else if (b.leapCd <= 0) leap(b);
        else if (b.jumpsUsed < b.stats.jumps) b.wantJump = true;
        else if (b.stats.dash > 0 && b.dashCd <= 0) dash(b);
      }
    }
  }
  b.goDir.set(wx, 0, wz);
  const ev = physics(b, dt, wx, wz, sprint, b.wantJump, !b.onGround && b.vel.y < -4);
  b.wantJump = false;
  handleMoveEvents(b, ev);
  b.still = wl < 0.01 ? b.still + dt : 0;
  tickEntity(b, dt);
  if (b.alive && b.ammo <= 0) startReload(b);
}

// ---------------------------------------------------------------- networking
function stateMsg(e) {
  let f = 0;
  if (e.burn) f |= 1;
  if (e.slow) f |= 2;
  if (e.gliding) f |= 4;
  if (e.cloaked) f |= 8;
  if (e.slideT > 0) f |= 16;
  if (e.guardT > 0) f |= 32;
  return {
    t: 's', q: (e.seq = (e.seq || 0) + 1), id: e.id, n: e.name, c: e.color, b: e.isBot ? 1 : 0, p: e.pos.toArray().map(r2), v: e.vel.toArray().map(r2),
    ya: r2(e.yaw), pi: r2(e.pitch), hp: Math.ceil(e.hp), mh: e.stats.maxHp, al: e.alive ? 1 : 0, sp: e.sprinting ? 1 : 0,
    sc: r2(e.scale), k: e.kills, d: e.deaths, u: e.upgrades.length, g: e.glow || e.color, f, o: e.stats.orbit, gl: (e.look || 0) | (heldKey(e) << 16), bl: e.bodyLook || 0,
    ga: e.gunAway > 0 ? 1 : 0, ko: e.knifeOut ? 1 : 0, kk: e.knifeKind || 0, cs: e.outfit, fb: e.isBot ? 0 : 1, og: e.onGround ? 1 : 0, sh: e.spawnProt > 0 ? 1 : 0,
    em: e.emote >= 0 ? e.emote + 1 : 0,
  };
}
setInterval(() => {
  if (!inGame) return;
  say(stateMsg(me));
  for (const b of bots) say(stateMsg(b));
}, 33);

function onState(m) {
  if (m.id === me.id || botById(m.id)) return;
  let o = others.get(m.id);
  if (!o) {
    o = {
      id: m.id, name: m.n, color: m.c, bot: !!m.b, avatar: new Avatar(scene, m.c, m.n, false),
      pos: new V3().fromArray(m.p), tpos: new V3().fromArray(m.p), vel: new V3(), yaw: m.ya, pitch: m.pi,
      alive: false, scale: 1, kills: 0, deaths: 0, ups: 0, hp: 100, maxHp: 100, lastSeen: now(), orbit: 0, speed: 0,
    };
    others.set(m.id, o);
    if (!m.b) addKillfeed({ join: true, n: m.n, c: m.c });
  }
  if (m.q && o.seq && m.q <= o.seq && o.seq - m.q < 500) return; // late packet on the unordered channel
  o.seq = m.q;
  o.lastSeen = now(); o.rxT = now();
  o.tpos.fromArray(m.p);
  if (m.v) o.vel.fromArray(m.v);
  o.tyaw = m.ya; o.tpitch = m.pi;
  o.hp = m.hp; o.maxHp = m.mh; o.kills = m.k; o.deaths = m.d; o.ups = m.u; o.sprint = m.sp; o.flags = m.f;
  o.fb = m.fb; o.gunAway = m.ga; o.knifeOut = !!m.ko; o.knifeKind = m.kk || 0; o.onGround = m.og; o.spawnProt = m.sh ? 1 : 0; o.bot = !!m.b;
  if (m.c !== o.color) { o.color = m.c; o.avatar.setColor(m.c); }
  if (m.g !== o.glow) { o.glow = m.g; o.avatar.setGlow(m.g); }
  if (m.sc !== o.scale) { o.scale = m.sc; o.avatar.setScale(m.sc); }
  if (m.o !== o.orbit) { o.orbit = m.o; o.avatar.setOrbs(m.o); }
  const gl = m.gl | 0, gk = (gl >> 16) & 127; o.gunKey = gk >> 5 > SNIPER ? 0 : gk; o.gun = o.gunKey >> 5;
  if ((gl & 0xffff) !== o.look) { o.look = gl & 0xffff; o.avatar.setLook(o.look); }
  if (m.cs !== o.cs) { o.cs = m.cs; o.avatar.setOutfit(m.cs); }
  if ((m.bl || 0) !== o.bodyLook) { o.bodyLook = m.bl || 0; o.avatar.setBodyLook(o.bodyLook); }
  o.name = m.n;
  o.avatar.setEmote((m.em | 0) - 1);
  if (m.b) o.avatar.setInfo(tr('sb.bot', { name: m.n }), m.hp, m.mh); else o.avatar.setInfo(shownName(m.n), m.hp, m.mh, m.u ? '★' + m.u : '');
  if (m.al && !o.alive && !(o.deadAt && now() - o.deadAt < 1)) {
    o.alive = true; o.pos.copy(o.tpos); o.avatar.setVisible(true); fx.spawnBeam(o.pos, o.color);
  } else if (!m.al && o.alive) { o.alive = false; o.avatar.setVisible(false); }
}
function removeOther(id) {
  const o = others.get(id);
  if (!o) return;
  o.avatar.dispose();
  others.delete(id);
  if (!o.bot) addKillfeed({ left: true, n: o.name, c: o.color });
}
function onFx(m) {
  const p = m.p ? new V3().fromArray(m.p) : null;
  switch (m.k) {
    case 'boom': explodeVisual(p, m.r, m.c); break;
    case 'zap': fx.zap(m.pts.map((a) => new V3().fromArray(a)), '#9fd8ff'); sfx.zap(); break;
    case 'hole': createHole(p, m.s, m.o, false); break;
    case 'conf': fx.confetti(p, 30); break;
    case 'dash': fx.dashBurst(p, new V3().fromArray(m.d), m.c); break;
    case 'knife': onKnifeFx(m); break;
    case 'kwave': onWaveFx(m); break;
    case 'kfx': { const a = new V3().fromArray(m.a), b = new V3().fromArray(m.b); fx.streak(a, b, m.c, 0.32, 0.35); fx.burst(a, m.c, 18, 5, 0.25, 0.4, 0, 2); fx.burst(b, m.c, 18, 5, 0.25, 0.4, 0, 2); if (hearVol(b) > 0.3) sfx.dash(); break; }
    case 'revive': reviveFx(p); break;
    case 'block': blockFx(p, null); break;
    case 'pulse': fx.ring(p, m.c, 0.4, m.r, 0.35); fx.burst(p, m.c, 24, 9, 0.3, 0.35, 0, 3); break;
    case 'mine': addMineMesh(m.id, p, m.c); break;
    case 'mineX': removeMine(m.id); break;
    case 'fire': addFirePatch(p, m.o, 0, false); break;
    case 'tele': strikeTele(p); break;
    case 'throw': addThrown({ owner: m.o, local: false, p, v: new V3().fromArray(m.v), color: m.c, g: m.g }); break;
  }
}
function explodeVisual(p, r, c) {
  fx.explosion(p, r, c);
  sfx.boom(hearVol(p), r);
  fx.shake = Math.max(fx.shake, clamp(1 - camera.position.distanceTo(p) / (r * 8 + 10), 0, 1) * 0.9);
}
function onMessage(m) {
  if (!m || !m.t || leftMatch || tut) return;
  switch (m.t) {
    case 's': onState(m); break;
    case 'shot': if (m.o !== me.id && !botById(m.o)) onShot(m); break;
    case 'hit': {
      if (m.to === me.id) receiveHit(me, m);
      else { const b = botById(m.to); if (b) receiveHit(b, m); }
      break;
    }
    case 'death': if (m.id !== me.id && !botById(m.id)) onDeath(m); break;
    case 'fx': onFx(m); break;
    case 'leave': removeOther(m.id); break;
    case 'chat': {
      const e = entityById(m.id);
      if (!e || e === me || botById(m.id) || typeof m.x !== 'string') break;
      const said = safeChat(m.x.replace(/\s+/g, ' ').trim().slice(0, 80));
      if (typeof m.b === 'string' && /^[kd][0-7]$/.test(m.b)) showChat(e, () => tr('bot.' + m.b)); // a bot: its line in this player's language
      else if (said) showChat(e, () => said);
      break;
    }
  }
}
let netState = 'connecting', netText = ['net.connecting'];
function onNetStatus(s, key, params) {
  if (tut) { tut.net = [s, [key, params]]; return; } // the tutorial shows its own line
  netState = s; netText = [key, params]; botTimer = 0;
}

// trail and effect of an outfit: fewer particles far away and on low graphics
function styleFx(av, dt, pos, speed, first = false) {
  const d = camera.position.distanceTo(pos);
  if (d > 70) return;
  if (first) { if (av.trail) { const a = av.aura; av.aura = null; av.emitStyle(fx, dt, pos, speed, fx.q); av.aura = a; } return; } // your own effect would fly in your face: others see it
  av.emitStyle(fx, dt, pos, speed, fx.q * clamp(1.25 - d / 70, 0.2, 1));
}
// ---------------------------------------------------------------- remote avatars
function updateOthers(dt) {
  const t = now();
  for (const o of [...others.values()]) {
    if (t - o.lastSeen > 4) { removeOther(o.id); continue; }
    const k = 1 - Math.exp(-20 * dt);
    const prev = o.pos.clone();
    // predict where they are now from their last known velocity
    const ahead = Math.min(0.2, t - (o.rxT || t) + 0.03);
    const target = o.tpos.clone();
    target.x += o.vel.x * ahead; target.z += o.vel.z * ahead;
    if (!o.onGround) target.y += o.vel.y * ahead;
    if (o.pos.distanceTo(target) > 10) o.pos.copy(target); else o.pos.lerp(target, k);
    o.yaw = angLerp(o.yaw, o.tyaw ?? o.yaw, k);
    o.pitch += ((o.tpitch ?? 0) - o.pitch) * k;
    const sp = Math.hypot(o.pos.x - prev.x, o.pos.z - prev.z) / Math.max(dt, 1e-3);
    o.speed += (sp - o.speed) * Math.min(1, dt * 10);
    if (!o.alive) continue;
    o.avatar.update(dt, { pos: o.pos, yaw: o.yaw, pitch: o.pitch, speed: o.speed, onGround: !!o.onGround, sprint: !!o.sprint, gunAway: !!o.gunAway, shield: !!o.spawnProt, knifeOut: !!o.knifeOut, kind: o.knifeKind | 0, swap: 0.4, gun: o.gunKey | 0, slide: !!(o.flags & 16), guard: !!(o.flags & 32) });
    const cl = !!(o.flags & 8); o.avatar.inner.visible = !cl; o.avatar.label.visible = !cl;
    if (cl) continue;
    styleFx(o.avatar, dt, o.pos, o.speed);
    if (o.flags & 1) fx.flames(o.pos, o.scale);
    if (o.flags & 2) fx.frost(o.pos, o.scale);
    if ((o.flags & 16) && o.onGround) slideFx(o.pos, o.color);
    if (o.sprint && Math.random() < 0.9 * fx.q) fx.sprintTrail(o.pos, o.color);
  }
}

// ---------------------------------------------------------------- camera
let headBob = 0, fovCur = 75, camT = 0, slideK = 0;
const camTmp = new V3();
function updateCamera(dt) {
  camT += dt;
  if (!inGame) {
    const a = camT * 0.05;
    camera.position.set(Math.cos(a) * 150, 175 + Math.sin(camT * 0.2) * 8, Math.sin(a) * 150);
    camera.lookAt(0, 140, 0);
    return;
  }
  if (!me.alive) {
    const a = camT * 0.3;
    const dp = deathPos || me.pos;
    camera.position.lerp(camTmp.set(dp.x + Math.cos(a) * 12, Math.max(dp.y, world.killY) + 10, dp.z + Math.sin(a) * 12), 1 - Math.exp(-2 * dt));
    camera.lookAt(dp.x, Math.max(dp.y, world.killY), dp.z);
    return;
  }
  if (me.emote >= 0) { // emote: third-person camera in front of you, mouse orbits it
    emoteCam.d += (4.4 - emoteCam.d) * (1 - Math.exp(-3 * dt));
    const a = me.yaw + emoteCam.yaw, sc = me.scale;
    const tgt = camTmp.set(me.pos.x, me.pos.y + 1.25 * sc, me.pos.z);
    const dir = new V3(-Math.sin(a), 0.3, -Math.cos(a)).normalize();
    const want = emoteCam.d * Math.max(1, sc);
    const hit = world.raycast(tgt, dir, want + 0.3);
    camera.position.copy(tgt).addScaledVector(dir, hit ? Math.max(0.8, hit.t - 0.3) : want);
    camera.lookAt(tgt);
    if (Math.abs(camera.fov - 70) > 0.01) { fovCur = camera.fov = 70; camera.updateProjectionMatrix(); }
    return;
  }
  const s = me.scale;
  // first person: eyes at head height, small walk bob
  slideK += ((me.slideT > 0 ? 1 : 0) - slideK) * (1 - Math.exp(-14 * dt)); // eyes go down in a slide
  const k = me.onGround ? Math.min(1, me.moveSpeed / 8) * (1 - slideK) : 0;
  headBob += dt * Math.min(me.moveSpeed, 30) * 1.15;
  camera.position.set(me.pos.x, me.pos.y + (1.68 - 0.75 * slideK) * s + Math.abs(Math.cos(headBob)) * 0.05 * k - vm.dip * 0.6, me.pos.z);
  recoilKick = Math.max(0, recoilKick - dt * 5);
  camera.rotation.set(me.pitch + recoilKick * 0.02, me.yaw, Math.sin(headBob * 0.5) * 0.004 * k + slideK * 0.05);
  const sh = fx.shake * fx.shake;
  if (sh > 0) {
    camera.position.x += (Math.random() - 0.5) * sh * 0.6;
    camera.position.y += (Math.random() - 0.5) * sh * 0.6;
    camera.rotation.z += (Math.random() - 0.5) * sh * 0.05;
  }
  const fovT = (75 + (me.sprinting ? 13 : 0) + 15 * slideK + me.dashFov * 12 + (me.slamming ? 10 : 0)) * (1 - (me.gun === SNIPER ? 0.8 : me.gun === SHOTGUN ? 0.3 : 0.55) * aimK);
  fovCur += (fovT - fovCur) * (1 - Math.exp(-8 * dt));
  if (Math.abs(camera.fov - fovCur) > 0.01) { camera.fov = fovCur; camera.updateProjectionMatrix(); }
}

// ---------------------------------------------------------------- HUD
const hudCache = {};
function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $(id).textContent = v; } }
// a translated text, written again only when one of its values changed
function setKey(id, key, a, b, c, params) { const k = key + a + '|' + b + '|' + c; if (hudCache[id] !== k) { hudCache[id] = k; $(id).textContent = tr(key, params()); } }
function setStyle(el, prop, v) { const k = el.id + prop; if (hudCache[k] !== v) { hudCache[k] = v; el.style.setProperty(prop, v); } }
let speedFx = 0;
function updateHUD(dt) {
  const st = me.stats;
  if (touchMode) {
    $('tRun').classList.toggle('on', sprintOn);
    $('tAim').classList.toggle('on', aiming);
    $('tQ').classList.toggle('hidden', !(st.throwN > 0));
    $('tE').classList.toggle('hidden', !(st.dash > 0));
    $('tC').classList.toggle('cool', me.onGround && me.slideCd > 0);
    $('tV').classList.toggle('cool', me.leapCd > 0);
    $('tB').classList.toggle('cool', me.guardCd > 0 && me.guardT <= 0);
    $('tB').classList.toggle('on', me.guardT > 0);
    $('tK').classList.toggle('hidden', !(st.knife > 0));
    $('tK').classList.toggle('cool', me.swapT > 0);
    $('tK').classList.toggle('on', me.knifeOut);
    $('tG').classList.toggle('hidden', !(st.shotgun > 0 || st.sniper > 0));
    $('tG').classList.toggle('cool', me.swapT > 0);
  }
  setStyle($('hpFill'), 'width', (clamp(me.hp / st.maxHp, 0, 1) * 100).toFixed(1) + '%');
  const hpNow = Math.ceil(Math.max(0, me.hp)), shNow = st.shield ? Math.ceil(me.shieldHp) : -1;
  setKey('hpText', shNow < 0 ? 'hud.hp' : 'hud.hpShield', hpNow, st.maxHp, shNow, () => ({ hp: hpNow, max: st.maxHp, sh: shNow }));
  $('cloakTag').classList.toggle('hidden', !(me.cloaked && me.alive));
  setStyle($('stFill'), 'width', (clamp(me.stamina / st.stam, 0, 1) * 100).toFixed(1) + '%');
  $('stBar').classList.toggle('exhausted', me.exhausted);
  setText('ammoNum', me.knifeOut ? '' : me.reload > 0 ? '··' : String(me.ammo));
  const gs = gst(me);
  setText('ammoMax', me.knifeOut ? upper(tn((KNIVES[me.knifeKind] || KNIVES[0]).n)) : '/ ' + (gs.mag > 900 ? '∞' : gs.mag));
  drawWeapons();
  setStyle($('reloadFill'), 'width', me.reload > 0 ? ((1 - me.reload / gs.reload) * 100).toFixed(1) + '%' : '0%');
  // abilities
  const ab = [
    ['C', 'boot', me.slideCd / (SLIDE_T * Math.sqrt(st.slide) + SLIDE_CD * st.slideCd), tr('hud.slide')],
    ['V', 'spring', me.leapCd / (LEAP_CD * st.leapCd), tr('hud.leap')],
    ['G', 'shield', me.guardT > 0 ? 0 : me.guardCd / (GUARD_CD * st.guardCd), tr('hud.block')],
  ];
  if (st.throwN > 0) ab.push(['Q', 'gun', me.throwCd / st.throwCd, tr('hud.throw', { n: st.throwN })]);
  if (st.dash > 0) ab.push(['E', 'rocket', me.dashCd / (2.4 / (1 + (st.dash - 1) * 0.6)), tr('hud.dash')]);
  if (st.slam > 0) ab.push(['C', 'boom', 0, tr('hud.slam')]);
  if (st.knife > 0) ab.push(['F', me.knifeOut ? 'gun' : 'knife', me.swapT > 0 ? me.swapT / (0.5 * st.knifeSwap) : me.knifeOut ? me.knifeCd / st.knifeCd : 0, tr(me.knifeOut ? 'hud.gun' : 'hud.knife')]);
  if (st.glide > 0) ab.push(['␣', 'feather', 0, tr('hud.glide')]);
  const abKey = ab.map((a) => a[0] + a[1] + a[3]).join('');
  if (hudCache.abKey !== abKey) {
    hudCache.abKey = abKey;
    $('abilities').innerHTML = ab.map((a) => `<div class="ab" data-k="${a[0]}"><img src="${iconURL(a[1], 'r', 64)}"><span>${a[0]}</span><div class="cd"></div><em>${a[3]}</em></div>`).join('');
  }
  ab.forEach((a, i) => { const el = $('abilities').children[i]; if (el) el.querySelector('.cd').style.height = (clamp(a[2], 0, 1) * 100).toFixed(0) + '%'; });
  // crosshair
  const gap = 7 + gs.spread * 260 + recoilKick * 10 + (me.sprinting ? 6 : 0) + (me.gun === SNIPER ? 13 * st.snSteady : 0) + (me.gun === SHOTGUN ? 4 : Math.min(14, (st.pellets - 1) * 1.5));
  setStyle($('crosshair'), '--gap', gap.toFixed(1) + 'px');
  setStyle($('crosshair'), 'opacity', aimK > 0.6 || me.emote >= 0 ? '0' : '1');
  $('scope').classList.toggle('on', aimK > 0.6);
  $('scope').classList.toggle('sniper', me.gun === SNIPER);
  setStyle($('crosshair'), 'display', me.alive ? 'block' : 'none');
  // net status
  let players = 1;
  for (const o of others.values()) if (!o.bot) players++;
  setKey('netText', netText[0], netText[1]?.n, 0, 0, () => netText[1]);
  setKey('netCount', bots.length || [...others.values()].some((o) => o.bot) ? 'hud.playersBots' : 'hud.players', players, 0, 0, () => ({ n: players }));
  $('netDot').className = 'dot ' + netState;
  setKey('kd', 'hud.kd', me.kills, me.deaths, 0, () => ({ k: me.kills, d: me.deaths }));
  // post fx
  damageFlash = Math.max(0, damageFlash - dt * 1.6);
  speedFx += (((me.sprinting || me.slideT > 0) && me.alive ? 1 : 0) + me.dashFov - speedFx) * (1 - Math.exp(-6 * dt));
  finalPass.uniforms.uSpeed.value = clamp(speedFx, 0, 1.3);
  finalPass.uniforms.uDamage.value = damageFlash;
  finalPass.uniforms.uLow.value = me.alive && me.hp < st.maxHp * 0.3 ? 1 : 0;
  finalPass.uniforms.uCA.value = 0.0015 + damageFlash * 0.012;
  // damage direction
  dmgDirT -= dt;
  $('dmgDir').style.opacity = Math.max(0, dmgDirT).toFixed(2);
}
// the weapons you have, in the corner (click-free: number keys, mouse wheel or X; on phones the gun button)
function drawWeapons() {
  const l = weapons(me), now0 = weaponNow(me);
  const key = l.map((w) => w + ':' + (w === KNIFE_SLOT ? me.knifeKind : me.gunKinds[w])).join() + '|' + now0;
  if (hudCache.weapons !== key) {
    hudCache.weapons = key;
    $('weapons').innerHTML = l.length < 2 ? '' : l.map((w) => {
      const K = w === KNIFE_SLOT ? KNIVES[me.knifeKind] || KNIVES[0] : gunInfo(w, me.gunKinds[w]);
      return `<div class="wp${w === now0 ? ' on' : ''}" style="--wc:${K.c}"><kbd>${w + 1}</kbd>${SVG[['gun', 'shotgun', 'sniper', 'knife'][w]]}<span>${esc(tn(K.n))}</span></div>`;
    }).join('');
    if (touchMode) $('tG').innerHTML = SVG[['gun', 'shotgun', 'sniper'][me.gun]];
  }
}
let dmgDirT = 0;
function showDamageDir(src) {
  const dx = src.x - me.pos.x, dz = src.z - me.pos.z;
  const ang = Math.atan2(-dx, -dz) - me.yaw;
  $('dmgDir').style.transform = `translate(-50%,-50%) rotate(${-ang}rad)`;
  dmgDirT = 1;
}
let hmT = null;
function hitmarker(big) {
  const h = $('hitmarker');
  h.className = big ? 'show big' : 'show';
  clearTimeout(hmT);
  hmT = setTimeout(() => (h.className = ''), 120);
}
const dmgPool = [];
const dmgActive = [];
function dmgNumber(p, v, crit, head) {
  const el = dmgPool.pop() || Object.assign(document.createElement('div'), { className: 'dmg' });
  el.textContent = Math.round(v);
  el.className = 'dmg' + (crit ? ' crit' : '') + (head ? ' head' : '');
  $('dmgLayer').appendChild(el);
  dmgActive.push({ el, p: p.clone().add(new V3(rand(-0.4, 0.4), 0.3, rand(-0.4, 0.4))), t: 0 });
}
function updateDmgNumbers(dt) {
  const v = new V3();
  for (let i = dmgActive.length - 1; i >= 0; i--) {
    const d = dmgActive[i];
    d.t += dt; d.p.y += dt * 1.6;
    if (d.t > 0.9) { d.el.remove(); dmgPool.push(d.el); dmgActive.splice(i, 1); continue; }
    v.copy(d.p).project(camera);
    if (v.z > 1) { d.el.style.opacity = 0; continue; }
    d.el.style.transform = `translate(${(v.x * 0.5 + 0.5) * innerWidth}px,${(-v.y * 0.5 + 0.5) * innerHeight}px) translate(-50%,-50%) scale(${1 + Math.max(0, 0.25 - d.t) * 3})`;
    d.el.style.opacity = 1 - Math.max(0, d.t - 0.5) * 2.5;
  }
}
const SVG = {
  gun: '<svg viewBox="0 0 100 100"><path d="M8 32h80v14H46l-6 8-6 28H16l8-36H8z" fill="currentColor"/></svg>',
  head: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="30" fill="none" stroke="currentColor" stroke-width="9"/><path d="M50 6v24M50 70v24M6 50h24M70 50h24" stroke="currentColor" stroke-width="9"/><circle cx="50" cy="50" r="7" fill="currentColor"/></svg>',
  fell: '<svg viewBox="0 0 100 100"><path d="M40 8h20v50h20L50 94 20 58h20z" fill="currentColor"/></svg>',
  boom: '<svg viewBox="0 0 100 100"><path d="M50 4l9 25 24-12-10 24 25 9-25 9 10 24-24-12-9 25-9-25-24 12 10-24-25-9 25-9-10-24 24 12z" fill="currentColor"/></svg>',
  burn: '<svg viewBox="0 0 100 100"><path d="M50 94C18 92 14 58 32 40c0 12 8 16 10 10-6-20 8-32 16-44 2 20 28 34 26 58-2 18-16 30-34 30z" fill="currentColor"/></svg>',
  zap: '<svg viewBox="0 0 100 100"><path d="M58 4 22 56h24l-8 40 40-56H54l10-36z" fill="currentColor"/></svg>',
};
SVG.knife = '<svg viewBox="0 0 100 100"><path d="M18 82 70 22q14-12 18-8-2 16-12 26L30 90z" fill="currentColor"/><path d="M10 76l16 16-6 6-16-16z" fill="currentColor"/></svg>';
SVG.shotgun = '<svg viewBox="0 0 100 100"><path d="M4 44h62v7H4zM4 53h62v7H4z" fill="currentColor"/><path d="M58 42h18l20 16v18l-24-14H58z" fill="currentColor"/><path d="M28 60h24v8H28z" fill="currentColor"/></svg>';
SVG.sniper = '<svg viewBox="0 0 100 100"><path d="M2 50h58v5H2z" fill="currentColor"/><path d="M46 46h26l24 8v18l-24-10H46z" fill="currentColor"/><rect x="42" y="32" width="32" height="8" rx="3" fill="currentColor"/><path d="M50 40h4v6h-4zM63 40h4v6h-4zM22 55l-6 18h4l6-18z" fill="currentColor"/></svg>';
SVG.shot = SVG.gun; SVG.orb = SVG.zap; SVG.thorns = SVG.boom;
function addKillfeed(m) {
  const el = document.createElement('div');
  el.className = 'kf';
  el.redraw = () => writeKillfeed(el, m);
  el.redraw();
  $('killfeed').prepend(el);
  setTimeout(() => el.classList.add('fade'), 5000);
  setTimeout(() => el.remove(), 5600);
  while ($('killfeed').children.length > 7) $('killfeed').lastChild.remove();
}
function writeKillfeed(el, m) {
  const who = `<b style="color:${esc(m.c)}"><bdi>${esc(shownName(m.n))}</bdi></b>`;
  if (m.join) el.innerHTML = `${who} <span class="sys">${tr('kf.join')}</span>`;
  else if (m.left) el.innerHTML = `${who} <span class="sys">${tr('kf.left')}</span>`;
  else if (m.killer) {
    const ic = m.how === 'fell' ? SVG.fell : SVG[m.how] || SVG.gun;
    el.innerHTML = `<b style="color:${esc(m.kc || '#fff')}"><bdi>${esc(shownName(m.kn))}</bdi></b> <i class="ic${m.how === 'head' ? ' hs' : ''}">${ic}</i> ${who}`;
    if (m.killer === me.id || m.id === me.id) el.classList.add('mine');
  } else el.innerHTML = `${who} <i class="ic">${m.how === 'burn' ? SVG.burn : SVG.fell}</i> <span class="sys">${tr(m.how === 'burn' ? 'kf.burn' : 'kf.fell')}</span>`;
}
let annT = null;
// text: a function, so it can be written again when the language changes while it is on the screen
function announce(text, color) {
  const a = $('announce');
  a.redraw = () => { a.textContent = text(); };
  a.redraw(); a.style.color = color;
  a.classList.remove('show'); void a.offsetWidth; a.classList.add('show');
  clearTimeout(annT); annT = setTimeout(() => a.classList.remove('show'), 1800);
}
let deathPos = null;
let deathShown = null; // [message, lost upgrades] of the screen that is up
function showDeath(msg, lost) {
  deathPos = new V3().fromArray(msg.p);
  deathShown = [msg, lost];
  $('death').classList.remove('still');
  drawDeath();
  $('death').classList.remove('hidden');
}
function drawDeath() {
  if (!deathShown || me.alive) return;
  const [msg, lost] = deathShown;
  const by = msg.killer
    ? th(['fell', 'head', 'knife', 'shotgun', 'sniper'].includes(msg.how) ? 'death.' + msg.how : 'death.by', { name: { html: `<b style="color:${esc(msg.kc)}"><bdi>${esc(shownName(msg.kn))}</bdi></b>` } })
    : th(msg.how === 'burn' ? 'death.burned' : 'death.fellOff');
  const icons = lost.slice(0, 18).map((id) => `<img src="${iconURL(UPGRADES[id].icon, UPGRADES[id].rarity, 64)}">`).join('');
  $('death').innerHTML = `<h1 data-iu-i18n="death.title">${th('death.title')}</h1><div class="by">${by}</div><div class="lost">${lost.length ? `<span>${th('death.lost', { n: lost.length })}</span><div class="icons">${icons}</div>` : ''}</div><div class="resp">${th('death.resp', { t: { html: `<b id="deathTimer">${Math.ceil(me.respawnT)}</b>` } })}</div>`;
}
// a card that would give you a gun you don't have yet says so
function newWeapon(u) {
  const w = ['shotgun', 'sniper', 'knife'].filter((k) => !(me.stats[k] > 0) && u.mods.some((x) => x[0] === k && x[2] > 0)).map((k) => tr('wp.' + k));
  return w.length ? `<div class="nw">${th('card.new', { list: { html: esc(w.join(' + ')) } })}</div>` : '';
}
// On a phone the cards open by themselves only while no thumb is on the screen. In the middle of a fight they wait in
// the star button, so they never cover the controls and a tap meant for FIRE never picks a card.
let cardsOpen = false;
const thumbsBusy = () => touch.moveId !== null || touch.lookId !== null || touch.fireId !== null;
function openCards(v) { cardsOpen = v; $('choices').classList.toggle('later', !v); renderChoices(); }
function renderChoices() {
  const c = $('choices'), any = me.pending.length > 0 && me.alive;
  if (!any) cardsOpen = false;
  else if (touchMode && !cardsOpen && !c.classList.contains('later') && !thumbsBusy()) cardsOpen = true;
  if (touchMode && any && !cardsOpen) c.classList.add('later'); else c.classList.remove('later');
  $('tCards').classList.toggle('hidden', !touchMode || !any || cardsOpen);
  if (any) $('tCards').querySelector('b').textContent = me.pending.length;
  if (!any || (touchMode && !cardsOpen)) { c.innerHTML = ''; c.classList.remove('show'); return; }
  const ids = me.pending[0];
  c.innerHTML = `<div class="ctitle"><em data-iu-i18n="card.choose">${tr('card.choose')}</em> ${me.pending.length > 1 ? `<span>${th('card.more', { n: me.pending.length - 1 })}</span>` : ''}</div><div class="cards">` + ids.map((id, i) => {
    const u = UPGRADES[id], R = RARITY[u.rarity];
    return `<div class="card r-${u.rarity}" style="--rc:${R.color}" data-i="${i}"><div class="key">${i + 1}</div><img src="${iconURL(u.icon, u.rarity, 128)}"><div class="rar">${tr('rar.' + u.rarity)}</div>${newWeapon(u)}<div class="nm">${esc(tn(u.name))}</div><div class="ds">${esc(upText(u))}</div></div>`;
  }).join('') + '</div>' + (touchMode ? `<button id="cardsLater" data-iu-i18n="card.later">${tr('card.later')}</button>` : '');
  c.classList.add('show');
  if (touchMode) $('cardsLater').onclick = () => openCards(false);
  c.querySelectorAll('.card').forEach((el) => el.addEventListener('click', () => pickUpgrade(+el.dataset.i)));
}
function pickUpgrade(i) {
  if (!me.pending.length || !me.alive) return;
  if (touchMode && !cardsOpen) return;
  const id = me.pending[0][i];
  if (id === undefined) return;
  me.pending.shift();
  me.upgrades.push(id);
  const had = me.gunSt || [];
  applyStats(me);
  const gotGun = [SHOTGUN, SNIPER].filter((g) => me.gunSt[g] && !had[g]).map((g) => gunInfo(g, me.gunKinds[g]).n);
  const u = UPGRADES[id], R = RARITY[u.rarity];
  sfx.pick(R.idx);
  if (gotGun.length) addChatLine('', '#ffd23f', () => tr(touchMode ? 'msg.gotGunTap' : 'msg.gotGun', { gun: joinList(gotGun.map(tn)) }));
  fx.burst(center(me), R.color, 40 + R.idx * 20, 6, 0.3, 0.8, -3, 2);
  fx.ring(me.pos.clone().add(new V3(0, 0.1, 0)), R.color, 0.3, 4 + R.idx, 0.6);
  if (R.idx >= 3) { fx.confetti(center(me), 40); announce(() => tr('an.rarity', { rarity: upper(tr('rar.' + u.rarity)) }), R.color); }
  renderChoices(); renderOwned();
}
function renderOwned() {
  const counts = new Map();
  for (const id of me.upgrades) counts.set(id, (counts.get(id) || 0) + 1);
  const list = [...counts.entries()].sort((a, b) => RARITY[UPGRADES[b[0]].rarity].idx - RARITY[UPGRADES[a[0]].rarity].idx);
  const low = innerHeight > innerWidth && innerHeight <= 700;
  const most = !touchMode ? 1e9 : low ? (innerWidth < 300 ? 6 : 8) : innerHeight <= 350 ? 5 : 11; // a phone shows the best ones and how many more there are
  $('owned').innerHTML = list.slice(0, list.length > most + 1 ? most : list.length).map(([id, n]) => {
    const u = UPGRADES[id];
    return `<div class="own" style="--rc:${RARITY[u.rarity].color}"><img src="${iconURL(u.icon, u.rarity, 64)}">${n > 1 ? `<b>×${n}</b>` : ''}<span>${esc(tn(u.name))}</span></div>`;
  }).join('') + (list.length > most + 1 ? `<div class="own more">+${list.length - most}</div>` : '');
}
function renderScoreboard() {
  const rows = [{ name: shownName(me.name), color: me.color, k: me.kills, d: me.deaths, u: me.upgrades.length, me: true }];
  for (const b of bots) rows.push({ name: tr('sb.bot', { name: b.name }), color: b.color, k: b.kills, d: b.deaths, u: b.upgrades.length });
  for (const o of others.values()) rows.push({ name: o.bot ? tr('sb.bot', { name: o.name }) : shownName(o.name), color: o.color, k: o.kills, d: o.deaths, u: o.ups });
  rows.sort((a, b) => b.k - a.k || a.d - b.d);
  $('scoreboard').innerHTML = `<h2 data-iu-i18n="sb.title">${tr('sb.title')}</h2><table><tr><th></th>${['player', 'kills', 'deaths', 'ups'].map((k) => `<th data-iu-i18n="sb.${k}">${tr('sb.' + k)}</th>`).join('')}</tr>` +
    rows.map((r, i) => `<tr class="${r.me ? 'me' : ''}"><td>${i + 1}</td><td><i style="background:${esc(r.color)}"></i><bdi>${esc(r.name)}</bdi></td><td>${r.k}</td><td>${r.d}</td><td>${r.u}</td></tr>`).join('') + '</table>';
}
// minimap
const mm = $('minimap'), mg = mm.getContext('2d');
function drawMinimap() {
  const W = mm.width, S = 0.75;
  mg.clearRect(0, 0, W, W);
  mg.save();
  mg.beginPath(); mg.arc(W / 2, W / 2, W / 2 - 2, 0, 7); mg.clip();
  mg.fillStyle = 'rgba(12,8,24,.75)'; mg.fillRect(0, 0, W, W);
  mg.translate(W / 2, W / 2);
  mg.rotate(me.yaw);
  mg.scale(S, S);
  mg.translate(-me.pos.x, -me.pos.z);
  for (const R of world.roofs) { mg.fillStyle = 'rgba(150,130,210,.45)'; mg.fillRect(R.x0, R.z0, R.x1 - R.x0, R.z1 - R.z0); }
  for (const R of world.towers) { mg.fillStyle = 'rgba(40,30,70,.9)'; mg.fillRect(R.x0, R.z0, R.x1 - R.x0, R.z1 - R.z0); }
  const dot = (p, c, r) => { mg.fillStyle = c; mg.beginPath(); mg.arc(p.x, p.z, r, 0, 7); mg.fill(); };
  for (const o of others.values()) if (o.alive) dot(o.pos, o.color, 3.2);
  for (const b of bots) if (b.alive) dot(b.pos, b.color, 3.2);
  mg.restore();
  mg.save(); mg.translate(W / 2, W / 2);
  mg.fillStyle = '#fff'; mg.beginPath(); mg.moveTo(0, -8); mg.lineTo(6, 6); mg.lineTo(0, 3); mg.lineTo(-6, 6); mg.closePath(); mg.fill();
  mg.restore();
  mg.strokeStyle = 'rgba(255,255,255,.35)'; mg.lineWidth = 2; mg.beginPath(); mg.arc(W / 2, W / 2, W / 2 - 2, 0, 7); mg.stroke();
}

// ---------------------------------------------------------------- tutorial
let tutKit = null; // the training roofs and dummies: built the first time, then reused
function startTutorial() {
  if (tut) return;
  if (!tutKit) { const map = buildTutorial(world, scene); tutKit = { map, dummies: map.dummies.map((p, i) => makeDummy(i, p)) }; }
  const { map, dummies } = tutKit;
  map.show();
  for (const d of dummies) { scene.add(d.avatar.root); d.hits.length = 0; d.streak0 = d.statT = d.wob = 0; d.idle = false; }
  tut = { map, cp: map.checkpoints[0], dummies, duel: null, padCd: 0, net: [netState, netText] };
  botD = 0.35; topUps = 0;
  netState = 'host'; netText = ['net.tutorial'];
  labelCanvas();
  $('minimap').classList.add('hidden');
  $('tutExit').classList.remove('hidden');
  later(() => announce(() => tr('an.tutorial'), '#22d3ee'), 400);
}
// EXIT TUTORIAL and MAIN MENU (in the pause): back to the menu inside the same page. Ends this round only: its fighters,
// training roofs, shots, timers and HUD. The page, the compiled shaders, the sound, the room and the player's saved
// profile are left alone; PLAY goes into a new round.
function exitToMenu() {
  if (!inGame) return;
  cancelRoundTimers();
  // the fighters (while still in the match, so the room hears that this player and their bots left)
  while (bots.length) removeBot(bots.pop());
  say({ t: 'leave', id: me.id });
  for (const id of [...others.keys()]) removeOther(id);
  inGame = false; mouseFreed = false; markPlaying();
  leftMatch = netStarted;
  if (tut) {
    for (const d of tut.dummies) scene.remove(d.avatar.root);
    tut.map.hide();
    [netState, netText] = tut.net;
    tut = null; labelCanvas();
  }
  botTimer = noBotsT = botD = topUps = 0;
  // everything still flying, lying or burning
  while (bullets.length) removeBullet(bullets.length - 1);
  outShots.clear();
  for (const T of thrown) scene.remove(T.mesh);
  for (const W of waves) fx.dropMesh(W.mesh);
  while (mines.length) removeMine(mines[0].id);
  thrown.length = waves.length = fires.length = holes.length = noises.length = 0;
  holeMesh.count = holeI = 0;
  caseMesh.count = caseI = cases.length = 0;
  fx.clear();
  // the player: same name, colour and outfit, nothing left from the round
  Object.assign(me, roundState());
  me.vel.set(0, 0, 0);
  applyStats(me);
  me.avatar.setVisible(false); me.avatar.setEmote(-1); me.avatar.bubbleT = 0; me.avatar.bubble.visible = false;
  // held keys, buttons and fingers
  for (const k in keys) keys[k] = false;
  mouseDown = jumpPressed = sprintOn = aiming = aimHold = aimToggle = false;
  touch.moveId = touch.lookId = touch.fireId = null; touch.mx = touch.my = 0; touch.last.clear();
  $('stick').classList.remove('on'); $('stickKnob').style.transform = '';
  $('touch').querySelectorAll('.press, .on').forEach((el) => el.classList.remove('press', 'on'));
  if (document.pointerLockElement) document.exitPointerLock();
  if (autoFull && fullNow()) leaveFull().catch(() => {}); // PLAY / TUTORIAL ask for it again on phones; the player's own choice stays
  // camera and screen effects
  aimK = recoilKick = damageFlash = speedFx = headBob = dmgDirT = slideK = 0; deathPos = null;
  fovCur = camera.fov = 75; camera.updateProjectionMatrix();
  const U = finalPass.uniforms;
  U.uSpeed.value = U.uDamage.value = U.uLow.value = 0; U.uCA.value = 0.0015;
  // HUD
  closeChat(); toggleEmotes(false);
  renderChoices(); renderOwned();
  while (dmgActive.length) { const d = dmgActive.pop(); d.el.remove(); dmgPool.push(d.el); }
  $('killfeed').innerHTML = $('chatLog').innerHTML = $('death').innerHTML = '';
  $('announce').classList.remove('show'); $('scope').classList.remove('on'); $('dmgDir').style.opacity = 0;
  for (const id of ['tutExit', 'clickToPlay', 'death', 'scoreboard', 'cloakTag', 'touch', 'hud']) $(id).classList.add('hidden');
  $('minimap').classList.remove('hidden');
  applyQuality(); // full resolution again if the round had lowered it
  $('menu').classList.remove('hidden'); $('menu').scrollTop = 0;
}
const onPad = (pad) => me.alive && Math.hypot(me.pos.x - pad.p.x, me.pos.z - pad.p.z) < pad.r && Math.abs(me.pos.y - pad.p.y) < 1;
function tutTick(dt) {
  const T = tut, M = T.map;
  T.padCd -= dt;
  // pads pulse
  const pulse = 1.4 + Math.sin(performance.now() * 0.005) * 0.5;
  for (const p of [M.upPad, M.resetPad, M.duelPad]) p.mesh.material.color.setScalar(pulse);
  if (!me.alive) return;
  if (!T.duel) {
    // checkpoint: the last platform you stood on
    if (me.onGround) for (const P of M.checkpoints) if (me.pos.x > P.x0 && me.pos.x < P.x1 && me.pos.z > P.z0 && me.pos.z < P.z1 && me.pos.y > P.y - 0.5) T.cp = P;
    if (onPad(M.upPad) && !me.pending.length && T.padCd <= 0) {
      me.pending.push(rollChoices(5)); renderChoices(); sfx.pick(1); T.padCd = 0.5;
    }
    if (onPad(M.resetPad) && T.padCd <= 0 && (me.upgrades.length || me.pending.length)) {
      me.upgrades = []; me.pending = []; applyStats(me);
      me.hp = me.stats.maxHp; refillGuns(me);
      if (me.knifeOut) toggleKnife(me);
      renderOwned(); renderChoices(); announce(() => tr('an.reset'), '#94a3b8'); T.padCd = 1.5;
    }
    if (onPad(M.duelPad) && T.padCd <= 0) startDuel();
    return;
  }
  const D = T.duel;
  if (D.phase === 'pick') {
    if (me.pending.length) return;
    // both fighters ready: bot gets 5 upgrades of its own, both go to the arena
    addBot();
    const b = bots[bots.length - 1];
    b.upgrades = [];
    for (let i = 0; i < 5; i++) { const c = rollChoices(3); b.upgrades.push(c[(Math.random() * c.length) | 0]); }
    applyStats(b);
    b.hp = b.stats.maxHp; refillGuns(b); b.shieldHp = b.stats.shield; b.skill = 0.55;
    b.pos.copy(M.duelBot); b.vel.set(0, 0, 0); b.yaw = Math.PI / 2; b.spawnProt = 3.2;
    b.aware.set(me.id, now() + 1e6); // it knows you are there
    me.pos.copy(M.duelMe); me.vel.set(0, 0, 0); me.yaw = -Math.PI / 2; me.pitch = 0;
    me.hp = me.stats.maxHp; refillGuns(me); me.shieldHp = me.stats.shield; me.spawnProt = 3.2;
    fx.spawnBeam(me.pos, me.color); fx.spawnBeam(b.pos, b.color);
    D.phase = 'count'; D.t = 3.2; D.bot = b; D.shown = 4;
    const got = b.upgrades.map((id) => UPGRADES[id].name);
    addChatLine(() => tr('msg.duel'), '#ff4d6d', () => tr('msg.botPicked', { name: b.name, list: joinList(got.map(tn)) }));
    return;
  }
  if (D.phase === 'count') {
    D.t -= dt;
    const n = Math.ceil(D.t);
    if (n !== D.shown && n > 0) { D.shown = n; announce(() => tr('an.count', { n }), '#ffd23f'); sfx.click(); }
    if (D.t <= 0) { D.phase = 'fight'; announce(() => tr('an.fight'), '#ff4d6d'); }
    return;
  }
  if (D.phase === 'fight') {
    if (!D.bot.alive) {
      D.phase = 'end'; D.t = 3; D.lost = false;
      later(() => announce(() => tr('an.duelWon'), '#4ade80'), 700);
      fx.confetti(center(me), 80);
    }
    return;
  }
  if (D.phase === 'end') {
    D.t -= dt;
    if (D.lost && !D.said) { D.said = true; announce(() => tr('an.duelLost'), '#ff4d6d'); }
    if (D.t <= 0) endDuel();
  }
}
function startDuel() {
  const T = tut;
  T.duel = { phase: 'pick' };
  T.cp = T.map.checkpoints[T.map.checkpoints.length - 1]; // lobby
  me.upgrades = []; me.pending = []; applyStats(me);
  if (me.knifeOut) toggleKnife(me);
  for (let i = 0; i < 5; i++) me.pending.push(rollChoices(5));
  renderChoices(); renderOwned();
  announce(() => tr('an.pick5'), '#ff4d6d');
}
function endDuel() {
  const D = tut.duel;
  if (D.bot) { const i = bots.indexOf(D.bot); if (i >= 0) bots.splice(i, 1); D.bot.avatar.dispose(); }
  tut.duel = null; tut.padCd = 2.5;
  me.pending = []; renderChoices();
  if (me.alive) { me.pos.copy(tut.map.lobby); me.vel.set(0, 0, 0); me.hp = me.stats.maxHp; fx.spawnBeam(me.pos, me.color); }
}
// ---- training dummies: never move, never die, show your average damage and knockback per second
function makeDummy(i, p) {
  const d = makeEntity('dummy-' + i, 'dummy', '#d9b382', true);
  d.dummy = true; d.pos.copy(p); d.yaw = Math.PI / 2; d.alive = true; d.hp = 1e9;
  d.avatar.setVisible(true); d.avatar.label.visible = false;
  d.hits = []; d.streak0 = 0; d.statT = 0; d.wob = 0; d.idle = false;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 176;
  d.statCv = cv; d.statTex = new THREE.CanvasTexture(cv); d.statTex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: d.statTex, transparent: true, depthWrite: false }));
  sp.scale.set(3, 1.03, 1); sp.position.y = 2.9; sp.renderOrder = 10; d.avatar.root.add(sp);
  drawDummy(d, 0, 0, true);
  return d;
}
function drawDummy(d, dps, kbs, idle) {
  d.redraw = () => drawDummy(d, dps, kbs, idle);
  const g = d.statCv.getContext('2d', { willReadFrequently: true });
  setDir(g, tr('dm.title'));
  g.clearRect(0, 0, 512, 176);
  g.fillStyle = 'rgba(10,6,22,.78)'; g.beginPath(); g.roundRect(8, 8, 496, 160, 22); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; g.stroke();
  g.textBaseline = 'middle';
  if (idle) {
    let px = 46; do g.font = `800 ${px -= 2}px Rubik, Arial, sans-serif`; while (g.measureText(tr('dm.title')).width > 456);
    g.fillStyle = '#ffffff'; g.textAlign = 'center';
    g.fillText(tr('dm.title'), 256, 62);
    g.fillStyle = 'rgba(255,255,255,.65)'; g.font = '600 32px Rubik, Arial, sans-serif'; g.fillText(tr('dm.hit'), 256, 118);
  } else {
    const rtl = g.direction === 'rtl', x0 = rtl ? 480 : 32, x1 = rtl ? 32 : 480; // names on the reading side, numbers opposite
    g.textAlign = rtl ? 'right' : 'left'; g.font = '600 34px Rubik, Arial, sans-serif';
    g.fillStyle = '#ff8fa3'; g.fillText(tr('dm.dps'), x0, 58);
    g.fillStyle = '#7ee8fa'; g.fillText(tr('dm.kbs'), x0, 118);
    g.textAlign = rtl ? 'left' : 'right'; g.font = '44px "Russo One", Arial, sans-serif';
    g.fillStyle = '#ffffff'; g.fillText(dps.toFixed(1), x1, 60); g.fillText(kbs.toFixed(1), x1, 120);
  }
  d.statTex.needsUpdate = true;
}
function dummyHit(d, p) {
  const t = now();
  if (!d.hits.length || t - d.hits[d.hits.length - 1].t > 3) d.streak0 = t;
  const kb = p.kb ? Math.hypot(p.kb[0], p.kb[1], p.kb[2]) : 0;
  d.hits.push({ t, dmg: Math.max(0, p.dmg || 0), kb });
  d.wob = Math.min(0.35, d.wob + 0.06 + kb * 0.004);
  d.statT = 0;
}
function updateDummies(dt) {
  const t = now();
  for (const d of tut.dummies) {
    while (d.hits.length && t - d.hits[0].t > 3) d.hits.shift();
    d.statT -= dt;
    if (d.statT <= 0) {
      d.statT = 0.2;
      if (d.hits.length) {
        // average over the time you've been hitting it (at most the last 3 seconds)
        const span = clamp(t - Math.max(d.streak0, t - 3), 1, 3);
        let dm = 0, kb = 0;
        for (const h of d.hits) { dm += h.dmg; kb += h.kb; }
        drawDummy(d, dm / span, kb / span, false); d.idle = false;
      } else if (!d.idle) { drawDummy(d, 0, 0, true); d.idle = true; }
    }
    d.wob *= Math.exp(-5 * dt);
    d.avatar.update(dt, { pos: d.pos, yaw: d.yaw, pitch: 0, speed: 0, onGround: true, sprint: false, gunAway: true, shield: false, knifeOut: false, kind: 0, swap: 0.3 });
    d.avatar.inner.rotation.z = Math.sin(t * 22) * d.wob;
  }
}

// ---------------------------------------------------------------- chat
let chatOpen = false, lastChatT = 0;
const BOT_KILL_LINES = 'k', BOT_DEATH_LINES = 'd'; // bot.k0 ... bot.k7 and bot.d0 ... bot.d7 in lang/text.js
const safeColor = (c) => (/^#[0-9a-f]{3,8}$/i.test(c) ? c : '#ffffff');
function setupChat() {
  const inp = $('chatInput');
  inp.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') { sendChat(inp.value); closeChat(); }
    else if (e.key === 'Escape') closeChat();
  });
  inp.addEventListener('blur', () => { if (chatOpen) closeChat(); });
}
function openChat() {
  if (chatOpen) return;
  chatOpen = true;
  for (const k in keys) keys[k] = false;
  mouseDown = false;
  const inp = $('chatInput');
  inp.value = ''; inp.classList.remove('hidden'); inp.focus();
}
function closeChat() {
  if (!chatOpen) return;
  chatOpen = false;
  const inp = $('chatInput');
  inp.classList.add('hidden'); inp.blur();
}
function sendChat(txt) {
  txt = String(txt).replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!txt || now() - lastChatT < 0.7) return;
  lastChatT = now();
  const safe = safeChat(txt);
  if (safe !== txt) { txt = safe; addChatLine('', '#9ca3af', () => tr('msg.chatSafe')); }
  showChat(me, () => txt);
  if (!tut) say({ t: 'chat', id: me.id, x: txt });
}
// a bot's line travels as a code, so everybody reads it in their own language (x: for players with an older version)
function botSay(b, lines) {
  const code = lines + ((Math.random() * 8) | 0);
  later(() => { showChat(b, () => tr('bot.' + code)); if (!tut) say({ t: 'chat', id: b.id, x: DICT.en['bot.' + code], b: code }); }, 400 + Math.random() * 900);
}
function showChat(e, txt) {
  e.avatar.say(txt());
  addChatLine(() => (e.isBot || e.bot ? tr('sb.bot', { name: e.name }) : shownName(e.name)), e.color, txt);
  if (e !== me) sfx.click();
}
// name and txt are functions: written again when the language changes
function addChatLine(name, color, txt) {
  const log = $('chatLog');
  const d = document.createElement('div');
  d.className = 'cl';
  d.redraw = () => { d.innerHTML = `<b style="color:${safeColor(color)}"><bdi>${esc(name ? name() : '')}</bdi></b> <bdi>${esc(txt())}</bdi>`; };
  d.redraw();
  log.appendChild(d);
  while (log.children.length > 7) log.firstChild.remove();
  setTimeout(() => d.classList.add('fade'), 14000);
  setTimeout(() => d.remove(), 15000);
}

// ---------------------------------------------------------------- emotes
let emoteOpen = false;
const emoteCam = { yaw: 0, d: 1.2 };
function buildEmoteMenu() {
  const m = $('emoteMenu');
  m.innerHTML = `<div class="emTitle"><span data-iu-i18n="em.title">${tr('em.title')}</span> <small data-iu-i18n="em.hint">${tr('em.hint')}</small></div><div class="emGrid">` +
    EMOTES.map((e, i) => `<div class="em${e.dance ? ' dance' : ''}" data-i="${i}"><kbd>${EMOTE_LABELS[i]}</kbd><span>${tn(e.name)}</span>${e.dance ? `<i>${tr('em.dance')}</i>` : ''}</div>`).join('') + '</div>';
  m.querySelectorAll('.em').forEach((el) => {
    const go = (ev) => { ev.preventDefault(); ev.stopPropagation(); startEmote(me, +el.dataset.i); };
    el.addEventListener('click', go);
    el.addEventListener('touchstart', go, { passive: false });
  });
}
function toggleEmotes(v = !emoteOpen) {
  emoteOpen = v;
  $('emoteMenu').classList.toggle('hidden', !v);
}
function startEmote(e, i) {
  if (!e.alive || !EMOTES[i]) return;
  if (e === me) {
    toggleEmotes(false);
    if (!me.onGround) return;
    emoteCam.yaw = 0; emoteCam.d = 1.2;
    me.emoteKnife = me.knifeOut;
    aimToggle = aimHold = false;
  }
  e.emote = i;
  e.emoteLeft = EMOTES[i].dance ? (e.isBot ? 3.5 : 1e9) : EMOTES[i].dur;
  e.avatar.setEmote(-1); // restart the animation even if it is the same emote
}

// ---------------------------------------------------------------- loop
function onResize() {
  const W = DEMO ? 1280 : innerWidth, H = DEMO ? 720 : innerHeight; // a recording is always 1280x720
  camera.aspect = W / H; camera.updateProjectionMatrix();
  renderer.setSize(W, H);
  fitPictures();
}
// all the pictures a frame goes through, in the size and resolution of the canvas (each is made anew only if that changed)
function fitPictures() {
  const v = renderer.getSize(new THREE.Vector2()), pr = renderer.getPixelRatio();
  composer._pixelRatio = pr; composer.setSize(v.x, v.y);
  fxaa.material.uniforms.resolution.value.set(1 / (v.x * pr), 1 / (v.y * pr));
}
addEventListener('resize', onResize);
addEventListener('resize', () => { if (inGame && touchMode) renderOwned(); });

let last = performance.now(), mmT = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const rawMs = t - last;
  const dt = clamp(rawMs / 1000, 0, 0.05) * (window.__ts ?? 1); // rAF time can be older than performance.now(); __ts = slow motion for testing
  last = t;
  if (inGame) adaptResolution(rawMs, dt);
  // targets this frame
  targets = [];
  if (me.alive) { me.scale = me.stats.scale; targets.push(me); }
  for (const b of bots) if (b.alive) targets.push(b);
  if (tut) for (const d of tut.dummies) targets.push(d);
  for (const o of others.values()) if (o.alive) targets.push(o);

  if (inGame) {
    updateMe(dt);
    if (tut) tutTick(dt); else manageBots(dt);
    for (const b of bots) updateBot(b, dt);
  }
  updateOthers(dt);
  // local avatars
  for (const e of [me, ...bots]) {
    if (!e.alive) continue;
    if (e !== me) { e.avatar.inner.visible = !e.cloaked; e.avatar.label.visible = !e.cloaked; }
    else e.avatar.inner.visible = e.emote >= 0; // you only see your own body in the emote camera
    e.avatar.setEmote(e.emote);
    e.avatar.update(dt, { pos: e.pos, yaw: e.yaw, pitch: e.pitch, speed: e.moveSpeed, onGround: e.onGround, sprint: e.sprinting, gunAway: e.gunAway > 0, shield: e.spawnProt > 0, knifeOut: e.knifeOut, kind: e.knifeKind, swap: 0.5 * e.stats.knifeSwap, gun: heldKey(e), slide: e.slideT > 0, guard: e.guardT > 0 });
    orbDamage(e);
    if (!e.cloaked) styleFx(e.avatar, dt, e.pos, e.moveSpeed, e === me && e.emote < 0);
  }
  if (tut) updateDummies(dt);
  updateCamera(dt);
  camera.updateMatrixWorld();
  vm.update(dt, { camera, sunDir: SUN_DIR, speed: me.moveSpeed, onGround: me.onGround, sprint: me.sprinting, gunAway: me.gunAway > 0, reloading: me.reload > 0, aim: aimK, visible: inGame && me.alive && me.emote < 0, knifeOut: me.knifeOut, kind: me.knifeKind, swap: 0.5 * me.stats.knifeSwap, gun: heldKey(me), scoped: me.gun === SNIPER, guard: me.guardT > 0 });
  if (inGame) { knifeAuras(dt); knifeTrails(); }
  if (inGame && me.alive) computeAim();
  updateBullets(dt);
  updateThrown(dt);
  updateWaves(dt);
  updateMines(dt);
  updateFire(dt);
  updateHoles(dt);
  flushShots();
  world.update(dt);
  fx.update(dt);
  // ambient embers
  if (Math.random() < 0.3 * fx.q) {
    const c = camera.position;
    fx.glow.spawn(c.x + rand(-40, 40), c.y + rand(-15, 10), c.z + rand(-40, 40), rand(-0.5, 0.5), rand(0.2, 0.8), rand(-0.5, 0.5),
      rand(0.9, 1.1), rand(0.9, 1.0), rand(0.8, 0.95), rand(0.06, 0.12), rand(3, 6), 0, 0, 0);
  }
  // sun follows the action
  const focus = inGame ? (me.alive ? me.pos : deathPos || me.pos) : new V3();
  sun.position.copy(focus).addScaledVector(SUN_DIR, 120);
  sun.target.position.copy(focus);
  sky.position.copy(camera.position);
  sunAnchor.position.copy(camera.position).addScaledVector(SUN_DIR, 1500);
  skyMat.uniforms.uTime.value = t / 1000;
  updateCases(dt);
  finalPass.uniforms.uTime.value = t / 1000;
  fx.setScale((renderer.domElement.height) / (2 * Math.tan((camera.fov * Math.PI) / 360)));
  if (inGame) {
    updateHUD(dt);
    updateDmgNumbers(dt);
    mmT -= dt;
    if (mmT <= 0 && !tut) { mmT = 1 / 20; drawMinimap(); }
  }
  if (shown3D) { const away = hideUnseen(t); composer.render(); for (const r of away) r.visible = r.matrixWorldAutoUpdate = true; }
}
// A fighter is about a hundred small pieces. Behind you or outside the picture (and far enough that no shadow of theirs
// can fall into it) none of them has to be moved or looked at; far away, pieces smaller than a pixel are left out.
const frustum = new THREE.Frustum(), viewM = new THREE.Matrix4(), ball = new THREE.Sphere(), awayList = [];
function hideUnseen(t) {
  awayList.length = 0;
  frustum.setFromProjectionMatrix(viewM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse.copy(camera.matrixWorld).invert()));
  const focal = renderer.domElement.height / 2 / Math.tan((camera.fov * Math.PI) / 360);
  const see = (av, scale) => {
    const R = av.root;
    if (!R.visible) return;
    const d = camera.position.distanceTo(R.position);
    ball.center.copy(R.position); ball.center.y += 1.5 * scale; ball.radius = 4 * scale + 1;
    if (!frustum.intersectsSphere(ball) && (!sun.castShadow || d > 85)) { R.visible = R.matrixWorldAutoUpdate = false; awayList.push(R); return; }
    if (t < (av.pieceT || 0)) return;
    av.pieceT = t + 250;
    const least = (0.5 * d) / (focal * scale); // half a pixel, in the fighter's own size
    R.traverse((o) => {
      if (!o.isMesh) return;
      const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
      o.layers.mask = d > 12 && (g.boundingSphere.radius + g.boundingSphere.center.length()) * Math.max(o.scale.x, o.scale.y, o.scale.z) < least ? 0 : 1;
    });
  };
  for (const b of bots) see(b.avatar, b.scale);
  for (const o of others.values()) see(o.avatar, o.scale);
  return awayList;
}

buildMenu();
drawLanguage();
onLang(drawLanguage);
window.__game = { renderer, scene, warmUp, net, setLook: (e, m) => { e.avatar.setLook(m); if (e === me) vm.setLook(m); }, setBodyLook: (e, m) => e.avatar.setBodyLook(m), setAim: (v) => { aiming = v; }, fire: () => shoot(me, muzzlePos(me), aimDirFromMuzzle()), holeMesh, caseMesh, vm, me, bots, others, bullets, shoot, onKill, pickUpgrade, applyStats, explodeAt, throwGun, killEntity, UPGRADES, toggleKnife, selectWeapon, cycleWeapon, gst, renderChoices, openCards, renderOwned, spawnBullet, blocks, groundAt, camera, refillGuns, rollChoices, knifeSwipe, thrown, holes, fires, waves, roundTimers, fx, mines, receiveHit, startReload, slide, leap, guard, makeBullet, blinkTo, world, startEmote, sendChat, get tut() { return tut; } };
// IUArena.storage may answer later: put the saved profile on the menu once it arrives (unless a game already started)
let profileHere = typeof loadedProfile.then !== 'function';
const profileReady = Promise.resolve(loadedProfile).then((p) => {
  if (profileHere) return;
  profileHere = true;
  if (p.name && !IU_NAME) { me.name = p.name; showName(); }
  if (p.color) { me.color = p.color; $('swatches').querySelectorAll('.swatch').forEach((x) => x.classList.toggle('on', x.dataset.c === p.color)); drawPreview(); me.avatar.setColor(p.color); vm.setColor(p.color); me.bulletColor = brighten(p.color); }
  if (p.outfit !== undefined) { me.outfit = p.outfit = cleanOutfit(p.outfit); me.avatar.setOutfit(p.outfit); vm.setOutfit(p.outfit); if (ward) ward.av.setOutfit(p.outfit); }
  if (p.quality) { quality = p.quality; $('quality').value = quality; applyQuality(); }
  if (p.sens) setSens(p.sens);
}).catch(() => { profileHere = true; });
// PLAY / TUTORIAL pressed before the profile arrived: start as soon as it does, so the saved name, colour, outfit
// and settings are used instead of being replaced by the defaults. No answer for 8 s: play now, save nothing over it.
let startAsked = false;
function withProfile(go) {
  if (profileHere) { go(); return; }
  if (startAsked) return;
  startAsked = true;
  Loader.show(tr('load.title'), tr('load.profile'));
  Promise.race([profileReady, new Promise((r) => setTimeout(r, 8000))]).then(() => { startAsked = false; go(); });
}
requestAnimationFrame(frame);
// first load: build the shaders while the loading screen is still up, then show the menu
applyQuality(); // so the menu already uses the shaders the match will use
// IU Arena build: the menu is usable at once and the shaders build behind it; PLAY / TUTORIAL still show the
// loading screen until they are ready (startGame waits for the same warm-up)
if (ARENA_BUILD) { $('loader').classList.add('out'); Loader.hide(0); if (document.readyState === 'complete') warmUp(); else addEventListener('load', () => warmUp(), { once: true }); }
else { Loader.set(0.6, tr('load.shaders')); requestAnimationFrame(() => warmUp().then(() => Loader.hide(1200))); }

// ---------------------------------------------------------------- IU Arena checks
// Read-only views of the game plus calls into its normal functions (no shortcuts): screen, saved profile, network room.
globalThis.IUArenaTest = {
  state: () => (tut ? 'tutorial' : inGame ? (me.alive ? 'game' : 'dead') : ward && ward.open ? 'wardrobe' : 'menu'),
  save: async () => { await profileReady; await saveProfile(myProfile()); return true; },
  progress: async () => { await profileReady; return [me.outfit, me.color, ...(IU_NAME ? [] : [me.name])].join('|'); },
  // Opens the real pause screen (in the menu: the menu itself), switches the language like the player's choice does,
  // only without saving it, and resolves once the new texts are drawn.
  setLanguage: async (code) => {
    while (Loader.active) await new Promise((r) => setTimeout(r, 50));
    openPause();
    Lang.apply(code);
    await loadFonts();
    drawWorldTexts();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return document.documentElement.lang;
  },
  join: () => (typeof net.join === 'function' ? net.join() : false),
  send: () => (typeof net.sendNow === 'function' ? net.sendNow(stateMsg(me)) : false),
  received: () => net.received || 0,
};

// ---------------------------------------------------------------- IU Arena demo (video recording only)
if (DEMO) installDemo({
  me, bots, world, camera, renderer, fx, UPGRADES, EMOTES, emoteCam,
  applyStats, refillGuns, spawnEntity, addBot, removeBot, startEmote, toggleKnife, selectWeapon, pickUpgrade, renderChoices, renderOwned, warmUp,
  get shown3D() { return shown3D; },
  begin() { // like PLAY, without network, saving, pointer lock or sound
    me.name = 'You'; quality = 'high'; $('quality').value = quality; applyQuality();
    $('menu').classList.add('hidden'); $('loader').classList.add('hidden'); $('hud').classList.remove('hidden');
    inGame = true; locked = true; spawnEntity(me);
  },
  input(o) { // the keys and buttons a player would press this frame
    for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space']) keys[k] = false;
    if (o.w) keys.KeyW = true; if (o.a) keys.KeyA = true; if (o.s) keys.KeyS = true; if (o.d) keys.KeyD = true;
    if (o.jump) { jumpPressed = true; keys.Space = true; }
    sprintOn = !!o.run; mouseDown = !!o.fire;
  },
});
