// qdb.js: gedeelde opslag voor de quiz, zonder account.
// Alle schermen (tv, regie, telefoons) praten via een openbare MQTT-server.
// Elk document is een "retained" bericht op een eigen onderwerp, zodat wie later
// binnenkomt meteen de laatste stand krijgt. De API lijkt op die van de oude rondes:
// db.doc(pad).set/update/delete/get/onSnapshot en db.collection(naam).onSnapshot.
(function () {
  // Getest 20-12-2026: HiveMQ en Mosquitto bewaren berichten voor nieuwkomers, de openbare EMQX-server niet.
  const BROKERS = [
    { name: "HiveMQ", url: "wss://broker.hivemq.com:8884/mqtt" },
    { name: "Mosquitto", url: "wss://test.mosquitto.org:8081" }
  ];
  const qs = new URLSearchParams(location.search);
  const room = (qs.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  const bi = Math.max(0, Math.min(BROKERS.length - 1, parseInt(qs.get("b") || "0", 10) || 0));
  // ?mq=ws://localhost:8888 alleen voor testen op de eigen computer
  const mq = qs.get("mq");
  if (mq && /^(wss:\/\/|ws:\/\/(localhost|127\.0\.0\.1)[:/])/.test(mq)) BROKERS[bi] = { name: "eigen", url: mq };
  // Een ronde in een iframe (tv, regie, telefoon) gebruikt de verbinding van de pagina eromheen.
  // Zo heeft elk apparaat één verbinding in plaats van twee: de openbare server weigert te veel
  // (her)verbindingen vanaf hetzelfde adres, en op één wifi delen alle telefoons dat adres.
  try {
    const h = window.parent !== window && window.parent.QDB;
    if (h && h.attach && h.room === room && h.broker === bi && h.mq === (mq || "")) { window.QDB = h.attach(window); return; }
  } catch {}
  const BASE = "oudnieuwquiz/v1/" + room + "/d/";
  const LIVE = "oudnieuwquiz/v1/" + room + "/i/"; // vluchtige berichten (controllers): niet bewaard, alleen voor wie luistert
  const SHARED = ["players", "quiz"];
  const oren = new Map();          // kanaal -> cb(id, bericht)

  const data = new Map();          // volledig pad -> waarde
  const docL = new Map();          // pad -> Set(cb)
  const colL = new Map();          // collectiepad -> Set(cb)
  const statusL = new Set();
  let client = null, synced = false, status = "uit", syncWaiters = [];
  let retained = 0; // aantal bewaarde berichten dat binnen is

  const clone = v => v == null ? v : JSON.parse(JSON.stringify(v));
  const parent = p => p.slice(0, Math.max(0, p.lastIndexOf("/")));
  const leaf = p => p.slice(p.lastIndexOf("/") + 1);

  function setStatus(s) { status = s; for (const f of statusL) try { f(s); } catch (e) { console.error(e); } }

  // ---- meldingen naar luisteraars (gebundeld per tik) ----
  const dirty = new Set();
  let flushQ = false;
  function touch(p) {
    dirty.add(p);
    if (!synced || flushQ) return;
    flushQ = true;
    queueMicrotask(flush);
  }
  function flush() {
    flushQ = false;
    const docs = [...dirty]; dirty.clear();
    const cols = new Set(docs.map(parent));
    for (const p of docs) for (const cb of docL.get(p) || []) fireDoc(p, cb);
    for (const c of cols) for (const cb of colL.get(c) || []) fireCol(c, cb);
  }
  function docSnap(p) {
    const v = data.get(p);
    return { id: leaf(p), exists: v !== undefined, data: () => clone(v) };
  }
  function colSnap(c) {
    const docs = [];
    for (const [p, v] of data) if (parent(p) === c) docs.push({ id: leaf(p), exists: true, data: () => clone(v) });
    return { docs, size: docs.length, empty: !docs.length, forEach: f => docs.forEach(f) };
  }
  function fireDoc(p, cb) { try { cb(docSnap(p)); } catch (e) { console.error(e); } }
  function fireCol(c, cb) { try { cb(colSnap(c)); } catch (e) { console.error(e); } }

  function markSynced() {
    if (synced) return;
    synced = true;
    dirty.clear();
    for (const [p, set] of docL) for (const cb of set) fireDoc(p, cb);
    for (const [c, set] of colL) for (const cb of set) fireCol(c, cb);
    syncWaiters.splice(0).forEach(f => f());
  }
  function waitSync() { return synced ? Promise.resolve() : new Promise(r => syncWaiters.push(r)); }

  // ---- verbinding ----
  function connect() {
    if (client) return;
    if (!room) { setStatus("geen-kamer"); return; }
    if (!window.mqtt) { setStatus("fout"); console.error("mqtt.min.js niet geladen"); return; }
    setStatus("verbinden");
    client = mqtt.connect(BROKERS[bi].url, {
      clientId: "q_" + Math.random().toString(36).slice(2, 12),
      keepalive: 20, reconnectPeriod: 0, connectTimeout: 12000, clean: true,
      protocolVersion: 4
    });
    client.on("connect", () => {
      fails = 0; clearTimeout(retryT); retryT = 0;
      setStatus("verbonden");
      zendWacht();
      for (const k of oren.keys()) client.subscribe(LIVE + k + "/#", { qos: 0 });
      client.subscribe(BASE + "#", { qos: 1 }, err => {
        if (err) { setStatus("fout"); return; }
        // Wacht tot de bewaarde berichten binnen zijn: 6 stille tikken van 100 ms, of 20 als er nog niets kwam.
        // Tikken in plaats van de klok: een druk scherm (3D laden) verwerkt tussen twee tikken eerst zijn berichten.
        let stil = 0, tikken = 0, vorige = retained;
        const check = () => {
          if (synced) return;
          stil = retained === vorige ? stil + 1 : 0; vorige = retained;
          if (stil >= (retained ? 6 : 20) || ++tikken > 60) { markSynced(); heal(); }
          else setTimeout(check, 100);
        };
        setTimeout(check, 100);
      });
    });
    client.on("reconnect", () => setStatus("verbinden"));
    client.on("offline", () => setStatus("offline"));
    client.on("close", () => { if (status === "verbonden") setStatus("offline"); retry(); });
    client.on("error", e => console.warn("mqtt", e && e.message));
    client.on("message", (topic, buf, pkt) => {
      if (topic.startsWith(LIVE)) {
        const d = topic.slice(LIVE.length).split("/"), f = oren.get(d[0]);
        if (f) try { f(d[1], JSON.parse(new TextDecoder().decode(buf))); } catch (e) { console.error(e); }
        return;
      }
      if (!topic.startsWith(BASE)) return;
      const p = topic.slice(BASE.length);
      if (pkt && pkt.retain) retained++;
      if (!buf || !buf.length) { if (data.has(p)) { data.delete(p); touch(p); save(); } return; }
      let m; try { m = JSON.parse(new TextDecoder().decode(buf)); } catch { return; }
      if (!m || !("v" in m)) return;
      data.set(p, m.v); touch(p); save();
    });
  }

  // Opnieuw verbinden: eerst snel, daarna steeds langer wachten (tot 30 s), met wat toeval,
  // zodat niet alle telefoons tegelijk aankloppen. Komt het scherm terug of het netwerk, dan meteen.
  let fails = 0, retryT = 0;
  function retry(now) {
    if (!client || client.connected || client.reconnecting) return;
    clearTimeout(retryT);
    const wait = now ? 0 : Math.min(30000, 1500 * 2 ** Math.min(fails, 5)) * (0.7 + Math.random() * 0.6);
    fails++;
    retryT = setTimeout(() => { retryT = 0; if (client && !client.connected && !client.reconnecting) { setStatus("verbinden"); client.reconnect(); } }, wait);
  }
  const wakker = () => { if (client && !client.connected && document.visibilityState !== "hidden") { fails = Math.min(fails, 1); retry(true); } };
  addEventListener("online", wakker);
  addEventListener("pageshow", wakker);
  document.addEventListener("visibilitychange", wakker);

  // ---- kopie in deze browser, om een weggevallen server te herstellen ----
  const CK = "qdb-cache:" + room;
  let saveT = 0;
  function save() {
    if (!api.keepCache || saveT) return;
    saveT = setTimeout(() => { saveT = 0; try { localStorage.setItem(CK, JSON.stringify([...data])); } catch {} }, 800);
  }
  function heal() {
    if (!api.keepCache || data.size) return;
    let old; try { old = JSON.parse(localStorage.getItem(CK)); } catch {}
    if (!Array.isArray(old) || !old.length) return;
    console.info("qdb: server was leeg, stand teruggezet uit deze browser");
    for (const [p, v] of old) publish(p, v);
  }

  function publish(p, v) {
    connect();
    if (v === undefined) data.delete(p); else data.set(p, clone(v));
    touch(p); save();
    const payload = v === undefined ? "" : JSON.stringify({ v, t: Date.now() });
    return new Promise((res, rej) => {
      let done = false;
      const klaar = err => { if (done) return; done = true; clearTimeout(to); err ? rej(err) : res(); };
      // Zonder verbinding wacht het bericht (alleen het nieuwste per document) tot de verbinding terug is; pas na een minuut opgeven.
      const to = setTimeout(() => { if (wacht.get(p)?.klaar.includes(klaar)) wacht.delete(p); klaar(new Error("geen verbinding met de quizserver")); }, 60000);
      const w = wacht.get(p);
      wacht.set(p, { payload, klaar: [...(w ? w.klaar : []), klaar] });
      if (client.connected) zendWacht();
    });
  }
  // berichten die op de verbinding wachten, per document
  const wacht = new Map();
  function zendWacht() {
    if (!client || !client.connected) return;
    const l = [...wacht]; wacht.clear();
    for (const [p, w] of l) client.publish(BASE + p, w.payload, { qos: 1, retain: true }, err => {
      if (err && !client.connected) { if (!wacht.has(p)) wacht.set(p, w); else wacht.get(p).klaar.push(...w.klaar); return; }
      w.klaar.forEach(f => f(err));
    });
  }

  function makeDb(scope) {
    const full = p => {
      p = String(p).replace(/^\/+|\/+$/g, "");
      const top = p.split("/")[0];
      return (!scope || SHARED.includes(top)) ? p : scope + "/" + p;
    };
    const db = {
      doc(path) {
        const p = full(path);
        return {
          id: leaf(p),
          set: v => publish(p, v),
          update: v => publish(p, Object.assign({}, data.get(p) || {}, v)),
          delete: () => publish(p, undefined),
          get: async () => { connect(); await waitSync(); return docSnap(p); },
          onSnapshot(cb, errCb) {
            connect();
            if (!docL.has(p)) docL.set(p, new Set());
            docL.get(p).add(cb);
            if (synced) fireDoc(p, cb);
            return () => docL.get(p)?.delete(cb);
          }
        };
      },
      collection(path) {
        const c = full(path);
        return {
          doc: id => db.doc(String(path) + "/" + id),
          get: async () => { connect(); await waitSync(); return colSnap(c); },
          onSnapshot(cb) {
            connect();
            if (!colL.has(c)) colL.set(c, new Set());
            colL.get(c).add(cb);
            if (synced) fireCol(c, cb);
            return () => colL.get(c)?.delete(cb);
          }
        };
      }
    };
    return db;
  }

  function phoneUrl(doc = document) {
    const u = new URL("speel.html", doc.baseURI.replace(/\/rondes\/[^/]*$/, "/"));
    u.search = api.qsFor();
    return u.href;
  }

  // attach(win): dezelfde verbinding en gegevens voor een iframe. Alles wat het iframe aanmeldt,
  // wordt weer afgemeld zodra het iframe een andere pagina laadt.
  function attach(win) {
    const offs = new Set();
    const track = off => { offs.add(off); return () => { offs.delete(off); off(); }; };
    const wrap = db => {
      const w = {
        doc(path) { const d = db.doc(path); return { ...d, onSnapshot: (cb, e) => track(d.onSnapshot(cb, e)) }; },
        collection(path) { const c = db.collection(path); return { ...c, doc: id => w.doc(String(path) + "/" + id), onSnapshot: cb => track(c.onSnapshot(cb)) }; }
      };
      return w;
    };
    const sub = Object.create(api, {
      keepCache: { get: () => api.keepCache, set: v => { api.keepCache = v; } },
      status: { get: () => status }, synced: { get: () => synced }
    });
    Object.assign(sub, {
      async open(scope) { return wrap(await api.open(scope)); },
      db: scope => wrap(api.db(scope)),
      luister(kanaal, cb) { api.luister(kanaal, cb); offs.add(() => { if (oren.get(kanaal) === cb) oren.delete(kanaal); }); },
      onStatus(f) { return track(api.onStatus(f)); },
      phoneUrl: () => phoneUrl(win.document) // de quiz kan in een andere map staan dan de pagina eromheen (testpagina)
    });
    win.addEventListener("pagehide", () => { for (const off of [...offs]) try { off(); } catch {} offs.clear(); });
    return sub;
  }

  const api = {
    room, broker: bi, brokers: BROKERS, keepCache: false, mq: mq || "", attach,
    get status() { return status; },
    get synced() { return synced; },
    // open(scope): scope is de naam van de ronde; "teams" en "quiz" zijn gedeeld
    async open(scope) { if (!room) throw new Error("geen quizcode"); connect(); await waitSync(); return makeDb(scope || ""); },
    db: scope => { connect(); return makeDb(scope || ""); },
    ready: waitSync,
    // snelle berichten zonder bewaren, voor de telefoon als controller
    stuur(pad, v) { connect(); client.publish(LIVE + pad, JSON.stringify(v), { qos: 0 }); },
    luister(kanaal, cb) { oren.set(kanaal, cb); connect(); if (client.connected) client.subscribe(LIVE + kanaal + "/#", { qos: 0 }); },
    paths: () => [...data.keys()],
    onStatus(f) { statusL.add(f); f(status); return () => statusL.delete(f); },
    key: k => "q:" + room + ":" + k,
    phoneUrl: () => phoneUrl(),
    qsFor: () => "?room=" + room + (bi ? "&b=" + bi : "") + (mq ? "&mq=" + encodeURIComponent(mq) : "")
  };
  window.QDB = api;
})();
