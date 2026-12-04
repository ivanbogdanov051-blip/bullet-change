// ============================================================
//  NET — PeerJS star network, ONE public free-for-all lobby.
//  Whoever arrives first claims the well-known host id and relays
//  everything. If the host leaves, the remaining players race to
//  claim the id again (automatic host migration). No codes needed.
//  The host runs the bots, so only a player who is actually playing
//  (in game, page visible) may host: an idle host hands the lobby over.
// ============================================================
const HOST_ID = 'bulletchange-rooftop-ffa-v2-host';

export class Net {
  constructor(onMessage, onStatus) {
    this.onMessage = onMessage;
    this.onStatus = onStatus || (() => {});
    this.isHost = false;
    this.connected = false;
    this.offline = false;
    this.hostPeer = null;
    this.clientPeer = null;
    this.hostConn = null;
    this.hostFast = null;       // unordered channel for position updates (no waiting on lost packets)
    this.conns = new Set();
    this.fast = new Map();      // host: reliable conn -> its fast channel
    this.connPlayer = new Map();
    this.retrying = false;
    this.lastRecv = 0;
    this.fails = 0;
    this.canHost = () => true; // set by the game: only active players host
    this.idleT = 0;
  }

  start() {
    if (typeof Peer === 'undefined') { this.offline = true; this.onStatus('offline', 'PeerJS failed to load — playing offline'); return; }
    this.tryHost();
    setInterval(() => this.watchdog(), 1000);
  }

  status(s, txt) { this.onStatus(s, txt); }

  tryHost() {
    if (!this.canHost()) { this.becomeClient(); return; } // idle (menu / background): just watch, don't host
    this.status('connecting', 'Connecting to the city…');
    let p;
    try { p = new Peer(HOST_ID, { debug: 0 }); } catch (e) { this.fail(); return; }
    p.on('open', () => {
      this.hostPeer = p;
      this.isHost = true; this.connected = true; this.offline = false; this.fails = 0;
      if (this.clientPeer) { try { this.clientPeer.destroy(); } catch (e) {} this.clientPeer = null; }
      this.hostConn = null;
      this.status('host', 'Online · you are hosting the lobby');
      p.on('connection', (c) => this.accept(c));
    });
    p.on('disconnected', () => { if (this.hostPeer === p && !p.destroyed) setTimeout(() => { try { p.reconnect(); } catch (e) {} }, 1000); });
    p.on('error', (e) => {
      if (this.hostPeer === p) { console.warn('host peer error', e.type); return; }
      try { p.destroy(); } catch (er) {}
      if (e.type === 'unavailable-id') this.becomeClient();
      else this.fail();
    });
  }

  becomeClient() {
    if (this.clientPeer && !this.clientPeer.destroyed && this.clientPeer.open) { this.connectToHost(); return; }
    if (this.clientPeer) { try { this.clientPeer.destroy(); } catch (e) {} }
    const p = (this.clientPeer = new Peer({ debug: 0 }));
    p.on('open', () => this.connectToHost());
    p.on('error', (e) => {
      if (e.type === 'peer-unavailable') this.scheduleRetry(this.canHost() ? 300 : 2000);
      else if (!this.hostConn) this.fail();
    });
    p.on('disconnected', () => { if (!p.destroyed) setTimeout(() => { try { p.reconnect(); } catch (e) {} }, 1000); });
  }

  connectToHost() {
    const c = this.clientPeer.connect(HOST_ID, { serialization: 'json', reliable: true });
    let opened = false;
    c.on('open', () => {
      opened = true;
      this.hostConn = c; this.isHost = false; this.connected = true; this.offline = false; this.fails = 0;
      this.lastRecv = performance.now();
      this.status('client', 'Online · connected to lobby');
      // second, unordered channel just for 's' state packets
      const f = this.clientPeer.connect(HOST_ID, { serialization: 'json', reliable: false, metadata: { fast: 1 } });
      f.on('open', () => { if (this.hostConn === c) this.hostFast = f; });
      f.on('data', (d) => { this.lastRecv = performance.now(); this.onMessage(d); });
      f.on('close', () => { if (this.hostFast === f) this.hostFast = null; });
      f.on('error', () => { if (this.hostFast === f) this.hostFast = null; });
    });
    c.on('data', (d) => { this.lastRecv = performance.now(); this.onMessage(d); });
    c.on('close', () => { if (this.hostConn === c) this.lostHost(); });
    c.on('error', () => { if (this.hostConn === c) this.lostHost(); });
    setTimeout(() => { if (!opened) { try { c.close(); } catch (e) {} this.scheduleRetry(200); } }, 7000);
  }

  lostHost() {
    if (this.hostFast) { try { this.hostFast.close(); } catch (e) {} }
    this.hostFast = null;
    this.hostConn = null; this.connected = false;
    this.status('connecting', 'Host left — migrating lobby…');
    this.onMessage({ t: 'hostlost' });
    this.scheduleRetry(200 + Math.random() * 1200);
  }

  fail() {
    this.fails++;
    if (this.fails >= 3) { this.offline = true; this.status('offline', 'Offline — playing with bots, retrying…'); }
    this.scheduleRetry(1500 + Math.random() * 2000);
  }

  scheduleRetry(ms) {
    if (this.retrying || this.isHost) return;
    this.retrying = true;
    setTimeout(() => { this.retrying = false; if (!this.isHost && !this.hostConn) this.tryHost(); }, ms);
  }

  // stop hosting: close everyone, free the host id so an active player can take it
  resign() {
    const hp = this.hostPeer;
    this.isHost = false; this.connected = false; this.hostPeer = null;
    for (const c of this.conns) { try { c.close(); } catch (e) {} }
    for (const f of this.fast.values()) { try { f.close(); } catch (e) {} }
    this.conns.clear(); this.fast.clear(); this.connPlayer.clear();
    try { hp.destroy(); } catch (e) {}
    this.status('connecting', 'Handing the lobby to an active player…');
    this.scheduleRetry(2500);
  }

  watchdog() {
    if (this.isHost) {
      this.idleT = this.canHost() ? 0 : this.idleT + 1;
      if (this.idleT >= 3 && this.conns.size > 0) { this.idleT = 0; this.resign(); return; }
    }
    if (this.hostConn && performance.now() - this.lastRecv > 5000) {
      try { this.hostConn.close(); } catch (e) {}
      this.lostHost();
    }
  }

  accept(c) {
    if (c.metadata && c.metadata.fast) { this.acceptFast(c); return; }
    c.on('open', () => { this.conns.add(c); });
    c.on('data', (d) => {
      if (d && d.id && d.t === 's' && !d.b && !this.connPlayer.has(c)) this.connPlayer.set(c, d.id);
      this.onMessage(d);
      // relay to everyone else
      this.relay(d, c);
    });
    const drop = () => {
      if (!this.conns.has(c)) return;
      this.conns.delete(c);
      for (const [rc, f] of this.fast) if (rc === c) { try { f.close(); } catch (e) {} this.fast.delete(rc); }
      const pid = this.connPlayer.get(c);
      this.connPlayer.delete(c);
      if (pid) { const m = { t: 'leave', id: pid }; this.onMessage(m); this.send(m); }
    };
    c.on('close', drop);
    c.on('error', drop);
  }

  // fast channel: match it to the reliable connection of the same peer
  acceptFast(f) {
    f.on('open', () => {
      for (const c of this.conns) if (c.peer === f.peer) { this.fast.set(c, f); break; }
    });
    f.on('data', (d) => {
      let src = null;
      for (const [c, ff] of this.fast) if (ff === f) { src = c; break; }
      if (src && d && d.id && d.t === 's' && !d.b && !this.connPlayer.has(src)) this.connPlayer.set(src, d.id);
      this.onMessage(d);
      this.relay(d, src);
    });
    const drop = () => { for (const [c, ff] of this.fast) if (ff === f) this.fast.delete(c); };
    f.on('close', drop); f.on('error', drop);
  }
  sendTo(c, msg) {
    const f = msg.t === 's' ? this.fast.get(c) : null;
    try { (f && f.open ? f : c).send(msg); } catch (e) {}
  }
  relay(d, from) { for (const o of this.conns) if (o !== from && o.open) this.sendTo(o, d); }

  send(msg) {
    if (this.isHost) { for (const c of this.conns) if (c.open) this.sendTo(c, msg); }
    else if (this.hostConn && this.hostConn.open) {
      const ch = msg.t === 's' && this.hostFast && this.hostFast.open ? this.hostFast : this.hostConn;
      try { ch.send(msg); } catch (e) {}
    }
  }

  get peerCount() { return this.isHost ? this.conns.size : 0; }
}
