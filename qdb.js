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
      keepalive: 30, reconnectPeriod: 2000, connectTimeout: 10000, clean: true,
      protocolVersion: 4
    });
    client.on("connect", () => {
      setStatus("verbonden");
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
    client.on("close", () => { if (status === "verbonden") setStatus("offline"); });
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
      const to = setTimeout(() => { if (!done) { done = true; rej(new Error("geen verbinding met de quizserver")); } }, 10000);
      client.publish(BASE + p, payload, { qos: 1, retain: true }, err => {
        if (done) return; done = true; clearTimeout(to);
        err ? rej(err) : res();
      });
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

  function phoneUrl() {
    const u = new URL("speel.html", document.baseURI.replace(/\/rondes\/[^/]*$/, "/"));
    u.search = api.qsFor();
    return u.href;
  }

  const api = {
    room, broker: bi, brokers: BROKERS, keepCache: false,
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
    phoneUrl,
    qsFor: () => "?room=" + room + (bi ? "&b=" + bi : "") + (mq ? "&mq=" + encodeURIComponent(mq) : "")
  };
  window.QDB = api;
})();
