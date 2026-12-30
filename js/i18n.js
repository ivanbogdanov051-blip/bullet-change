// ============================================================
//  I18N — the game in English, Russian, Arabic and Spanish.
//    t(key, params)  a text from js/lang/text.js      th(...)  the same, safe to put into HTML
//    tn(name)        an upgrade / weapon / outfit name  upText(u)  what an upgrade does
//    onLang(fn)      called after the language changed (menu, HUD, signs redraw themselves)
//  Which language is on, and where the player's choice is stored: window.Lang in js/loader.js,
//  because the loading screen needs it before this module is downloaded.
// ============================================================
import { DICT, LANGS } from './lang/text.js';
import { NAMES } from './lang/names.js';

export const Lang = window.Lang;
export { LANGS };
const LOCALE = { en: 'en-US', ru: 'ru-RU', ar: 'ar-u-nu-latn', es: 'es-ES' }; // (Arabic with the same digits as the HUD)
const FORMS = { en: ['one', 'other'], ru: ['one', 'few', 'many'], ar: ['one', 'two', 'few', 'many', 'other'], es: ['one', 'other'] };
const tools = {};
for (const l of LANGS) {
  const L = LOCALE[l];
  tools[l] = {
    plural: new Intl.PluralRules(L),
    num: new Intl.NumberFormat(L, { maximumFractionDigits: 1 }),
    signed: new Intl.NumberFormat(L, { maximumFractionDigits: 1, signDisplay: 'always' }),
    pct: new Intl.NumberFormat(L, { style: 'percent', maximumFractionDigits: 1 }),
    signedPct: new Intl.NumberFormat(L, { style: 'percent', maximumFractionDigits: 1, signDisplay: 'always' }),
  };
}
export const lang = () => Lang.code;
export const num = (v) => tools[Lang.code].num.format(v);
const tight = (s) => (Lang.code === 'ru' ? s.replace(/\s(?=%)/, '') : s); // (Russian: 10%, as in the hand-written texts)
const pct = (v) => tight(tools[Lang.code].pct.format(Math.abs(v)));
const signedPct = (v) => tight(tools[Lang.code].signedPct.format(v));
const signed = (v) => tools[Lang.code].signed.format(v);
export const upper = (s) => s.toLocaleUpperCase(LOCALE[Lang.code]);
export const isRTL = (s) => /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/.test(s);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// numbers and names inside an Arabic sentence keep their own direction (Unicode isolates)
const LRI = '\u2066', FSI = '\u2068', PDI = '\u2069';
function isolate(v) {
  if (typeof v === 'number') { v = num(v); return Lang.code === 'ar' ? LRI + v + PDI : v; }
  v = String(v);
  if (Lang.code === 'ar') return (/^[+\-−×]?[\d.,\s%]+$/.test(v) || /^[\u200e\u200f\u061c+\-−\d.,\s%٪]+$/.test(v) ? LRI : FSI) + v + PDI;
  return isRTL(v) ? FSI + v + PDI : v;
}
function form(forms, n) {
  const l = Lang.code, list = forms.split('/');
  let i = FORMS[l].indexOf(tools[l].plural.select(n));
  if (i < 0) i = list.length - 1; // (zero in Arabic, fractions in Russian, millions in Spanish)
  if (l === 'ru' && !Number.isInteger(n)) i = 1;
  return list[i].replace('#', num(n));
}
function fill(key, params, value, text = (s) => s) {
  const s = DICT[Lang.code][key];
  if (s === undefined) throw new Error('no text for ' + key);
  let out = '', at = 0;
  for (const m of s.matchAll(/([+×]?)\{(\w+)(?::([^}]*))?\}/g)) {
    out += text(s.slice(at, m.index));
    at = m.index + m[0].length;
    const v = params[m[2]];
    if (m[3] !== undefined) out += text(m[1] + form(m[3], v));
    else { const p = value(v); out += Lang.code === 'ar' && m[1] && p[0] === LRI ? LRI + m[1] + p.slice(1) : m[1] + p; } // "+" stays in front of its number
  }
  return out + text(s.slice(at));
}
export const t = (key, params = {}) => fill(key, params, isolate);
// for innerHTML: everything is escaped; a parameter {html} goes in as it is
export const th = (key, params = {}) => fill(key, params, (v) => (v && v.html !== undefined ? v.html : esc(isolate(v))), esc);
// "[Shift] run" -> key caps
export const keyCaps = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>');

export const tn = (name) => { const n = NAMES.get(name); return n ? n[Lang.code] : name; };
export const joinList = (list) => list.join(Lang.code === 'ar' ? '، ' : ', ');

// ---------------------------------------------------------------- what an upgrade does, written from its mods
const P = (op, v) => ({ p: op === '*' ? signedPct(v - 1) : signedPct(v) });          // "+20%" for *1.2 or +0.2
const mul = (key) => (op, v) => [key, P(op, v)];
const add = (key) => (op, v) => [key, { p: op === '*' ? signedPct(v - 1) : signed(v) }]; // "+20" for +20, "+20%" for *1.2
const val = (key) => (op, v) => [key, { v }];
const cnt = (key) => (op, v) => [key, { n: v }];
const amt = (key) => (op, v) => [key, { a: pct(v) }];
const off = (key) => (op, v) => [key, { a: pct(1 - v) }];                              // how much less than before
const flag = (key) => () => [key, {}];
const two = (less, more) => (op, v) => [v < 1 ? less : more, { a: pct(1 - v) }];
const level = (key, steps) => (op, v) => { let i = 1; steps.forEach((s, k) => { if (v >= s) i = k + 2; }); return [key + '.' + i, {}]; };
const RULES = {
  spread: (op, v) => (op === '*' ? ['st.spread', P(op, v)] : ['st.spread.add', {}]),
  pellets: cnt, mag: add, reload: two('st.reload.fast', 'st.reload.slow'),
  kb: (op, v) => (v < 0 ? ['st.kb.pull', {}] : ['st.kb', P(op, v)]),
  bounce: cnt, pierce: cnt, homing: level('st.homing', [1.2, 2, 3.5, 6]), explode: level('st.explode', [2, 3, 5, 8]),
  split: cnt, cluster: cnt, chain: cnt, burn: val, freeze: amt, lifesteal: amt,
  bgrav: (op, v) => [v > 0 ? 'st.bgrav.down' : 'st.bgrav.up', {}], wave: flag, accel: flag, grow: flag, boomerang: flag,
  hole: level('st.hole', [0.7, 1.2]), recoil: flag, sticky: flag, nova: (op, v) => ['st.nova', { n: 12 * v }], killHeal: val, deathBomb: flag,
  jumps: cnt, maxHp: add, regen: val, stam: add, sprintCost: two('st.sprintCost.less', 'st.sprintCost.more'), grav: two('st.grav.low', 'st.grav.high'),
  dash: (op, v) => [v === 1 ? 'st.dash' : 'st.dash.fast', {}], throwN: cnt, throwCd: off,
  armor: (op, v) => [v < 0 ? 'st.armor.more' : 'st.armor.less', { a: pct(v) }], thorns: amt, reflect: amt, thornDmg: val,
  slideCd: off, slideDmg: val, leapCd: off, leapBoom: val, guard: val, guardCd: off, parry: amt, guardHeal: val, warp: cnt, tpLast: flag, scale: two('st.scale.small', 'st.scale.big'),
  orbit: cnt, luck: amt, rainbow: flag, confetti: flag, ghost: flag, back: cnt, fan: flag, glide: flag,
  slam: (op, v) => [v > 1 ? 'st.slam.strong' : 'st.slam', {}], stamOnHit: val, hpOnHit: val, reloadNova: cnt, mine: cnt, shield: val, dodge: amt,
  adrenaline: amt, stomp: val, jumpBoom: val, dashHit: val, coldAura: amt, fireTrail: val, execute: amt, thunder: val,
  cloak: (op, v) => [v >= 1 ? 'st.cloak.fast' : 'st.cloak', {}], killReload: flag, killHole: flag, strike: val, extraLife: cnt, expireBoom: flag,
  knife: val, knifeKb: (op, v) => (v < 0 ? ['st.knifeKb.pull', {}] : ['st.knifeKb', P(op, v)]), knifeCd: two('st.knifeCd.fast', 'st.knifeCd.slow'),
  knifeSwap: off, knifeWave: cnt, wavePierce: flag, knifeLeech: amt, knifeArmor: amt,
  shotgun: val, sgReload: two('st.sgReload.fast', 'st.sgReload.slow'), sgMag: add, sgPellets: cnt, sgSpread: two('st.sgSpread.tight', 'st.sgSpread.wide'), sgArmor: amt, sgLeech: amt,
  sniper: val, snReload: off, snMag: cnt, snPierce: cnt, snLeech: amt, snSteady: off,
  hpDmg: amt, killShield: val, echo: amt, refund: amt, kbRes: (op, v) => [v < 0 ? 'st.kbRes.more' : 'st.kbRes.less', { a: pct(v) }], calmFast: val,
};
// every other stat is a plain "+20% something" (its text is st.<stat>)
function statText(k, op, v) {
  let r = RULES[k] || mul;
  if (r === cnt || r === val || r === amt || r === off || r === flag || r === add || r === mul) r = r('st.' + k);
  const [key, params] = r(op, v);
  return t(key, params);
}
export const noteKey = (name) => 'note.' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function upText(u) {
  if (Lang.code === 'en' && u.desc) return u.desc; // the author's own words
  const s = joinList(u.mods.map(([k, op, v]) => statText(k, op, v)));
  const note = noteKey(u.name);
  return upper(s[0]) + s.slice(1) + (note in DICT.en ? '. ' + t(note) : '');
}

// ---------------------------------------------------------------- the page
//  data-iu-i18n="key"  text of the element (data-caps: with key caps)
//  data-i18n-ph="key"  placeholder of an input
export function applyDom(root = document) {
  for (const el of root.querySelectorAll('[data-iu-i18n]')) {
    if (el.tagName === 'CANVAS' || el.dataset.i18nOwn !== undefined) continue; // (drawn by its own code)
    const s = t(el.dataset.iuI18n);
    if (el.dataset.caps !== undefined) el.innerHTML = keyCaps(s); else el.textContent = s;
  }
  for (const el of root.querySelectorAll('[data-i18n-ph]')) el.placeholder = t(el.dataset.i18nPh);
  document.title = t('page.title');
}
// canvas fonts: Russo One has no Arabic letters, Rubik does
export const font = (px, big = true) => (Lang.code === 'ar' ? `${big ? 800 : 600} ${px}px Rubik, Arial, sans-serif` : big ? `${px}px "Russo One", Rubik, Arial, sans-serif` : `600 ${px}px Rubik, Arial, sans-serif`);
export function setDir(g, text) { g.direction = isRTL(text) ? 'rtl' : 'ltr'; }
// a font size that makes the text fit in maxW
export function fitFont(g, text, px, maxW, big = true) {
  do { g.font = font(px, big); } while (g.measureText(text).width > maxW && (px -= 2) > 10);
}
// The fonts a language needs on a canvas (canvas text does not wait for a web font by itself)
export function loadFonts() {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  const s = { en: 'Aa', ru: 'Aa Жж', ar: 'Aa سلام', es: 'Aa ñ¡' }[Lang.code];
  return Promise.race([
    Promise.all(['400 40px "Russo One"', '600 40px Rubik', '800 40px Rubik'].map((f) => document.fonts.load(f, s))).catch(() => {}),
    new Promise((r) => setTimeout(r, 4000)),
  ]);
}

export const onLang = (fn) => Lang.on(fn);
