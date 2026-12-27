// ieder.js: voor rondes waarin elke speler op de eigen telefoon speelt (ieder:true in rounds.js).
// Antwoorden staan per speler in answers/<spelerId>; de teamscore is het gemiddelde van de spelers die meedoen.
// mee/<spelerId> = { vanaf, uit }: vanaf welke vraag deze telefoon erbij is, en of de quizmaster de speler even niet laat meetellen.
// Een speler zonder telefoon in de ronde telt dus niet mee, maar wie er wel is en niets doet, telt als 0.
(function(){
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const okColor = c => /^#[0-9a-f]{6}$/i.test(c) ? c : "#ffffff";
let ik = null; try { ik = JSON.parse(localStorage.getItem(QDB.key("me"))); } catch {}
let db = null, teams = {}, players = {}, mee = {}, answers = {};

function start(_db, gewijzigd){
  db = _db;
  for (const [pad, zet] of [["teams", v => teams = v], ["players", v => players = v], ["mee", v => mee = v], ["answers", v => answers = v]])
    db.collection(pad).onSnapshot(s => { const o = {}; for (const d of s.docs) o[d.id] = d.data(); zet(o); gewijzigd(); });
}
const antwoord = (id, qn) => answers[id]?.qn === qn ? answers[id] : null;
const isUit = id => !!mee[id]?.uit;
const doetMee = (id, qn) => !!players[id] && !isUit(id) && (!!players[id].nep || mee[id]?.vanaf <= qn || !!antwoord(id, qn));
// teams met hun spelers; mee = telt bij deze vraag mee in het gemiddelde
const teamList = qn => Object.entries(teams).map(([id,t]) => {
  const color = okColor(t.color), leden = (Array.isArray(t.members) ? t.members : []).filter(m => players[m]).map(m => ({ id:m, name:String(players[m].name || "Speler"), color, mee:doetMee(m, qn), uit:isUit(m) }));
  return { id, name:String(t.name || "Team"), color, at:t.at || 0, leden, solo:leden.length === 1 && leden[0].name === t.name };
}).filter(t => t.leden.length).sort((a,b) => a.at - b.at);
const spelers = qn => teamList(qn).flatMap(t => t.leden).filter(p => p.mee);
const mijnTeam = qn => teamList(qn).find(t => t.leden.some(p => p.id === ik)) || null;

// f(spelerId) = punten van die speler; geeft { pts:{team:{p}}, ind:{speler:punten} }
function punten(qn, f){
  const pts = {}, ind = {};
  for (const t of teamList(qn)){
    const l = t.leden.filter(p => p.mee); if (!l.length) continue;
    let som = 0; for (const p of l) som += ind[p.id] = f(p.id);
    pts[t.id] = { p:Math.round(som / l.length * 100) / 100 };
  }
  return { pts, ind };
}
const getal = x => (Math.round((+x || 0) * 10) / 10).toString().replace(".", ",");
const pnt = x => getal(x) + (getal(x) === "1" ? " punt" : " punten");

// de telefoon meldt zich één keer per ronde
let gemeld = false;
async function meld(vanaf){
  if (gemeld || !ik || !players[ik] || mee[ik]) return;
  gemeld = true; try { await db.doc("mee/" + ik).set({ vanaf }); } catch { gemeld = false; }
}
const wissel = (id, qn) => db.doc("mee/" + id).set({ vanaf:mee[id]?.vanaf ?? qn, uit:!isUit(id) });

// een team in de lijst; status(speler) geeft [tekst, klasse]; knoppen = regie, waar je een speler aantikt om die niet mee te tellen
function blok(t, { bij = "", totaal = 0, status, knoppen = false }){
  const lid = p => {
    const [txt, kl] = p.uit ? ["", "uit"] : !p.mee ? ["", "weg"] : status(p), in_ = `<span>${esc(p.name)}</span>${txt === "" ? "" : `<b>${txt}</b>`}`;
    return knoppen ? `<button class="lid ${kl}" data-lid="${esc(p.id)}" title="${p.uit ? "Telt niet mee. Klik om weer mee te tellen" : p.mee ? "Klik om niet mee te tellen" : "Deze telefoon is er nog niet, dus telt nog niet mee"}">${in_}</button>` : `<span class="lid ${kl}">${in_}</span>`;
  };
  return `<section class="ploeg"><header><i style="background:${t.color}"></i><b>${esc(t.name)}</b><span class="bij">${bij}</span><b>${getal(totaal)}</b></header>${t.solo && !knoppen && t.leden[0].mee ? "" : `<div class="leden">${t.leden.map(lid).join("")}</div>`}</section>`;
}
window.IEDER = { start, ik, esc, antwoord, doetMee, isUit, teamList, spelers, mijnTeam, punten, getal, pnt, meld, wissel, blok };
})();
