// Computerspelers. Ze gebruiken alleen wat een echte speler op die stoel ook zou weten.
import { C, AG, LOC, NL, AFST, FICHE, MINIMUM, DOEL, TELLER, START_POT, BANK, STAPPEN, bereikC, bereikA, kan, pakAantal } from './spel.js';
const KAN = LOC.map((_, l) => Array.from({ length: 16 }, (_, m) => m > 0 && l < NL && kan(l, C.filter((_, i) => m >> i & 1))));
export const P = { trouw: .75, dreig: .65, zacht: .5, raad: 3.5, stug: .2 };
const kies1 = (a) => a[Math.floor(Math.random() * a.length)];
const trek = (w) => { let t = 0; for (const x of w) t += x; let u = Math.random() * t; for (let i = 0; i < w.length; i++) { u -= w[i]; if (u < 0) return i; } return w.length - 1; };

/** wat is er deze ronde mogelijk, en wat zou een verstandige ploeg doen? (alleen openbare informatie) */
export function denk(S, T = 70) {
  const ops = C.map((k) => bereikC(S.pos[k])), ns = ops.map((o) => o.length), mul = []; let J = 1; for (let i = 0; i < 4; i++) { mul[i] = J; J *= ns[i]; }
  const waarde = (l) => (S.fiche[l] ? FICHE[LOC[l].p] : MINIMUM[LOC[l].p]), tempo = (DOEL - START_POT) / TELLER;
  // ruwe winstkans van de criminelen (0 tot 20): ligt de pot voor op de teller?
  const U = (p, t) => (p <= 0 ? 0 : p >= DOEL ? 20 : t >= TELLER ? 0 : 20 / (1 + Math.exp(-(p - START_POT - tempo * t - (p === 1 ? 1.5 : p === 2 ? .5 : 0)) / (.5 + 1.1 * Math.sqrt(TELLER - t)))));
  const jd = new Uint8Array(J * 4), hl = new Int8Array(J * 3).fill(-1), dl = new Float32Array(J * 15), v0 = new Float32Array(J), ms = new Uint8Array(NL), rel = new Set();
  for (let j = 0; j < J; j++) {
    ms.fill(0); for (let i = 0; i < 4; i++) { const l = ops[i][Math.floor(j / mul[i]) % ns[i]]; jd[j * 4 + i] = l; ms[l] |= 1 << i; }
    let b = 0, c = 0; const h = []; for (let l = 0; l < NL; l++) if (ms[l] && !S.dicht.includes(l) && KAN[l][ms[l]]) { h.push([l, waarde(l), (ms[l] & 1) + (ms[l] >> 1 & 1) + (ms[l] >> 2 & 1) + (ms[l] >> 3 & 1)]); b += waarde(l); }
    v0[j] = U(S.pot + b, S.teller + (h.length ? 0 : 1)); for (const [l, w, n] of h) { rel.add(l); hl[j * 3 + c] = l; for (let k = 1; k < 5; k++) { const a = pakAantal(k, n); dl[(j * 3 + c) * 5 + k] = U(S.pot + b - (a === n ? w : 0) - a, S.teller + a) - .4 * a - v0[j]; } c++; }
  }
  return { ops, ns, mul, J, jd, hl, dl, v0, rel, T, S, waarde };
}
/** alle verdelingen van agenten over de plekken: aantallen per plek + waar ze dan heen gaan */
function opstellingen(D, agent, los, vast) {
  const basis = Array(14).fill(0); for (const n of vast) basis[agent[n]]++;
  let m = new Map([[basis.join(), { k: basis, m: {} }]]);
  for (const n of los) { const nx = new Map(), b = bereikA(agent[n]), t = [...b.filter((l) => D.rel.has(l)), -1]; for (const s of m.values()) for (const l of t) { const k = s.k.slice(); if (l >= 0) k[l]++; const id = k.join(); if (!nx.has(id)) nx.set(id, { k, m: { ...s.m, [n]: l } }); } m = nx; }
  return [...m.values()];
}
function winst(D, F) { const g = Array.from({ length: NL }, () => [0, 0, 0, 0, 0]); for (let j = 0; j < D.J; j++) if (F[j] > 0) for (let c = 0; c < 3; c++) { const l = D.hl[j * 3 + c]; if (l < 0) break; for (let k = 1; k < 5; k++) g[l][k] += F[j] * D.dl[(j * 3 + c) * 5 + k]; } return g; }
function beste(D, F, A) { const g = winst(D, F); let b = 1e9, x = A[0]; for (const a of A) { let v = Math.random() * 1e-6; for (let l = 0; l < NL; l++) v += g[l][a.k[l]]; if (v < b) { b = v; x = a; } } return x; }
function betaal(D, a, uit) { for (let j = 0; j < D.J; j++) { let v = D.v0[j]; for (let c = 0; c < 3; c++) { const l = D.hl[j * 3 + c]; if (l < 0) break; v += D.dl[(j * 3 + c) * 5 + a.k[l]]; } uit[j] = v; } return uit; }
const dicht = new WeakMap();
function evenwicht(kamer) {
  const S = kamer.S, sl = S.r + JSON.stringify(S.pos) + kamer.lobby.g; const c = dicht.get(kamer); if (c?.sl === sl) return c.D;
  const D = denk({ ...S, agent: { ...S.agentVoor } }), { J, T } = D, A = opstellingen(D, S.agentVoor, AG, []);
  const reg = new Float64Array(J), cur = new Float64Array(J).fill(1 / J), sig = new Float64Array(J), Ub = new Float64Array(J), pa = new Float64Array(J); let tw = 0;
  for (let t = 1; t <= T; t++) {
    betaal(D, beste(D, cur, A), pa); let ev = 0, s = 0; for (let j = 0; j < J; j++) ev += cur[j] * pa[j];
    for (let j = 0; j < J; j++) { reg[j] = Math.max(0, reg[j] + pa[j] - ev); s += reg[j]; sig[j] += t * cur[j]; Ub[j] += t * pa[j]; } tw += t;
    for (let j = 0; j < J; j++) cur[j] = s > 1e-12 ? reg[j] / s : 1 / J;
  }
  let m = 0; for (let j = 0; j < J; j++) { sig[j] /= tw; Ub[j] /= tw; m = Math.max(m, sig[j]); } let s = 0; for (let j = 0; j < J; j++) { if (sig[j] < m * .02) sig[j] = 0; s += sig[j]; } for (let j = 0; j < J; j++) sig[j] = sig[j] / s + 1e-9;
  D.sig = sig; D.Ub = Ub; dicht.set(kamer, { sl, D }); return D;
}
/** kansen op elke combinatie, gegeven plannen die je zag en niet-kaarten die je kent */
function geloof(D, { plan = {}, niet = {}, los = .05 }) {
  const F = new Float64Array(D.J); let t = 0;
  for (let j = 0; j < D.J; j++) { let p = D.sig[j]; for (let i = 0; i < 4 && p; i++) { const l = D.jd[j * 4 + i], k = C[i]; if (niet[k] === l) p = 0; else if (plan[k] !== undefined && plan[k] !== l) p *= los; } F[j] = p; t += p; }
  for (let j = 0; j < D.J; j++) F[j] /= t || 1; return F;
}
/** wat denkt wie de kaarten ziet? kaart = {A: [één of twee van de twee geschudde kaarten]}. Eén is het plan, de ander zeker niet. */
function verdenk(D, kaart, trouw = P.trouw) {
  const F = Float64Array.from(D.sig), f = C.map(() => null); let t = 0;
  C.forEach((k, i) => { const q = kaart[k]; if (!q?.length) return; const m = {}; let som = 0; for (let j = 0; j < D.J; j++) { const l = D.jd[j * 4 + i]; m[l] = (m[l] || 0) + D.sig[j]; } for (const l in m) { m[l] += .01; som += m[l]; }
    let rest = 0; for (const l in m) if (!q.includes(+l)) rest += m[l]; f[i] = {}; for (const l in m) { const op = q.includes(+l); let d; if (q.length === 2) d = op ? trouw / 2 : (1 - trouw) * m[l] / (rest || 1); else d = op ? trouw / 2 : (1 - trouw / 2) * m[l] / (rest || 1); f[i][l] = d / m[l]; } });
  for (let j = 0; j < D.J; j++) { let p = F[j]; for (let i = 0; i < 4; i++) if (f[i]) p *= f[i][D.jd[j * 4 + i]]; F[j] = p; t += p; }
  for (let j = 0; j < D.J; j++) F[j] /= t || 1; return F;
}
/** hoe groot is het gevaar van elke combinatie, als de agenten alleen de open kaarten kennen? (dit weet iedereen) */
function dreiging(D, S, zicht, n = 8) {
  const dreig = new Float64Array(D.J), pa = new Float64Array(D.J), A = opstellingen(D, S.agentVoor, AG, []);
  for (let t = 0; t < n; t++) { const G = verdenk(D, zicht); for (let j = 0; j < D.J; j++) G[j] *= .5 + Math.random(); betaal(D, beste(D, G, A), pa); for (let j = 0; j < D.J; j++) dreig[j] += pa[j] / n; }
  const w = Object.keys(zicht).length ? P.dreig : 0; for (let j = 0; j < D.J; j++) dreig[j] = (1 - w) * D.Ub[j] + w * dreig[j]; return dreig;
}
/** de agenten denken na over de criminelen: welk plan past bij de kaarten, en wie zou er nu nog van afwijken? */
function doorzie(D, S, zicht, duo = []) {
  const open = {}; for (const k in zicht) open[k] = [S.open[k]];
  const U = dreiging(D, S, open), { J, mul, ns, ops } = D, m = ops.map((o) => o.map(() => .02)); let F = new Float64Array(J), t = 0;
  for (let j = 0; j < J; j++) for (let i = 0; i < 4; i++) m[i][Math.floor(j / mul[i]) % ns[i]] += D.sig[j];
  for (let j = 0; j < J; j++) { let p = D.sig[j] + .02 / J; for (let i = 0; i < 4 && p; i++) { const q = zicht[C[i]]; if (!q) continue; const x = Math.floor(j / mul[i]) % ns[i], l = ops[i][x]; if (q.length === 2) { const a = ops[i].indexOf(q[0] === l ? q[1] : q[0]); p *= q.includes(l) ? m[i][a] / (1.1 - m[i][x]) : 0; } else p *= l === q[0] ? 1 : m[i][ops[i].indexOf(q[0])] / (1.1 - m[i][x]); } F[j] = p; t += p; }
  for (let j = 0; j < J; j++) F[j] /= t || 1;
  const G = F;
  for (let i = 0; i < 4; i++) {
    const stug = duo.includes(C[i]) ? (1 + P.stug) / 2 : P.stug, n = ns[i]; // van een speler met twee criminelen ligt er één al vast
    const  M = mul[i], ev = Array.from({ length: n }, () => new Float64Array(n)), som = new Float64Array(n), q = zicht[C[i]];
    for (let j = 0; j < J; j++) { if (G[j] < 1e-9) continue; const x = Math.floor(j / M) % n, b = j - x * M; som[x] += G[j]; for (let y = 0; y < n; y++) ev[x][y] += G[j] * U[b + y * M]; }
    const T = ev.map((e, x) => { if (!som[x]) return null; const niet = q ? (q.length === 2 ? (q[0] === ops[i][x] ? q[1] : q[0]) : q[0] !== ops[i][x] ? q[0] : -1) : -1, v = Array.from(e, (z, y) => z / som[x] + (y === x ? .25 : 0)), top = Math.max(...v), r = v.map((z, y) => (ops[i][y] === niet ? 0 : Math.exp((z - top) / P.raad))), s = r.reduce((a, z) => a + z, 0); return r.map((z, y) => (1 - stug) * z / s + (y === x ? stug : 0)); });
    const N = new Float64Array(J); for (let j = 0; j < J; j++) { if (F[j] < 1e-10) continue; const x = Math.floor(j / M) % n, b = j - x * M; if (!T[x]) { N[j] += F[j]; continue; } for (let y = 0; y < n; y++) N[b + y * M] += F[j] * T[x][y]; } F = N;
  }
  return F;
}
const plannen = (w) => { const o = {}; for (const p of Object.values(w.plan)) if (p) o[p.c] = p.l; return o; };

export async function bot(b, kamer) {
  const S = kamer.S, p = b.plek, w = b.weet;
  if (S.fase === 'bureau') {
    const bank = C.every((k) => AFST[S.pos[k]][BANK] <= STAPPEN), o = {};
    p.a.forEach((n, i) => { o[n] = p.a.length === 4 ? (i < (bank ? 1 : 2) ? 12 : 13) : bank ? (n === 1 ? 12 : 13) : n % 2 ? 12 : 13; }); return b.bureau(o);
  }
  if (S.fase === 'bel') {
    const D = evenwicht(kamer), F = geloof(D, { plan: plannen(w), los: 0 }); let s = 0; for (const x of F) s += x;
    const j = s > 0 ? trek(F) : trek(D.sig), d = {}, niet = {};
    for (const k of p.c) { const i = C.indexOf(k); d[k] = D.jd[j * 4 + i]; }
    // een goede niet-kaart is geloofwaardig: een plek waar je best heen had kunnen gaan
    for (const k of p.c) { const i = C.indexOf(k), m = {}; for (let q = 0; q < D.J; q++) { const l = D.jd[q * 4 + i]; m[l] = (m[l] || 0) + D.sig[q]; } const o = D.ops[i].filter((l) => l !== d[k]); niet[k] = o[trek(o.map((l) => (m[l] || 0) + .04))]; }
    const c = p.c.length > 1 ? (Math.random() < .5 ? [...p.c] : [...p.c].reverse()) : [null, p.c[0]];
    return b.bel({ vast: c[0] ? { c: c[0], l: d[c[0]] } : null, plan: { c: c[1], l: d[c[1]] }, niet, naar: kies1(S.naar) });
  }
  if (S.fase === 'tap') {
    const ander = S.as.filter((q) => q.id !== b.id); if (ander.some((q) => !q.bot && S.wacht.includes(q.id))) return;
    const vrij = C.filter((k) => !S.taps[k]).sort(() => Math.random() - .5); return b.tap(vrij.slice(0, S.as.length === 1 ? 2 : 1));
  }
  if (S.fase === 'kies') {
    const D = evenwicht(kamer), eigen = w.plan[b.id], pl = plannen(w); if (w.vast) pl[w.vast.c] = w.vast.l;
    // wie getapt is, wijkt vaker af; en wat zouden de agenten doen met de kaarten die zij te zien krijgen?
    const F = geloof(D, { plan: pl, niet: w.niet, los: Object.keys(S.open).length ? .12 : .05 }), i = C.indexOf(eigen.c), ev = {};
    const zicht = {}; for (const k of C) if (S.open[k] != null) zicht[k] = w.kaart[k] || [S.open[k]];
    const Us = dreiging(D, S, zicht), U = (j) => Us[j];
    for (const l of D.ops[i]) if (l !== w.niet[eigen.c]) ev[l] = l === eigen.l ? .25 : 0;
    for (let j = 0; j < D.J; j++) if (F[j] > 1e-7 && D.jd[j * 4 + i] === eigen.l && (!w.vast || D.jd[j * 4 + C.indexOf(w.vast.c)] === w.vast.l)) { const b0 = j - D.ops[i].indexOf(eigen.l) * D.mul[i]; D.ops[i].forEach((l, x) => { if (l in ev) ev[l] += F[j] * U(b0 + x * D.mul[i]); }); }
    const ls = Object.keys(ev).map(Number), top = Math.max(...ls.map((l) => ev[l])), l = ls[trek(ls.map((l) => Math.exp((ev[l] - top) / P.zacht)))]; return b.kies({ [eigen.c]: { l, p: l === eigen.l } });
  }
  if (S.fase === 'overleg') return b.klaar();
  if (S.fase === 'agent') {
    const st = S.stap; if (!st.kijk) return b.kijk(kies1(st.open)); if (w.tap[st.kijk] == null) return;
    const D = evenwicht(kamer), zicht = {}; for (const k of C) if (S.open[k] != null) zicht[k] = w.tap[k] != null ? [S.open[k], w.tap[k]] : [S.open[k]]; const F = doorzie(D, S, zicht, S.cs.filter((q) => q.c.length > 1).flatMap((q) => q.c)); for (let j = 0; j < D.J; j++) F[j] *= .8 + .4 * Math.random();
    const al = S.bewogen || [], los = AG.filter((n) => !al.includes(n)), A = opstellingen(D, S.agent, los, al), a = beste(D, F, A), g = winst(D, F);
    const ns = st.vrij.length === st.aantal ? st.vrij : [...st.vrij].sort((x, y) => (a.m[x] >= 0 ? g[a.m[x]][1] : 0) - (a.m[y] >= 0 ? g[a.m[y]][1] : 0)).slice(0, st.aantal), m = {};
    for (const n of ns) { let l = a.m[n]; if (l < 0) { const o = bereikA(S.agent[n]), sc = (x) => { let t = Math.random() * .5; for (let q = 0; q < NL; q++) if (!S.dicht.includes(q)) t += D.waarde(q) * .5 ** AFST[x][q]; return t; }; l = o.map((x) => [sc(x), x]).sort((x, y) => y[0] - x[0])[0][1]; } m[n] = l; }
    return b.beweeg(m);
  }
  if (S.fase === 'pak') for (const q of S.pakken.filter((x) => x.id === b.id)) await b.pak(q.l, [...q.g].sort(() => Math.random() - .5).slice(0, q.n));
}
