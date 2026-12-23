// Builds the IU Arena package in arena/ from the same sources as the website:
//   arena/index.html  the page (index.html without PWA icons, manifest, preconnect, CDN scripts, service worker)
//   arena/style.css   local @font-face (fonts/*.woff2) + css/style.css
//   arena/game.js     js/loader.js + js/main.js and every module it imports, three.js 0.160.0 included,
//                     one plain script with no imports; js/net.js (PeerJS) is swapped for js/net-iu.js (IU rooms)
//   arena/fonts/      Rubik and Russo One (SIL Open Font License), latin + cyrillic
// Run: npm run build:arena
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'arena');
const r = (...p) => path.join(root, ...p);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });

// ---------- fonts: copy the woff2 files and write their @font-face rules
const FONTS = [
  ['russo-one', 'Russo One', [400], ['cyrillic', 'latin']],
  ['rubik', 'Rubik', [400, 600, 800], ['cyrillic', 'latin']],
];
let fontCss = '/* Local fonts (SIL Open Font License 1.1, see fonts/LICENSE-*.txt). No font service is contacted. */\n';
for (const [pkg, family, weights, subsets] of FONTS) {
  const dir = r('node_modules', '@fontsource', pkg);
  fs.copyFileSync(path.join(dir, 'LICENSE'), path.join(out, 'fonts', `LICENSE-${pkg}.txt`));
  for (const w of weights) for (const sub of subsets) {
    const css = fs.readFileSync(path.join(dir, `${w}.css`), 'utf8');
    const block = css.split('/* ').find((b) => b.startsWith(`${pkg}-${sub}-${w}-normal */`)) || '';
    const range = /unicode-range:\s*([^;]+);/.exec(block);
    if (!range) throw Error('no unicode-range in ' + pkg + ' ' + sub + ' ' + w);
    const file = `${pkg}-${sub}-${w}-normal.woff2`;
    fs.copyFileSync(path.join(dir, 'files', file), path.join(out, 'fonts', file));
    fontCss += `@font-face { font-family: '${family}'; font-style: normal; font-display: swap; font-weight: ${w}; src: url(fonts/${file}) format('woff2'); unicode-range: ${range[1].trim()}; }\n`;
  }
}
fs.writeFileSync(path.join(out, 'style.css'), fontCss + '\n' + fs.readFileSync(r('css', 'style.css'), 'utf8'));

// ---------- game.js: one classic script
const swapNet = {
  name: 'iu-net',
  setup(b) {
    b.onResolve({ filter: /^\.\/net\.js$/ }, (a) => (path.resolve(a.resolveDir) === r('js') ? { path: r('js', 'net-iu.js') } : undefined));
  },
};
const res = await build({
  entryPoints: [r('js', 'main.js')],
  bundle: true,
  format: 'iife',
  target: 'es2020',
  minify: false,
  legalComments: 'inline',
  define: { __ARENA__: 'true' },
  plugins: [swapNet],
  write: false,
  logLevel: 'warning',
  metafile: true,
});
const used = Object.keys(res.metafile.inputs);
if (used.some((f) => /js[\\/]net\.js$/.test(f))) throw Error('net.js (PeerJS) must not be in the Arena build');
if (!used.some((f) => /net-iu\.js$/.test(f))) throw Error('net-iu.js missing from the Arena build');
const loader = fs.readFileSync(r('js', 'loader.js'), 'utf8');
fs.writeFileSync(path.join(out, 'game.js'),
  '// BULLET CHANGE for IU Arena. Built by tools/build-arena.mjs from js/*.js and three.js 0.160.0 (MIT). Do not edit: edit js/ and rebuild.\n' +
  loader + '\n' + res.outputFiles[0].text);

// ---------- index.html: the website page without what Arena does not allow
let html = fs.readFileSync(r('index.html'), 'utf8');
const cut = (re, what) => { if (!re.test(html)) throw Error('index.html: cannot find ' + what); html = html.replace(re, ''); };
cut(/\s*<meta name="mobile-web-app-capable"[^>]*>/, 'mobile-web-app-capable');
cut(/\s*<meta name="apple-mobile-web-app-capable"[^>]*>/, 'apple-mobile-web-app-capable');
cut(/\s*<link rel="icon"[^>]*svg[^>]*>/, 'svg icon');
cut(/\s*<link rel="icon"[^>]*png[^>]*>/, 'png icon');
cut(/\s*<link rel="apple-touch-icon"[^>]*>/, 'apple-touch-icon');
cut(/\s*<link rel="manifest"[^>]*>/, 'manifest');
cut(/\s*<meta name="apple-mobile-web-app-title"[^>]*>/, 'apple title');
cut(/\s*<meta name="apple-mobile-web-app-status-bar-style"[^>]*>/, 'apple status bar');
cut(/\s*<link rel="preconnect"[^>]*>/, 'preconnect');
cut(/\s*<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, 'Google Fonts');
cut(/\s*<script defer src="https:\/\/unpkg\.com\/peerjs[^>]*><\/script>/, 'PeerJS');
cut(/\s*<script type="importmap">[\s\S]*?<\/script>/, 'importmap');
cut(/\s*<script src="js\/loader\.js"><\/script>/, 'loader.js');
cut(/\s*<script type="module" src="js\/main\.js"><\/script>/, 'main.js');
cut(/\s*<script>\s*\/\/ installable app[\s\S]*?<\/script>/, 'service worker script');
cut(/\s*<button id="installBtn"[^>]*>[^<]*<\/button>/, 'install button');
cut(/\s*<div id="installHint"[^>]*>[\s\S]*?<\/div>/, 'install hint');
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<link rel="stylesheet" href="style.css">');
html = html.replace('<button id="playBtn">', '<button id="playBtn" data-iu-start>');
html = html.replace(/\s*<\/body>/, '\n  <script src="game.js"></script>\n</body>');
if (!html.includes('data-iu-start') || !html.includes('href="style.css"')) throw Error('index.html transform failed');
if (/https?:\/\//.test(html)) throw Error('external URL left in arena/index.html: ' + html.match(/https?:\/\/\S+/)[0]);
fs.writeFileSync(path.join(out, 'index.html'), html);

// ---------- report
let total = 0;
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else { files.push(path.relative(out, p)); total += fs.statSync(p).size; } } })(out);
console.log(`arena/: ${files.length} files, ${(total / 1024).toFixed(0)} KiB`);
