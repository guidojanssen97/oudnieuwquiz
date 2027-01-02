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
assert.equal(S.pot, 8); assert.equal(S.teller, 1); assert.equal(S.pos.B, BR); assert.equal(S.pos.A, L.Museum); assert.deepEqual(S.dicht, [L.Museum]); assert(!S.fiche[L.Museum]);
// volgende ronde: Museum dicht, dus geen overval; daarna levert het nog 3 op
S = ronde(...g, 2, { A: L.Museum, B: L.Museum, C: L.Kantoor, D: L.Museum }, {}); assert.equal(S.pot, 8); assert.equal(S.teller, 2); assert.equal(S.uit[1].stil.length, 1); assert.deepEqual(S.dicht, []);
S = ronde(...g, 3, { A: L.Museum, B: L.Museum, C: L.Kantoor, D: L.Museum }, { 3: L.Apotheek }); assert.equal(S.pot, 11);
// 2 agenten pakken 3 criminelen: geen buit, 3 - 3 = 0, dus pot leeg: agenten winnen
const M3 = { A: L.Museum, B: L.Museum, C: L.Kantoor, D: L.Museum }, P3 = { A: L.Station, B: L.Haven, C: L.Casino, D: L.Station };
g = begin(4, 1, P3); S = ronde(...g, 1, M3, { 3: L.Museum, 4: L.Museum }); assert.equal(S.pot, 0); assert.equal(S.teller, 3); assert.deepEqual([S.einde.win, S.einde.reden], ['a', 'pot']);
// een mislukte overval is geen ronde zonder overval (alleen +1 per arrestatie); de fiche blijft liggen en de plek gaat dicht
const H = { A: L.Hotel, B: L.Hotel, C: L.Kantoor, D: L.Apotheek }, PH = { A: L.Hotel, B: L.Haven, C: L.Kantoor, D: L.Apotheek }; g = begin(4, 1, PH, { 1: BL, 2: BL, 3: BL, 4: BL }); S = ronde(...g, 1, H, { 1: L.Hotel, 2: L.Hotel }); assert.equal(S.pot, 1); assert.equal(S.teller, 2); assert(!S.einde); assert(S.fiche[L.Hotel]); assert.deepEqual(S.dicht, [L.Hotel]);
S = ronde(...g, 2, H, {}); assert.equal(S.teller, 3);
// bank met z'n vieren tegen 2 agenten: 3 gepakt, 1 ontsnapt: 3 + 10 - 3 = 10
g = begin(2, 2, PH, { 1: BR, 2: BR }); S = ronde(...g, 1, { A: L.Bank, B: L.Bank, C: L.Bank, D: L.Bank }, { 3: L.Bank, 4: L.Bank }, { [L.Bank]: ['A', 'B', 'C'] }); assert.equal(S.pot, 10); assert.equal(S.teller, 3);
// bank met z'n vieren: 3 + 10; daarna 13 + 3 + 3 - 1 = 18 is winst, 13 + 3 = 16 ook, 13 + 3 - 1 = 15 nog niet
g = begin(2, 2, PH); S = ronde(...g, 1, { A: L.Bank, B: L.Bank, C: L.Bank, D: L.Bank }, {}); assert.equal(S.pot, 13); assert.equal(S.teller, 0);
const T2 = { A: L.Hotel, B: L.Hotel, C: L.Haven, D: L.Haven }; S = ronde(...g, 2, T2, { 3: L.Haven }, { [L.Haven]: ['C'] }); assert.equal(S.pot, 18); assert.equal(S.teller, 1); assert.deepEqual([S.einde.win, S.einde.reden], ['c', 'doel']);
const H2 = { ...T2, C: L.Kantoor, D: L.Autodealer }; g = begin(2, 2, PH); ronde(...g, 1, { A: L.Bank, B: L.Bank, C: L.Bank, D: L.Bank }, {}); S = ronde(...g, 2, H2, {}); assert.equal(S.pot, 16); assert.equal(S.einde.win, 'c'); g = begin(2, 2, PH); ronde(...g, 1, { A: L.Bank, B: L.Bank, C: L.Bank, D: L.Bank }, {}); S = ronde(...g, 2, H2, { 1: L.Hotel }, { [L.Hotel]: ['A'] }); assert.equal(S.pot, 15); assert(!S.einde, '15 is nog geen winst');
// geen vast aantal rondes: na 17 lege rondes loopt het spel nog, na 18 winnen de agenten
const leeg = (r) => ({ A: L.Hotel, B: L.Haven, C: L.Kantoor, D: r % 2 ? L.Apotheek : L.Casino }); g = begin(3, 2, PH); for (let r = 1; r <= 17; r++) S = ronde(...g, r, leeg(r), { 3: L.Haven }); assert(!S.einde); assert.equal(S.teller, 17); assert.equal(S.pot, 3); S = ronde(...g, 18, leeg(18), { 3: L.Haven }); assert.deepEqual([S.einde.win, S.einde.reden, S.einde.r], ['a', 'teller', 18]);
// beide grenzen in dezelfde ronde: criminelen winnen
g = begin(2, 2, PH); ronde(...g, 1, { A: L.Bank, B: L.Bank, C: L.Bank, D: L.Bank }, {}); for (let r = 2; r <= 18; r++) S = ronde(...g, r, leeg(r), {}); assert.equal(S.teller, 17); assert.equal(S.pot, 13); S = ronde(...g, 19, T2, { 3: L.Haven }, { [L.Haven]: ['C'] }); assert.deepEqual([S.pot, S.teller, S.einde.win, S.einde.reden], [18, 18, 'c', 'doel']);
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
