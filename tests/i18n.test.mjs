// The four translations, checked without a browser. Run: node tests/i18n.test.mjs [--root <folder>]
// Nothing here falls back to another language: a missing key, parameter, plural form or name is an error.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const i = process.argv.indexOf('--root');
const ROOT = path.resolve(i > 0 ? process.argv[i + 1] : path.join(here, '..'));
const load = (f) => import(pathToFileURL(path.join(ROOT, 'js', f)).href);
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

const errors = [];
const bad = (m) => errors.push(m);
globalThis.window = { Lang: { code: 'en', choice: 'auto', on() {} } }; // js/i18n.js takes the language from here
const { DICT, LANGS } = await load('lang/text.js');
const { NAMES } = await load('lang/names.js');
const { UPGRADES } = await load('upgrades.js');
const { EMOTES } = await load('emotes.js');
const { t, upText, noteKey, isRTL } = await load('i18n.js');

const setLang = (l) => { window.Lang.code = l; };
const CYRILLIC = /[а-яё]/i, LATIN = /[a-z]{3,}/i;

// 1. the same keys, parameters and the right number of plural forms in every dictionary
if (LANGS.join() !== 'en,ru,ar,es') bad('languages: ' + LANGS);
const keys = Object.keys(DICT.en), FORMS = { en: 2, ru: 3, ar: 5, es: 2 };
const params = (s) => [...s.matchAll(/\{(\w+)/g)].map((m) => m[1]).sort().join();
for (const l of LANGS) {
  const own = Object.keys(DICT[l]);
  for (const k of keys) if (!own.includes(k)) bad(`${l}: no key ${k}`);
  for (const k of own) if (!keys.includes(k)) bad(`${l}: extra key ${k}`);
  for (const k of own) {
    const s = DICT[l][k];
    if (!s || !s.trim()) { bad(`${l} ${k}: empty`); continue; }
    if (params(s) !== params(DICT.en[k])) bad(`${l} ${k}: parameters {${params(s)}} instead of {${params(DICT.en[k])}}`);
    for (const m of s.matchAll(/\{\w+:([^}]*)\}/g)) if (m[1].split('/').length !== FORMS[l]) bad(`${l} ${k}: ${m[1].split('/').length} plural forms instead of ${FORMS[l]}`);
    if (l !== 'ru' && CYRILLIC.test(s)) bad(`${l} ${k}: Russian letters: ${s}`);
    if (l === 'es' && s === DICT.en[k] && /\w/.test(s.replace(/\{[^}]*\}/g, '')) && s.split(/\s+/).length > 2) bad(`es ${k}: same as English: ${s}`);
    if (l !== 'ar' && isRTL(s)) bad(`${l} ${k}: Arabic letters: ${s}`);
  }
}

// 2. every key the code and the page ask for exists, and no text is left over
const src = fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js')).map((f) => read('js/' + f)).join('\n') + read('index.html');
const asked = new Set([...src.matchAll(/data-(?:iu-i18n|i18n-ph)="([a-z][\w-]*\.[\w.-]+)"/gi)].map((m) => m[1]));
for (const m of src.matchAll(/\b(?:tr|t|th|floatText|status|onStatus)\(\s*(?:'(?:connecting|offline|host|client)',\s*)?'([a-z][\w-]*\.[\w.-]+)'/gi)) if (!m[1].endsWith('.')) asked.add(m[1]);
for (const k of asked) if (!keys.includes(k)) bad('the game asks for a text that does not exist: ' + k);
// announcements are written again when the language changes, so they are functions, never ready-made strings
for (const m of src.matchAll(/\bannounce\((?!\(\) =>|text, color\))[^\n]{0,40}/g)) bad('announce() needs a function: ' + m[0]);
if (asked.size < 80) bad('only ' + asked.size + ' keys found in the code: the search is broken');
const words = new Set([...src.matchAll(/['"`]([a-z][\w-]*\.[\w.-]*)/gi)].map((m) => m[1]));
const used = (k) => words.has(k) || [...words].some((w) => w.endsWith('.') && k.startsWith(w)) || /^(st|note|sign|bb)\./.test(k);
for (const k of keys) if (!used(k)) bad('text that nothing uses: ' + k);

// 3. names of every upgrade, weapon, outfit and emote
const need = new Set([...UPGRADES.map((u) => u.name), ...EMOTES.map((e) => e.name)]);
for (const m of (read('js/cosmetics.js') + read('js/styles.js')).matchAll(/\bn(?:ame)?: '((?:[^'\\]|\\.)+)'/g)) need.add(m[1].replace(/\\'/g, "'"));
for (const n of need) {
  const v = NAMES.get(n);
  if (!v) { bad('no translated name: ' + n); continue; }
  for (const l of LANGS) if (!v[l] || !v[l].trim()) bad(`${l}: empty name of ${n}`);
  if (!isRTL(v.ar)) bad(`ar: name without Arabic letters: ${n} = ${v.ar}`);
  if (LATIN.test(v.ru) && !CYRILLIC.test(v.ru)) bad(`ru: untranslated name: ${n} = ${v.ru}`);
}

// 4. what each of the upgrades does, in each language: no holes, no text of another language, no unfilled parameters
for (const l of LANGS) {
  setLang(l);
  for (const u of UPGRADES) {
    let s; try { s = upText(u); } catch (e) { bad(`${l} ${u.name}: ${e.message}`); continue; }
    if (!s || /undefined|NaN|null|[{}#]|\[object/.test(s)) bad(`${l} ${u.name}: ${s}`);
    if (l === 'ar' ? !isRTL(s) : isRTL(s)) bad(`${l} ${u.name}: wrong letters: ${s}`);
    if (l === 'ru' ? !CYRILLIC.test(s) : CYRILLIC.test(s)) bad(`${l} ${u.name}: wrong letters: ${s}`);
  }
}
const names = new Set(UPGRADES.map((u) => noteKey(u.name)));
for (const k of keys) if (k.startsWith('note.') && !names.has(k)) bad('note of an upgrade that does not exist: ' + k);

// 5. plural forms really picked by number
const plural = keys.find((k) => /\{n:/.test(DICT.en[k]) && params(DICT.en[k]) === 'n');
const seen = {};
for (const l of LANGS) { setLang(l); seen[l] = new Set([1, 2, 5, 11, 100].map((n) => t(plural, { n }).replace(/[\d\s\u2066-\u2069]/g, ''))).size; }
if (seen.en !== 2 || seen.es !== 2 || seen.ru !== 3 || seen.ar < 4) bad('plural forms of ' + plural + ': ' + JSON.stringify(seen));

console.log(`${keys.length} texts and ${need.size} names in ${LANGS.length} languages, ${UPGRADES.length} upgrade descriptions in each, ${asked.size} keys asked for by the code`);
if (errors.length) { console.log('FAIL i18n: ' + errors.length + ' problems\n  ' + errors.slice(0, 60).join('\n  ')); process.exit(1); }
console.log('PASS i18n');
