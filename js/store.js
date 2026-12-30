// ============================================================
//  STORE: the player's profile (name, colour, outfit, graphics, mouse sensitivity).
//  In IU Arena (globalThis.IUArena) it is saved in IUArena.storage under "progress.v1".
//  On the website (GitHub Pages, local) it stays in the browser's own storage under "bc_profile" as before.
//  If neither works (for example a preview without storage) it lives in memory for this visit.
//  The language is stored separately, see window.Lang in loader.js.
// ============================================================
import { siteStore } from './site-store.js'; // (left out of the Arena build: there only IUArena.storage is used)

const iu = globalThis.IUArena;
const IU_KEY = 'progress.v1';
const LOCAL_KEY = 'bc_profile';
const VERSION = 1;
const memory = new Map();
const QUALITIES = ['high', 'medium', 'low'];
const listeners = { saved: [] };
let profile = {};
let lastRev = null;
let loading = null; // set while IUArena.storage has not answered yet

// An outfit is one character (0-9, a-z) per slot of the CUSTOMIZATION menu, "0" = nothing (the slots are CATS in
// cosmetics.js). Profiles saved before had one number, 4 bits for each of the first five slots: turned into the text here.
export const OUTFIT_SLOTS = 10;
export function outfitCode(v) {
  if (Number.isInteger(v) && v >= 0 && v < 2 ** 20) return [0, 1, 2, 3, 4].map((i) => ((v >> (i * 4)) & 15).toString(36)).join('').padEnd(OUTFIT_SLOTS, '0');
  return typeof v === 'string' && /^[0-9a-z]{1,16}$/.test(v) ? v.slice(0, OUTFIT_SLOTS).padEnd(OUTFIT_SLOTS, '0') : null;
}

// keep only known fields with the right type and range
export function cleanProfile(raw) {
  const p = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return p;
  if (typeof raw.name === 'string') {
    const n = raw.name.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 16);
    if (n) p.name = n;
  }
  if (typeof raw.color === 'string' && /^#[0-9a-f]{6}$/i.test(raw.color)) p.color = raw.color;
  if (QUALITIES.includes(raw.quality)) p.quality = raw.quality;
  if (typeof raw.sens === 'number' && Number.isFinite(raw.sens) && raw.sens >= 0.2 && raw.sens <= 3) p.sens = raw.sens;
  const look = outfitCode(raw.outfit);
  if (look) p.outfit = look;
  return p;
}

function parse(text, needVersion) {
  if (typeof text !== 'string' || !text || text.length > 4096) return {};
  try {
    const raw = JSON.parse(text);
    if (needVersion && (!raw || raw.v !== VERSION)) return {};
    return cleanProfile(raw);
  } catch (e) { return {}; }
}

function localGet() {
  try { return siteStore.getItem(LOCAL_KEY); } catch (e) { return memory.get(LOCAL_KEY) ?? null; }
}
function localSet(text) {
  try { siteStore.setItem(LOCAL_KEY, text); } catch (e) { memory.set(LOCAL_KEY, text); }
}

// Returns the saved profile right away, or a Promise of it when IUArena.storage answers later.
export function loadProfile() {
  if (iu && iu.storage) {
    let v;
    try { v = iu.storage.getItem(IU_KEY); } catch (e) { return (profile = {}); }
    if (v && typeof v.then === 'function') {
      loading = Promise.resolve(v).then((t) => (profile = parse(t, true)), () => (profile = {})).finally(() => { loading = null; });
      return loading;
    }
    return (profile = parse(v, true));
  }
  return (profile = parse(localGet(), false));
}

// The same account can be open in an older tab or on another device. So before writing, read what is stored now and
// put only what the player changed here on top of it: an old tab never brings its old values back. A profile written
// by a newer version of the game is left alone.
let writing = Promise.resolve(); // one write after another
async function writeIU(changed) {
  let now = null;
  try { now = await iu.storage.getItem(IU_KEY); } catch (e) {}
  try { if (JSON.parse(now).v > VERSION) return; } catch (e) {}
  await iu.storage.setItem(IU_KEY, JSON.stringify({ v: VERSION, ...profile, ...parse(now, true), ...changed }));
}

// Merge a change into the profile and save it. Returns a Promise that settles when the save went through.
export function saveProfile(patch) {
  if (loading) return loading.then(() => saveProfile(patch)); // never write over a profile we have not read yet
  const next = cleanProfile({ ...profile, ...patch }), changed = {};
  for (const k in next) if (next[k] !== profile[k]) changed[k] = next[k];
  profile = next;
  if (iu && iu.storage) return (writing = writing.then(() => writeIU(changed)).catch(() => {}));
  localSet(JSON.stringify(profile));
  return Promise.resolve();
}

export const currentProfile = () => ({ ...profile });
export const savedRev = () => lastRev;
export function onSaved(fn) { listeners.saved.push(fn); }

if (iu && typeof iu.on === 'function') {
  try { iu.on('saved', (e) => { lastRev = e && e.rev !== undefined ? e.rev : lastRev; for (const fn of listeners.saved) fn(e); }); } catch (e) {}
}
