// vragen.js: gedeelde motor voor de vragenrondes. Elke ronde is een klein html-bestand
// met window.RONDE = { id, naam, type, acc, intro, vragen:[...] }.
// #tv = alleen beeld, #quizmaster = bediening in de regie, #team = telefoon.
(function(){
const R = window.RONDE, Q = R.vragen;
document.title = R.naam;
document.documentElement.style.setProperty("--acc", R.acc);
const LET = "ABCDEFGH";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const okColor = c => /^#[0-9a-f]{6}$/i.test(c) ? c : "#ffffff";
const nf = n => Number(n).toLocaleString("nl-NL", { maximumFractionDigits:2 });
const pt = n => Math.abs(n) === 1 ? "punt" : "punten";
const plus = n => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n);
// "1.250,5" en "1250.5" zijn allebei goed
function num(s){
  s = String(s ?? "").trim().replace(/\s/g, "");
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, "");
  s = s.replace(",", ".");
  return /^\d+(\.\d+)?$/.test(s) ? +s : null;
}
const norm = s => String(s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\b(de|het|een|the)\b/g, " ").replace(/\s+/g, " ").trim();
function lev(a, b){
  let p = Array.from({ length:b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++){ const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j-1] + 1, p[j-1] + (a[i-1] === b[j-1] ? 0 : 1)); p = c; }
  return p[b.length];
}
const lijkt = (txt, oks) => { const t = norm(txt); return !!t && oks.some(o => { o = norm(o); return t === o || (" " + t + " ").includes(" " + o + " ") || (o.length > 4 && lev(t, o) <= (o.length > 8 ? 2 : 1)); }); };

const SCHUD = [3,1,4,0,2]; // beginvolgorde bij "op volgorde": levert zelf 0 punten op
const paren = o => { let n = 0; for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) if (o[i] > o[j]) n++; return n; };
const waarde = step => 10 - 2 * (step | 0);
const chips = l => l.map(t => `<span class="chip"><i class="dot" style="background:${t.color}"></i>${esc(t.name)}${t.x ? " " + t.x : ""}</span>`).join("");
const optie = (i, html, { cls = "", n = "", who = "" } = {}) => `<div class="opt ${cls}"><span class="l">${LET[i]}</span><span>${html}</span><span class="n">${n}</span><div class="who">${who}</div></div>`;

const foto = q => `<div class="media"><img src="media/${q.beeld}" alt=""></div>`;
const muziek = q => q?.geluid || q?.clip || q?.fragment; // geluid: bestand in media/, clip: YouTube, fragment: eigen bestand op de computer van de tv
const plaat = () => `<div class="plaat"><div class="lp"></div><div class="eq">${[.1,.5,.25,.7,.35,.6,.15,.45,.3].map(d => `<i style="animation-delay:-${d}s;animation-duration:${.5 + d / 2}s"></i>`).join("")}</div></div>`;

// Per soort: leeg() begin van het antwoord, tel() telefoonscherm, klaar() mag het verstuurd worden,
// score() punten, zeg() antwoord in woorden, tv() en open() het beeld, goed() het antwoord voor de regie.
const T = {
  leugen: {
    leeg: () => ({ k:null, d:false }),
    tel(q, a){ return `<div class="kies">${q.opties.map((o,i) => `<button data-k="${i}" aria-pressed="${a.k === i}"><span class="l">${LET[i]}</span><span>${esc(o.t)}</span></button>`).join("")}</div>
      <p style="font-weight:700">Hoe zeker ben je dat dit de leugen is?</p>
      <div class="twee"><button data-d="0" aria-pressed="${!a.d}">Gewoon<small>5 punten of niets</small></button><button data-d="1" aria-pressed="${!!a.d}">Dubbel<small>10 punten, fout is −5</small></button></div>`; },
    klik(b, a){ if (b.dataset.k) a.k = +b.dataset.k; if (b.dataset.d) a.d = b.dataset.d === "1"; },
    klaar: a => a.k != null,
    score(q, a, x){ return this.oordeel(q, a, x.ov) ? (a.d ? 10 : 5) : (a.d ? -5 : 0); },
    oordeel: (q, a, ov) => ov ?? a.k === q.leugen,
    zeg: (q, a) => LET[a.k] + (a.d ? " (dubbel)" : ""),
    goed: q => "De leugen is " + LET[q.leugen] + ": " + q.opties[q.leugen].t,
    tv: q => q.opties.map((o,i) => optie(i, esc(o.t))).join(""),
    open: (q, ans) => q.opties.map((o,i) => optie(i, (i === q.leugen ? `<s>${esc(o.t)}</s>` : esc(o.t)) + `<small>${esc(o.u)}</small>`, { cls:i === q.leugen ? "good" : "dim", n:i === q.leugen ? "gelogen" : "echt", who:chips(ans.filter(t => t.a.k === i).map(t => ({ ...t, x:t.a.d ? "×2" : "" }))) })).join("")
  },
  // gewone meerkeuzevraag: één antwoord, goed is 10 punten
  keuze: {
    leeg: () => ({ k:null }),
    tel: (q, a) => `<div class="kies">${q.opties.map((o,i) => `<button data-k="${i}" aria-pressed="${a.k === i}"><span class="l">${LET[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`,
    klik(b, a){ if (b.dataset.k) a.k = +b.dataset.k; },
    klaar: a => a.k != null,
    score(q, a, x){ return this.oordeel(q, a, x.ov) ? 10 : 0; },
    oordeel: (q, a, ov) => ov ?? a.k === q.goed,
    zeg: (q, a) => q.opties[a.k],
    goed: q => q.opties[q.goed],
    tv: q => q.opties.map((o,i) => optie(i, esc(o))).join(""),
    open: (q, ans) => q.opties.map((o,i) => optie(i, esc(o), { cls:i === q.goed ? "good" : "dim", who:chips(ans.filter(t => t.a.k === i)) })).join("")
  },
  // gewone open vraag: typen op de telefoon, kleine typefouten zijn goed, de quizmaster kan bijsturen
  open: {
    leeg: () => ({ x:"" }),
    tel: (q, a) => `<label class="veld">Jullie antwoord<input id="veld" data-f="x" maxlength="40" autocomplete="off" value="${esc(a.x)}"></label>`,
    klaar: a => !!norm(a.x),
    fout: "Vul eerst een antwoord in.",
    stuur: a => ({ x:a.x.trim() }),
    score: (q, a, x) => (x.ov ?? lijkt(a.x, q.ok)) ? 10 : 0,
    oordeel: (q, a, ov) => ov ?? lijkt(a.x, q.ok),
    zeg: (q, a) => `“${a.x}”`,
    goed: q => q.antwoord,
    tv: q => q.beeld ? foto(q) : muziek(q) ? plaat() : `<div class="welkom"><div class="big">?</div><p>Typ het antwoord op je telefoon.</p></div>`,
    open: (q, ans, x) => { const h = `<div class="antw in">${esc(q.antwoord)}</div><div class="gz">${chips(ans.map(t => ({ ...t, x:`“${esc(t.a.x)}” ${(x.pts[t.id]?.p | 0) > 0 ? "✓" : "✗"}` })))}</div>`; return q.beeld ? `<div class="metbeeld">${foto(q)}<div>${h}</div></div>` : h; }
  },
  inzet: {
    leeg: q => ({ v:q.opties.map(() => 0) }),
    tel(q, a){ const over = 10 - a.v.reduce((s,x) => s + x, 0);
      return `<div class="kies">${q.opties.map((o,i) => `<div class="bol"><span>${esc(o)}</span><button data-m="${i}" aria-label="één minder op ${esc(o)}" ${a.v[i] ? "" : "disabled"}>−</button><b>${a.v[i]}</b><button data-p="${i}" aria-label="één meer op ${esc(o)}" ${over ? "" : "disabled"}>+</button></div>`).join("")}</div><p class="over">${over ? `Nog ${over} ${over === 1 ? "oliebol" : "oliebollen"} te verdelen` : "Alles is ingezet"}</p>`; },
    klik(b, a){ if (b.dataset.m) a.v[+b.dataset.m]--; if (b.dataset.p) a.v[+b.dataset.p]++; },
    klaar: a => a.v.reduce((s,x) => s + x, 0) === 10,
    score: (q, a) => a.v[q.goed] | 0,
    zeg: (q, a) => a.v.map((n,i) => n ? `${n} op ${q.opties[i]}` : "").filter(Boolean).join(", "),
    goed: q => q.opties[q.goed],
    tv: q => q.opties.map((o,i) => optie(i, esc(o))).join(""),
    open: (q, ans) => q.opties.map((o,i) => { const n = ans.reduce((s,t) => s + (t.a.v[i] | 0), 0); return optie(i, esc(o), { cls:i === q.goed ? "good" : "dim", n:n + (n === 1 ? " oliebol" : " oliebollen"), who:chips(ans.filter(t => t.a.v[i]).map(t => ({ ...t, x:t.a.v[i] }))) }); }).join("")
  },
  kudde: {
    leeg: () => ({ k:null }),
    tel(q, a){ return `<p class="mute">Grootste groep: 5 punten. Als enige iets anders dan de rest: 10 punten.</p><div class="kies">${q.opties.map((o,i) => `<button data-k="${i}" aria-pressed="${a.k === i}"><span class="l">${LET[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`; },
    klik(b, a){ if (b.dataset.k) a.k = +b.dataset.k; },
    klaar: a => a.k != null,
    score(q, a, x){
      const n = q.opties.map((_,i) => x.ans.filter(t => t.a.k === i).length), mine = n[a.k];
      // zwart schaap: alle teams kiezen hetzelfde, op één na; dan krijgt alleen dat ene team punten
      const alle = teamList().length, schaap = alle > 2 && n.includes(1) && n.includes(alle - 1);
      if (schaap) return mine === 1 ? 10 : 0;
      return mine > 1 && mine === Math.max(...n) ? 5 : 0;
    },
    zeg: (q, a) => q.opties[a.k],
    goed: () => "Geen goed antwoord: de grootste groep krijgt 5 punten. Kiest één team iets anders dan alle andere, dan krijgt alleen dat team 10 punten.",
    tv: q => q.opties.map((o,i) => optie(i, esc(o))).join(""),
    open(q, ans, x){ return q.opties.map((o,i) => { const wie = ans.filter(t => t.a.k === i), w = wie.some(t => (x.pts[t.id]?.p | 0) > 0); return optie(i, esc(o), { cls:w ? "good" : "dim", n:String(wie.length), who:chips(wie) }); }).join(""); }
  },
  volgorde: {
    leeg: () => ({ o:[...SCHUD] }),
    tel(q, a){ return `<div class="rand">▲ ${esc(q.van)}</div><ol class="sorteer">${a.o.map((id,i) => `<li data-id="${id}"><span>${esc(q.items[id][0])}</span><button data-up="${i}" aria-label="omhoog" ${i ? "" : "disabled"}>▲</button><button data-dn="${i}" aria-label="omlaag" ${i < a.o.length - 1 ? "" : "disabled"}>▼</button></li>`).join("")}</ol><div class="rand">▼ ${esc(q.tot)}</div>`; },
    klik(b, a){ const i = +(b.dataset.up ?? b.dataset.dn), j = b.dataset.up ? i - 1 : i + 1; [a.o[i], a.o[j]] = [a.o[j], a.o[i]]; },
    klaar: () => true,
    score: (q, a) => Math.max(0, 10 - 2 * paren(a.o)),
    zeg: (q, a) => a.o.map(i => q.items[i][0]).join(" → "),
    goed: q => q.items.map(i => `${i[0]} (${i[1]})`).join(" → "),
    tv: q => `<p class="mute">Van ${esc(q.van)} naar ${esc(q.tot)}. Elk tweetal in de verkeerde volgorde kost 2 punten.</p>` + SCHUD.map(i => `<div class="opt" style="grid-template-columns:1fr">${esc(q.items[i][0])}</div>`).join(""),
    open: q => q.items.map((it,i) => `<div class="opt good in" style="animation-delay:${i * .45}s"><span class="l">${i + 1}</span><span>${esc(it[0])}</span><span class="n">${esc(it[1])}</span></div>`).join("")
  },
  gok: {
    leeg: () => ({ x:"" }),
    eenmalig: true,
    tel(q, a, S){ return `<div id="hints">${this.hints(q, S)}</div><label class="veld">Jullie ene gok<input id="veld" data-f="x" maxlength="40" autocomplete="off" value="${esc(a.x)}" placeholder="Wie of wat ben ik?"></label>`; },
    hints: (q, S) => `<p style="color:var(--acc);font-weight:800;margin-bottom:8px">Goed is nu ${waarde(S.step)} punten waard</p>` + q.hints.slice(0, (S.step | 0) + 1).map((h,i) => `<p style="margin-bottom:6px"><b>${i + 1}.</b> ${esc(h)}</p>`).join(""),
    klaar: a => !!norm(a.x),
    score: (q, a, x) => (x.ov ?? lijkt(a.x, q.ok)) ? waarde(a.step) : 0,
    oordeel: (q, a, ov) => ov ?? lijkt(a.x, q.ok),
    zeg: (q, a) => `“${a.x}” bij hint ${(a.step | 0) + 1}`,
    goed: q => q.antwoord,
    tv: (q, S) => q.hints.map((h,i) => i <= (S.step | 0) ? `<div class="hint ${i === (S.step | 0) ? "in" : ""}"><b>${waarde(i)}</b><span>${esc(h)}</span></div>` : `<div class="hint off"><b>${waarde(i)}</b><span>hint ${i + 1}</span></div>`).join(""),
    open: (q, ans, x) => `<div class="antw in">${esc(q.antwoord)}</div>` + q.hints.map((h,i) => `<div class="hint"><b>${waarde(i)}</b><span>${esc(h)}</span></div>`).join("") + `<div class="gz">${chips(ans.map(t => ({ ...t, x:`“${esc(t.a.x)}” ${(x.pts[t.id]?.p | 0) > 0 ? "✓" : "✗"}` })))}</div>`
  },
  marge: {
    leeg: () => ({ lo:"", hi:"" }),
    tel: (q, a) => `<div class="twee"><label class="veld">Minstens<input data-f="lo" inputmode="decimal" autocomplete="off" value="${esc(a.lo)}"></label><label class="veld">Hoogstens<input data-f="hi" inputmode="decimal" autocomplete="off" value="${esc(a.hi)}"></label></div><p class="over">${esc(q.eenheid)}</p><p class="mute" style="text-align:center">Smal is meer punten, maar het antwoord moet er wel tussen zitten.</p>`,
    klaar: a => num(a.lo) != null && num(a.hi) != null && num(a.lo) <= num(a.hi),
    fout: "Vul twee getallen in, het kleinste eerst.",
    stuur: a => ({ lo:num(a.lo), hi:num(a.hi) }),
    score(q, a, x){ return this.oordeel(q, a, x.ov) ? Math.max(1, Math.round(10 * (1 - (a.hi - a.lo) / q.goed))) : 0; },
    oordeel: (q, a, ov) => ov ?? (q.goed >= a.lo && q.goed <= a.hi),
    zeg: (q, a) => `${nf(a.lo)} tot ${nf(a.hi)}`,
    goed: q => nf(q.goed) + " " + q.eenheid,
    tv: q => `<div class="welkom"><div class="big">? – ?</div><p>${esc(q.eenheid)}</p></div>`,
    open(q, ans){
      const lo = Math.max(q.goed * .2, Math.min(q.goed * .7, ...ans.map(t => t.a.lo))), hi = Math.min(q.goed * 2.5, Math.max(q.goed * 1.3, ...ans.map(t => t.a.hi)));
      const X = v => Math.max(0, Math.min(100, (v - lo) / (hi - lo) * 100)), h = 100 / (ans.length + .6);
      return `<div class="antw in">${esc(this.goed(q))}</div><div class="schaal"><i class="as"></i><i class="t" style="left:${X(q.goed)}%"></i>${ans.map((t,i) => { const l = X(t.a.lo), r = X(t.a.hi); return `<div class="g ${l > 60 ? "r" : ""}" style="left:${l}%;width:${Math.max(.5, r - l)}%;top:calc(${(i + .75) * h}% - 7px);background:${t.color}"><span>${esc(t.name)}: ${esc(this.zeg(q, t.a))}</span></div>`; }).join("")}</div>`;
    }
  }
};
const type = T[R.type];

// aanpassingen uit de regie liggen over de vragen uit het bestand heen (bewerk.js)
const ORIG = Q.slice();
let eigen = {};
const eigenVan = i => eigen[BEWERK.sleutel(ORIG[i])];
function zetEigen(d){ eigen = d?.q || {}; ORIG.forEach((q, i) => { Q[i] = BEWERK.leg(q, eigenVan(i)); }); }

// #vragen = alleen de vragen nalopen en aanpassen, los van wat er op de tv is
const lijst = location.hash === "#vragen";
const mode = location.hash === "#team" ? "team" : location.hash === "#quizmaster" || lijst ? "regie" : "tv";
if (mode !== "regie") document.body.classList.add("d-" + R.id, mode === "tv" ? "tvm" : "tel");
let db = null, S = { qi:0, qn:0, phase:"idle", step:0 }, teams = {}, answers = {}, scores = { rounds:{} };
addEventListener("hashchange", () => location.reload());
const root = document.createElement("div"); root.id = { team:"ph", regie:"rg", tv:"tv" }[mode]; document.body.prepend(root);
const $ = id => document.getElementById(id);
const store = { get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } } };

const teamList = () => Object.entries(teams).map(([id,t]) => ({ id, name:String(t.name || "Team"), color:okColor(t.color), at:t.at || 0 })).sort((a,b) => a.at - b.at);
const cur = () => teamList().filter(t => answers[t.id]?.qn === S.qn && answers[t.id].a).map(t => ({ ...t, a:answers[t.id].a }));
const totaal = () => { const o = {}; for (const r of Object.values(scores.rounds || {})) for (const [t,v] of Object.entries(r.pts || {})) o[t] = (o[t] || 0) + (+v.p || 0); return o; };
const uitslag = () => { const r = scores.rounds?.["q" + S.qi]; return r && r.qn === S.qn ? r : null; };
// gespeelde vragen; het nummer op de tv telt die, niet de plek in de lijst
const gespeeld = i => !!scores.rounds?.["q" + i];
const vraagNr = () => Q.filter((_, i) => i !== S.qi && gespeeld(i)).length + 1;
const hierna = () => { for (let k = 1; k < Q.length; k++){ const i = (S.qi + k) % Q.length; if (!gespeeld(i)) return i; } return S.qi; };
const heel = s => String(s).replace(/([€ƒ]) (?=\d)/g, "$1\u00a0"); // bedrag niet over twee regels
const vraagTekst = q => q.v || R.vraag;

let fout = "";
async function write(fn){
  try { await fn(); fout = ""; return true; } catch (e) { fout = "Opslaan mislukt: " + (e?.message || e); if ($("melding")) $("melding").textContent = fout; return false; }
}

// ---------- tv ----------
let tvKey = "";
function initTV(){ document.body.insertAdjacentHTML("afterbegin", window.DECOR?.(R.id) || "");
  root.innerHTML = `<div id="stage"><div id="kop"></div><h1 id="vraag"></h1><div id="body"></div><p id="bron"></p></div><aside id="side"></aside>`; }
function renderTV(){
  const q = Q[S.qi], live = S.phase !== "idle" && q, ans = cur(), res = uitslag(), tot = totaal(), rev = S.phase === "reveal" && res;
  // alleen opnieuw tekenen als er iets te zien verandert, anders springen de animaties
  const key = JSON.stringify([S.qn, S.phase, S.step, rev ? [ans, res] : 0, live ? eigenVan(S.qi) : 0]);
  if (key !== tvKey){
    tvKey = key;
    $("vraag").classList.toggle("hide", !live);
    if (!live){ $("kop").textContent = ""; $("bron").textContent = ""; $("body").innerHTML = `<div class="welkom"><div class="big">${esc(R.naam)}</div><p style="margin-top:.8em">${esc(R.intro)}</p></div>`; }
    else {
      $("kop").textContent = `${R.naam} · vraag ${vraagNr()}`;
      $("vraag").textContent = heel(vraagTekst(q)); $("vraag").classList.toggle("lang", vraagTekst(q).length > 75);
      $("body").innerHTML = rev ? type.open(q, ans, { pts:res.pts }) : type.tv(q, S);
      $("bron").innerHTML = rev ? esc(heel(q.uitleg || "")) + (q.maker ? `<small>${esc(q.maker)}</small>` : "") : "";
      for (const i of $("body").querySelectorAll("img")) i.onload = pasIn;
    }
  }
  hoor();
  const rows = teamList().map(t => {
    const p = rev ? res.pts[t.id] : null;
    const st = rev ? (p ? `<span class="${p.p < 0 ? "min" : p.p > 0 ? "gain" : "st"}">${plus(p.p) || 0}</span>` : `<span class="st">geen</span>`)
      : live ? `<span class="st">${answers[t.id]?.qn === S.qn ? "✓ klaar" : "denkt na"}</span>` : "<span></span>";
    return { t, st, s:rev ? -(p?.p ?? -99) : 0 };
  }).sort((a,b) => a.s - b.s);
  $("side").style.setProperty("--n", rows.length);
  $("side").innerHTML = `<h2>Punten</h2>` + (rows.map(({ t, st }) => `<div class="trow"><i class="dot" style="background:${t.color}"></i><span>${esc(t.name)}</span>${st}<b>${String(tot[t.id] || 0).replace("-", "−")}</b></div>`).join("") || `<p class="mute">Nog geen teams.</p>`);
}

// muziekvraag: de regie start en stopt, de tv speelt af
let klank = null, klankKey = "";
function hoor(){
  const q = Q[S.qi], aan = S.phase !== "idle" && S.snd?.aan, f = aan && (q?.geluid || q?.fragment), k = f ? S.qn + "|" + S.snd.n : "";
  clip(aan && S.phase !== "reveal" ? q?.clip : null);
  if (k !== klankKey){
    klankKey = k; stil();
    if (q?.geluid && f) speel(new Audio("media/" + f));
    else if (f) FRAG.haal(f.naam).then(b => {
      if (klankKey !== k) return;
      if (!b) return meld("Dit fragment staat nog niet op deze computer");
      const beeld = b.type.startsWith("video/"), el = document.createElement(beeld ? "video" : "audio");
      el.src = URL.createObjectURL(b); el.playsInline = true; el.dataset.los = "1";
      if (f.vanaf) el.currentTime = f.vanaf;
      if (f.duur) el.ontimeupdate = () => { if (el.currentTime > (f.vanaf || 0) + f.duur) el.pause(); };
      if (beeld){ $("yt")?.remove(); $("body").insertAdjacentHTML("afterend", `<div id="yt"></div>`); $("yt").append(el); $("stage").classList.add("metclip"); }
      speel(el);
    }).catch(() => meld("Dit fragment kan niet worden gelezen"));
  }
  if (S.phase === "reveal" && klank?.tagName === "VIDEO") stil(); // het antwoord heeft de ruimte nodig
  beweeg();
}
function stil(){
  if (klank){ klank.pause(); if (klank.dataset.los) URL.revokeObjectURL(klank.src); if (klank.tagName === "VIDEO"){ $("yt")?.remove(); $("stage").classList.remove("metclip"); } }
  klank = null; $("klik")?.remove();
}
function meld(t){ $("klik")?.remove(); root.insertAdjacentHTML("beforeend", `<p id="klik" class="klik">${t}</p>`); }
function speel(a){
  klank = a; a.onplaying = a.onended = a.onpause = beweeg;
  const start = () => a.play().then(() => $("klik")?.remove(), () => {
    if (klank !== a || $("klik")) return;
    meld("Klik één keer op dit scherm voor het geluid"); addEventListener("pointerdown", () => { if (klank === a) start(); }, { once:true });
  });
  start();
}

// officiële videoclip in de YouTube-speler, onbedekt en op de plek van het antwoordvak
let clipKey = "";
function clip(c){
  const k = c ? S.qn + "|" + S.snd.n : "";
  if (k === clipKey) return;
  clipKey = k; $("yt")?.remove(); $("stage").classList.toggle("metclip", !!c);
  if (c) $("body").insertAdjacentHTML("afterend", `<div id="yt"><iframe src="https://www.youtube-nocookie.com/embed/${c.id}?autoplay=1&rel=0&playsinline=1&hl=nl&start=${c.vanaf | 0}" title="Videoclip" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`);
}
function beweeg(){ $("body").querySelector(".plaat")?.classList.toggle("speelt", !!klank && !klank.paused && !klank.ended); }

// Letters kleiner tot alles op het scherm past: eerst de antwoorden (--k), daarna ook de vraag en de uitleg (--q),
// en los daarvan de punten rechts (--s).
function past(b){
  if (b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1) return false;
  return ![...b.querySelectorAll(".opt, .opt>span, .chip, .hint>span, .antw")].some(e => e.scrollWidth > e.clientWidth + 1 || (e.matches(".opt") && e.scrollHeight > e.clientHeight + 1));
}
function pasIn(){
  const b = $("body"), st = $("stage"), si = $("side");
  for (let i = 0; i <= 16; i++){
    st.style.setProperty("--k", Math.max(.35, 1 - i * .05)); st.style.setProperty("--q", Math.max(.55, 1 - Math.max(0, i - 5) * .05));
    pasSchaal();
    if (past(b) && st.scrollHeight <= st.clientHeight + 1) break;
  }
  for (let s = 1; s > .45; s -= .05){ si.style.setProperty("--s", s); if (si.scrollHeight <= si.clientHeight + 1 && ![...si.querySelectorAll(".trow>span")].some(e => e.scrollWidth > e.clientWidth + 1)) break; }
}
// namen boven de balken van "Van tot": naar links schuiven als ze anders van het scherm lopen
function pasSchaal(){
  const v = $("body").querySelector(".schaal"); if (!v) return;
  const r = v.getBoundingClientRect();
  for (const e of v.querySelectorAll(".g span")){ e.style.translate = ""; const b = e.getBoundingClientRect(), dx = Math.max(r.left - b.left, Math.min(0, r.right - b.right)); if (dx) e.style.translate = dx + "px"; }
}
if (mode === "tv"){
  addEventListener("resize", pasIn);
  document.fonts?.ready.then(pasIn);
  // de spelersnamen (feest.js) en de letters zelf komen er soms pas na het tekenen bij, dus dan opnieuw passen
  document.fonts?.addEventListener("loadingdone", pasIn);
  new MutationObserver(pasIn).observe(root, { childList:true, characterData:true, subtree:true });
}

// ---------- regie ----------
const naamVan = i => `${i + 1}. ${eigenVan(i) ? "✎ " : ""}${Q[i].beeld ? "🖼 " : muziek(Q[i]) ? "🔊 " : ""}${Q[i].naam || Q[i].antwoord || Q[i].v}`;
function initRegie(){
  root.innerHTML = `<h1>${esc(R.naam)}</h1>
    <div id="ctrl"><select id="pick" aria-label="Vraag kiezen">${Q.map((q,i) => `<option value="${i}">${esc(naamVan(i))}</option>`).join("")}</select>
      <button id="bStart">Start vraag</button>${R.type === "gok" ? `<button id="bHint">Volgende hint</button>` : ""}${ORIG.some(muziek) ? `<button id="bSnd">Speel muziek</button>` : ""}<button id="bStop">Stop invoer</button><button id="bReveal">Onthul</button></div>
    <p id="melding" style="color:var(--no)"></p>
    <div class="vak" id="info"></div><form class="vak hide" id="bew"></form><div class="vak"><h2>Antwoorden</h2><div id="lijst"></div></div>
    <button id="wis">Ronde wissen</button>`;
  $("pick").onchange = () => { $("pick").dataset.eigen = "1"; renderRegie(); };
  $("bStart").onclick = async () => { const qi = +$("pick").value; delete $("pick").dataset.eigen; write(() => db.doc("game/state").set({ qi, qn:(S.qn | 0) + 1, phase:"open", step:0, snd:muziek(Q[qi]) ? { n:1, aan:true } : null })); };
  if ($("bSnd")) $("bSnd").onclick = () => write(() => db.doc("game/state").update({ snd:{ n:(S.snd?.n | 0) + 1, aan:!S.snd?.aan } }));
  if ($("bHint")) $("bHint").onclick = () => write(() => db.doc("game/state").update({ step:Math.min(4, (S.step | 0) + 1) }));
  $("bStop").onclick = () => write(() => db.doc("game/state").update({ phase:"closed" }));
  $("bReveal").onclick = async () => {
    $("melding").textContent = "";
    if (await telOp({})) write(() => db.doc("game/state").update({ phase:"reveal" }));
  };
  $("lijst").addEventListener("click", e => { const b = e.target.closest("[data-oor]"); if (!b) return; const r = uitslag(); telOp({ ...(r?.ov || {}), [b.dataset.t]:b.dataset.oor === "1" }); });
  $("lijst").addEventListener("change", e => { const i = e.target.closest("[data-pt]"); if (!i) return; const r = uitslag(), ov = { ...(r?.ov || {}) }; if (i.value.trim() === "" || isNaN(+i.value)) delete ov[i.dataset.pt]; else ov[i.dataset.pt] = Math.round(+i.value); i.blur(); telOp(ov); });
  $("info").addEventListener("click", e => { if (e.target.closest("[data-bew]")) opent(+e.target.closest("[data-bew]").dataset.bew); });
  initBewerk();
  let zeker = 0;
  $("wis").onclick = () => {
    if (!zeker){ zeker = 1; $("wis").textContent = "Zeker? Klik nog eens"; setTimeout(() => { zeker = 0; $("wis").textContent = "Ronde wissen"; }, 4000); return; }
    write(async () => { await db.doc("game/scores").set({ rounds:{} }); for (const t of Object.keys(answers)) await db.doc("answers/" + t).delete(); await db.doc("game/state").set({ qi:0, qn:(S.qn | 0) + 1, phase:"idle", step:0 }); });
  };
}
// punten van de huidige vraag uitrekenen en opslaan; opnieuw spelen overschrijft de oude punten
function telOp(ov){
  const q = Q[S.qi], ans = cur(), pts = {};
  // ov: beslissing van de quizmaster, goed/fout (true/false) of een zelf ingevuld aantal punten
  for (const t of ans) pts[t.id] = { p:typeof ov[t.id] === "number" ? ov[t.id] : type.score(q, t.a, { ans, ov:ov[t.id] }) };
  return write(() => db.doc("game/scores").set({ rounds:{ ...(scores.rounds || {}), ["q" + S.qi]:{ qn:S.qn, pts, ov } } }));
}
function renderRegie(){
  const live = S.phase !== "idle", rev = S.phase === "reveal", res = uitslag();
  for (const o of $("pick").options){ const t = (gespeeld(+o.value) ? "✓ " : "") + naamVan(+o.value); if (o.textContent !== t) o.textContent = t; }
  if (!$("pick").dataset.eigen) $("pick").value = rev ? hierna() : S.qi;
  const kies = +$("pick").value, bezig = S.phase === "open" || S.phase === "closed", laatste = rev && kies === S.qi;
  $("bStart").textContent = laatste ? "Speel nog eens" : rev ? "Volgende vraag" : bezig && kies !== S.qi ? "Start gekozen vraag" : bezig ? "Begin opnieuw" : "Start vraag";
  $("bStart").className = bezig || laatste ? "" : "pri";
  $("bStop").disabled = S.phase !== "open"; $("bReveal").disabled = !bezig; $("bReveal").className = bezig ? "pri" : "";
  if ($("bSnd")){ $("bSnd").classList.toggle("hide", !live || !muziek(Q[S.qi]) || rev && !!Q[S.qi].clip); $("bSnd").textContent = S.snd?.aan ? "Stop muziek" : "Speel muziek"; }
  if ($("bHint")) $("bHint").disabled = S.phase !== "open" || (S.step | 0) >= 4;
  const toon = $("pick").dataset.eigen || !live ? kies : S.qi, q = Q[toon];
  $("info").innerHTML = `<h2>${toon === S.qi && live ? (rev ? "Onthuld" : S.phase === "closed" ? "Invoer gesloten" : "Nu bezig") : "Klaar om te starten"}: vraag ${toon + 1}</h2><p>${esc(vraagTekst(q))}</p><p class="goed" style="margin:6px 0">${esc(type.goed(q))}</p>${q.uitleg ? `<p class="mute">${esc(q.uitleg)}</p>` : ""}${q.tip ? `<p class="mute">${esc(q.tip)}</p>` : ""}${bewI === toon ? "" : `<button class="bknop" data-bew="${toon}">✎ Vraag bewerken</button>`}`;
  if ($("lijst").contains(document.activeElement) && document.activeElement.matches("input")) return; // niet storen tijdens invullen
  $("lijst").innerHTML = (rev ? `<p class="mute" style="margin-bottom:6px">${type.oordeel ? "Klopt de beoordeling niet? Klik op Goed of Fout, de punten veranderen meteen mee." : "Klopt er iets niet? Pas de punten hier zelf aan. Leeg maken zet de berekende punten terug."}</p>` : "") + teamList().map(t => {
    const a = answers[t.id]?.qn === S.qn ? answers[t.id].a : null, p = rev && res?.pts[t.id];
    const oor = a && rev && type.oordeel ? type.oordeel(Q[S.qi], a, res?.ov?.[t.id]) : null;
    return `<div class="rrow"><i class="dot" style="background:${t.color}"></i><b>${esc(t.name)}</b><b>${p ? plus(p.p) || 0 : ""}</b><span class="a">${a ? esc(type.zeg(Q[S.qi], a)) : live ? "nog geen antwoord" : ""}</span>${oor == null ? (a && rev && !type.oordeel ? `<div class="oor"><label>Punten <input type="number" data-pt="${esc(t.id)}" value="${p?.p ?? 0}" style="width:5.5em;min-height:40px"></label></div>` : "") : `<div class="oor"><button data-t="${esc(t.id)}" data-oor="1" aria-pressed="${oor}">✓ Goed</button><button class="n" data-t="${esc(t.id)}" data-oor="0" aria-pressed="${!oor}">✗ Fout</button></div>`}</div>`;
  }).join("") || `<p class="mute">Nog geen teams. Die komen vanzelf als de ronde begint.</p>`;
}

// ---------- vragen bewerken ----------
const hulp = { esc, norm, num, lijkt };
let bewI = null, vuil = false; // welke vraag open staat, en of er iets is getypt dat nog niet is opgeslagen
window.VUIL = () => vuil;
function opent(i){
  if (vuil && bewI !== i && !confirmeer()) return;
  bewI = i; vuil = false; render();
  const f = $("bew");
  f.innerHTML = `<h2>Vraag ${i + 1} bewerken</h2>${BEWERK.html(R, Q[i], ORIG[i], hulp)}<p class="bfout" role="alert"></p>
    <div class="bkn"><button class="pri" type="submit">Opslaan</button><button type="button" data-b="dicht">Annuleren</button>${eigenVan(i) ? `<button type="button" data-b="terug">Terug naar de oude vraag</button>` : ""}</div>`;
  f.classList.remove("hide");
  if (lijst) $("v" + i).after(f);
  f.scrollIntoView({ block:"nearest" }); f.elements.v.focus({ preventScroll:true });
}
// eerst waarschuwen, pas bij de tweede klik weggooien wat getypt is
let gewaarschuwd = 0;
function confirmeer(){
  if (Date.now() - gewaarschuwd < 5000){ gewaarschuwd = 0; return true; }
  gewaarschuwd = Date.now(); $("bew").querySelector(".bfout").textContent = "Je hebt nog niet opgeslagen. Klik nog eens om je wijziging weg te gooien."; $("bew").scrollIntoView({ block:"nearest" });
  return false;
}
function sluit(){ bewI = null; vuil = false; $("bew").classList.add("hide"); $("bew").innerHTML = ""; render(); }
let laatst = 0;
async function bewaar(i, e){
  const q = { ...eigen }, k = BEWERK.sleutel(ORIG[i]);
  if (e) q[k] = e; else delete q[k];
  const oud = Q[i], live = i === S.qi && S.phase !== "idle";
  zetEigen({ q });
  // op volgorde: een antwoord verwijst naar de plek van elk onderdeel, dus na omwisselen schuiven gegeven antwoorden mee.
  // Die gaan vóór de vraag de deur uit: de telefoon tekent opnieuw zodra de vraag verandert
  if (live && R.type === "volgorde"){
    const naar = oud.items.map(x => Q[i].items.findIndex(y => y[0] === x[0]));
    if (new Set(naar).size === naar.length && !naar.includes(-1) && naar.some((n, j) => n !== j))
      for (const t of cur()){ answers[t.id] = { ...answers[t.id], a:{ o:t.a.o.map(x => naar[x]) } }; write(() => db.doc("answers/" + t.id).set(answers[t.id])); }
  }
  const p = db.doc("game/vragen").set({ at:laatst = Math.max(Date.now(), laatst + 1), q });
  // staat het antwoord al op de tv, dan tellen de punten meteen opnieuw
  if (live && S.phase === "reveal" && uitslag()) telOp(uitslag().ov || {});
  sluit();
  const m = $("melding"); m.textContent = "";
  try { await p; } catch (x) { m.textContent = "De wijziging staat op dit apparaat, maar is nog niet bij de tv en de telefoons: " + (x?.message || x); }
}
function initBewerk(){
  const f = $("bew");
  f.addEventListener("input", () => { vuil = true; });
  f.addEventListener("submit", e => {
    e.preventDefault(); if (!db) return;
    const r = BEWERK.lees(f, R, Q[bewI], hulp);
    if (r.fout){ f.querySelector(".bfout").textContent = r.fout; f.elements[r.veld]?.focus?.(); return; }
    bewaar(bewI, r.e);
  });
  f.addEventListener("click", e => {
    const b = e.target.closest("[data-b]")?.dataset.b;
    if (b === "dicht" && (!vuil || confirmeer())) sluit();
    if (b === "terug" && db) bewaar(bewI, null);
  });
}
function initLijst(){
  root.innerHTML = `<p id="melding" style="color:var(--no)"></p><div id="vragen">${Q.map((_, i) => `<button class="vr" id="v${i}" data-bew="${i}"></button>`).join("")}</div><form class="vak hide" id="bew"></form>`;
  $("vragen").addEventListener("click", e => { const b = e.target.closest("[data-bew]"); if (b) +b.dataset.bew === bewI ? (!vuil || confirmeer()) && sluit() : opent(+b.dataset.bew); });
  initBewerk();
}
function renderLijst(){
  Q.forEach((q, i) => {
    const h = `<b>${esc(naamVan(i).match(/^\d+\. /)[0])}${esc(R.type === "leugen" ? q.naam : R.type === "gok" ? q.antwoord : vraagTekst(q))}${eigenVan(i) ? ` <em>aangepast</em>` : ""}</b>${R.type === "gok" ? "" : `<span>${esc(R.type === "kudde" ? q.opties.join(", ") : type.goed(q))}</span>`}`;
    const el = $("v" + i); if (el.dataset.h !== h){ el.dataset.h = h; el.innerHTML = h; }
    el.setAttribute("aria-expanded", bewI === i);
  });
}

// antwoord van een nepspeler (nepspelers.js)
window.NEP = (id, qn) => {
  const q = Q[S.qi]; if (!q || S.qn !== qn) return;
  const r = Math.random, raak = r() < .55, los = () => r() * (q.opties?.length || 1) | 0, geen = ["Geen idee","Iets met een K","Abba","Oliebol"][r() * 4 | 0];
  const rond = n => n > 100 ? Math.round(n) : Math.round(n * 10) / 10;
  const a = {
    leugen:() => ({ k:raak ? q.leugen : los(), d:r() < .35 }),
    keuze:() => ({ k:raak ? q.goed : los() }),
    kudde:() => ({ k:los() }),
    open:() => ({ x:raak ? q.ok[0] : geen }),
    inzet(){ const v = q.opties.map(() => 0), weet = r() * .6; for (let i = 0; i < 10; i++) v[r() < weet ? q.goed : los()]++; return { v }; },
    volgorde(){ const o = q.items.map((_,i) => i); for (let i = r() * 7 | 0; i > 0; i--){ const j = r() * (o.length - 1) | 0; [o[j], o[j+1]] = [o[j+1], o[j]]; } return { o }; },
    // elke hint een kans om te gokken, bij de laatste altijd
    gok:() => (S.step | 0) < 4 && r() > .3 ? null : { x:r() < .3 + .15 * (S.step | 0) ? q.ok[0] : geen, step:S.step | 0 },
    marge(){ const m = q.goed * (.75 + r() * .5), w = q.goed * (.1 + r() * .4); return { lo:rond(Math.max(0, m - w / 2)), hi:rond(m + w / 2) }; }
  }[R.type]();
  if (!a || (type.eenmalig && answers[id]?.qn === qn)) return null;
  return { doc:{ qn, a } };
};
// ---------- telefoon ----------
const myId = store.get(QDB.key("current"));
let a = null, telKey = "", gestuurd = false;
function renderTel(){
  const me = teams[myId], q = Q[S.qi];
  const mijn = answers[myId]?.qn === S.qn ? answers[myId].a : null;
  const res = uitslag(), p = res?.pts[myId];
  const vast = type.eenmalig && mijn;
  const key = JSON.stringify([!!db, me?.name, me?.color, S.qn, S.phase, !!vast, S.phase === "reveal" ? p : 0, eigenVan(S.qi)]);
  if (key === telKey){ if (S.phase === "open" && $("hints")) $("hints").innerHTML = type.hints(q, S); return; }
  telKey = key;
  const kop = `<header><span>${esc(R.naam)}</span>${me ? `<span><i class="dot" style="background:${okColor(me.color)}"></i> ${esc(me.name)}</span>` : ""}</header>`;
  const wacht = (big, klein = "") => { root.innerHTML = `${kop}<div class="wacht"><div class="big">${big}</div>${klein}</div><p id="melding" class="mute" style="text-align:center">${esc(fout)}</p>`; };
  if (!db) return wacht("Verbinden…");
  if (!me) return wacht("Kijk naar het scherm", `<p class="mute">Je team speelt deze ronde mee op een andere telefoon.</p>`);
  if (S.phase === "open" && q){
    if (vast) return wacht("Je gok staat vast", `<p>${esc(type.zeg(q, mijn))}</p><p class="mute">Nu maar hopen.</p>`);
    a = type.leeg(q); gestuurd = !!mijn;
    if (mijn){ a = JSON.parse(JSON.stringify(mijn)); if (type.stuur) for (const k in a) if (typeof a[k] === "number") a[k] = String(a[k]).replace(".", ","); }
    root.innerHTML = `${kop}<p class="q">${esc(vraagTekst(q))}</p>${q.beeld ? `<img class="foto" src="media/${q.beeld}" alt="">` : ""}<div id="invoer"></div><button class="pri" id="stuur"></button><p id="melding" class="mute" style="text-align:center"></p>`;
    $("invoer").innerHTML = type.tel(q, a, S); knop();
    $("stuur").onclick = stuur;
  } else if (S.phase === "reveal" && res){
    const goed = R.type === "volgorde" || R.type === "kudde" ? "" : type.goed(q);
    wacht(p ? `${plus(p.p) || 0} ${pt(p.p)}` : "Geen antwoord", (goed ? `<p style="font-weight:800;font-size:19px;color:var(--ok)">${esc(goed)}</p>` : "") + (mijn ? `<p class="mute">Jullie antwoord: ${esc(type.zeg(q, mijn))}</p>` : ""));
  } else if (S.phase === "closed") wacht("Invoer gesloten", `<p class="mute">Kijk naar het scherm.</p>`);
  else wacht("Zo begint het", `<p class="mute">${esc(R.intro)}</p>`);
}
function knop(){ $("stuur").textContent = gestuurd ? "Verstuurd ✓" : type.eenmalig ? "Verstuur, dit is onze enige gok" : "Verstuur"; $("stuur").disabled = gestuurd || (!type.stuur && !type.klaar(a)); $("melding").textContent = gestuurd ? "Aanpassen kan tot de quizmaster de invoer stopt." : ""; }
function gewijzigd(){ gestuurd = false; knop(); }
async function stuur(){
  if (S.phase !== "open") return;
  if (!type.klaar(a)){ $("melding").textContent = type.fout || ""; return; }
  $("stuur").disabled = true;
  const v = type.stuur ? type.stuur(a) : { ...a }; if (type.eenmalig) v.step = S.step | 0;
  gestuurd = await write(() => db.doc("answers/" + myId).set({ qn:S.qn, a:v, at:Date.now() }));
  if (gestuurd){ if ($("stuur")) knop(); } else if ($("stuur")) $("stuur").disabled = false;
}
function initTel(){
  root.addEventListener("click", e => { const b = e.target.closest("#invoer button"); if (!b || b.disabled) return; type.klik(b, a); $("invoer").innerHTML = type.tel(Q[S.qi], a, S); gewijzigd(); });
  root.addEventListener("input", e => { const f = e.target.dataset.f; if (f){ a[f] = e.target.value; gewijzigd(); } });
  root.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id !== "veld" && e.target.dataset.f) e.target.blur(); });
  // slepen bij "op volgorde"
  let li = null;
  root.addEventListener("pointerdown", e => { const x = e.target.closest(".sorteer li"); if (!x || e.target.closest("button")) return; li = x; li.classList.add("sleep"); e.preventDefault(); });
  addEventListener("pointermove", e => {
    if (!li) return;
    const ol = li.parentNode, na = [...ol.children].filter(c => c !== li).find(c => { const r = c.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; }) || null;
    if (na !== li.nextElementSibling) ol.insertBefore(li, na);
  });
  const los = () => { if (!li) return; const o = li.isConnected ? [...li.parentNode.children].map(c => +c.dataset.id) : null; li = null; if (!o || !$("invoer")) return; const anders = o.join() !== a.o.join(); a.o = o; $("invoer").innerHTML = type.tel(Q[S.qi], a, S); if (anders) gewijzigd(); };
  addEventListener("pointerup", los); addEventListener("pointercancel", los);
}

const render = { tv:renderTV, regie:lijst ? renderLijst : renderRegie, team:renderTel }[mode];
({ tv:initTV, regie:lijst ? initLijst : initRegie, team:initTel })[mode]();
render();
(async () => {
  try { db = await QDB.open(R.id); } catch { root.insertAdjacentHTML("beforeend", `<p>Geen verbinding met de quizserver. Open de quiz via de QR-code op het scherm.</p>`); return; }
  db.doc("game/vragen").onSnapshot(s => { laatst = +(s.exists && s.data().at) || 0; zetEigen(s.exists ? s.data() : null); render(); });
  db.doc("game/state").onSnapshot(s => { S = { qi:0, qn:0, phase:"idle", step:0, ...(s.exists ? s.data() : {}) }; render(); });
  db.doc("game/scores").onSnapshot(s => { scores = s.exists ? { rounds:{}, ...s.data() } : { rounds:{} }; render(); });
  db.collection("teams").onSnapshot(s => { teams = {}; for (const d of s.docs) if (d.data().members?.length !== 0) teams[d.id] = d.data(); /* zonder teams die op pauze staan */ render(); });
  let eerste = true; // de vraag kan al getekend zijn voordat het verstuurde antwoord binnen was (na herladen, of als een teamgenoot het overneemt)
  db.collection("answers").onSnapshot(s => { answers = {}; for (const d of s.docs) answers[d.id] = d.data(); if (eerste){ eerste = false; telKey = ""; } render(); });
  render();
})();
})();
