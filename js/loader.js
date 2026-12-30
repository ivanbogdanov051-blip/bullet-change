// Loading screen: tracer bullets fly across the screen in every direction and blow up,
// behind a glowing LOADING sign. Plain script (not a module) so it shows up before the game has downloaded.
// The game drives it through window.Loader: show(title, status), set(progress, status), hide().
// It also decides the language (window.Lang), so the very first frame is already in the player's language.

// ---------------------------------------------------------------- language
//  choice: 'auto' or a language the player picked. Auto = the language of IU Arena (IUArena.language), elsewhere the
//  first language of the browser that the game has, otherwise English. The pick is stored on its own, not in the
//  profile: IUArena.storage "lang.v1" in IU Arena, localStorage "bc_lang" on the website. Auto removes it again.
window.Lang = (() => {
  const LIST = ['en', 'ru', 'ar', 'es'], iu = globalThis.IUArena, recording = globalThis.IUArenaRecording === true;
  const known = (v) => { const c = String(v || '').toLowerCase().split(/[-_]/)[0]; return LIST.includes(c) ? c : null; };
  function auto() {
    if (iu && known(iu.language)) return known(iu.language);
    for (const l of navigator.languages || [navigator.language]) if (known(l)) return known(l);
    return 'en';
  }
  let store = null;
  if (recording) store = null; // a video recording neither reads nor writes anything
  else if (iu && iu.storage) {
    store = {
      get: () => iu.storage.getItem('lang.v1'),
      set: (v) => (v ? iu.storage.setItem('lang.v1', v) : iu.storage.removeItem ? iu.storage.removeItem('lang.v1') : iu.storage.setItem('lang.v1', '')),
    };
  } else if (typeof __ARENA__ === 'undefined') {
    store = {
      get: () => localStorage.getItem('bc_lang'),
      set: (v) => (v ? localStorage.setItem('bc_lang', v) : localStorage.removeItem('bc_lang')),
    };
  }
  const listeners = [];
  let picked = false;
  const L = {
    choice: 'auto', code: 'en', list: LIST,
    // switch now, without saving
    apply(choice) {
      L.choice = known(choice) || 'auto';
      L.code = known(choice) || auto();
      const d = document.documentElement;
      d.lang = L.code; d.dir = L.code === 'ar' ? 'rtl' : 'ltr';
      for (const fn of listeners) fn(L.code);
    },
    // the player picked a language (or Auto) in the menu or pause
    set(choice) {
      picked = true;
      L.apply(choice);
      try { Promise.resolve(store && store.set(known(choice) || '')).catch(() => {}); } catch (e) {}
    },
    on(fn) { listeners.push(fn); },
  };
  let v = null;
  try { v = store && store.get(); } catch (e) {}
  if (v && typeof v.then === 'function') { L.apply('auto'); v.then((x) => { if (known(x) && !picked) L.apply(x); }, () => {}); } else L.apply(v);
  return L;
})();

(() => {
  // the few words shown before the game itself has arrived (everything else: js/lang/text.js)
  const TEXT = {
    en: { title: 'LOADING', get: 'Downloading the game', slow: 'Still loading… slow connection?' },
    ru: { title: 'ЗАГРУЗКА', get: 'Скачиваем игру', slow: 'Всё ещё загружаем… медленный интернет?' },
    ar: { title: 'جارٍ التحميل', get: 'نحمّل اللعبة', slow: 'ما زلنا نحمّل… هل الاتصال بطيء؟' },
    es: { title: 'CARGANDO', get: 'Descargando el juego', slow: 'Seguimos cargando… ¿conexión lenta?' },
  };
  const word = (k) => TEXT[window.Lang.code][k];
  const root = document.getElementById('loader');
  const cv = document.getElementById('loaderFx');
  const ctx = cv.getContext('2d');
  const bar = root.querySelector('.ldBar i');
  const titleEl = root.querySelector('.ldTitle');
  const statusEl = root.querySelector('.ldStatus');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLS = ['#00f0ff', '#ff2bd6', '#ffd23f', '#4ade80', '#ff7a1a', '#a78bfa'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[(Math.random() * a.length) | 0];

  let W = 0, H = 0, pr = 1;
  function resize() {
    pr = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * pr); cv.height = Math.round(H * pr);
    ctx.setTransform(pr, 0, 0, pr, 0, 0);
    ctx.fillStyle = '#0b0614'; ctx.fillRect(0, 0, W, H);
  }
  addEventListener('resize', resize);

  const bullets = [], sparks = [], booms = [], smoke = [], flashes = [];
  let shake = 0, spawnT = 0;

  // a bullet starts at a muzzle flash somewhere (often just off screen) and flies off in any direction
  function fire() {
    const edge = Math.random() < 0.55;
    let x, y;
    if (edge) {
      const s = (Math.random() * 4) | 0;
      x = s === 0 ? -20 : s === 1 ? W + 20 : rnd(0, W);
      y = s === 2 ? -20 : s === 3 ? H + 20 : rnd(0, H);
    } else { x = rnd(0.05, 0.95) * W; y = rnd(0.05, 0.95) * H; }
    // edge bullets head roughly inward, the others go anywhere
    const toward = Math.atan2(H * rnd(0.2, 0.8) - y, W * rnd(0.2, 0.8) - x);
    const ang = edge ? toward + rnd(-0.6, 0.6) : rnd(0, Math.PI * 2);
    const sp = rnd(900, 1700) * Math.min(1.4, Math.max(0.7, W / 1400));
    const col = pick(COLS);
    bullets.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, t: 0, life: rnd(0.28, 0.85), col });
    if (!edge) flashes.push({ x, y, ang, t: 0, col });
  }

  function explode(x, y, col) {
    const big = Math.random() < 0.3;
    const R = (big ? rnd(90, 150) : rnd(45, 85)) * Math.min(1.3, Math.max(0.6, W / 1400));
    booms.push({ x, y, R, t: 0, dur: big ? 0.55 : 0.4, col });
    const n = calm ? 8 : big ? 34 : 18;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(0.4, 1) * R * rnd(4, 9);
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - R * 1.5, t: 0, life: rnd(0.35, 0.9), col: Math.random() < 0.5 ? '#ffd27a' : col });
    }
    for (let i = 0; i < (big ? 6 : 3); i++) {
      const a = rnd(0, Math.PI * 2), s = rnd(10, 60);
      smoke.push({ x: x + Math.cos(a) * R * 0.2, y: y + Math.sin(a) * R * 0.2, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 25, r: R * rnd(0.35, 0.6), t: 0, life: rnd(0.9, 1.6) });
    }
    if (!calm) shake = Math.min(14, shake + (big ? 9 : 4));
  }

  let last = performance.now(), raf = 0, running = false;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; // (a late first frame can carry a time before 'last')
    spawnT -= dt;
    const rate = calm ? 2.5 : 10;
    while (spawnT <= 0) { spawnT += rnd(0.3, 1.7) / rate; if (bullets.length < 45) fire(); }

    // fade the last frame a little: gives the tracers a motion blur
    ctx.setTransform(pr, 0, 0, pr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(11,6,20,0.33)';
    ctx.fillRect(0, 0, W, H);
    shake *= Math.exp(-9 * dt);
    if (shake > 0.2) ctx.translate(rnd(-shake, shake), rnd(-shake, shake));

    // smoke (dark, drawn normally)
    for (let i = smoke.length - 1; i >= 0; i--) {
      const s = smoke[i]; s.t += dt;
      if (s.t > s.life) { smoke.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.97; s.r += dt * 30;
      const k = s.t / s.life;
      ctx.fillStyle = `rgba(40,30,55,${(0.35 * (1 - k)).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
    }

    ctx.globalCompositeOperation = 'lighter';
    // muzzle flashes
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i]; f.t += dt;
      if (f.t > 0.08) { flashes.splice(i, 1); continue; }
      const a = 1 - f.t / 0.08;
      ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.ang);
      ctx.fillStyle = `rgba(255,220,140,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(34, 0); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // bullets with tracers
    ctx.lineCap = 'round';
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i]; b.t += dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.t >= b.life) { bullets.splice(i, 1); explode(b.x, b.y, b.col); continue; }
      const tx = b.x - b.vx * 0.07, ty = b.y - b.vy * 0.07;
      const g = ctx.createLinearGradient(tx, ty, b.x, b.y);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, b.col);
      ctx.strokeStyle = g; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(b.x, b.y, 2.6, 0, 6.283); ctx.fill();
    }
    // explosions: a hot flash, a fireball and a shockwave ring
    for (let i = booms.length - 1; i >= 0; i--) {
      const e = booms[i]; e.t += dt;
      const k = e.t / e.dur;
      if (k >= 1) { booms.splice(i, 1); continue; }
      const r = e.R * (0.25 + 0.75 * (1 - (1 - k) * (1 - k)));
      const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
      const a = 1 - k;
      g.addColorStop(0, `rgba(255,255,235,${a.toFixed(3)})`);
      g.addColorStop(0.3, `rgba(255,190,80,${(0.9 * a).toFixed(3)})`);
      g.addColorStop(0.65, `rgba(255,70,40,${(0.5 * a).toFixed(3)})`);
      g.addColorStop(1, 'rgba(120,20,60,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, 6.283); ctx.fill();
      ctx.strokeStyle = e.col; ctx.globalAlpha = Math.max(0, 0.8 - k);
      ctx.lineWidth = 3 * (1 - k) + 0.5;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.R * (0.3 + 1.3 * k), 0, 6.283); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // sparks fall with gravity
    ctx.lineWidth = 2;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.t += dt;
      if (s.t > s.life) { sparks.splice(i, 1); continue; }
      s.vy += 900 * dt; s.vx *= 0.985;
      const ox = s.x, oy = s.y;
      s.x += s.vx * dt; s.y += s.vy * dt;
      ctx.strokeStyle = s.col; ctx.globalAlpha = 1 - s.t / s.life;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(s.x, s.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (sparks.length > 700) sparks.splice(0, sparks.length - 700);

    // progress bar creeps toward the target so it never looks stuck
    shown += (Math.max(target, shown + (creepTo - shown) * 0.004) - shown) * Math.min(1, dt * 8);
    bar.style.width = (Math.min(1, shown) * 100).toFixed(1) + '%';
  }

  let target = 0, shown = 0, creepTo = 0.9, shownAt = performance.now(), hideT = 0, slowT = 0;
  function start() {
    if (running || globalThis.IUArenaRecording === true) return; // a video recording draws its own frames, no animation here
    running = true; last = performance.now();
    raf = requestAnimationFrame(tick);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  let own = true; // showing the words above, not a text from the game
  const L = window.Loader = {
    active: true,
    texts: TEXT,
    show(title = word('title'), status = '') {
      own = false;
      clearTimeout(hideT);
      L.active = true;
      titleEl.textContent = title; statusEl.textContent = status;
      target = 0; shown = 0; creepTo = 0.9; shownAt = performance.now();
      root.classList.remove('hidden', 'out');
      resize(); start();
    },
    set(p, status) {
      target = Math.max(target, p);
      if (status != null) { statusEl.textContent = status; own = false; }
    },
    // fades out once it has been up for at least minMs, so the show isn't just a flicker
    hide(minMs = 1000) {
      clearTimeout(hideT);
      const wait = Math.max(0, minMs - (performance.now() - shownAt));
      hideT = setTimeout(() => {
        target = 1;
        hideT = setTimeout(() => {
          root.classList.add('out');
          hideT = setTimeout(() => { root.classList.add('hidden'); stop(); L.active = false; clearTimeout(slowT); }, 420);
        }, 260);
      }, wait);
    },
  };
  resize(); start();
  L.set(0.08);
  const words = () => { if (own) { titleEl.textContent = word('title'); statusEl.textContent = word('get'); } };
  words(); window.Lang.on(words);
  // if the game still isn't up after a long while, say so instead of looking frozen
  slowT = setTimeout(() => { if (L.active) statusEl.textContent = word('slow'); }, 20000);
})();
