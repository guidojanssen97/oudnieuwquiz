// Vervangt de quizserver op de kijkpagina: alle gegevens blijven in deze pagina.
// De quiz zelf (../index.html, ../speel.html) staat hier in kaders. Zijn qdb.js ziet window.QDB van de pagina
// eromheen, met dezelfde kamer, en gebruikt die (attach). Er gaat dus niets over internet en er kan niets botsen
// met een echte quizavond.
(function () {
const KAMER = "KIJK", SHARED = ["players", "quiz"];
const data = new Map(), docL = new Map(), colL = new Map(), oren = new Map();
const kloon = v => v === undefined ? v : JSON.parse(JSON.stringify(v));
const boven = p => p.slice(0, Math.max(0, p.lastIndexOf("/"))), blad = p => p.slice(p.lastIndexOf("/") + 1);
const docSnap = p => ({ id:blad(p), exists:data.has(p), data:() => kloon(data.get(p)) });
const colSnap = c => { const docs = [...data.keys()].filter(p => boven(p) === c).map(docSnap); return { docs, size:docs.length, empty:!docs.length, forEach:f => docs.forEach(f) }; };
const roep = (f, x) => { try { f(x); } catch (e) { console.error(e); } };

let rij = new Set(), gepland = false;
function raak(p){
  rij.add(p); if (gepland) return; gepland = true;
  queueMicrotask(() => {
    gepland = false; const l = [...rij]; rij = new Set();
    for (const p of l) for (const f of [...(docL.get(p) || [])]) roep(f, docSnap(p));
    for (const c of new Set(l.map(boven))) for (const f of [...(colL.get(c) || [])]) roep(f, colSnap(c));
  });
}
function zet(p, v){ if (v === undefined) data.delete(p); else data.set(p, kloon(v)); raak(p); return Promise.resolve(); }
function hoor(L, k, f, snap){ if (!L.has(k)) L.set(k, new Set()); L.get(k).add(f); queueMicrotask(() => { if (L.get(k).has(f)) roep(f, snap(k)); }); return () => L.get(k).delete(f); }

function maakDb(scope, volg){
  const vol = p => { p = String(p).replace(/^\/+|\/+$/g, ""); return !scope || SHARED.includes(p.split("/")[0]) ? p : scope + "/" + p; };
  const db = {
    doc(q){ const p = vol(q); return { id:blad(p), set:v => zet(p, v), update:v => zet(p, { ...data.get(p), ...v }), delete:() => zet(p), get:async () => docSnap(p), onSnapshot:f => volg(hoor(docL, p, f, docSnap)) }; },
    collection(q){ const c = vol(q); return { doc:id => db.doc(q + "/" + id), get:async () => colSnap(c), onSnapshot:f => volg(hoor(colL, c, f, colSnap)) }; }
  };
  return db;
}
const basis = volg => ({
  room:KAMER, broker:0, brokers:[{ name:"kijkversie" }], mq:"", keepCache:false, status:"verbonden", synced:true,
  open:async s => maakDb(s || "", volg), db:s => maakDb(s || "", volg), ready:async () => {},
  stuur(pad, v){ const [k, id] = pad.split("/"); v = kloon(v); queueMicrotask(() => { const f = oren.get(k); if (f) roep(x => f(id, x), v); }); },
  luister(k, f){ oren.set(k, f); volg(() => { if (oren.get(k) === f) oren.delete(k); }); },
  paths:() => [...data.keys()], onStatus(f){ f("verbonden"); return () => {}; },
  key:k => "q:" + KAMER + ":" + k, qsFor:() => "?room=" + KAMER,
  phoneUrl:() => location.href.split(/[?#]/)[0], // wie de QR-code scant, komt op deze kijkpagina uit
  attach
});
// Elk kader krijgt een eigen, lege opslag in het geheugen: zo blijft de opslag van de echte quiz in deze browser ongemoeid.
// begin = wat er al in moet staan (op de telefoon: wie je bent); een kader in een kader deelt de opslag van zijn ouder.
const begin = new Map();
function geheugen(){ const m = new Map(); return { getItem:k => m.has(String(k)) ? m.get(String(k)) : null, setItem:(k, v) => { m.set(String(k), String(v)); }, removeItem:k => { m.delete(String(k)); }, clear:() => m.clear(), key:i => [...m.keys()][i] ?? null, get length(){ return m.size; } }; }
function attach(win){
  const af = new Set(), sub = basis(f => { af.add(f); return () => { af.delete(f); f(); }; });
  const ouder = win.parent !== window && win.parent.KIJKOPSLAG, opslag = ouder || geheugen();
  if (!ouder) for (const [k, v] of Object.entries(begin.get(win.frameElement?.id) || {})) opslag.setItem(sub.key(k), JSON.stringify(v));
  win.KIJKOPSLAG = opslag;
  Object.defineProperty(win, "localStorage", { value:opslag, configurable:true });
  win.addEventListener("pagehide", () => { for (const f of [...af]) f(); af.clear(); });
  return sub;
}
window.QDB = basis(f => f);
window.OPSLAG = { data, zet, wis:kop => { for (const p of [...data.keys()]) if (p.startsWith(kop)) zet(p); }, begin };
})();
