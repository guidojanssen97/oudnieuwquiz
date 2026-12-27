// rounds.js: de rondes, de teamindeling per ronde en de stand per speler.
// Gedeeld door tv, regie en telefoon.
(function(){
// ieder:true = elke speler antwoordt op de eigen telefoon en de teamscore is het gemiddelde (rondes/ieder.js)
const ROUNDS = {
  hoofdstad: { name:"Waar ligt de hoofdstad?", kind:"phone", file:"hoofdstad.html", rules:["Je ziet het silhouet van een land. Raad eerst welk land het is: goed is 5 punten.","Daarna zie je meteen het goede land en tik je aan waar de hoofdstad ligt.","Hoe dichterbij, hoe meer punten: maximaal 10."] },
  netniet: { name:"Net niet", vragen:true, kind:"phone", file:"netniet.html", rules:["Een toplijst: typ op je telefoon één ding dat erin staat.","Plek 1 is 1 punt, de laatste plek de meeste punten.","Maar wie net buiten de lijst valt, krijgt minpunten."] },
  puzzel: { name:"Puzzelronde", vragen:true, kind:"laptop", file:"puzzelronde.html", manual:true, rules:["Twaalf woorden, drie verbanden van vier.","Noem de drie verbanden; een fout antwoord kost een punt.","Elk gevonden verband levert punten op."] },
  doormidden: { name:"Nederland doormidden", kind:"phone", file:"doormidden.html", rules:["Verdeel Nederland op je telefoon met een rechte lijn of een cirkel.","Op de tv staat hoe: bijvoorbeeld 50/50 of 20/80, en of het om de inwoners gaat of om de oppervlakte.","Precies goed is 10 punten, elk procent ernaast kost een punt."] },
  opschaal: { name:"Op schaal", kind:"phone", ieder:true, file:"opschaal.html", rules:["Twee dingen, allebei even groot getekend.","Schuif op je telefoon het oranje ding naar zijn echte grootte.","Hoe dichter bij de echte verhouding, hoe meer punten: maximaal 10."] },
  gelogen: { name:"Eén is gelogen", vragen:true, kind:"phone", file:"gelogen.html", rules:["Drie nieuwsberichten uit 2026: twee zijn echt, één is verzonnen.","Wijs op je telefoon de leugen aan: goed is 5 punten.","Heel zeker? Speel dubbel: 10 punten, maar fout kost er 5."] },
  kennis: { name:"Algemene kennis", vragen:true, kind:"phone", file:"kennis.html", rules:["Vragen over van alles, met vier antwoorden.","Kies op je telefoon. Veranderen mag tot de quizmaster stopt.","Elk goed antwoord is 10 punten."] },
  cultuur: { name:"Film, tv en muziek", vragen:true, kind:"phone", file:"cultuur.html", rules:["Open vragen: er staan geen antwoorden bij.","Typ het op je telefoon. Een klein typefoutje is niet erg.","Elk goed antwoord is 10 punten."] },
  inzet: { name:"Oliebollen inzetten", vragen:true, kind:"phone", file:"inzet.html", rules:["Bij elke vraag krijg je tien oliebollen.","Verdeel ze op je telefoon over de vier antwoorden.","Alleen wat op het goede antwoord ligt, levert punten op."] },
  kudde: { name:"Kudde of zwart schaap", vragen:true, kind:"phone", file:"kudde.html", rules:["Er is geen goed antwoord, dus niet overleggen.","Kudde: wie bij de grootste groep zit, krijgt 5 punten.","Zwart schaap: kiest iedereen hetzelfde, behalve één team? Dan krijgt alleen dat ene team 10 punten en de rest niets."] },
  volgorde: { name:"Op volgorde", vragen:true, kind:"phone", file:"volgorde.html", rules:["Sleep vijf dingen op je telefoon in de goede volgorde.","Alles goed is 10 punten.","Elk tweetal dat verkeerd om staat kost 2 punten."] },
  eengok: { name:"Eén gok", vragen:true, kind:"phone", file:"eengok.html", rules:["Wie of wat ben ik? Er komen vijf hints, van vaag naar makkelijk.","Je mag maar één keer gokken, dus kies je moment.","Bij de eerste hint is goed 10 punten, elke hint later 2 minder."] },
  marge: { name:"Van tot", vragen:true, kind:"phone", file:"marge.html", rules:["Geef geen getal, maar een marge: van zoveel tot zoveel.","Het antwoord moet ertussen zitten, anders krijg je niets.","Hoe smaller je marge, hoe meer punten: maximaal 10."] },
  vuurpijl: { name:"Vuurpijl", kind:"phone", ieder:true, file:"vuurpijl.html", rules:["De vuurpijl stijgt, en de punten stijgen mee: maximaal 10.","Spring er op je telefoon uit wanneer je durft.","Ontploft hij eerst, dan krijg je niets. Niemand weet wanneer dat is."] },
  water: { name:"Waterduel", kind:"phone", file:"waterduel.html", rules:["Vier teams, twee wedstrijden. Elk team heeft op de telefoon een flesje van 500 ml.","Elke beurt schenk je in het geheim zoveel als je wilt; het meeste water wint de beurt.","Best of 5: wie 3 beurten wint, krijgt 10 punten. Lukt dat niemand, dan wint niemand."] }
};
const DEFAULT_ORDER = ["kennis","hoofdstad","netniet","opschaal","puzzel","doormidden","gelogen","cultuur","inzet","kudde","volgorde","eengok","marge","vuurpijl","water"];
// teamgrootte per ronde: 1 = iedereen alleen; how: "random" of "punten" (eerlijk verdeeld op de stand)
const TEAMS = { hoofdstad:{size:1,how:"random"}, netniet:{size:2,how:"random"}, opschaal:{size:2,how:"punten"},
  puzzel:{size:3,how:"punten"}, doormidden:{size:1,how:"random"},
  kennis:{size:2,how:"random"}, cultuur:{size:2,how:"random"}, gelogen:{size:2,how:"random"}, inzet:{size:2,how:"punten"}, kudde:{size:1,how:"random"}, volgorde:{size:2,how:"random"}, eengok:{size:1,how:"random"}, marge:{size:2,how:"random"},
  vuurpijl:{size:1,how:"random"}, water:{size:0,how:"punten"} }; // 0 = iedereen verdeeld over vier teams (twee bij minder dan vier spelers)
const KIND = { phone:"Pak je telefoon erbij", laptop:"Op het grote scherm", fysiek:"Iedereen staan!" };
const KIND_SHORT = { phone:"telefoon", laptop:"laptop", fysiek:"fysiek" };
const AUTO = ["kennis","hoofdstad","netniet","opschaal","puzzel","doormidden","gelogen","cultuur","inzet","kudde","volgorde","eengok","marge","vuurpijl","water"];

const GROUPNAMES = ["Oliebollen","Vuurpijlen","Knalerwten","Sterretjes","Appelflappen","Champagne","Rotjes","Gourmetters","Aftellers","Klokkenluiders","Nieuwjaarsduikers","Confetti"];
const COLORS = ["#ff6b4a","#7cc6fe","#ffd23f","#6ee7a8","#c792ff","#ff8fc7","#ffffff","#ff9f1c","#2ec4b6","#b5e48c","#a0a0ff","#f15bb5"];
const okColor = c => /^#[0-9a-f]{6}$/i.test(c) ? c : "#ffffff";

function order(setup){ const o = (setup?.order || []).filter(id => ROUNDS[id]); for (const id of DEFAULT_ORDER) if (!o.includes(id)) o.push(id); return o; }
function active(setup){ return order(setup).filter(id => !(setup?.off || []).includes(id)); }
// Gespeelde rondes, in de volgorde waarin ze echt gespeeld zijn (state.done). Een quiz van voor deze lijst: alleen de huidige ronde is zeker.
function gespeeld(setup, S){
  if (Array.isArray(S?.done)) return S.done.filter(id => ROUNDS[id]);
  const r = S?.los ? S.los.r : S?.r, scherm = S?.los ? S.los.s : S?.screen;
  return !r || scherm === "intro" || !active(setup).includes(r) ? [] : [r];
}
// wat nog komt: de rondes die meedoen en nog niet gespeeld zijn
function komend(setup, S){ const g = gespeeld(setup, S); return active(setup).filter(id => !g.includes(id)); }
// rondenummer: hoeveel rondes gingen er vooraf, plus één
function nummer(setup, S, id){ const g = gespeeld(setup, S), i = g.indexOf(id); return (i < 0 ? g.length : i) + 1; }
function teamCfg(setup, id){ const c = { ...TEAMS[id], ...(setup?.teams?.[id] || {}) }; c.size = c.size === 0 ? 0 : Math.max(1, Math.min(8, c.size | 0 || 1)); if (c.how !== "punten") c.how = "random"; return c; }
const sizeLabel = n => n === 0 ? "In vier teams" : n === 1 ? "Iedereen speelt alleen" : n === 2 ? "In tweetallen" : "In teams van " + n;
const howLabel = h => h === "punten" ? "eerlijk verdeeld op de stand" : "willekeurig ingedeeld";

// spelers: [{id,name,color,at}]
function playerList(players){ return Object.entries(players || {}).map(([id,t]) => ({ id, name:String(t?.name || "Speler"), color:okColor(t?.color), at:+t?.at || 0, uit:!!t?.uit })).sort((a,b) => a.at - b.at); }
// Een speler op pauze (uit in players/<id>) blijft bestaan en houdt zijn punten en team, maar speelt niet mee.
const speeltMee = (players, id) => !!players?.[id] && !players[id].uit;
// teams van één ronde: [{id,name,color,at,members:[spelerId],rust:[spelerId op pauze],cap}]
function teamList(teams){ return Object.entries(teams || {}).map(([id,t]) => ({ id, name:String(t?.name || "Team"), color:okColor(t?.color), at:+t?.at || 0, members:Array.isArray(t?.members) ? t.members.map(String) : [id], rust:Array.isArray(t?.rust) ? t.rust.map(String) : [], cap:t?.cap ? String(t.cap) : null })).sort((a,b) => a.at - b.at); }

function shuffle(a){ a = [...a]; for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function nameFor(members, i, players, size){
  const names = members.map(m => players.find(p => p.id === m)?.name || "?");
  if (members.length === 1) return names[0];
  if (members.length <= 2 || (size > 0 && size <= 2 && members.length === 3)) return names.slice(0, -1).join(", ") + " & " + names[names.length - 1];
  return "Team " + GROUPNAMES[i % GROUPNAMES.length];
}
// maak teams voor een ronde. totals: {spelerId: punten}. Geeft [{id, doc}]
function makeTeams(rid, players, cfg, totals){
  const ps = playerList(players).filter(p => !p.uit);
  if (!ps.length) return [];
  let k = cfg.size === 0 ? (ps.length < 4 ? Math.min(2, ps.length) : 4) : cfg.size === 1 ? ps.length : Math.max(1, Math.floor(ps.length / cfg.size));
  if (cfg.size > 2 && ps.length - k * cfg.size >= Math.ceil(cfg.size / 2)) k++;
  // grotere teams eerst: k teams, de eerste (n % k) krijgen er één extra
  const cap = Array.from({ length:k }, (_,i) => Math.floor(ps.length / k) + (i < ps.length % k ? 1 : 0));
  const groups = Array.from({ length:k }, () => []);
  if (cfg.how === "punten" && k > 1){
    // sterkste speler eerst, steeds naar het team met de minste punten dat nog plek heeft
    const sum = Array(k).fill(0);
    for (const p of shuffle(ps).sort((a,b) => (totals[b.id] || 0) - (totals[a.id] || 0))){
      let best = -1;
      for (let i = 0; i < k; i++) if (groups[i].length < cap[i] && (best < 0 || sum[i] < sum[best] || (sum[i] === sum[best] && cap[i] - groups[i].length > cap[best] - groups[best].length))) best = i;
      groups[best].push(p.id); sum[best] += totals[p.id] || 0;
    }
  } else { let i = 0; for (const p of shuffle(ps)){ while (groups[i].length >= cap[i]) i++; groups[i].push(p.id); } }
  const stamp = Date.now().toString(36).slice(-4);
  return groups.filter(g => g.length).map((members,i) => {
    const solo = members.length === 1 && cfg.size === 1;
    const color = solo ? ps.find(p => p.id === members[0]).color : COLORS[i % COLORS.length];
    return { id: rid.slice(0,3) + stamp + i, doc: { name:nameFor(members, i, ps, cfg.size), color, at:i + 1, members, cap:members[0] } };
  });
}
// laat een nieuwe speler aansluiten bij een ronde die al teams heeft
function addLate(rid, teamsArr, player, cfg, players){
  teamsArr = teamsArr.filter(t => t.members.length); // een team dat helemaal op pauze staat, blijft van die spelers
  if (cfg.size === 1 || !teamsArr.length || (cfg.size === 0 && teamsArr.length < 2)) return { id: rid.slice(0,3) + "_" + player.id, doc:{ name:player.name, color:player.color, at:teamsArr.length + 1, members:[player.id], cap:player.id } };
  const t = [...teamsArr].sort((a,b) => a.members.length - b.members.length || a.at - b.at)[0];
  const members = [...t.members, player.id];
  const ps = playerList(players), i = teamsArr.indexOf(t);
  return { id:t.id, doc:{ name: t.name.startsWith("Team ") ? t.name : nameFor(members, i, ps, cfg.size), color:t.color, at:t.at, members, cap:t.cap || members[0] } };
}

// Pauze tijdens een ronde: wie uit staat gaat van members naar rust, wie terug is weer andersom. Geeft de teams die veranderen: [{id, doc}]
// Wie in rust staat, houdt de punten van dit team maar speelt niet mee.
function rustBij(teams, players){
  return Object.entries(teams || {}).filter(([,t]) => Array.isArray(t?.members)).map(([id,t]) => {
    const allen = [...t.members, ...(t.rust || []).filter(m => !t.members.includes(m))], rust = allen.filter(m => players[m]?.uit), members = allen.filter(m => !rust.includes(m));
    const doc = { ...t, members, cap:members.includes(t.cap) ? t.cap : members.find(m => !players[m]?.nep) || members[0] || null };
    if (rust.length) doc.rust = rust; else delete doc.rust;
    return { id, doc };
  }).filter(({ id, doc }) => JSON.stringify([doc.members, doc.rust || []]) !== JSON.stringify([teams[id].members, teams[id].rust || []]));
}

// ---------- vaste teams voor de hele avond (als het spelbord aan staat) ----------
const FIGS = [["pip","Pinguïns","#4cc9ff"],["sne","Sneeuwpoppen","#ff6b78"],["kur","Kurken","#ffcf3f"],["den","Dennetjes","#4fe08f"],["ren","Rendieren","#ffa02e"],["bal","Kerstballen","#c792fe"]];
const vastAantal = n => n < 6 ? n : Math.max(3, Math.min(6, Math.round(n / 3)));
// list: [{id, fig, name, c, members, k}]; een team van één speler heet naar die speler
// id is het vaste kenmerk (punten en bordstand hangen eraan), fig het poppetje; k = dat poppetje is echt gekozen, anders is het voorlopig
function vastNaam(t, players, solo){ return solo && t.members.length === 1 && players[t.members[0]] ? String(players[t.members[0]].name) : FIGS.find(f => f[0] === t.fig)[1]; }
function maakVast(players, n, totals, oud){
  const allen = playerList(players), mee = allen.filter(p => !p.uit), ps = mee.length ? mee : allen; if (!ps.length) return [];
  n = Math.max(1, Math.min(6, ps.length, n || vastAantal(ps.length)));
  const g = Array.from({ length:n }, () => []), som = Array(n).fill(0);
  for (const p of shuffle(ps).sort((a,b) => (totals?.[b.id] || 0) - (totals?.[a.id] || 0))){
    const k = Math.min(...g.map(x => x.length)), i = g.map((_,i) => i).filter(i => g[i].length === k).sort((a,b) => som[a] - som[b])[0];
    g[i].push(p.id); som[i] += totals?.[p.id] || 0;
  }
  // wie op pauze staat, krijgt ook een team: de kleinste eerst
  for (const p of allen) if (!ps.includes(p)) [...g].sort((a,b) => a.length - b.length)[0].push(p.id);
  const solo = g.every(x => x.length <= 1);
  // bij opnieuw indelen houdt elk team zijn poppetje
  const was = g.map((_,i) => oud?.find(t => t.id === FIGS[i][0])), vrij = FIGS.map(f => f[0]).filter(f => !was.some(t => t?.fig === f));
  return g.map((members,i) => {
    const id = FIGS[i][0], fig = was[i]?.fig || vrij.splice(Math.max(0, vrij.indexOf(id)), 1)[0];
    const t = { id, fig, c:FIGS.find(f => f[0] === fig)[2], members, ...(was[i]?.k ? { k:1 } : {}) };
    return { ...t, name:vastNaam(t, players, solo) };
  });
}
// team id kiest een poppetje; geeft de nieuwe lijst, of null als het niet kan (al gekozen door een ander) of niets verandert.
// Had een ander team het nog maar voorlopig, dan ruilen ze. Met dwing (de quizmaster) ruilen ze altijd.
function kiesFig(list, players, id, fig, dwing){
  const t = list?.find(t => t.id === id), ander = list?.find(x => x !== t && x.fig === fig);
  if (!t || !FIGS.some(f => f[0] === fig) || (ander?.k && !dwing) || (t.fig === fig && t.k)) return null;
  const solo = list.every(t => t.members.length <= 1), zet = (x, f, k) => { const n = { ...x, fig:f, c:FIGS.find(q => q[0] === f)[2], ...k }; return { ...n, name:vastNaam(n, players, solo) }; };
  return list.map(x => x === t ? zet(x, fig, { k:1 }) : x === ander ? zet(x, t.fig) : x);
}
// weggehaalde spelers eruit, nieuwe spelers bij het team met de minste spelers die meedoen (een team dat helemaal op pauze staat als laatste); geeft null als er niets verandert
function vastBij(list, players){
  if (!list?.length) return null;
  const L = list.map(t => ({ ...t, members:t.members.filter(m => players[m]) })), inT = new Set(L.flatMap(t => t.members));
  const druk = t => t.members.filter(m => speeltMee(players, m)).length || (t.members.length ? 99 : 0);
  for (const p of playerList(players)) if (!inT.has(p.id)) [...L].sort((a,b) => druk(a) - druk(b))[0].members.push(p.id);
  const solo = L.every(t => t.members.length <= 1);
  for (const t of L) t.name = vastNaam(t, players, solo);
  return JSON.stringify(L) === JSON.stringify(list) ? null : L;
}
// de teams van één ronde; elke ronde speelt een ander teamlid op de telefoon
function vastRonde(list, rnr, oud, players){
  return (list || []).filter(t => t.members.length).map((t,i) => {
    const c = oud?.[t.id]?.cap, rust = t.members.filter(m => players?.[m]?.uit), members = t.members.filter(m => !rust.includes(m));
    return { id:t.id, doc:{ name:t.name, color:t.c, at:i + 1, members, ...(rust.length ? { rust } : {}), cap:members.includes(c) ? c : members[rnr % members.length] || null } };
  });
}

// punten per team van een ronde
function roundTeamTotals(id, scores, manual){
  const tot = {};
  if (ROUNDS[id]?.manual){ for (const [t,v] of Object.entries(manual?.[id] || {})) tot[t] = +v || 0; return tot; }
  for (const r of Object.values(scores?.[id]?.rounds || {})) for (const [t,v] of Object.entries(r?.pts || {})) tot[t] = (tot[t] || 0) + (typeof v === "number" ? v : (+v?.p || 0));
  for (const t in tot) tot[t] = Math.round(tot[t]); // gemiddeldes per team zijn geen hele punten
  return tot;
}
// stand per speler: elke speler krijgt de punten van zijn team in die ronde
function standings(players, setup, scores, manual, rteams){
  const ids = active(setup);
  const per = {};
  for (const id of ids){
    const tt = roundTeamTotals(id, scores, manual), m = {};
    for (const t of teamList(rteams?.[id])) if (tt[t.id]) for (const p of [...t.members, ...t.rust]) m[p] = (m[p] || 0) + tt[t.id];
    // rondes die per speler punten geven (puzzelronde: wie raadde het verband, minpunt bij fout)
    for (const [p, v] of Object.entries(scores?.[id]?.players || {})) m[p] = (m[p] || 0) + (+v || 0);
    per[id] = m;
  }
  per.bonus = {}; for (const [p,v] of Object.entries(manual?.bonus || {})) per.bonus[p] = +v || 0;
  return playerList(players).map(p => {
    const parts = [...ids, "bonus"].map(id => [id, per[id][p.id]]).filter(([,v]) => v);
    return { ...p, parts, total: parts.reduce((s,[,v]) => s + v, 0) };
  }).sort((a,b) => b.total - a.total || a.at - b.at);
}
// de punten van een vast team per ronde: [[ronde, punten]], niet afgerond. Het gemiddelde van de leden die in die ronde meededen,
// zodat een speler die later aansluit of even stopt het team geen punten kost.
function teamDelen(t, st, rteams, scores){
  const l = st.filter(p => t.members.includes(p.id)), som = {};
  for (const p of l) for (const [id,v] of p.parts) som[id] = (som[id] || 0) + v;
  return Object.entries(som).map(([id,v]) => {
    const tl = teamList(rteams?.[id]), had = p => p.parts.some(([k]) => k === id), in_ = k => l.filter(p => tl.some(x => x[k].includes(p.id)));
    const mee = id === "bonus" ? l : in_("members").length ? in_("members") : in_("rust");
    return [id, v / (l.filter(p => mee.includes(p) || (id !== "bonus" && had(p))).length || 1)];
  });
}
const totalsMap = st => Object.fromEntries(st.map(p => [p.id, p.total]));

// de knoppen waarmee een team zijn poppetje iets laat doen: op het spelbord en op het podium na een ronde
const KUNSTNAAM = { pip:"Vliegen", sne:"Hoofd opgooien", kur:"Plop!", den:"Lampjes aan", ren:"Salto", bal:"Discobal" };
const kreten = fig => [["kunst", KUNSTNAAM[fig] || "Kunstje"], ["dans","Dansen"], ["ster","Sterretje"], ["bal","Sneeuwbal"], ["juich","Juichen"], ["boe","Boe!"]];

// die knoppen zijn er pas als het spelbord is uitgelegd, anders leiden ze alleen maar af (s is de stand uit bord/game/state)
const uitgelegd = s => !!(s && (s.gezien || s.beurt || s.cur));

window.QUIZ = { speeltMee, rustBij, teamDelen, kreten, uitgelegd, FIGS, maakVast, kiesFig, vastBij, vastRonde, vastAantal, ROUNDS, DEFAULT_ORDER, KIND, KIND_SHORT, AUTO, TEAMS, COLORS, order, active, gespeeld, komend, nummer, teamCfg, sizeLabel, howLabel, playerList, teamList, makeTeams, addLate, standings, totalsMap, okColor };
})();
