// Spelregels. Alles hier is puur: dezelfde zetten geven op elk apparaat dezelfde stand.
export const START_POT = 3, DOEL = 16, BORG = 1, TELLER = 18, STAPPEN = 2;
export const FICHE = { 1: 1, 2: 3, 3: 6, 4: 10 }, MINIMUM = { 1: 1, 2: 2, 3: 3, 4: 4 };
export const C = ['A', 'B', 'C', 'D'], AG = [1, 2, 3, 4];
export const SKILL = { A: ['kraken', 'hacken'], B: ['hacken', 'klimmen'], C: ['klimmen', 'rijden'], D: ['rijden', 'kraken'] };
// xy in millimeters op het bord van 554 x 324; kaart = nummer van het kaartplaatje
export const LOC = [
  { n: 'Haven', p: 2, s: ['klimmen', 'rijden'], xy: [313, 171], k: 2 }, { n: 'Kantoor', p: 2, s: ['kraken', 'klimmen'], xy: [494, 67], k: 3 },
  { n: 'Station', p: 2, s: ['hacken', 'rijden'], xy: [241, 283], k: 4 }, { n: 'Hotel', p: 2, s: ['hacken', 'klimmen'], xy: [150, 60], k: 5 },
  { n: 'Bouwmarkt', p: 2, s: ['kraken', 'hacken'], xy: [47, 266], k: 6 }, { n: 'Tankstation', p: 1, s: ['kraken'], xy: [181, 152], k: 0 },
  { n: 'Apotheek', p: 1, s: ['klimmen'], xy: [404, 178], k: 1 }, { n: 'Autodealer', p: 3, s: ['rijden'], xy: [147, 257], k: 7 },
  { n: 'Casino', p: 3, s: ['klimmen'], xy: [502, 158], k: 8 }, { n: 'Juwelier', p: 3, s: ['hacken'], xy: [47, 64], k: 9 },
  { n: 'Museum', p: 3, s: ['kraken'], xy: [376, 281], k: 10 }, { n: 'Bank', p: 4, s: [], xy: [326, 62], k: 11 },
  { n: 'Bureau links', p: 0, s: [], xy: [68, 160] }, { n: 'Bureau rechts', p: 0, s: [], xy: [500, 268] }];
export const NL = 12, BUREAUS = [12, 13], BANK = 11;
export const WEG = [[3, 11], [3, 9], [1, 11], [3, 5], [1, 8], [4, 7], [6, 8], [6, 13], [2, 7], [10, 0], [12, 9], [13, 8], [0, 11], [10, 2], [12, 7], [6, 11], [10, 6], [12, 4], [7, 5], [6, 0]];
export const AFST = LOC.map((_, a) => { const d = Array(14).fill(99); d[a] = 0; const q = [a]; for (const u of q) for (const [x, y] of WEG) { const v = x === u ? y : y === u ? x : -1; if (v >= 0 && d[v] === 99) { d[v] = d[u] + 1; q.push(v); } } return d; });
export const bereikC = (van) => LOC.map((_, i) => i).filter((i) => i < NL && AFST[van][i] <= STAPPEN);
export const bereikA = (van) => LOC.map((_, i) => i).filter((i) => AFST[van][i] <= STAPPEN);
export const bureauBij = (l) => (AFST[l][12] < AFST[l][13] ? 12 : 13);
const heeft = (c, s) => SKILL[c].includes(s);
/** kan deze groep criminelen deze plek beroven? (los van open of dicht) */
export function kan(l, g) {
  const q = LOC[l];
  if (q.p === 0) return false;
  if (q.p === 1) return g.some((c) => heeft(c, q.s[0]));
  if (q.p === 2) return g.length >= 2 && q.s.every((s) => g.some((c) => heeft(c, s)));
  if (q.p === 3) return g.length >= 3 && g.filter((c) => heeft(c, q.s[0])).length >= 2;
  return g.length === 4;
}
export const pakAantal = (agenten, groep) => (agenten ? Math.min(groep, 1 + 2 * (agenten - 1)) : 0); // de eerste agent pakt er 1, elke volgende 2
/** alle kleinste groepen die een plek kunnen beroven */
export function ploegen(l) { const o = []; for (let m = 1; m < 16; m++) { const g = C.filter((_, i) => m >> i & 1); if (g.length === LOC[l].p && kan(l, g)) o.push(g); } return o; }

export const VERDELING_C = { 2: [['A', 'D'], ['B', 'C']], 3: [['A', 'D'], ['B'], ['C']], 4: [['A'], ['B'], ['C'], ['D']] };
export const VERDELING_A = { 1: [[1, 2, 3, 4]], 2: [[1, 2], [3, 4]], 3: [[1, 2], [3], [4]], 4: [[1], [2], [3], [4]] };
export const mag = (c, a) => (a === 1 && c >= 2 && c <= 4) || (a === 2 && c >= 2 && c <= 4) || ((a === 3 || a === 4) && c === 4);

/** zet de lobbylijst om in zitplaatsen */
export function plaatsen(sp) {
  const c = sp.filter((p) => p.kant === 'c'), a = sp.filter((p) => p.kant === 'a');
  const vc = VERDELING_C[c.length] || [], va = VERDELING_A[a.length] || [];
  return [...c.map((p, i) => ({ ...p, c: vc[i] || [], a: [] })), ...a.map((p, i) => ({ ...p, c: [], a: va[i] || [] }))];
}

/**
 * Speelt alle zetten af. start = {sp: [...], pos: {A: plek}}, docs = {speler: {ronde: [zetten]}},
 * dest = {'ronde:A': {l, p}} (pas bekend na het onthullen).
 */
export function speel(start, docs, dest) {
  const sp = start.sp, cs = sp.filter((p) => p.c.length), as = sp.filter((p) => p.a.length);
  const van = (id, r, t) => (docs[id]?.[r] || []).filter((x) => x.t === t);
  const eigC = (k) => cs.find((p) => p.c.includes(k)), eigA = (n) => as.find((p) => p.a.includes(n));
  const S = { r: 0, fase: 'bureau', pot: START_POT, teller: 0, pos: { ...start.pos }, agent: { 1: null, 2: null, 3: null, 4: null }, dicht: [], fiche: LOC.map((q) => q.p > 1), uit: [], wacht: [], einde: null, cs, as, eigC, eigA };
  for (const p of as) { const b = van(p.id, 0, 'bureau')[0]; if (b && p.a.every((n) => BUREAUS.includes(b.b?.[n]))) for (const n of p.a) S.agent[n] = b.b[n]; else S.wacht.push(p.id); }
  if (S.wacht.length) return S;
  for (let r = 1; ; r++) { // er is geen vast aantal rondes; in elke ronde gaat de pot of de teller omhoog
    S.r = r; S.taps = {}; S.open = {}; S.klaar = []; S.gebeld = []; S.gekozen = []; S.stap = null; S.onthuld = null; S.pakken = []; S.wacht = [];
    S.agentVoor = { ...S.agent }; S.begin = cs[(r - 1) % cs.length].id;
    // 1 bellen
    S.fase = 'bel';
    let rest = cs.map((p) => p.id), nu = S.begin; S.bel = {};
    while (rest.length) {
      rest = rest.filter((x) => x !== nu); S.beurt = nu;
      S.naar = rest.length ? rest : [S.begin];
      const b = van(nu, r, 'bel').find((x) => S.naar.includes(x.naar));
      if (!b) { S.wacht = [nu]; return S; }
      S.bel[nu] = b; S.gebeld.push(nu); nu = b.naar;
    }
    S.beurt = null;
    // 2 tappen
    S.fase = 'tap';
    const bezet = {}; S.tapv = {};
    for (const p of as) {
      const n = as.length === 1 ? 2 : 1, goed = (x) => x && Array.isArray(x.bij) && x.bij.length === n && new Set(x.bij).size === n && x.bij.every((k) => C.includes(k));
      const t = van(p.id, r, 'tap').filter(goed).pop();
      if (t && t.bij.every((k) => !bezet[k])) t.bij.forEach((k, i) => { bezet[k] = { id: p.id, nr: p.a.length === 4 ? i + 1 : p.a[0] }; });
      else { S.wacht.push(p.id); S.tapv[p.id] = van(p.id, r, 'tapv').pop()?.bij || []; }
    }
    S.taps = bezet;
    if (S.wacht.length) return S;
    // van elke getapte telefoon gaat één willekeurige kaart open, zonder te zeggen of het het plan of de niet-kaart is
    S.fase = 'open'; S.open = {};
    for (const k of C) if (bezet[k]) { const o = van(eigC(k).id, r, 'open')[0]?.o?.[k]; if (Number.isInteger(o) && o >= 0 && o < NL) S.open[k] = o; else if (!S.wacht.includes(eigC(k).id)) S.wacht.push(eigC(k).id); }
    if (S.wacht.length) return S;
    // 3 kiezen
    S.fase = 'kies';
    for (const p of cs) { const k = van(p.id, r, 'kies')[0]; if (k) S.gekozen.push(p.id); else S.wacht.push(p.id); }
    if (S.wacht.length) return S;
    // de agenten overleggen, tot iedereen klaar is (met één agentspeler valt er niets te overleggen)
    S.fase = 'overleg'; S.klaar = [];
    if (as.length > 1) { for (const p of as) if (van(p.id, r, 'klaar').length) S.klaar.push(p.id); else S.wacht.push(p.id); if (S.wacht.length) return S; }
    // 4 agenten bewegen, met de klok mee langs de tapfiches vanaf het startfiche
    S.fase = 'agent';
    const i0 = cs.findIndex((p) => p.id === S.begin), rij = [...cs.slice(i0), ...cs.slice(0, i0)].flatMap((p) => p.c).filter((k) => bezet[k]);
    S.rij = rij; S.gedaan = [];
    for (let i = 0; i < rij.length; i++) {
      const solo = as.length === 1, id = solo ? as[0].id : bezet[rij[i]].id, p = as.find((x) => x.id === id), nr = solo ? i : 0;
      const open = solo ? rij.filter((k) => !S.gedaan.includes(k)) : [rij[i]];
      const kijk = van(id, r, 'kijk').filter((x) => !solo || rij.includes(x.b))[nr], k = solo ? (open.includes(kijk?.b) ? kijk.b : null) : kijk ? rij[i] : null;
      const vrij = p.a.filter((n) => !(S.bewogen || []).includes(n)), aantal = solo ? 2 : p.a.length;
      S.stap = { i, van: rij.length, id, open, kijk: k, vrij, aantal };
      const z = k && van(id, r, 'zet')[nr], ns = z && Object.keys(z.m || {}).map(Number);
      if (!z || ns.length !== aantal || !ns.every((n) => vrij.includes(n) && AFST[S.agent[n]][z.m[n]] <= STAPPEN)) { S.wacht = [id]; return S; }
      for (const n of ns) S.agent[n] = z.m[n];
      S.bewogen = [...(S.bewogen || []), ...ns]; S.gedaan.push(k);
    }
    S.stap = null; S.bewogen = [];
    // 5 onthullen
    S.fase = 'toon';
    for (const k of C) if (!dest[r + ':' + k] && !S.wacht.includes(eigC(k).id)) S.wacht.push(eigC(k).id);
    if (S.wacht.length) return S;
    const oud = { ...S.pos }, nieuw = {}, plan = {};
    for (const k of C) { const d = dest[r + ':' + k], b = bereikC(oud[k]); nieuw[k] = b.includes(d.l) ? d.l : b[0]; plan[k] = !!d.p; }
    S.pos = nieuw; S.onthuld = plan;
    S.fase = 'pak';
    const uit = { r, van: oud, naar: { ...nieuw }, plan, agentVoor: S.agentVoor, agent: { ...S.agent }, overval: [], potVoor: S.pot, tellerVoor: S.teller, buit: 0, pak: 0, borg: 0, dichtWas: S.dicht, stil: [], open: { ...S.open } };
    for (let l = 0; l < NL; l++) {
      const g = C.filter((k) => nieuw[k] === l); if (!g.length) continue;
      if (S.dicht.includes(l)) { if (kan(l, g)) uit.stil.push({ l, g }); continue; }
      if (!kan(l, g)) continue;
      const ag = AG.filter((n) => S.agent[n] === l), n = pakAantal(ag.length, g.length); let wie = n === g.length ? g : [];
      if (n && n < g.length) {
        const baas = eigA(ag[0]).id, x = van(baas, r, 'pak').find((y) => y.l === l && Array.isArray(y.wie) && y.wie.length === n && new Set(y.wie).size === n && y.wie.every((k) => g.includes(k)));
        if (!x) { S.pakken.push({ l, g, n, ag, id: baas }); if (!S.wacht.includes(baas)) S.wacht.push(baas); } else wie = x.wie;
      }
      uit.overval.push({ l, g, ag, wie, buit: wie.length < g.length ? (S.fiche[l] ? FICHE[LOC[l].p] : MINIMUM[LOC[l].p]) : 0, fiche: S.fiche[l] });
    }
    if (S.wacht.length) return S;
    for (const o of uit.overval) { uit.buit += o.buit; uit.pak += o.wie.length; uit.borg += BORG * o.wie.length; if (o.buit) S.fiche[o.l] = false; for (const k of o.wie) S.pos[k] = bureauBij(o.l); }
    S.pot = uit.potVoor + uit.buit - uit.borg; S.dicht = uit.overval.map((o) => o.l); uit.potNa = Math.max(0, S.pot); uit.fiche = [...S.fiche]; uit.na = { ...S.pos }; uit.dicht = S.dicht;
    S.teller += uit.overval.length ? uit.pak : 1; uit.tellerNa = S.teller;
    S.uit.push(uit);
    // halen beide kanten hun grens in dezelfde ronde, dan winnen de criminelen
    if (S.pot <= 0) { S.einde = { win: 'a', reden: 'pot', r }; S.pot = 0; } else if (S.pot >= DOEL) S.einde = { win: 'c', reden: 'doel', r }; else if (S.teller >= TELLER) S.einde = { win: 'a', reden: 'teller', r };
    if (S.einde) { S.fase = 'einde'; S.onthuld = null; return S; }
  }
  return S;
}
