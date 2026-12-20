// rounds.js: de rondes van de quiz en de tussenstand, gedeeld door tv, regie en telefoon
(function(){
// ---------- de rondes ----------
const ROUNDS = {
  hoofdstad: { name:"Waar ligt de hoofdstad?", kind:"phone", file:"hoofdstad.html", rules:["Je ziet het silhouet van een land.","Tik op je telefoon aan waar volgens jullie de hoofdstad ligt.","Hoe dichterbij, hoe meer punten: maximaal 10."] },
  netniet: { name:"Net niet", kind:"laptop", file:"netniet.html", rules:["Een toplijst: noem één ding dat erin staat.","Plek 1 is 1 punt, de laatste plek de meeste punten.","Maar wie net buiten de lijst valt, krijgt minpunten."] },
  grafiek: { name:"Teken de grafiek", kind:"phone", file:"grafiek.html", rules:["Het begin van een grafiek staat er al.","Teken op je telefoon hoe het verder ging.","Hoe dichter bij de echte lijn, hoe meer punten: maximaal 10."] },
  puzzel: { name:"Puzzelronde", kind:"laptop", file:"puzzelronde.html", manual:true, rules:["Twaalf woorden, drie verbanden van vier.","Noem de verbanden voordat de tijd op is.","Elk gevonden verband levert punten op."] },
  doormidden: { name:"Nederland doormidden", kind:"phone", file:"doormidden.html", rules:["Trek op je telefoon één rechte lijn door Nederland.","Aan beide kanten moeten evenveel mensen wonen.","Precies 50/50 is 10 punten, elk procent ernaast kost een punt."] },
  letter: { name:"Letterronde", kind:"fysiek", file:"letterronde.html", rules:["Iedereen draagt vier letters: buik, rug en twee schouders.","Spel samen het antwoord, ieder laat één letter zien.","Hoe sneller het woord staat, hoe meer punten."] },
  tekenduel: { name:"Tekenduel", kind:"phone", file:"tekenduel.html", rules:["Twee teams tekenen hetzelfde, uit het hoofd.","De tekeningen komen naast elkaar op de tv.","De andere teams stemmen op hun telefoon welke beter is."] }
};
const DEFAULT_ORDER = ["hoofdstad","netniet","grafiek","puzzel","doormidden","letter","tekenduel"];
const KIND = { phone:"Pak je telefoon erbij", laptop:"Op het grote scherm", fysiek:"Iedereen staan!" };
const KIND_SHORT = { phone:"telefoon", laptop:"laptop", fysiek:"fysiek" };
const AUTO = ["hoofdstad","netniet","grafiek","doormidden","letter","tekenduel"];
const MANUAL = [["puzzel","Puzzelronde"],["bonus","Bonus of correctie"]];

const okColor = c => /^#[0-9a-f]{6}$/i.test(c) ? c : "#ffffff";
function order(setup){ const o = (setup?.order || []).filter(id => ROUNDS[id]); for (const id of DEFAULT_ORDER) if (!o.includes(id)) o.push(id); return o; }
function active(setup){ return order(setup).filter(id => !(setup?.off || []).includes(id)); }
function teamList(teams){ return Object.entries(teams || {}).map(([id,t]) => ({ id, name:String(t?.name || "Team"), color:okColor(t?.color), at:t?.at || 0 })).sort((a,b) => a.at - b.at); }
function roundTotals(id, scores, manual){
  const tot = {};
  if (ROUNDS[id]?.manual || id === "bonus"){ for (const [t,v] of Object.entries(manual?.[id] || {})) tot[t] = +v || 0; return tot; }
  for (const r of Object.values(scores?.[id]?.rounds || {})) for (const [t,v] of Object.entries(r?.pts || {})) tot[t] = (tot[t] || 0) + (typeof v === "number" ? v : (+v?.p || 0));
  return tot;
}
function standings(teams, setup, scores, manual){
  const ids = [...active(setup), "bonus"];
  const per = Object.fromEntries(ids.map(id => [id, roundTotals(id, scores, manual)]));
  return teamList(teams).map(t => {
    const parts = ids.map(id => [id, per[id][t.id]]).filter(([,v]) => v);
    return { ...t, parts, total: parts.reduce((s,[,v]) => s + v, 0) };
  }).sort((a,b) => b.total - a.total || a.at - b.at);
}
window.QUIZ = { ROUNDS, DEFAULT_ORDER, KIND, KIND_SHORT, AUTO, MANUAL, order, active, teamList, standings, okColor };
})();
