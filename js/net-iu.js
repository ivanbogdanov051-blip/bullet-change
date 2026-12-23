// ============================================================
//  NET for IU Arena: the same interface as net.js (PeerJS), carried by IU rooms instead.
//  The IU Arena build uses this file in place of net.js; the game code does not change.
//
//  - enterRoom() is called once, when the player picks the online game (PLAY).
//  - Everyone in the room sends their own messages to everyone (iu.send); there is no relay.
//  - One player runs the bots, like the PeerJS host: the lowest IU id among the players who are
//    actually playing (in a match, page visible). Alone in the room you play with bots.
//  - Messages are batched: at most 20 sends a second, each under 4 KiB.
//  - Every batch is checked: sender, kind, sequence number (repeats are dropped), field types,
//    and that a player only speaks for itself and its own bots.
//  - Without IUArena (preview, plain web page) or when the room is unreachable you play offline with bots.
// ============================================================
const iu = globalThis.IUArena;
const KIND = 'bc1';
const MAX_BYTES = 3800;   // IU: up to 4 KiB per message (room for the envelope)
const RATE = 20;          // IU: up to 20 messages per second
const ACTIVE_MS = 3000;   // a player counts as "playing" for 3 s after its last batch that said so
const TYPES = new Set(['s', 'shot', 'hit', 'death', 'fx', 'leave', 'chat']);
// state packets are sent as arrays in this key order (half the size of the object)
const S_KEYS = ['q', 'id', 'n', 'c', 'b', 'p', 'v', 'ya', 'pi', 'hp', 'mh', 'al', 'sp', 'sc', 'k', 'd', 'u', 'g', 'f', 'o', 'gl', 'bl', 'ga', 'ko', 'kk', 'cs', 'fb', 'og', 'sh', 'em'];
const enc = new TextEncoder();
const bytes = (x) => enc.encode(JSON.stringify(x)).length;
const idOf = (p) => (p && typeof p === 'object' ? p.id : p);
const isColor = (c) => typeof c === 'string' && /^#[0-9a-f]{3,8}$/i.test(c);
const isVec = (a) => Array.isArray(a) && a.length === 3 && a.every(Number.isFinite);

function enterRoom(onRoom, onAction, onOffline) {
  if (!iu) return false;
  iu.on('room', onRoom);
  iu.on('message', onAction);
  iu.on('offline', onOffline);
  iu.join();
  return true;
}

// numbers must be finite, strings short, arrays and nesting small
function sane(x, depth = 0) {
  if (x === null || typeof x === 'boolean') return true;
  if (typeof x === 'number') return Number.isFinite(x);
  if (typeof x === 'string') return x.length <= 120;
  if (depth > 5) return false;
  if (Array.isArray(x)) return x.length <= 64 && x.every((v) => sane(v, depth + 1));
  if (typeof x === 'object') { const k = Object.keys(x); return k.length <= 48 && k.every((key) => key.length <= 8 && sane(x[key], depth + 1)); }
  return false;
}

function pack(m) { return m.t === 's' ? ['s', ...S_KEYS.map((k) => (m[k] === undefined ? null : m[k]))] : m; }
function unpack(raw) {
  if (Array.isArray(raw)) {
    if (raw[0] !== 's' || raw.length !== S_KEYS.length + 1) return null;
    const m = { t: 's' };
    S_KEYS.forEach((k, i) => { if (raw[i + 1] !== null) m[k] = raw[i + 1]; });
    return m;
  }
  return raw && typeof raw === 'object' && TYPES.has(raw.t) ? raw : null;
}

export class Net {
  constructor(onMessage, onStatus) {
    this.onMessage = onMessage;
    this.onStatus = onStatus || (() => {});
    this.isHost = false;
    this.connected = false;
    this.offline = false;
    this.canHost = () => true; // set by the game: only active players run the bots
    this.started = false;
    this.self = null;
    this.players = new Set();  // other IU ids in the room
    this.owner = new Map();    // player id (or a bot's player id) -> IU id that speaks for it
    this.ents = new Map();     // entity id (player or bot) -> IU id, to announce who left
    this.lastSeq = new Map();  // IU id -> {e, n} of the last batch taken
    this.activeAt = new Map(); // IU id -> time of the last "I am playing" batch
    this.queue = [];
    this.states = new Map();   // newest state packet per entity, waiting to be sent
    this.tokens = RATE;
    this.lastTick = performance.now();
    this.epoch = Math.floor(Math.random() * 2 ** 30);
    this.seq = 0;
    this.received = 0;         // messages from other players taken into the game
    this.rejected = 0;
    this.statusKey = '';
  }

  start() {
    if (this.started) return !!iu;
    this.started = true;
    if (!iu || typeof iu.join !== 'function') { this.offline = true; this.status('offline', 'Offline — playing with bots'); return false; }
    this.status('connecting', 'Joining a room…');
    enterRoom((r) => this.onRoom(r), (m) => this.onAction(m), () => this.onOffline());
    // no room after a while: play with bots meanwhile (the room still joins when it answers)
    setTimeout(() => { if (this.self === null && !this.offline) { this.offline = true; this.status('offline', 'No room yet — playing with bots…'); } }, 5000);
    setInterval(() => this.tick(), 50);
    setInterval(() => this.elect(), 1000);
    return true;
  }
  join() { return this.start(); }

  status(s, txt) {
    const key = s + '|' + txt;
    if (key === this.statusKey) return;
    this.statusKey = key;
    this.onStatus(s, txt);
  }

  onRoom(room) {
    const self = idOf(room && room.self);
    if (self === undefined || self === null) return;
    this.self = String(self);
    this.offline = false; this.connected = true;
    const list = Array.isArray(room.players) ? room.players : [];
    const now = new Set(list.map(idOf).filter((x) => x !== undefined && x !== null).map(String).filter((x) => x !== this.self));
    for (const old of this.players) if (!now.has(old)) this.dropPlayer(old);
    this.players = now;
    this.elect();
  }

  onOffline() {
    this.connected = false; this.offline = true; this.isHost = false;
    this.status('offline', 'Connection lost — playing with bots, reconnecting…');
  }

  // a player left the room: remove their avatar and their bots, forget their ids
  dropPlayer(from) {
    for (const [id, f] of [...this.ents]) if (f === from) { this.ents.delete(id); this.onMessage({ t: 'leave', id }); }
    for (const [k, f] of [...this.owner]) if (f === from) this.owner.delete(k);
    this.lastSeq.delete(from); this.activeAt.delete(from);
  }

  // the bot runner: lowest IU id among the players who are playing right now
  elect() {
    if (this.self === null || this.offline) return;
    const t = performance.now(), cands = [];
    if (this.canHost()) cands.push(this.self);
    for (const p of this.players) if (t - (this.activeAt.get(p) ?? -1e9) < ACTIVE_MS) cands.push(p);
    cands.sort();
    this.isHost = cands.length > 0 && cands[0] === this.self;
    const n = this.players.size + 1;
    this.status(this.isHost ? 'host' : 'client', 'Online · room of ' + n + (this.isHost ? ' · you run the bots' : ''));
  }

  // may this IU id speak for this player / bot id? The first sender of an id owns it.
  claim(id, from) {
    if (typeof id !== 'string' || !id || id.length > 48) return false;
    const bm = /^bot-(.+)-\d+$/.exec(id); // bot ids carry the id of the player who runs them
    const key = bm ? bm[1] : id;
    const o = this.owner.get(key);
    if (o === undefined) { this.owner.set(key, from); return true; }
    return o === from;
  }

  allowed(m, from) {
    if (!sane(m)) return false;
    switch (m.t) {
      case 's':
        if (!this.claim(m.id, from) || !isVec(m.p) || (m.v !== undefined && !isVec(m.v)) || !isColor(m.c) || (m.g !== undefined && !isColor(m.g))) return false;
        if (typeof m.n !== 'string' || ![m.ya, m.pi, m.hp, m.mh].every(Number.isFinite)) return false;
        m.n = m.n.slice(0, 16);
        if (m.sc !== undefined) m.sc = Math.min(4, Math.max(0.3, +m.sc || 1));
        if (m.o !== undefined) m.o = Math.min(12, Math.max(0, m.o | 0));
        this.ents.set(m.id, from);
        return true;
      case 'shot': return this.claim(m.o, from) && Array.isArray(m.b) && m.b.every((a) => Array.isArray(a) && a.length >= 9 && [0, 1, 2, 3, 4, 5, 6, 8].every((i) => Number.isFinite(a[i])) && isColor(a[7]));
      case 'death': return this.claim(m.id, from) && isVec(m.p) && isColor(m.c) && (m.killer === null || typeof m.killer === 'string');
      case 'chat': return this.claim(m.id, from) && typeof m.x === 'string';
      case 'leave': { const ok = this.claim(m.id, from); if (ok) this.ents.delete(m.id); return ok; }
      case 'hit': return typeof m.to === 'string' && Number.isFinite(m.dmg) && Math.abs(m.dmg) <= 5000 && (m.from === undefined || this.claim(m.from, from)) && (m.kb === undefined || isVec(m.kb));
      case 'fx': return typeof m.k === 'string' && (m.o === undefined || typeof m.o !== 'string' || this.claim(m.o, from)) && (m.p === undefined || isVec(m.p));
    }
    return false;
  }

  onAction(msg) {
    const from = msg && msg.from !== undefined && msg.from !== null ? String(msg.from) : null;
    const data = msg && msg.data;
    if (from === null || from === this.self) return;
    if (!data || data.kind !== KIND || !Array.isArray(data.m) || data.m.length > 200 || !Number.isInteger(data.e) || !Number.isInteger(data.n)) { this.rejected++; return; }
    const last = this.lastSeq.get(from);
    if (last && last.e === data.e && data.n <= last.n) { this.rejected++; return; } // repeated or stale batch
    this.lastSeq.set(from, { e: data.e, n: data.n });
    if (!this.players.has(from)) this.players.add(from);
    if (data.a) this.activeAt.set(from, performance.now()); else this.activeAt.delete(from);
    for (const raw of data.m) {
      const m = unpack(raw);
      if (!m || !this.allowed(m, from)) { this.rejected++; continue; }
      this.received++;
      this.onMessage(m);
    }
  }

  send(msg) {
    if (this.self === null || !msg || !TYPES.has(msg.t)) return;
    // what we send for ourselves and our bots is ours: nobody else may speak for these ids
    const own = msg.t === 'hit' ? msg.from : msg.t === 'shot' || msg.t === 'fx' ? msg.o : msg.id;
    if (typeof own === 'string') this.claim(own, this.self);
    if (msg.t === 's') { this.states.set(msg.id, pack(msg)); return; }
    // a big volley does not fit in one IU message: split its bullets (same bullets, more packets)
    if (msg.t === 'shot' && Array.isArray(msg.b) && msg.b.length > 1 && bytes(msg) > MAX_BYTES - 60) {
      const h = msg.b.length >> 1;
      this.send({ ...msg, b: msg.b.slice(0, h) }); this.send({ ...msg, b: msg.b.slice(h) });
      return;
    }
    this.queue.push(pack(msg));
    if (this.queue.length > 400) this.queue.shift();
  }
  // send one message right away (if the rate allows): used by IUArenaTest.send()
  sendNow(msg) { this.send(msg); return this.flush(); }

  tick() {
    const t = performance.now();
    this.tokens = Math.min(RATE, this.tokens + ((t - this.lastTick) / 1000) * RATE);
    this.lastTick = t;
    if (this.tokens >= 1) this.flush();
  }

  // one IU message: events first, then the newest state of each entity, all under MAX_BYTES
  flush() {
    if (this.self === null || this.tokens < 1 || (!this.queue.length && !this.states.size)) return false;
    const m = [];
    let size = 60;
    while (this.queue.length) {
      const b = bytes(this.queue[0]) + 1;
      if (b > MAX_BYTES - 60) { this.queue.shift(); continue; } // can never fit: drop it
      if (size + b > MAX_BYTES) break;
      m.push(this.queue.shift()); size += b;
    }
    for (const [id, s] of this.states) {
      const b = bytes(s) + 1;
      if (size + b > MAX_BYTES) break;
      m.push(s); size += b; this.states.delete(id);
    }
    if (!m.length) return false;
    this.tokens -= 1;
    try { iu.send({ kind: KIND, e: this.epoch, n: ++this.seq, a: this.canHost() ? 1 : 0, m }); } catch (e) { return false; }
    return true;
  }

  get peerCount() { return this.players.size; }
}
