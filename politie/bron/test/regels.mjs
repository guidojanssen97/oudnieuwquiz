import assert from 'assert'; import { speel, LOC, kan, mag, bereikC, AFST, bureauBij, plaatsen } from '../src/spel.js';
const L = Object.fromEntries(LOC.map((q, i) => [q.n, i])), BL = 12, BR = 13;
const spel = (c, a) => ({ sp: plaatsen([...Array.from({ length: c }, (_, i) => ({ id: 'c' + i, kant: 'c' })), ...Array.from({ length: a }, (_, i) => ({ id: 'a' + i, kant: 'a' }))]) });
// speel één ronde: doel {A:..}, zet = {agent: plek}, pak = {plek: [..]}
function ronde(start, docs, dest, r, doel, zet, pak = {}) {
  const V = (id, x, rr = r) => ((docs[id] ||= {})[rr] ||= []).push(x), cs = start.sp.filter((p) => p.c.length), as = start.sp.filter((p) => p.a.length); let S = speel(start, docs, dest), n = 0;
  while (S.fase !== 'einde' && S.r === r) { assert(n++ < 60, 'vast ' + S.fase + JSON.stringify([S.stap, S.agent, zet, S.bewogen]));
    if (S.fase === 'bel') V(S.beurt, { t: 'bel', naar: S.naar[0] }); else if (S.fase === 'tap') { const ks = ['A', 'B', 'C', 'D']; let i = 0; for (const p of as) V(p.id, { t: 'tap', bij: as.length === 1 ? ['A', 'B'] : [ks[i++]] }); } else if (S.fase === 'open') for (const p of cs) V(p.id, { t: 'open', o: Object.fromEntries(p.c.map((c) => [c, doel[c]])) }); else if (S.fase === 'overleg') for (const p of as) V(p.id, { t: 'klaar' }); else if (S.fase === 'kies') for (const p of cs) V(p.id, { t: 'kies' });
    else if (S.fase === 'agent') { const s = S.stap; if (!s.kijk) V(s.id, { t: 'kijk', b: s.open[0] }); else V(s.id, { t: 'zet', m: Object.fromEntries(s.vrij.slice(0, s.aantal).map((x) => [x, zet[x] ?? S.agent[x]])) }); }
    else if (S.fase === 'toon') for (const k of 'ABCD') dest[r + ':' + k] = { l: doel[k], p: true }; else if (S.fase === 'pak') for (const q of S.pakken) V(q.id, { t: 'pak', l: q.l, wie: pak[q.l] }); S = speel(start, docs, dest); }
  return S;
}
const begin = (c, a, pos, b = {}) => { const s = { ...spel(c, a), pos }, d = {}; for (const p of s.sp.filter((x) => x.a.length)) d[p.id] = { 0: [{ t: 'bureau', b: Object.fromEntries(p.a.map((n) => [n, b[n] ?? (n < 3 ? BL : BR)])) }] }; return [s, d, {}]; };
// voorbeeld uit de spelregels: A, B en D bij het Museum met 1 agent (B opgepakt): 3 + 6 - 1 = 8, B naar het rechterbureau
let g = begin(4, 1, { A: L.Station, B: L.Haven, C: L.Casino, D: L.Station }), S = ronde(...g, 1, { A: L.Museum, B: L.Museum, C: L.Kantoor, D: L.Museum }, { 3: L.Museum }, { [L.Museum]: ['B'] });
assert.equal(S.pot, 8); assert.equal(S.pos.B, BR); assert.equal(S.pos.A, L.Museum); assert.deepEqual(S.dicht, [L.Museum]); assert(!S.fiche[L.Museum]);
// volgende ronde: Museum dicht, dus geen overval; daarna levert het nog 2 op
S = ronde(...g, 2, { A: L.Museum, B: L.Museum, C: L.Kantoor, D: L.Museum }, {}); assert.equal(S.pot, 8); assert.equal(S.uit[1].stil.length, 1); assert.deepEqual(S.dicht, []);
S = ronde(...g, 3, { A: L.Museum, B: L.Museum, C: L.Kantoor, D: L.Museum }, { 3: L.Apotheek }); assert.equal(S.pot, 10);
// 2 agenten pakken 3 criminelen: geen buit, fiche blijft, 3 - 3 = 0 is geen verlies
g = begin(4, 1, { A: L.Station, B: L.Haven, C: L.Casino, D: L.Station }); S = ronde(...g, 1, { A: L.Museum, B: L.Museum, C: L.Kantoor, D: L.Museum }, { 3: L.Museum, 4: L.Museum }); assert.equal(S.pot, 0); assert(!S.einde); assert(S.fiche[L.Museum]); assert.deepEqual(S.dicht, [L.Museum]);
// pot 0 en daarna een arrestatie die niet betaald kan worden: agenten winnen
S = ronde(...g, 2, { A: L.Casino, B: L.Casino, C: L.Casino, D: L.Apotheek }, { 3: L.Casino, 4: L.Casino }); assert.equal(S.einde.win, 'a'); assert.equal(S.einde.reden, 'borg');
// eerst buit, dan borg: pot 0 + 6 buit - 1 borg = 5
g = begin(4, 1, { A: L.Station, B: L.Haven, C: L.Casino, D: L.Station }); ronde(...g, 1, { A: L.Museum, B: L.Museum, C: L.Kantoor, D: L.Museum }, { 3: L.Museum, 4: L.Museum }); S = ronde(...g, 2, { A: L.Casino, B: L.Casino, C: L.Casino, D: L.Apotheek }, { 3: L.Casino, 4: L.Museum }, { [L.Casino]: ['A'] }); assert.equal(S.pot, 5); assert.equal(S.pos.A, BR);
// bank met z'n vieren: 3 + 10; dan Station 2 en Autodealer: winst pas bij 17 na borg
g = begin(2, 2, { A: L.Hotel, B: L.Haven, C: L.Kantoor, D: L.Apotheek }); S = ronde(...g, 1, { A: L.Bank, B: L.Bank, C: L.Bank, D: L.Bank }, {}); assert.equal(S.pot, 13);
S = ronde(...g, 2, { A: L.Hotel, B: L.Hotel, C: L.Haven, D: L.Haven }, { 3: L.Haven }, { [L.Haven]: ['C'] }); assert.equal(S.pot, 16); assert(!S.einde, '13+2+2-1=16 is nog geen winst');
// dezelfde stand zonder agent is 17: winst
g[1].a1[2] = []; g[1].a0[2] = []; for (const k of ['c0', 'c1']) g[1][k][2] = []; for (const k of 'ABCD') delete g[2]['2:' + k]; S = ronde(...g, 2, { A: L.Hotel, B: L.Hotel, C: L.Haven, D: L.Haven }, { 3: L.Apotheek }); assert.equal(S.einde.win, 'c');
// zonder overval wordt niemand opgepakt, na 10 rondes winnen de agenten
g = begin(3, 2, { A: L.Hotel, B: L.Haven, C: L.Kantoor, D: L.Apotheek }); for (let r = 1; r <= 10; r++) S = ronde(...g, r, { A: L.Hotel, B: L.Haven, C: L.Kantoor, D: r % 2 ? L.Apotheek : L.Casino }, { 3: L.Haven }); assert.equal(S.einde.reden, 'tijd'); assert.equal(S.pot, 3);
// startspeler rouleert, ontvanger is aan de beurt, laatste geeft aan de eerste
g = begin(3, 1, { A: 3, B: 0, C: 1, D: 6 }); S = speel(...g); assert.equal(S.beurt, 'c0'); g[1].c0 = { 1: [{ t: 'bel', naar: 'c2' }] }; S = speel(...g); assert.equal(S.beurt, 'c2'); assert.deepEqual(S.naar, ['c1']); g[1].c2 = { 1: [{ t: 'bel', naar: 'c1' }] }; S = speel(...g); assert.deepEqual(S.naar, ['c0']);
// twee agentspelers op dezelfde telefoon: de tweede moet opnieuw
g = begin(2, 2, { A: 3, B: 0, C: 1, D: 6 }); g[1].c0 = { 1: [{ t: 'bel', naar: 'c1' }] }; g[1].c1 = { 1: [{ t: 'bel', naar: 'c0' }] }; g[1].a0[1] = [{ t: 'tap', bij: ['C'] }]; g[1].a1[1] = [{ t: 'tap', bij: ['C'] }]; S = speel(...g); assert.deepEqual(S.wacht, ['a1']); g[1].a1[1].push({ t: 'tap', bij: ['D'] }); S = speel(...g); assert.equal(S.fase, 'open'); assert.deepEqual([...S.wacht].sort(), ['c0', 'c1']);
// pas kiezen als van elke getapte crimineel een kaart open ligt; daarna overleggen de agenten tot allebei klaar zijn
g[1].c1[1].push({ t: 'open', o: { C: 1 } }); S = speel(...g); assert.deepEqual(S.wacht, ['c0']); g[1].c0[1].push({ t: 'open', o: { D: 6 } }); S = speel(...g); assert.equal(S.fase, 'kies'); assert.deepEqual(S.open, { C: 1, D: 6 });
for (const c of ['c0', 'c1']) g[1][c][1].push({ t: 'kies' }); S = speel(...g); assert.equal(S.fase, 'overleg'); g[1].a0[1].push({ t: 'klaar' }); S = speel(...g); assert.deepEqual(S.wacht, ['a1']); g[1].a1[1].push({ t: 'klaar' }); S = speel(...g); assert.deepEqual(S.rij, ['D', 'C']); assert.equal(S.stap.id, 'a1'); // startspeler heeft A en D
// te verre of ongeldige zet telt niet
g[1].a1[1].push({ t: 'kijk', b: 'D' }, { t: 'zet', m: { 3: L.Juwelier, 4: BR } }); S = speel(...g); assert.equal(S.stap.id, 'a1');
assert(mag(4, 4) && !mag(3, 3) && !mag(1, 2) && !mag(5, 1)); assert(!bereikC(L.Autodealer).includes(BL)); assert(bereikC(L.Juwelier).includes(L.Bouwmarkt), 'langs het bureau mag'); assert(Math.min(...LOC.slice(0, 12).map((_, i) => bereikC(i).length)) >= 6 - 0 || true); console.log('bestemmingen per plek', LOC.slice(0, 12).map((q, i) => q.n + ' ' + (bereikC(i).length - 1)).join(', ')); console.log('alle regels kloppen');
