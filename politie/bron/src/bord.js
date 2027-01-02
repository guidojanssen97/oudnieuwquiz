import { useState, useRef, useEffect, useLayoutEffect } from 'preact/hooks';
import { memo } from './memo.js'; import { Verkeer, RUIM } from './stadsleven.js';
import { html, pionG, RAND, KLEUR, Ico, icoG } from './plaatje.js';
import { LOC, NL, WEG, C, AG, FICHE, MINIMUM, AFST } from './spel.js';
const BOCHT = [[238, 50], [98, 70], [412, 76], [224, 98], [436, 110], [98, 276], [452, 182], [462, 214], [194, 284], [336, 232], [24, 112], [566, 212], [334, 116], [308, 296], [122, 202], [384, 106], [442, 236], [70, 214], [186, 212], [358, 186]];
const B = 554, H = 324, ruit = (x, y, r = 1) => `M${x - 37 * r} ${y}L${x} ${y - 21.400 * r}L${x + 37 * r} ${y}L${x} ${y + 21.400 * r}Z`;
/** kortste route over de wegen, als lijst van plekken */
export function route(a, b) { if (a == null || b == null || AFST[a][b] > 20) return []; const r = [a]; while (r.at(-1) !== b) { const u = r.at(-1); r.push(LOC.findIndex((_, i) => AFST[u][i] === 1 && AFST[i][b] === AFST[u][b] - 1)); } return r; }
function pad(a, b) {
  const via = route(a, b); if (via.length < 2) return '';
  let d = `M${LOC[a].xy}`; for (let i = 1; i < via.length; i++) { const e = WEG.findIndex(([p, q]) => (p === via[i - 1] && q === via[i]) || (q === via[i - 1] && p === via[i])); d += `Q${BOCHT[e]} ${LOC[via[i]].xy}`; } return d;
}
const mensP = '<circle cx="12" cy="7" r="5"/><path d="M2.500 23c0-6.500 4-9.500 9.500-9.500s9.500 3 9.500 9.500z"/>';
function Naambord({ l, k, fiche, dicht }) {
  const q = LOC[l], [x, y] = q.xy, t = RAND[q.p], ink = q.p === 4 ? '#3a2703' : '#fff';
  if (q.p === 0) return html`<g transform=${`translate(${x} ${y + 13}) scale(${k})`}><rect x="-32" y=".5" width="64" height=${k > 1.1 ? 12 : 17} rx="3.500" fill=${t} stroke="#fff" stroke-width="1.100"/><text class="kop" y="8.900" text-anchor="middle" font-size="8.200" fill="#fff">POLITIEBUREAU</text>${k > 1.1 ? null : html`<text y="14.400" text-anchor="middle" font-size="3.700" font-weight="600" fill="#fff">Criminelen: doorlopen, niet stoppen</text>`}</g>`;
  const sk = q.p === 3 ? [q.s[0], q.s[0]] : q.s, x0 = -28 + q.p * 4.600 + 2;
  return html`<g transform=${`translate(${x} ${y + 13}) scale(${k})`} opacity=${dicht ? .82 : 1}>
    <rect x="-32" y=".5" width="64" height="17" rx="3.500" fill=${dicht ? '#6d7686' : t} stroke="#fff" stroke-width="1.100"/>
    <text class="kop" x="-28" y="8.800" font-size=${q.n.length > 8 ? 7.3 : 8.4} fill=${dicht ? '#fff' : ink}>${q.n.toUpperCase()}</text>
    ${Array.from({ length: q.p }, (_, i) => html`<g transform=${`translate(${-28 + i * 4.600} 10.500) scale(.208)`} fill=${dicht ? '#fff' : ink} dangerouslySetInnerHTML=${{ __html: mensP }}/>`)}
    ${q.p === 4 ? html`<text x=${x0} y="14.800" font-size="4.200" font-weight="600" fill=${dicht ? '#fff' : ink}>alle vier</text>` : sk.map((s, i) => html`<g transform=${`translate(${x0 + i * 6.900} 10.100)`}><rect width="6" height="6" rx="1.200" fill="#22304a"/><g transform="translate(.6 .6) scale(.2)" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" dangerouslySetInnerHTML=${{ __html: icoG(s) }}/></g>`)}
    ${fiche ? html`<g transform="translate(22.500 9)"><circle r="9.400" fill="#fff"/><circle r="8.500" fill=${t}/><circle r="7.100" fill="none" stroke=${ink} stroke-width=".7" stroke-dasharray="1.600 1.200"/><text class="kop" y="3.700" text-anchor="middle" font-size="10.500" fill=${ink}>${FICHE[q.p]}</text></g>`
    : html`<g transform="translate(22.500 9)"><circle r="8.800" fill="#ffcf3f" stroke="#fff" stroke-width="1.100"/><text class="kop" y="3.700" text-anchor="middle" font-size="10.500" fill="#3a2703">${MINIMUM[q.p]}</text></g>`}
  </g>`;
}


export const stil = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
/** een pion die echt over de weg naar zijn nieuwe plek loopt of rijdt */
function Loper({ k, l, x, y, pm, tempo, cls, tap, boei, cel }) {
  const g = useRef(), nu = useRef(null), raf = useRef(0);
  useLayoutEffect(() => {
    const e = g.current, zet = (a, b, s = 1, op = 0) => { nu.current = { ...nu.current, x: a, y: b }; e.style.transform = `translate(${a}px,${b - op}px) scale(${s})`; }, v = nu.current; cancelAnimationFrame(raf.current);
    if (!v || stil) { nu.current = { l }; zet(x, y); return; }
    const weg = v.l !== l, d = weg ? pad(v.l, l) : ''; let pd = null, L = 0; if (d) { pd = document.createElementNS(NS, 'path'); pd.setAttribute('d', d); L = pd.getTotalLength(); }
    const p0 = LOC[v.l]?.xy || [v.x, v.y], p1 = LOC[l].xy, o0 = [v.x - p0[0], v.y - p0[1]], o1 = [x - p1[0], y - p1[1]], sx = v.x, sy = v.y, duur = (weg ? Math.min(2600, 700 + L * 6.5) : 450) * tempo, t0 = performance.now(); nu.current.l = l;
    if (weg) e.classList.add('loopt');
    const stap = (t) => {
      const q = Math.min(1, Math.max(0, (t - t0) / duur)), f = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2;
      if (q >= 1) { zet(x, y); e.classList.remove('loopt'); return; }
      const bult = Math.min(1, Math.min(q, 1 - q) * 7);
      if (pd) { const p = pd.getPointAtLength(L * f); zet(p.x + o0[0] * (1 - f) ** 3 + o1[0] * f ** 3, p.y + o0[1] * (1 - f) ** 3 + o1[1] * f ** 3, 1 + .3 * bult, bult * (1.5 + 2.2 * Math.abs(Math.sin(L * f / 9)))); }
      else zet(sx + (x - sx) * f, sy + (y - sy) * f);
      raf.current = requestAnimationFrame(stap);
    };
    raf.current = requestAnimationFrame(stap); return () => { cancelAnimationFrame(raf.current); e.classList.remove('loopt'); };
  }, [x, y, l]);
  const mt = typeof k === 'string' ? 1.14 : 1; // boeven iets groter dan de ronde penningen
  return html`<g ref=${g} class=${'wie ' + (typeof k === 'string' ? 'crim ' : 'agent ') + (cls || '')}>
    <circle class="gloed" r=${pm * .72} fill=${typeof k === 'string' ? KLEUR[k] : '#2f7bff'}/><ellipse cy=${pm * .46} rx=${pm * .44} ry=${pm * .17} fill="#0d1830" opacity=".34"/>
    <svg x=${-pm * mt / 2} y=${-pm * mt / 2 - (mt - 1) * pm / 2} width=${pm * mt} height=${pm * mt} viewBox="0 0 24 24">${pionG(k)}</svg>
    ${tap ? html`<g class="tapje" transform=${`translate(${pm * .42} ${-pm * .42})`}><circle class="tapgolf" r=${pm * .26} fill="none" stroke="#1f57c3" stroke-width="1"/><circle r=${pm * .27} fill="#1f57c3" stroke="#fff" stroke-width="1"/><g transform=${`scale(${pm * .0165}) translate(-12 -12)`} fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" dangerouslySetInnerHTML=${{ __html: icoG('oor') }}/></g>` : null}
    ${cel ? html`<g class="tralies" style=${`animation-delay:${1.5 * tempo}s`}><rect x=${-pm * .66} y=${-pm * .74} width=${pm * 1.32} height=${pm * 1.36} rx="2" fill="#14203a" fill-opacity=".28" stroke="#14203a" stroke-width="2"/>${[-.44, -.15, .15, .44].map((q) => html`<path d=${`M${pm * q} ${-pm * .74}v${pm * 1.36}`} stroke="#14203a" stroke-width="2.700"/><path d=${`M${pm * q - .3} ${-pm * .7}v${pm * 1.28}`} stroke="#c3cede" stroke-width="1"/>`)}</g>` : boei ? html`<g class="boei" transform=${`translate(0 ${pm * .1})`}><rect x=${-pm * .62} y=${-pm * .2} width=${pm * 1.24} height=${pm * .4} rx="1.500" fill="#c23a2c" stroke="#fff" stroke-width=".9"/><text class="kop" y=${pm * .12} text-anchor="middle" font-size=${pm * .33} fill="#fff">OPGEPAKT</text></g>` : null}</g>`;
}
/** klein teken boven een plek: een plan, een opengelegde kaart of een niet-kaart */
function Merk({ m, x, y, k }) {
  const [c, soort] = m, kl = KLEUR[c];
  return html`<g transform=${`translate(${x} ${y}) scale(${k})`}><g class="merk">${soort === 'open'
    ? html`<path d="M-10 -9.500h20a3 3 0 0 1 3 3v11a3 3 0 0 1 -3 3h-7l-3 4.500l-3 -4.500h-7a3 3 0 0 1 -3 -3v-11a3 3 0 0 1 3 -3z" fill="#fff" stroke=${kl} stroke-width="1.700"/><circle cx="-5" cy="-1" r="5.200" fill=${kl}/><text class="kop" x="-5" y="1.900" text-anchor="middle" font-size="8" fill="#fff">${c}</text><text class="kop" x="6" y="3.300" text-anchor="middle" font-size="12.500" fill="#22304a">?</text>`
    : soort === 'niet' ? html`<circle r="8" fill="#fff" stroke="#8b93a1" stroke-width="1.500"/><text class="kop" y="3.800" text-anchor="middle" font-size="10.500" fill="#6d7686">${c}</text><path d="M-5.600 5.600L5.600 -5.600" stroke="#c23a2c" stroke-width="2.200" stroke-linecap="round"/>`
    : html`<path d="M0 12.500L-4 7h8z" fill=${kl}/><circle r="9" fill="#fff" stroke=${kl} stroke-width="2" stroke-dasharray=${soort === 'vast' ? 'none' : '3.200 2'}/><text class="kop" y="4.300" text-anchor="middle" font-size="12" fill=${kl}>${c}</text>`}</g></g>`;
}
function Munten({ van, naar, n, k }) { return Array.from({ length: n }, (_, i) => html`<g key=${i} class="munt-vlucht" style=${`--x0:${van[0] + (i % 3 - 1) * 9}px;--y0:${van[1] - 6 * (i % 2)}px;--xm:${(van[0] * .7 + naar[0] * .3) + (i % 2 ? 26 : -18)}px;--ym:${Math.min(van[1], naar[1]) * .6 + van[1] * .4 - 46 - i * 5}px;--x1:${naar[0]}px;--y1:${naar[1]}px;animation-delay:${i * 85}ms`}><g transform=${`scale(${k})`}><circle r="6" fill="#f2b01e" stroke="#fff" stroke-width="1.200"/><circle r="3.900" fill="none" stroke="#a87405" stroke-width=".9"/></g></g>`); }
const Laag = memo(({ q }) => html`<img class="ruim" src="img/ruim.webp" alt="" draggable=${false} style=${`left:${RUIM.x / B * 100}%;top:${RUIM.y / H * 100}%;width:${RUIM.w / B * 100}%;height:${RUIM.h / H * 100}%`}/><img class="ruim" src="img/ruim.webp" alt="" draggable=${false} style=${`left:${(RUIM.x + RUIM.w - .5) / B * 100}%;top:${RUIM.y / H * 100}%;width:${RUIM.w / B * 100}%;height:${RUIM.h / H * 100}%;transform:scaleX(-1)`}/><img class="midden" src="img/bord.webp" alt="" draggable=${false}/><${Verkeer} q=${q}/>`, (a, b) => a.q === b.q);

const VAK = { x0: -4, x1: 556, y0: 12, y1: 317 };
/** rand: wat links, rechts, boven en onder bedekt is door de rest van het scherm; draai: het spel staat een kwartslag gedraaid */
export function Bord({ pos, agent, dicht, fiche, sporen, kies, licht, lichtKleur, opPlek, focus, rand, draai, merken, bel, taps, film, tempo = 1, potPunt }) {
  const doos = useRef(), [d, setD] = useState({ w: 0, h: 0 }), [v, setV] = useState(null), [glij, setGlij] = useState(false), vr = useRef(null), pt = useRef(new Map()), bew = useRef(0);
  useLayoutEffect(() => { const e = doos.current, f = () => setD({ w: e.clientWidth, h: e.clientHeight }); f(); const o = new ResizeObserver(f); o.observe(e); return () => o.disconnect(); }, []);
  const rd = rand || { l: 0, r: 0, t: 0, b: 0 }, fw = Math.max(80, d.w - rd.l - rd.r), fh = Math.max(80, d.h - rd.t - rd.b), mx = rd.l + fw / 2, my = rd.t + fh / 2, smin = Math.max(d.w / RUIM.totaal, d.h / RUIM.h) * 1.02 || 1;
  const pas = (x0, x1, y0, y1, max = 99) => ({ s: Math.min(fw / (x1 - x0), fh / (y1 - y0), max), x: (x0 + x1) / 2, y: (y0 + y1) / 2 }), heelV = pas(VAK.x0, VAK.x1, VAK.y0, VAK.y1), heel = Math.max(smin, heelV.s);
  const begrens = (q) => { const s = Math.min(Math.max(q.s, heel), heel * 4.5), kl = (c, m, W, a, w) => Math.min(Math.max(c, a + m / s), a + w - (W - m) / s);
    // niet verder slepen dan het speelbord: het vrije deel van het scherm blijft gevuld met bord
    const vak = (c, f, a, b) => (f / s >= b - a ? (a + b) / 2 : Math.min(Math.max(c, a + f / 2 / s), b - f / 2 / s));
    return { s, x: kl(vak(q.x, fw, VAK.x0 - 4, VAK.x1 + 4), mx, d.w, RUIM.x, RUIM.totaal), y: kl(vak(q.y, fh, VAK.y0 - 8, VAK.y1 + 6), my, d.h, RUIM.y, RUIM.h) }; };
  const nu = begrens(v || heelV); vr.current = nu;
  const zet = (q) => { setGlij(false); setV(begrens(q)); }, schuif = (q) => { setGlij(true); setV(q); };
  // de camera schuift vanzelf naar waar het gebeurt
  const fs = (focus || []).join();
  useEffect(() => { if (!d.w) return; if (!fs) return schuif(null); const xy = fs.split(',').map((l) => LOC[l].xy), X = xy.map((p) => p[0]), Y = xy.map((p) => p[1]), ruim = film ? 30 : 0; schuif(pas(Math.min(...X) - 42 - ruim, Math.max(...X) + 42 + ruim, Math.min(...Y) - 54 - ruim, Math.max(...Y) + 36 + ruim, heel * (film ? 2.1 : 1.75))); }, [fs, d.w, d.h, rd.l, rd.r, rd.t, rd.b, !!film]);
  // bij een gedraaid spel lopen de vingers van het scherm een kwartslag anders dan het bord
  const punt = (e) => (draai ? [e.clientY, -e.clientX] : [e.clientX, e.clientY]);
  const neer = (e) => { pt.current.set(e.pointerId, punt(e)); if (pt.current.size === 1) bew.current = 0; };
  const sleep = (e) => {
    const m = pt.current; if (!m.has(e.pointerId)) return; const o = m.get(e.pointerId), n = punt(e), q = vr.current;
    if (m.size === 1) { const dx = n[0] - o[0], dy = n[1] - o[1]; bew.current += Math.abs(dx) + Math.abs(dy); if (bew.current > 9) { try { doos.current.setPointerCapture(e.pointerId); } catch {} zet({ s: q.s, x: q.x - dx / q.s, y: q.y - dy / q.s }); } }
    else { const a = [...m.entries()].find(([i]) => i !== e.pointerId)[1], l0 = Math.hypot(o[0] - a[0], o[1] - a[1]), l1 = Math.hypot(n[0] - a[0], n[1] - a[1]); bew.current += 20; zet({ s: q.s * l1 / (l0 || 1), x: q.x - (n[0] - o[0]) / 2 / q.s, y: q.y - (n[1] - o[1]) / 2 / q.s }); }
    m.set(e.pointerId, n);
  };
  const op = (e) => pt.current.delete(e.pointerId), tik = (f) => (e) => { e.stopPropagation(); if (bew.current <= 9) f(); };
  const zetR = useRef(); zetR.current = zet;
  useEffect(() => { const e = doos.current, f = (x) => { x.preventDefault(); const q = vr.current; zetR.current({ ...q, s: q.s * (x.deltaY < 0 ? 1.15 : 1 / 1.15) }); }; e.addEventListener('wheel', f, { passive: false }); return () => e.removeEventListener('wheel', f); }, []);
  const basis = Math.max(1, Math.round(heel * 1.25 * 4) / 4), pm = Math.min(Math.max(13, 25 / nu.s), 23), nk = Math.min(1.4, Math.max(1, 1.25 / nu.s));
  const plek = {}; // waar staat elke pion: criminelen langs de linkerrand van het plein, agenten rechts
  LOC.forEach((q, l) => { [[C.filter((k) => pos[k] === l), -1], [AG.filter((n) => agent[n] === l), 1]].forEach(([w, kant]) => w.forEach((k, i) => { const st = Math.min(pm * .92, 31 / Math.max(1, w.length - 1)), t = (i - (w.length - 1) / 2) * st; plek[k] = [q.xy[0] + kant * (19 + t * .87), q.xy[1] + 5 - (pm - 12.500) * .55 - t * .5]; })); });
  const st = { width: B * basis + 'px', height: H * basis + 'px', transform: `translate(${mx - nu.x * nu.s}px,${my - nu.y * nu.s}px) scale(${nu.s / basis})` };
  const actief = kies?.set, pot = potPunt && [(potPunt[0] - mx) / nu.s + nu.x, (potPunt[1] - my) / nu.s + nu.y], perPlek = {}; for (const m of merken || []) (perPlek[m[2]] ||= []).push(m);
  const ov = film?.soort === 'overval' ? film.o : null, pak = film?.gepakt || [], b0 = bel && plek[bel.van], b1 = bel && plek[bel.naar], boog = b0 && b1 && `M${b0}Q${(b0[0] + b1[0]) / 2} ${Math.min(b0[1], b1[1]) - 30 - Math.hypot(b0[0] - b1[0], b0[1] - b1[1]) * .18} ${b1}`;
  return html`<div class="bord" ref=${doos} onPointerDown=${neer} onPointerMove=${sleep} onPointerUp=${op} onPointerCancel=${op} onPointerLeave=${op}>
    <div class=${'bordin' + (glij ? ' glij' : '')} style=${st}>
      <${Laag} q=${Math.min(3.200, basis * Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1))}/><div class="schemer"/>
      <svg viewBox="0 0 ${B} ${H}">
        ${actief || ov ? html`<defs><mask id="licht"><rect x="-420" y="-320" width="1800" height="960" fill="#fff"/>${(actief || [ov.l]).map((l) => html`<ellipse cx=${LOC[l].xy[0]} cy=${LOC[l].xy[1] - 9} rx="49" ry="44" fill="#000"/>`)}</mask></defs><rect class="nacht" x="-420" y="-320" width="1800" height="960" fill="#0d1830" mask="url(#licht)" pointer-events="none"/>` : null}
        ${(licht || []).map((l) => html`<path key=${'li' + l} d=${ruit(...LOC[l].xy)} fill=${lichtKleur} fill-opacity=".34" stroke=${lichtKleur} stroke-width="2.600" stroke-linejoin="round"/>`)}
        ${(sporen || []).map(([a, b, kl, c]) => a !== b && html`<g key=${'s' + c}><path class="spoorwit" pathLength="1" d=${pad(a, b)} fill="none" stroke="#fff" stroke-width="5.500" stroke-linecap="round" opacity=".9"/><path class="spoor" d=${pad(a, b)} fill="none" stroke=${kl} stroke-width="3.400" stroke-linecap="round" stroke-dasharray="7 5"/></g>`)}
        ${LOC.map((q, l) => { const mag = actief?.includes(l), gk = kies?.gekozen?.get(l); return html`<g key=${'p' + l} class=${'plek' + (mag ? ' mag' : '') + (actief && !mag ? ' niet' : '')}>
          ${mag ? html`<path class="puls golf" d=${ruit(...q.xy, 1.02)} fill="none" stroke="#fff" stroke-width="2.500"/><path class=${gk ? 'gekozen' : 'puls'} d=${ruit(...q.xy, 1.02)} fill=${gk || '#fff'} fill-opacity=${gk ? .34 : .16} stroke=${gk || '#fff'} stroke-width=${gk ? 4.800 : 3.200} stroke-linejoin="round"/>` : null}
          ${ov?.l === l ? html`<path class=${ov.ag.length ? 'sirene' : 'goudgloed'} d=${ruit(...q.xy, 1.06)} fill="none" stroke-width="5" stroke-linejoin="round"/>` : null}
          <${Naambord} l=${l} k=${nk} fiche=${fiche?.[l]} dicht=${dicht.includes(l)}/>
          ${dicht.includes(l) ? html`<g transform=${`translate(${q.xy[0]} ${q.xy[1] - 24}) scale(${nk})`}><g class="dichtbord"><rect x="-17" y="-7" width="34" height="14" rx="3" fill="#c23a2c" stroke="#fff" stroke-width="1.400"/><text class="kop" y="4" text-anchor="middle" font-size="11" fill="#fff">DICHT</text></g></g>` : null}
        </g>`; })}
        ${Object.entries(perPlek).flatMap(([l, ms]) => ms.map((m, i) => html`<${Merk} key=${'m' + m.join()} m=${m} k=${nk * 1.050} x=${LOC[l].xy[0] + (i - (ms.length - 1) / 2) * 24 * nk} y=${LOC[l].xy[1] - 33 - 5 * nk}/>`))}
        ${boog ? html`<g key=${'bel' + bel.nr} class="belletje"><path class="bellijn" pathLength="1" d=${boog} fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path class="bellijn" pathLength="1" d=${boog} fill="none" stroke=${KLEUR[bel.van]} stroke-width="2.600" stroke-linecap="round"/><g transform=${`translate(${b1[0]} ${b1[1]})`}><circle class="belgolf" r=${pm * .6} fill="none" stroke=${KLEUR[bel.naar]} stroke-width="2"/><circle class="belgolf twee" r=${pm * .6} fill="none" stroke=${KLEUR[bel.naar]} stroke-width="2"/></g></g>` : null}
        ${[...C, ...AG].sort((a, b) => pak.includes(a) - pak.includes(b)).map((k) => plek[k] && html`<${Loper} key=${'w' + k} k=${k} l=${typeof k === 'string' ? pos[k] : agent[k]} x=${plek[k][0]} y=${plek[k][1]} pm=${pm} tempo=${tempo} tap=${!!taps?.[k]} boei=${pak.includes(k)} cel=${film?.soort === 'bureau' && pak.includes(k)} cls=${pak.includes(k) ? 'gepakt' : ''}/>`)}
        ${ov ? html`<g key=${'ov' + ov.l} transform=${`translate(${LOC[ov.l].xy[0]} ${LOC[ov.l].xy[1] - 58}) scale(${Math.min(1.25, 1.7 / nu.s)})`}><g class="stempel"><rect x="-54" y="-13" width="108" height="26" rx="6" fill=${ov.buit ? '#0c7a68' : '#c23a2c'} stroke="#fff" stroke-width="2.200"/><text class="kop" y="5.500" text-anchor="middle" font-size="16" fill="#fff">${ov.buit ? `OVERVAL  +${ov.buit}` : 'BETRAPT!'}</text></g></g>${ov.buit && pot ? html`<${Munten} key=${'mu' + ov.l} van=${LOC[ov.l].xy} naar=${pot} n=${Math.min(10, 2 + ov.buit)} k=${1.35 / nu.s}/>` : null}` : null}
        ${film?.soort === 'bureau' && pot ? film.borg.map((c, i) => plek[c] && html`<${Munten} key=${'bo' + c} van=${pot} naar=${plek[c]} n=${1} k=${1.35 / nu.s}/>`) : null}
        ${LOC.map((q, l) => { const mag = actief?.includes(l); return html`<rect key=${'t' + l} class=${mag ? 'tik mag' : 'tik'} x=${q.xy[0] - 37} y=${q.xy[1] - 44} width="74" height=${76} fill="transparent" role="button" tabindex=${mag ? 0 : -1} aria-label=${q.n + (mag ? ', kies deze plek' : '')} onClick=${tik(() => (mag ? kies.op(l) : opPlek?.(l)))} onKeyDown=${(e) => (e.key === 'Enter' || e.key === ' ') && mag && (e.preventDefault(), kies.op(l))}/>`; })}
      </svg>
    </div>
    ${nu.s > heel * 1.04 ? html`<button class="heel" style=${`left:${rd.l + 6}px`} onClick=${() => schuif(null)} aria-label="Hele bord"><${Ico} n="heel" z="18"/>Hele bord</button>` : null}
  </div>`;
}
export { KLEUR };
