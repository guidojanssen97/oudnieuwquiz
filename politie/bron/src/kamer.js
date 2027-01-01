// Een potje: lobby, zetten uitwisselen en de stand bijhouden. Er is geen server die meekijkt of beslist:
// elke speler tekent zijn eigen zetten, en elk apparaat rekent daarmee dezelfde stand uit.
import { Lijn, SERVERS } from './lijn.js';
import { kamerSleutel, dicht, open, nieuwIk, Ik, idVan, klopt, kluis, openKluis, samen } from './geheim.js';
import { speel, plaatsen, mag, bereikC, C, LOC, NL } from './spel.js';
import { bot } from './bot.js';

const LS = { lees(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, zet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }, weg(k) { try { localStorage.removeItem(k); } catch {} } };
export const nette = (s) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14);
const wacht = (ms) => new Promise((r) => setTimeout(r, ms));
const BOTNAMEN = ['Robo-Rik', 'Robo-Mia', 'Robo-Sem', 'Robo-Fien', 'Robo-Bas', 'Robo-Noor', 'Robo-Job', 'Robo-Lot'];

/** Eén deelnemer met eigen sleutels: jijzelf, of een computerspeler op het apparaat van de maker. */
export class Speler {
  constructor(kamer, ik) { this.kamer = kamer; this.ik = ik; this.id = ik.id; this.cache = new Map(); this.weet = null; this.bezig = false; }
  get plek() { return this.kamer.start?.sp.find((p) => p.id === this.id); }
  async _lees(van, s) { if (!this.cache.has(s)) { const p = this.kamer.start.sp.find((x) => x.id === van); let v = null; try { v = await this.ik.lees(p.bp, s); } catch {} this.cache.set(s, v); } return this.cache.get(s); }
  /** alles wat deze speler deze ronde mag weten, en niets anders */
  async bekijk() {
    const S = this.kamer.S, w = { r: S.r, plan: {}, niet: {}, vast: null, kies: {}, tap: {} }; if (!this.plek || !S.r) return (this.weet = w);
    for (const [van, b] of Object.entries(S.bel || {})) {
      if (b.p?.[this.id]) w.plan[van] = await this._lees(van, b.p[this.id]);
      for (const k of C) if (b.n?.[k]?.[this.id]) w.niet[k] = (await this._lees(van, b.n[k][this.id]))?.l;
      if (van === this.id && b.v) w.vast = await this._lees(van, b.v);
    }
    if (S.fase !== 'bel' && S.fase !== 'tap') for (const p of S.cs) {
      const k = (this.kamer.docs[p.id]?.[S.r] || []).find((x) => x.t === 'kies'); if (!k) continue;
      if (p.id === this.id) w.kies = (await this._lees(p.id, k.z)) || {};
      for (const c of p.c) if (k.nt?.[c] && S.taps?.[c]?.id === this.id) w.tap[c] = (await this._lees(p.id, k.nt[c]))?.l;
    }
    return (this.weet = w);
  }
  _zet(r, a) { return this.kamer.zet(this, r, a); }
  // ---- zetten ----
  bureau(b) { return this._zet(0, { t: 'bureau', b }); }
  async bel({ vast, plan, niet, naar }) {
    const S = this.kamer.S, sp = this.kamer.start.sp, P = (id) => sp.find((x) => x.id === id), a = { t: 'bel', naar, p: {}, n: {} };
    // vangnet: een zet die niet klopt met de eigen kaarten verlaat dit apparaat nooit
    const heen = { [plan.c]: plan.l, ...(vast ? { [vast.c]: vast.l } : {}) };
    if (this.plek.c.some((c) => heen[c] == null || niet[c] == null || heen[c] === niet[c] || !bereikC(S.pos[c]).includes(heen[c]) || !bereikC(S.pos[c]).includes(niet[c]))) throw new Error('bel klopt niet');
    for (const id of new Set([this.id, naar])) a.p[id] = await this.ik.voor(P(id).bp, plan);
    for (const k of Object.keys(niet)) { a.n[k] = {}; for (const p of S.cs) a.n[k][p.id] = await this.ik.voor(p.bp, { l: niet[k] }); }
    if (vast) { const q = await kluis(this.ik, { l: vast.l, p: false }, S.as, S.cs.filter((p) => p.id !== this.id)); a.vast = vast.c; a.e = { [vast.c]: q.e }; a.v = await this.ik.voor(this.ik.bp, { c: vast.c, l: vast.l, k: q.k }); }
    return this._zet(S.r, a);
  }
  tapv(bij) { return this._zet(this.kamer.S.r, { t: 'tapv', bij }); }
  tap(bij) { return this._zet(this.kamer.S.r, { t: 'tap', bij }); }
  async kies(d) {
    const S = this.kamer.S, a = { t: 'kies', e: {}, nt: {} }, z = {}; await this.bekijk();
    for (const k of Object.keys(d)) if (d[k].l === this.weet.niet[k] || !bereikC(S.pos[k]).includes(d[k].l)) throw new Error('kies klopt niet');
    for (const k of Object.keys(d)) { const q = await kluis(this.ik, { l: d[k].l, p: !!d[k].p }, S.as, S.cs.filter((p) => p.id !== this.id)); a.e[k] = q.e; z[k] = { l: d[k].l, p: !!d[k].p, k: q.k }; }
    for (const k of this.plek.c) if (S.taps[k]) a.nt[k] = await this.ik.voor(this.kamer.start.sp.find((p) => p.id === S.taps[k].id).bp, { l: this.weet.niet[k] });
    a.z = await this.ik.voor(this.ik.bp, z); return this._zet(S.r, a);
  }
  kijk(b) { return this._zet(this.kamer.S.r, { t: 'kijk', b }); }
  beweeg(m) { return this._zet(this.kamer.S.r, { t: 'zet', m }); }
  pak(l, wie) { return this._zet(this.kamer.S.r, { t: 'pak', l, wie }); }
  /** onthullen gaat vanzelf */
  async onthul() {
    const S = this.kamer.S, p = this.plek; if (!p || S.fase !== 'toon' || this.bezig) return;
    const eig = this.kamer.docs[this.id]?.[S.r] || [], open = C.filter((k) => !this.kamer.dest[S.r + ':' + k]);
    if (p.c.some((k) => open.includes(k)) && !eig.some((x) => x.t === 'toon')) {
      this.bezig = true; try { await this.bekijk(); const k = {}; if (this.weet.vast) k[this.weet.vast.c] = this.weet.vast.k; for (const c of Object.keys(this.weet.kies)) k[c] = this.weet.kies[c].k; await this._zet(S.r, { t: 'toon', k }); } finally { this.bezig = false; }
    }
  }
  async help() { // reserve: iemand is zijn verbinding kwijt, geef onze helft van de sleutel
    const S = this.kamer.S, p = this.plek; if (!p || S.fase !== 'toon') return;
    const eig = this.kamer.docs[this.id]?.[S.r] || [], d = {};
    for (const k of C) if (!this.kamer.dest[S.r + ':' + k] && !p.c.includes(k) && !eig.some((x) => x.t === 'deel' && x.d[k])) { const e = this.kamer.kluisVan(k), s = (p.a.length ? e?.a : e?.b)?.[this.id]; if (s) d[k] = await this._lees(S.eigC(k).id, s); }
    if (Object.keys(d).length && this.kamer.S === S) await this._zet(S.r, { t: 'deel', d });
  }
}

export class Kamer {
  constructor(code, { servers = SERVERS, bij } = {}) {
    this.code = code; this.servers = servers; this.bij = bij || (() => {}); this.lobby = null; this.docs = {}; this.sigs = {}; this.dest = {}; this.S = null; this.start = null;
    this.gezien = {}; this.namen = {}; this.los = []; this.bots = []; this.w = { n: 0, naam: '', kant: 'c', mee: false }; this.rij = Promise.resolve(); this.online = 0; this.ooit = false; this.weg = new Map(); this.lobbyGezien = 0; this.docGezien = {};
  }
  // ---- opslag: elk tabblad heeft een eigen plek, zodat je ook met twee tabbladen kunt testen ----
  static bewaard() { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), m = /^pc:([A-Z0-9]{4}):(\d+)$/.exec(k); if (!m) continue; const v = LS.lees(k); if (!v || Date.now() - v.t > 86400e3) { LS.weg(k); i--; continue; } o.push({ code: m[1], slot: m[2], ...v }); } } catch {} return o.sort((a, b) => b.t - a.t); }
  async _slot() {
    const pak = (n) => new Promise((ok) => { if (!navigator.locks) return ok(true); navigator.locks.request(`pc:${this.code}:${n}`, { ifAvailable: true }, (l) => { ok(!!l); return l ? new Promise((r) => { this._los = r; }) : undefined; }).catch(() => ok(true)); });
    let eigen = null; try { eigen = sessionStorage.getItem('pc:' + this.code); } catch {}
    const alle = Kamer.bewaard().filter((x) => x.code === this.code).map((x) => x.slot), kand = [...new Set([eigen, ...alle].filter(Boolean))];
    let n = null;
    for (const k of kand) { if (await pak(k)) { n = k; break; } if (k === eigen) { await wacht(500); if (await pak(k)) { n = k; break; } } }
    if (n === null) { n = String(Date.now() % 1e9); await pak(n); }
    try { sessionStorage.setItem('pc:' + this.code, n); } catch {}
    this.slot = `pc:${this.code}:${n}`;
  }
  bewaar() { if (!this.slot || this.laden) return; this.vuil = false; LS.zet(this.slot, { t: Date.now(), ik: this.ik.j, w: this.w, host: this.host, bots: this.bots.map((b) => b.ik.j), lobby: this.lobbyRuw, docs: this.sigs, g: this.lobby?.g, naam: this.w.naam, weg: [...this.weg] }); }

  async begin({ naam, maak } = {}) {
    await this._slot(); const o = LS.lees(this.slot); if (!o && !naam) { this.stopt = true; this._los?.(); return false; } // gekopieerd tabblad: eerst een naam
    this.ik = await Ik.laad(o?.ik || (await nieuwIk())); this.ikS = new Speler(this, this.ik); this.host = !!(o?.host || maak);
    if (o) { this.w = o.w; this.weg = new Map(o.weg || []); for (const j of o.bots || []) this.bots.push(new Speler(this, await Ik.laad(j))); }
    if (naam && nette(naam) !== this.w.naam) { this.w.naam = nette(naam); this.w.n++; }
    this.k = await kamerSleutel(this.code);
    this.laden = true; if (o?.lobby) await this._lobby(o.lobby); for (const d of Object.values(o?.docs || {})) await this._doc(d); this.laden = false; this.bewaar();
    if (this.stopt) return;
    this.lijn = new Lijn(this.servers, this.k.topic, (t, s) => { this.rij = this.rij.then(() => this._in(t, s)).catch(() => {}); }, (n, nieuw) => this._status(n, nieuw));
    this.tel = setInterval(() => this.hart(), 7000); this.tik = setInterval(() => this._tik(), 1000);
    this._zicht = () => { if (!document.hidden) { this.lijn.wakker(); this.hart(); } };
    if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', this._zicht); addEventListener('online', this._zicht); }
  }
  stop() { this.stopt = true; this.dag(); clearInterval(this.tel); clearInterval(this.tik); setTimeout(() => this.lijn?.stop(), 150); this._los?.(); if (this._zicht && typeof document !== 'undefined') { document.removeEventListener('visibilitychange', this._zicht); removeEventListener('online', this._zicht); } }
  _status(n, nieuw) {
    this.online = n; if (n && !this.ooit) { this.ooit = true; this.ooitT = Date.now(); }
    if (nieuw) { if (this.host && this.lobbyRuw) this._stuur('l', this.lobbyRuw, true); for (const [k, d] of Object.entries(this.sigs)) { const [id] = k.split('/'); if (this.eigen(id)) this._stuur(`d/${this.lobby.g}/${k}`, d, true); } this.hart(); }
    this.bij();
  }
  eigen(id) { return id === this.ik.id || this.bots.some((b) => b.id === id); }
  async _stuur(t, o, bewaar) { if (this.lijn && !this.stopt) this.lijn.stuur(t, await dicht(this.k.k, o), bewaar); }
  telling() { const o = {}; for (const r of Object.values(this.docs)) for (const k of Object.keys(r)) o[k] = (o[k] || 0) + r[k].length; return o; }
  async hart() {
    if (!this.lijn || this.stopt) return;
    const d = JSON.stringify({ id: this.ik.id, sp: this.ik.sp, bp: this.ik.bp, w: this.w, g: this.lobby?.g || 0, v: this.lobby?.v || 0, tel: this.telling() });
    this._stuur('h', { d, s: await this.ik.teken(d) });
  }
  dag() { this._stuurDag = true; if (this.lijn) dicht(this.k.k, { dag: this.ik.id }).then((s) => this.lijn.stuur('h', s)); }

  // ---- binnenkomende berichten ----
  async _in(t, s) {
    const o = await open(this.k.k, s); this.laatst = Date.now();
    if (t === 'l') { this.lobbyGezien = Date.now(); if (this.lobby && !this.host && this.ooitT && Date.now() - this.ooitT > 4000) this.gezien[this.lobby.host] ||= Date.now(); return this._lobby(o); }
    if (t === 'h') return this._hart(o);
    if (t.startsWith('d/')) return this._doc(o);
  }
  async _hart(o) {
    if (o.dag) { if (!this.eigen(o.dag)) { this.gezien[o.dag] = 0; this.bij(); } return; }
    const d = JSON.parse(o.d); if (this.eigen(d.id) || (await idVan(d.sp, d.bp)) !== d.id || !(await klopt(d.sp, o.d, o.s))) return;
    const was = this.isOnline(d.id); this.gezien[d.id] = Date.now(); this.namen[d.id] = nette(d.w.naam);
    if (this.host && this.lobby) this._wens(d);
    if (this.lobby && d.v < this.lobby.v) this._straks('l', () => Date.now() - this.lobbyGezien > 1200 && this._stuur('l', this.lobbyRuw, true));
    if (this.lobby?.fase === 'spel' && (d.g < this.lobby.g || (d.g === this.lobby.g))) {
      const mijn = this.telling(), hun = d.g === this.lobby.g ? d.tel || {} : {};
      for (const r of Object.keys(mijn)) if ((hun[r] || 0) < mijn[r]) this._straks('d' + r, () => { if (Date.now() - (this.docGezien[r] || 0) > 1200) for (const [k, x] of Object.entries(this.sigs)) if (k.endsWith('/' + r)) this._stuur(`d/${this.lobby.g}/${k}`, x, true); });
      if (Object.keys(hun).some((r) => hun[r] > (mijn[r] || 0)) && !this._vr) { this._vr = setTimeout(() => { this._vr = null; this.hart(); }, 900); }
    }
    if (!was) { this._straks('hoi', () => this.hart()); this.bij(); }
  }
  _straks(k, f) { this._s ||= {}; if (this._s[k]) return; this._s[k] = setTimeout(() => { delete this._s[k]; if (!this.stopt) f(); }, 300 + Math.random() * 1500); }
  async _lobby(o) {
    const l = JSON.parse(o.d); if (this.lobby && (l.host !== this.lobby.host || l.v <= this.lobby.v)) return;
    if (!(await klopt(o.h, o.d, o.s)) || (await idVan(o.h, l.hbp)) !== l.host) return;
    if (this.host && l.host !== this.ik.id) return;
    const nieuwG = this.lobby?.g !== l.g || (this.lobby?.fase !== l.fase); this.lobby = l; this.lobbyRuw = o;
    if (nieuwG) { this.docs = {}; this.sigs = {}; this.dest = {}; this.S = null; this.start = l.fase === 'spel' ? l.start : null; this.ikS.cache.clear(); for (const b of this.bots) { b.cache.clear(); b.plan = null; } const q = this.los; this.los = []; for (const d of q) await this._doc(d); }
    if (this.inLobby) this.wasIn = true; else if (l.fase === 'spel' && this.w.mee) this.w = { ...this.w, mee: false, n: this.w.n + 1 }; // te laat: alleen kijken
    await this.verwerk(); this.bewaar();
  }
  async _doc(o) {
    const d = JSON.parse(o.d);
    if (!this.lobby || d.g > this.lobby.g || (d.g === this.lobby.g && !this.start)) { if (this.los.length < 200) this.los.push(o); return; }
    if (d.g !== this.lobby.g) return;
    const p = this.start.sp.find((x) => x.id === d.p); if (!p || !Array.isArray(d.a)) return;
    this.docGezien[d.r] = Date.now();
    const oud = this.docs[d.p]?.[d.r]; if (oud && oud.length >= d.a.length) return;
    if (!(await klopt(p.sp, o.d, o.s))) return;
    (this.docs[d.p] ||= {})[d.r] = d.a; this.sigs[d.p + '/' + d.r] = o; this.vuil = true;
    await this.verwerk();
  }
  /** eigen zet: eerst vastleggen op dit apparaat, dan versturen */
  zet(sp, r, a) {
    return (this.rij = this.rij.then(async () => {
      const al = this.docs[sp.id]?.[r] || []; if (!['tapv', 'tap', 'kijk', 'zet', 'pak', 'deel'].includes(a.t) && al.some((x) => x.t === a.t)) return;
      const rij = [...al, a], d = JSON.stringify({ g: this.lobby.g, p: sp.id, r, a: rij }), o = { d, s: await sp.ik.teken(d) };
      (this.docs[sp.id] ||= {})[r] = rij; this.sigs[sp.id + '/' + r] = o; this.bewaar(); this._stuur(`d/${this.lobby.g}/${sp.id}/${r}`, o, true); await this.verwerk();
    }).catch((e) => console.error(e)));
  }
  kluisVan(k) { const S = this.S, p = S.eigC(k); return (S.bel?.[p.id]?.e || {})[k] || (this.docs[p.id]?.[S.r] || []).find((x) => x.t === 'kies')?.e[k]; }
  async verwerk() {
    if (!this.start) { this.S = null; return this.bij(); }
    for (;;) {
      this.S = speel(this.start, this.docs, this.dest); const S = this.S; if (S.fase !== 'toon') break;
      let los = 0;
      for (const k of C) {
        const n = S.r + ':' + k; if (this.dest[n]) continue; const e = this.kluisVan(k), R = (p) => this.docs[p.id]?.[S.r] || []; if (!e) continue;
        const kk = R(S.eigC(k)).find((x) => x.t === 'toon')?.k?.[k], a = S.as.flatMap(R).find((x) => x.t === 'deel' && x.d[k])?.d[k], b = S.cs.flatMap(R).find((x) => x.t === 'deel' && x.d[k])?.d[k];
        for (const sl of [kk, a && b && samen(a, b)]) if (sl && !this.dest[n]) try { const d = await openKluis(e, sl); if (Number.isInteger(d.l) && d.l >= 0 && d.l < NL) { this.dest[n] = { l: d.l, p: !!d.p }; los++; } } catch {}
      }
      if (!los) break;
    }
    if (this.S.fase !== 'toon') this.toonT = 0; else this.toonT ||= Date.now();
    await this.ikS.bekijk(); this.bij();
    if (this.lijn && this.S.fase === 'toon') for (const s of [this.ikS, ...this.bots]) s.onthul();
  }
  _tik() {
    if (this.vuil) this.bewaar();
    const S = this.S; if (!S) return this.bij(true);
    if (S.fase === 'toon' && this.toonT && Date.now() - this.toonT > 4000) { this.toonT = Date.now(); for (const s of [this.ikS, ...this.bots]) s.help(); }
    if (this.host && !this.botStil) for (const b of this.bots) if (S.wacht.includes(b.id) && !b.denkt) { b.denkt = true; (async () => { try { await wacht(this.snel ? 5 : 1100 + Math.random() * 1500); if (this.S.wacht.includes(b.id) && !this.stopt) { await b.bekijk(); await bot(b, this); } } catch (e) { console.error(e); } finally { b.denkt = false; } })(); }
    this.bij(true);
  }
  isOnline(id) { if (this.eigen(id)) return this.online > 0; if (this.lobby?.sp.find((p) => p.id === id)?.bot) id = this.lobby.host; if (id === this.ik.id) return this.online > 0; if (this.gezien[id] === undefined && Date.now() - (this.ooitT || Date.now()) < 15000) return true; return Date.now() - (this.gezien[id] || 0) < 24000; }
  get kijkers() { return Object.keys(this.gezien).filter((id) => this.isOnline(id) && !this.lobby?.sp.some((p) => p.id === id)).length + (this.lobby && !this.ikS.plek && !this.inLobby ? 1 : 0); }
  get inLobby() { return this.lobby?.sp.find((p) => p.id === this.ik.id); }

  // ---- speler in de lobby ----
  wens(x) { this.w = { ...this.w, ...x, n: this.w.n + 1 }; if (this.host) this._wens({ id: this.ik.id, sp: this.ik.sp, bp: this.ik.bp, w: this.w }); this.bewaar(); this.hart(); this.bij(); }
  // ---- alleen de maker ----
  async _zetLobby(x) {
    const b = this.lobby || { v: 0, g: 1, fase: 'lobby', host: this.ik.id, hbp: this.ik.bp, sp: [] }, l = { ...b, ...x, v: b.v + 1 }, d = JSON.stringify(l), o = { d, h: this.ik.sp, s: await this.ik.teken(d) };
    await this._lobby(o); this._stuur('l', o, true);
  }
  _naam(n, id) { n = nette(n) || 'Speler'; let m = n, i = 2; while (this.lobby?.sp.some((p) => p.id !== id && p.naam.toLowerCase() === m.toLowerCase())) m = n.slice(0, 12) + ' ' + i++; return m; }
  _wens(d) {
    if (this.lobby.fase !== 'lobby') return; const w = d.w; if (!w || typeof w.n !== 'number') return;
    this.hrij = (this.hrij || Promise.resolve()).then(async () => {
      if (this.lobby.fase !== 'lobby') return;
      const p = this.lobby.sp.find((x) => x.id === d.id), sp = this.lobby.sp;
      if (p) { if (w.n <= p.n) return; if (!w.mee) return this._zetLobby({ sp: sp.filter((x) => x.id !== d.id) }); return this._zetLobby({ sp: sp.map((x) => (x.id === d.id ? { ...x, n: w.n, naam: this._naam(w.naam, d.id), kant: w.kant === 'a' ? 'a' : 'c' } : x)) }); }
      if (!w.mee || sp.length >= 8 || (this.weg.has(d.id) && w.n <= this.weg.get(d.id))) return;
      await this._zetLobby({ sp: [...sp, { id: d.id, naam: this._naam(w.naam, d.id), kant: w.kant === 'a' || w.kant === 'c' ? w.kant : this._vrijeKant(), sp: d.sp, bp: d.bp, n: w.n }] });
    }).catch(console.error);
  }
  _vrijeKant() { const c = this.lobby.sp.filter((p) => p.kant === 'c').length, a = this.lobby.sp.length - c; return c < 2 ? 'c' : a < 1 ? 'a' : c < 4 ? (a < 2 && c === 3 ? 'a' : 'c') : 'a'; }
  async maak() { await this._zetLobby({}); this.wens({ mee: true, kant: this.w.kant || 'c' }); }
  kant(id, kant) { if (id === this.ik.id) return this.wens({ kant }); return this._zetLobby({ sp: this.lobby.sp.map((p) => (p.id === id ? { ...p, kant } : p)) }); }
  verwijder(id) { const p = this.lobby.sp.find((x) => x.id === id); if (!p) return; if (!p.bot) this.weg.set(id, p.n); this.bots = this.bots.filter((b) => b.id !== id); return this._zetLobby({ sp: this.lobby.sp.filter((x) => x.id !== id) }); }
  async bot(kant) { if (this.lobby.sp.length >= 8) return; const ik = await Ik.laad(await nieuwIk()); this.bots.push(new Speler(this, ik)); const naam = BOTNAMEN.find((n) => !this.lobby.sp.some((p) => p.naam === n)); return this._zetLobby({ sp: [...this.lobby.sp, { id: ik.id, naam, kant: kant || this._vrijeKant(), sp: ik.sp, bp: ik.bp, n: 0, bot: true }] }); }
  hussel() {
    const sp = [...this.lobby.sp], n = sp.length, h = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }; h(sp);
    const nu = sp.filter((p) => p.kant === 'c').length, c = mag(nu, n - nu) ? nu : { 3: 2, 4: 3, 5: 4, 6: 4, 7: 4, 8: 4 }[n] || Math.min(4, n - 1);
    return this._zetLobby({ sp: sp.map((p, i) => ({ ...p, kant: i < c ? 'c' : 'a' })) });
  }
  get startklaar() { const c = this.lobby.sp.filter((p) => p.kant === 'c').length; return mag(c, this.lobby.sp.length - c); }
  async startSpel() {
    if (!this.startklaar || this.lobby.fase !== 'lobby') return; const vrij = LOC.map((_, i) => i).slice(0, NL), pos = {};
    for (const k of C) pos[k] = vrij.splice(crypto.getRandomValues(new Uint32Array(1))[0] % vrij.length, 1)[0];
    await this._zetLobby({ fase: 'spel', start: { sp: plaatsen(this.lobby.sp).map(({ id, naam, kant, sp, bp, bot, c, a }) => ({ id, naam, kant, sp, bp, bot, c, a })), pos } });
  }
  naarLobby() { return this._zetLobby({ g: this.lobby.g + 1, fase: 'lobby', start: null }); }
}
