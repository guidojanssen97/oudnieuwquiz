// kijk.js: speelt de echte quiz vanzelf af. De tv, de regie en één telefoon staan in kaders; dit bestand drukt op de
// knoppen van de quizmaster en van die ene telefoon. De andere spelers zijn nepspelers (../nepspelers.js, draait op de tv).
{
const $ = id => document.getElementById(id), { data, zet, wis } = OPSLAG, R = Math.random;
const { ROUNDS } = QUIZ, META = SPELEN.META, MIJ = "p1";
const NAMEN = ["Anna","Bram","Cees","Dewi","Evert","Fatima","Gijs","Hanneke","Imran","Joke","Koen","Lotte"];
OPSLAG.begin.set("tel", { me:MIJ });

// ---------- de onderdelen ----------
// vragen: welke vragen we laten zien, een paar per ronde. Zonder lijst kiest de ronde zelf. tekst: wat de kijker over deze ronde moet weten; de spelregels zelf staan op de tv.
const RONDES = {
  kennis:{ vragen:[29, 0], tekst:"Een gewone vragenronde om warm te draaien. Elk team kiest op de telefoon een van de vier antwoorden." },
  hoofdstad:{ tekst:"Op de tv staat het silhouet van een land. Eerst raden de teams welk land het is, daarna wijzen ze op de telefoon aan waar de hoofdstad ligt." },
  netniet:{ tekst:"Noem iets uit een toplijst, zo laag mogelijk op de lijst. Wie nét buiten de lijst valt, krijgt minpunten." },
  puzzel:{ tekst:"De puzzelronde uit De Slimste Mens: twaalf woorden, drie verbanden. De teams roepen hun antwoord en de quizmaster klikt het aan, dus deze ronde gaat zonder telefoon." },
  opschaal:{ vragen:[0, 4], tekst:"Hoe groot is het ene ding vergeleken met het andere? Iedereen sleept op de eigen telefoon tot de verhouding klopt." },
  doormidden:{ tekst:"Trek op de telefoon een lijn door Nederland, zodat de twee delen precies de gevraagde verhouding hebben." },
  gelogen:{ vragen:[0, 4], tekst:"Drie nieuwsberichten uit 2026, waarvan er één verzonnen is. Wie heel zeker is, speelt dubbel." },
  cultuur:{ vragen:[15, 14], tekst:"Open vragen over film, tv en muziek. Er zaten ook muziekfragmenten en videoclips in; hier zie je een vraag met plaatjes." },
  inzet:{ vragen:[17, 6], tekst:"Elk team krijgt tien oliebollen en verdeelt die over de antwoorden. Twijfel je, dan spreid je je kansen." },
  kudde:{ vragen:[1, 4], tekst:"Er is geen goed antwoord. Je krijgt punten als je hetzelfde kiest als de meeste anderen, of juist als enige iets anders." },
  volgorde:{ vragen:[6, 1], tekst:"Zet vijf dingen in de goede volgorde door ze op de telefoon te verschuiven." },
  eengok:{ vragen:[10, 15], tekst:"Er komen vijf hints, van vaag naar makkelijk. Elk team mag maar één keer gokken, en vroeg gokken levert meer op." },
  marge:{ vragen:[7, 14], tekst:"Geef geen getal maar een marge. Hoe smaller, hoe meer punten, maar het antwoord moet er wel tussen zitten." },
  vuurpijl:{ tekst:"De vuurpijl stijgt en de punten stijgen mee. Spring er op je telefoon uit voordat hij ontploft." },
  water:{ tekst:"Twee teams schenken in het geheim water uit een flesje van 500 ml. Wie het meeste schenkt, wint de beurt. Maar het flesje moet vijf beurten mee." }
};
const IDS = Object.keys(RONDES), LAATSTE = IDS[IDS.length - 1], MINI = Object.keys(META);
const DELEN = [
  { id:"welkom", naam:"Welkom", tekst:"Zo begon de avond. Iedereen scant de code op de tv met de eigen telefoon en vult een naam in. Een app of account is niet nodig.", doe:welkom },
  { id:"kies", naam:"Poppetjes kiezen", tekst:"De spelers zijn verdeeld over vier teams, die de hele avond bij elkaar blijven. Elk team kiest een eigen poppetje voor op het spelbord.", doe:kiezen },
  // na elke ronde klimmen de teams op het spelbord, met een minigame aan het eind
  ...IDS.flatMap((id, i) => [
    { id, soort:"ronde", naam:ROUNDS[id].name, tekst:RONDES[id].tekst, doe:b => ronde(b, id) },
    { id:"bord-" + id, soort:"bord", naam:i ? `Spelbord na ${ROUNDS[id].name}` : "Het spelbord", doe:b => bord(b, id),
      tekst:!i ? "Na elke ronde klommen de teams de Oudejaarsberg op. Met een goede ronde verdien je oliebollen, en daarmee koop je vuurpijlen. Elke beurt eindigt met een minigame."
        : id === LAATSTE ? "De laatste klim van de avond, met nog één minigame. Daarna is het bijna middernacht."
        : "De teams krijgen oliebollen voor de ronde die net gespeeld is en klimmen verder. Daarna volgt een minigame." }
  ]),
  { id:"finale", naam:"Middernacht op de berg", tekst:"Alle rondes zijn gespeeld. Elk team steekt zijn vuurpijlen af, en wie de meeste heeft, wint de avond.", doe:finale },
  { id:"eind", naam:"Eindstand", tekst:"Tot slot de eindstand van alle quizrondes samen.", doe:eindstand },
  ...MINI.map(id => ({ id:"mg-" + id, mini:id, soort:"mini", naam:META[id].n, tekst:META[id].u, doe:b => minigame(b, id) }))
];
const plek = id => DELEN.findIndex(d => d.id === id);

// ---------- wachten, met pauze en overslaan ----------
class Weg extends Error {}
let beurt = 0, nu = -1, pauze = false, geluid = true;
const slaap = ms => new Promise(ok => setTimeout(ok, ms));
// echte tijd, want op een trage computer duurt een tel langer; een tabblad dat op de achtergrond stond, haalt niets in
const wacht = async (b, ms) => { for (let t = 0, was = performance.now(); t < ms || pauze;){ await slaap(Math.min(100, Math.max(20, ms - t))); const n = performance.now(); if (b !== beurt) throw new Weg; if (!pauze) t += Math.min(1000, n - was); was = n; } };
// wacht tot f() waar is; geeft false als dat te lang duurt, zodat een haperend scherm de rondleiding nooit vastzet
const tot = async (b, f, max = 15000) => { for (let t = 0; ; t += 100){ let v = false; try { v = f(); } catch {} if (v) return v; if (t >= max) return false; await slaap(100); if (b !== beurt) throw new Weg; } };
const meld = t => { $("nu").textContent = t; };

// ---------- de schermen ----------
const kader = id => $(id).contentWindow;
const inTv = () => kader("tv").document.getElementById("frame").contentWindow, inTel = () => kader("tel").document.getElementById("frame").contentWindow, inRegie = () => kader("regie").document.getElementById("qmFrame").contentWindow;
const S = () => data.get("quiz/state") || {}, vast = () => data.get("quiz/vast")?.list || [], stelScherm = o => zet("quiz/state", { ...S(), los:null, ...o, n:(S().n | 0) + 1 });
const klaarMet = (w, file, hash) => w.location.pathname.endsWith("/" + file) && w.location.hash === hash && w.document.readyState === "complete";
const regieKnop = sel => kader("regie").document.querySelector("#regiePanel " + sel).click();
const qm = sel => { const e = inRegie().document.querySelector(sel); if (!e || e.disabled) return false; e.click(); return true; };
const doek = (kop, sub = "") => { $("doekKop").textContent = kop; $("doekSub").textContent = sub; $("doek").classList.remove("weg"); }, doekWeg = () => $("doek").classList.add("weg");
const mijnTeam = () => vast().find(t => t.members.includes(MIJ));

function laadSchermen(){
  for (const [id, src] of [["tv", "../index.html?room=KIJK"], ["regie", "../index.html?room=KIJK&v=regie"], ["tel", "../speel.html?room=KIJK"]]){
    const n = $(id).cloneNode(); n.src = src; $(id).replaceWith(n); // nieuwe kaders: dan is er zeker niets van de vorige keer over
    n.addEventListener("load", () => {
      // de rondleiding tikt zelf op de schermen; een nagemaakte vinger mag geen fout geven
      const stil = w => { try { const p = w.Element.prototype, o = p.setPointerCapture; p.setPointerCapture = function(i){ try { o.call(this, i); } catch {} }; } catch {} };
      stil(n.contentWindow); n.contentDocument.addEventListener("load", e => { if (e.target.id === "frame") stil(e.target.contentWindow); }, true); // de tv maakt per ronde een nieuw frame
    });
  }
  pas();
}
function begin(){
  for (const p of [...data.keys()]) zet(p);
  const spelers = Object.fromEntries(NAMEN.map((name, i) => ["p" + (i + 1), { name, color:QUIZ.COLORS[i % QUIZ.COLORS.length], at:i + 1, nep:true }]));
  for (const [id, p] of Object.entries(spelers)) zet("players/" + id, p);
  // het team van de telefoon die je ziet, staat vooraan: dan speelt het bij het waterduel in de eerste wedstrijd
  const list = QUIZ.maakVast(spelers, 4).sort((a, b) => b.members.includes(MIJ) - a.members.includes(MIJ));
  zet("quiz/vast", { list, v:1 });
  zet("quiz/setup", { bord:true, order:IDS, off:[], teams:{} });
  zet("quiz/state", { screen:"welkom", r:null, n:0 });
}
// de speler die je ziet: een mens (dan tikken wij op de telefoon), of op het bord een nepspeler (dan speelt de tv de minigames)
const mens = aan => { const p = data.get("players/" + MIJ); if (!!p.nep === aan) zet("players/" + MIJ, { ...p, nep:!aan }); };

// ---------- vinger op de telefoon ----------
const zicht = e => e && e.getClientRects().length && !e.disabled;
function vinger(w, x, y){
  const d = w.document; let v = d.getElementById("kijkvinger");
  if (!v){ v = d.createElement("i"); v.id = "kijkvinger"; v.style.cssText = "position:fixed;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.5);box-shadow:0 0 0 2px rgba(10,20,50,.4);pointer-events:none;z-index:99;transition:opacity .25s"; d.body.append(v); }
  v.style.transform = `translate(${x}px,${y}px)`; v.style.opacity = 1; clearTimeout(v.t); v.t = setTimeout(() => v.style.opacity = 0, 520);
}
const sein = (w, e, soort, x, y) => e.dispatchEvent(new w.PointerEvent(soort, { bubbles:true, cancelable:true, pointerId:1, clientX:x, clientY:y }));
const midden = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
async function tik(b, w, sel, plek){
  const e = typeof sel === "string" ? w.document.querySelector(sel) : sel; if (!zicht(e)) return false;
  e.scrollIntoView({ block:"nearest" }); const [x, y] = plek || midden(e); vinger(w, x, y); await wacht(b, 200); if (!e.isConnected) return false;
  sein(w, e, "pointerdown", x, y); sein(w, e, "pointerup", x, y); if (!plek) e.click(); return true;
}
async function sleep(b, w, e, A, B, ms = 1200){
  sein(w, e, "pointerdown", ...A); const n = 24;
  for (let i = 1; i <= n; i++){ const q = i / n, k = q * q * (3 - 2 * q), x = A[0] + (B[0] - A[0]) * k, y = A[1] + (B[1] - A[1]) * k; sein(w, e, "pointermove", x, y); vinger(w, x, y); await slaap(ms / n); }
  sein(w, e, "pointerup", ...B); if (b !== beurt) throw new Weg;
}
async function typ(b, w, sel, t){ const veld = () => typeof sel === "string" ? w.document.querySelector(sel) : sel; if (!veld()) return; vinger(w, ...midden(veld())); t = String(t); for (let i = 1; i <= t.length; i++){ const f = veld(); if (!f) return; f.value = t.slice(0, i); f.dispatchEvent(new w.Event("input", { bubbles:true })); await wacht(b, 100); } }
const opKaart = (svg, x, y) => { const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(svg.getScreenCTM()); return [q.x, q.y]; };

// het antwoord van Anna: de ronde bedenkt zelf iets geloofwaardigs (NEP), wij voeren het in zoals een speler dat doet
async function antwoord(b, id){
  const w = inTel(), q = s => w.document.querySelector(s), team = mijnTeam().id, st = () => data.get(id + "/game/state") || {}, sleutel = st().key ?? st().qn, open = () => (st().key ?? st().qn) === sleutel && ["open", "vlucht"].includes(st().phase);
  if (id === "vuurpijl"){ await wacht(b, 2500 + 1400 * (2.4 + R() * 3)); if (open()) await tik(b, w, "#spring"); return; }
  await wacht(b, 1800);
  // bij Net niet kent alleen de tv de lijst
  const a = (await (id === "netniet" ? inTv() : w).NEP(id === "opschaal" ? MIJ : team, sleutel))?.doc; if (!a || !open()) return;
  if (id === "hoofdstad"){
    if (zicht(q("#landIn"))){ await typ(b, w, "#landIn", a.land); await wacht(b, 400); await tik(b, w, "#bLand"); await tot(b, () => zicht(q("#bSend")) || !q("#bSend").classList.contains("hide"), 4000); await wacht(b, 1200); }
    await tik(b, w, "#phSvg", opKaart(q("#phSvg"), a.x, a.y)); await wacht(b, 1000); await tik(b, w, "#bSend");
  } else if (id === "doormidden"){
    const s = q("#phSvg"); await sleep(b, w, s, opKaart(s, a.ax ?? a.bx, a.ay ?? a.by), opKaart(s, a.bx, a.by), 1500); await wacht(b, 900); await tik(b, w, "#bSend");
  } else if (id === "opschaal"){
    const s = q("#phScene"), r = s.getBoundingClientRect(), x = r.left + r.width * .6, h = s.clientHeight || 300; let rest = Math.log(a.g) * h * .35;
    for (let i = 0; i < 6 && Math.abs(rest) > 4 && open(); i++){ const d = Math.max(-h * .6, Math.min(h * .6, rest)), y = d > 0 ? r.bottom - h * .15 : r.top + h * .15; await sleep(b, w, s, [x, y], [x, y - d], 900); rest -= d; await wacht(b, 200); }
    await wacht(b, 500); await tik(b, w, "#bSend");
  } else if (id === "netniet"){ 
    await typ(b, w, "#phIn", a.text); await wacht(b, 500);
    // het antwoord van een ander team tekent de telefoon opnieuw en maakt het veld leeg
    for (let i = 0; i < 5 && open(); i++){ q("#phIn").value = a.text; if (await tik(b, w, "#phGo") && data.get(`netniet/answers/${team}`)?.key === sleutel) break; await wacht(b, 200); if (data.get(`netniet/answers/${team}`)?.key === sleutel) break; }
  }
  else if (id === "water"){
    const g = q("#giet"); if (!g) return; const [x, y] = midden(g); sein(w, g, "pointerdown", x, y);
    await tot(b, () => { vinger(w, x, y); return parseInt(q("#inglas").textContent) >= a.ml - 4; }, 9000); sein(w, g, "pointerup", x, y); await wacht(b, 700); await tik(b, w, "#vast");
  } else {
    const v = a.a, inv = s => w.document.querySelector("#invoer " + s);
    if (v.k != null){ await tik(b, w, inv(`[data-k="${v.k}"]`)); if (v.d){ await wacht(b, 700); await tik(b, w, inv('[data-d="1"]')); } }
    else if (v.x != null) await typ(b, w, "#veld", v.x);
    else if (v.v) for (const [i, n] of v.v.entries()) for (let k = 0; k < n; k++){ await tik(b, w, inv(`[data-p="${i}"]`)); await wacht(b, 60); }
    else if (v.lo != null){ await typ(b, w, inv('[data-f="lo"]'), String(v.lo).replace(".", ",")); await typ(b, w, inv('[data-f="hi"]'), String(v.hi).replace(".", ",")); }
    else if (v.o) for (let i = 0; i < v.o.length; i++) for (;;){ const l = [...w.document.querySelectorAll("#invoer li")].map(e => +e.dataset.id), j = l.indexOf(v.o[i]); if (j <= i) break; await tik(b, w, inv(`[data-up="${j}"]`)); await wacht(b, 250); }
    await wacht(b, 700); await tik(b, w, "#stuur");
  }
}
const vanzelf = (b, f) => { f().catch(e => { if (!(e instanceof Weg)) console.warn("kijkversie", e); }); }; // loopt naast de rondleiding

// ---------- begin van de avond ----------
async function welkom(b){
  mens(false); stelScherm({ screen:"welkom", r:null, slot:null, done:[] }); await wacht(b, 200); wis("bord/"); for (const id of IDS) wis(id + "/");
  doekWeg(); await wacht(b, 9000);
}
async function kiezen(b){
  zet("quiz/vast", { list:vast().map(({ k, ...t }) => t), v:data.get("quiz/vast").v + 1 }); mens(true); await wacht(b, 200);
  stelScherm({ screen:"kies", r:null }); doekWeg(); meld("De teams kiezen nu een poppetje op hun telefoon.");
  await wacht(b, 3200);
  for (let i = 0; i < 4 && !mijnTeam().k; i++){ const l = [...kader("tel").document.querySelectorAll("[data-fig]")].filter(zicht); if (l.length) await tik(b, kader("tel"), l[R() * l.length | 0]); await wacht(b, 1500); }
  await tot(b, () => vast().every(t => t.k), 15000); meld("Alle teams hebben een poppetje."); await wacht(b, 4000);
}
// wie midden in de rondleiding instapt, heeft nog geen poppetjes gekozen: dat gebeurt dan stil
function teams(){ if (!vast().every(t => t.k)) zet("quiz/vast", { list:vast().map(t => ({ ...t, k:1 })), v:data.get("quiz/vast").v + 1 }); }

// ---------- een quizronde ----------
async function ronde(b, id){
  teams(); mens(true);
  // de stand hoort bij dit punt van de avond, ook als de kijker heen en weer springt: eerdere rondes zijn gespeeld, latere nog niet
  const i = IDS.indexOf(id), eerder = IDS.slice(0, i);
  if (S().r === id || data.has(id + "/game/state")){ stelScherm({ screen:"welkom", r:null }); await wacht(b, 300); }
  for (const r of IDS.slice(i)) wis(r + "/");
  verzinUitslagen(eerder); stelScherm({ done:eerder, slot:id === LAATSTE ? id : null });
  await tot(b, () => kader("regie").document.querySelector(`[data-a="intro"][data-r="${id}"]`)); regieKnop(`[data-a="intro"][data-r="${id}"]`);
  const T = mijnTeam().id; await tot(b, () => S().screen === "intro" && S().r === id && data.has(`${id}/teams/${T}`));
  if (data.has(`${id}/teams/${T}`)) zet(`${id}/teams/${T}`, { ...data.get(`${id}/teams/${T}`), cap:MIJ });
  await wacht(b, 400); doekWeg(); meld("De tv legt de ronde uit."); await wacht(b, 8000);
  regieKnop('[data-a="next"]'); const file = ROUNDS[id].file, tel = ROUNDS[id].kind === "phone";
  await tot(b, () => S().screen === "ronde" && klaarMet(inTv(), file, tel ? "#tv" : "") && klaarMet(inRegie(), file, "#quizmaster") && (!tel || klaarMet(inTel(), file, "#team")), 20000);
  await wacht(b, 2000);
  await (SPEL[id] || vraag)(b, id);
  regieKnop('[data-a="next"]'); await tot(b, () => S().screen === "klaar"); meld("De uitslag van deze ronde."); await wacht(b, 7000);
}
const stand = id => data.get(id + "/game/state") || {};
// wacht tot iedereen heeft geantwoord
async function ingevuld(b, id, max = 26000){
  const k = stand(id).key ?? stand(id).qn, n = ROUNDS[id].ieder ? NAMEN.length : vast().length;
  await tot(b, () => [...data].filter(([p, a]) => p.startsWith(id + "/answers/") && (a.key ?? a.qn) === k && (id !== "hoofdstad" || a.x != null)).length >= n, max);
}
async function begint(b, id, sel){ const qn = stand(id).key ?? stand(id).qn; await tot(b, () => qm(sel)); await tot(b, () => (stand(id).key ?? stand(id).qn) !== qn && ["open", "vlucht"].includes(stand(id).phase)); }
const kiesIn = (sel, v) => { const w = inRegie(), e = w.document.querySelector(sel); if (e){ e.value = v; e.dispatchEvent(new w.Event("change", { bubbles:true })); } };
async function vraag(b, id){
  for (const [n, i] of (RONDES[id].vragen || [null, null]).entries()){
    if (i != null) kiesIn("#pick", i);
    if (id === "hoofdstad") qm("#bRand");
    if (id === "doormidden" && n){ kiesIn("#variant", "circle"); kiesIn("#target", 25); }
    await begint(b, id, "#bStart"); meld(n ? "Nog een vraag." : "De quizmaster start de vraag. De teams antwoorden op hun telefoon.");
    vanzelf(b, () => antwoord(b, id));
    // elke paar tellen een hint; Anna gokt vanaf de derde
    if (id === "eengok") for (let h = 0; h < 4; h++){ await wacht(b, 4500); qm("#bHint"); meld(`Hint ${h + 2}. Wie durft er al te gokken?`); if (h > 0) vanzelf(b, async () => { if (inTel().document.querySelector("#veld")) await antwoord(b, id); }); }
    await ingevuld(b, id); await wacht(b, 1500);
    qm("#bReveal"); await tot(b, () => stand(id).phase === "reveal"); meld("De quizmaster onthult het antwoord."); await wacht(b, { hoofdstad:9000, doormidden:9000, gelogen:9000, opschaal:8500 }[id] || 7000);
  }
}
const SPEL = {
  async netniet(b, id){
    for (let n = 0; n < 2; n++){
      await begint(b, id, "#next2"); meld(n ? "Nog een lijst." : "De teams typen iets dat volgens hen in de lijst staat."); vanzelf(b, () => antwoord(b, id));
      await ingevuld(b, id); await wacht(b, 1500); meld("De quizmaster onthult de lijst, plek voor plek.");
      for (let i = 0; i < 20 && qm("#step"); i++) await wacht(b, 1000);
      await wacht(b, 5000);
    }
  },
  async puzzel(b){
    const w = inRegie(), d = () => w.document, spelers = [0, 1, 2, 3].map(i => vast()[i].members[0]);
    meld("Welke vier woorden horen bij elkaar?"); await wacht(b, 7000);
    d().querySelector(`[data-wrong="${spelers[3]}"]`)?.click(); meld("Een fout antwoord kost een punt."); await wacht(b, 3500);
    for (const [k, g] of [1, 0, 2].entries()){
      d().querySelector(`#board [data-id="${g * 4}"]`).click(); await wacht(b, 300); d().querySelector(`[data-by="${g}"][data-p="${spelers[k]}"]`)?.click();
      meld(`${data.get("players/" + spelers[k]).name} raadt een verband.`); await wacht(b, 5500);
    }
  },
  async vuurpijl(b, id){
    for (let i = 0; i < 2; i++){
      await begint(b, id, "#bGo"); zet(id + "/game/state", { ...stand(id), knal:2500 + 1400 * [6.6, 4.3][i] }); // niet meteen bij de eerste punt al ontploffen
      meld(i ? "Nog een vuurpijl." : "De lont brandt. Hoe lang durf je te blijven zitten?"); vanzelf(b, () => antwoord(b, id));
      const s = stand(id); await tot(b, () => Date.now() - s.at > s.knal + 2200, 30000); await wacht(b, 5000);
    }
  },
  async water(b, id){
    for (let i = 0; i < 5; i++){
      const n = (stand(id).turns || []).length; if (!await tot(b, () => qm("#bGo"), 8000)) break;
      meld("De twee teams schenken in het geheim."); if (stand(id).phase === "open") vanzelf(b, () => antwoord(b, id));
      await tot(b, () => (stand(id).turns || []).length !== n && stand(id).phase === "reveal", 25000); meld("De tv laat zien wie het meeste schonk."); await wacht(b, 5500);
      if (Object.keys(data.get(id + "/game/scores")?.rounds || {}).length) break;
    }
    await wacht(b, 1500);
  }
};

// ---------- het spelbord ----------
const prompt = () => data.get("bord/game/prompt"), regieZegt = v => zet("bord/ans/regie", { p:prompt().id, v }), opdracht = c => zet("bord/game/cmd", { ...c, id:R().toString(36).slice(2) });
const bordKlaar = () => klaarMet(inTv(), "bord.html", "#tv");
async function naarBord(b, o){
  teams(); mens(false);
  stelScherm({ screen:"welkom", r:null }); await wacht(b, 300); 
  if (o.verder) for (const p of [...data.keys()]) if (/^bord\/(game\/(prompt|eigen|cmd)|ans\/)/.test(p)) zet(p); // de vraag van de vorige beurt mag niet blijven openstaan
  if (!o.verder){ wis("bord/"); zet("quiz/gewist", { n:Date.now() }); }
  o.vooraf?.();
  stelScherm({ screen:"bord", r:IDS[0], ...o.stand }); await tot(b, bordKlaar, 30000);
  // op een trage computer duurt het opbouwen van de berg even
  if (!await tot(b, () => prompt(), 60000)){ doek("Het spelbord laadt niet", "Dit onderdeel heeft 3D nodig. Probeer het op een laptop met Chrome of Edge."); await wacht(b, 7000); throw new Weg; }
  if (!geluid) opdracht({ t:"stil", v:true });
}
// een verzonnen uitslag voor rondes die de kijker oversloeg, zodat het bord en de eindstand kloppen
function verzinUitslagen(ids){
  for (const r of ids) if (!data.has(r + "/game/scores")){
    vast().forEach((t, i) => zet(`${r}/teams/${t.id}`, { name:t.name, color:t.c, at:i + 1, members:t.members, cap:t.members[0] }));
    zet(r + "/game/scores", r === "puzzel" ? { players:Object.fromEntries(vast().map((t, i) => [t.members[0], [20, 10, -1, 0][i]])) } : { rounds:{ q0:{ pts:Object.fromEntries(vast().map(t => [t.id, { p:2 + R() * 24 | 0 }])) } } });
  }
}
// volgt wat het bord vraagt: de quizmaster klikt door, de telefoon van Anna antwoordt voor haar team
async function speelBord(b, klaar){
  let vorig = "", losVorig = "";
  for (;;){
    const p = prompt(), e = data.get("bord/game/eigen")?.v?.[mijnTeam().id];
    if (e && e.id !== losVorig){ losVorig = e.id; vanzelf(b, () => tikBord(b)); }
    if (p && p.id !== vorig){
      vorig = p.id;
      if (klaar(p)) return;
      if (p.kind === "gate"){
        if (p.oefen){ meld(`Minigame: ${META[p.mg].n}. Tijdens de uitleg mag iedereen oefenen.`); await wacht(b, 9000); if (prompt()?.id === p.id) regieZegt("start"); }
        else { meld(/opbrengst/.test(p.txt) ? "Hoeveel oliebollen verdiende elk team in de quizronde?" : p.spellen ? "Het lot kiest een minigame." : "Zo werkt het spelbord."); await wacht(b, /opbrengst/.test(p.txt) ? 7000 : p.spellen ? 1500 : 11000); if (prompt()?.id === p.id) regieZegt(p.knoppen[0][0]); }
      } else if (p.kind === "mini") meld("De teams besturen hun poppetje met de telefoon.");
      else if (p.teams?.length){ meld("De teams maken hun keuze op de telefoon."); if (p.teams.includes(mijnTeam().id)) vanzelf(b, () => tikBord(b)); }
      else if (p.kind === "kijk" && p.txt && !p.txt.startsWith("Kijk naar")) meld(p.txt.replace(/[.!?]?$/, m => m || "."));
    }
    await wacht(b, 150);
  }
}
async function tikBord(b){ await wacht(b, 1300); const w = inTel();
  // kopen en inzetten: eerst een of twee dingen aantikken, dan pas bevestigen
  for (let k = 1 + (R() * 2 | 0); k--;){ const m = [...w.document.querySelectorAll("#tel button[data-m][aria-pressed=false]:not(:disabled)")].filter(zicht); if (m.length){ await tik(b, w, m[R() * m.length | 0]); await wacht(b, 700); } }
  const l = [...w.document.querySelectorAll("#tel button[data-v]")].filter(zicht); if (l.length) await tik(b, w, l.find(e => e.classList.contains("pri")) || l[R() * l.length | 0]); }

// een geloofwaardige stand op de berg na zoveel rondes, voor wie halverwege instapt
const bergStand = (n, o) => ({ len:76, done:Object.fromEntries(IDS.slice(0, n).map(r => [r, 1])), cur:null, beurt:n, bonus:false, velden:{}, los:{}, vallen:{}, iglo:{}, aan:[], gehad:data.get("bord/game/state")?.gehad || [], pot:7, spel:"kijk" + R(), n:1, gezien:1, uitleg:{},
  teams:vast().map((t, i) => ({ id:t.id, fig:t.fig, name:t.name, c:t.c, members:t.members, at:Math.max(0, Math.min(70, Math.round(n * 4.6) + [3, 1, -2, -4][i])), ol:[9, 6, 12, 4][i], vp:Math.round(n * [.3, .35, .2, .15][i]), gold:false, tas:[], stat:{ mini:Math.round(n * [.2, .35, .25, .2][i]), stap:n * 5, pech:Math.round(n * [.1, .2, .35, .2][i]) } })), ...o });
async function bord(b, id){
  const i = IDS.indexOf(id), g = data.get("bord/game/state"), verder = !!g && !g.cur && Object.keys(g.done || {}).sort().join() === IDS.slice(0, i).sort().join();
  doek(i ? "Terug naar de berg" : "Het spelbord", "De berg wordt opgebouwd…"); verzinUitslagen(IDS.slice(0, i + 1));
  // de eerste twee beurten in het gewone tempo, met alle uitleg; daarna kent de kijker het bord en mag het vlotter
  const begin = i > 0 && { ...(verder ? g : bergStand(i)), fast:i > 1 };
  await naarBord(b, { verder:verder && !!i, stand:{ r:id, done:IDS.slice(0, i + 1), slot:id === LAATSTE ? id : null }, vooraf(){ if (begin) zet("bord/game/state", begin); } });
  await tot(b, () => prompt()?.r === undefined || prompt().r === id, 5000); doekWeg();
  await speelBord(b, p => p.kind === "klaar"); meld(id === LAATSTE ? "Dat was de laatste beurt." : "Daarna gaat de avond verder met de volgende ronde."); await wacht(b, 3000);
}
async function minigame(b, id){
  if (!(S().los && prompt()?.kind === "los")){ doek(META[id].n, "De minigame wordt klaargezet…"); await naarBord(b, { stand:{ los:{ s:"welkom", r:null } } }); await tot(b, () => prompt()?.kind === "los", 30000); }
  const p0 = prompt()?.id; opdracht({ t:"mini", v:{ id, lol:true } }); await tot(b, () => prompt()?.id !== p0 && prompt()?.kind !== "los", 30000); doekWeg();
  await speelBord(b, p => p.kind === "los");
}
async function finale(b){
  // wie de laatste beurt net zag, gaat vanaf daar verder; anders verzinnen we een stand
  if (!(S().screen === "bord" && S().slot === LAATSTE && S().r === LAATSTE && prompt()?.kind === "klaar" && !prompt().na)){
    doek("Middernacht", "We spoelen door naar het einde van de avond…"); verzinUitslagen(IDS);
    const n = IDS.length, st = bergStand(n); st.teams.forEach((t, i) => { t.at = 76 - [0, 3, 8, 13][i]; });
    await naarBord(b, { stand:{ r:LAATSTE, slot:LAATSTE, done:IDS }, vooraf(){ zet("bord/game/state", st); } });
    await tot(b, () => prompt()?.kind === "klaar", 40000);
  }
  doekWeg(); meld("De laatste ronde is gespeeld."); await wacht(b, 3000);
  regieZegt("finale"); await wacht(b, 500);
  await speelBord(b, p => p.kind === "klaar" && p.na); meld("De winnaar van de avond."); await wacht(b, 12000);
}
async function eindstand(b){ teams(); verzinUitslagen(IDS); stelScherm({ screen:"eind", r:LAATSTE, slot:LAATSTE, done:IDS }); await wacht(b, 400); doekWeg(); await wacht(b, 11000); }

// ---------- de rondleiding ----------
async function ga(i){
  const b = ++beurt; if (pauze) zetPauze(false);
  for (;; i++){
    const d = DELEN[i]; nu = i; teken();
    if (!d || (d.soort === "mini" && i === plek("eind") + 1 && !ga.mini)){ $("kop").textContent = "Dat was de quiz"; $("tekst").textContent = "Bekijk nog een onderdeel, of speel een van de minigames."; meld(""); nu = -1; open($("lijst")); return; }
    ga.mini = d.soort === "mini";
    $("kop").textContent = d.naam; $("tekst").textContent = d.tekst; meld("");
    if (d.soort === "ronde") doek(d.naam);
    try { await d.doe(b); } catch (e) { if (b !== beurt) return; if (!(e instanceof Weg)) console.error("kijkversie", d.id, e); } // liever door naar het volgende onderdeel dan stilstaan
    if (b !== beurt) return;
  }
}
const kies = i => { ga.mini = DELEN[i]?.soort === "mini"; for (const d of document.querySelectorAll("dialog[open]")) d.close(); ga(i); };
const open = d => { if (!d.open) d.showModal(); };
const knop = (d, kort) => `<button data-id="${d.id}"${kort ? ` class="bij" aria-label="${d.naam}"` : ""}>${d.mini ? `<img src="../rondes/fig/mg-${d.mini}.webp" alt="" loading="lazy">` : ""}<span>${kort || d.naam}</span></button>`;
const deel = (kop, l, extra = "") => `<section><h2>${kop}</h2><div class="rij ${extra}">${l.join("")}</div></section>`, van = id => DELEN[plek(id)];
$("groepen").innerHTML = deel("Het begin", [knop(van("welkom")), knop(van("kies"))])
  + deel("De rondes, met steeds een beurt op het spelbord", IDS.map((id, i) => `<div class="stel"><b>${i + 1}</b>${knop(van(id))}${knop(van("bord-" + id), "Spelbord")}</div>`), "breed")
  + deel("Het einde", [knop(van("finale")), knop(van("eind"))])
  + deel("Losse minigames", MINI.map(id => knop(van("mg-" + id))));
function teken(){ for (const e of document.querySelectorAll("[data-id]")) e.dataset.id === DELEN[nu]?.id ? e.setAttribute("aria-current", "step") : e.removeAttribute("aria-current"); }
$("groepen").onclick = e => { const k = e.target.closest("[data-id]"); if (k) kies(plek(k.dataset.id)); };
function zetPauze(v){ pauze = v; $("bPauze").setAttribute("aria-pressed", v); $("bPauze").textContent = v ? "Verder" : "Pauze"; }
$("bStart").onclick = () => kies(0);
$("bKies").onclick = $("bLijst").onclick = () => { $("begin").close(); open($("lijst")); };
$("bDicht").onclick = () => $("lijst").close();
$("lijst").addEventListener("close", () => { if (nu < 0 && !beurt) open($("begin")); });
$("begin").addEventListener("cancel", e => e.preventDefault());
$("bVolgende").onclick = () => { if (nu >= 0) kies(nu + 1 < DELEN.length ? nu + 1 : plek("finale")); else open($("lijst")); };
$("bPauze").onclick = () => zetPauze(!pauze);
$("bRegie").onclick = e => { const v = $("beeld").classList.toggle("metregie"); e.currentTarget.setAttribute("aria-pressed", v); };
$("bGeluid").onclick = e => { geluid = !geluid; e.currentTarget.setAttribute("aria-pressed", geluid); if (prompt()) opdracht({ t:"stil", v:!geluid }); };
if (document.documentElement.requestFullscreen) $("bGroot").onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); else $("bGroot").hidden = true;

function pas(){ for (const [id, br] of [["tv", 1280], ["regie", 1280], ["tel", 390]]) $(id).style.transform = `scale(${$(id).parentNode.clientWidth / br})`; }
new ResizeObserver(pas).observe($("beeld")); new ResizeObserver(pas).observe($("toestel"));
begin(); laadSchermen(); open($("begin"));
}
