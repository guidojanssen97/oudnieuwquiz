import { useState, useRef, useEffect, useLayoutEffect } from 'preact/hooks';
import { html, pionG, RAND, KLEUR, Ico, icoG } from './plaatje.js';
import { LOC, NL, WEG, C, AG, FICHE, MINIMUM, AFST } from './spel.js';
const BOCHT = [[238, 50], [98, 70], [412, 76], [224, 98], [436, 110], [98, 276], [452, 182], [462, 214], [194, 284], [336, 232], [24, 112], [566, 212], [334, 116], [308, 296], [122, 202], [384, 106], [442, 236], [70, 214], [186, 212], [358, 186]];
const B = 554, H = 324, ruit = (x, y, r = 1) => `M${x - 37 * r} ${y}L${x} ${y - 21.400 * r}L${x + 37 * r} ${y}L${x} ${y + 21.400 * r}Z`;
function pad(a, b) { // route over de wegen, hoogstens 2 stappen
  if (a === b || a == null) return ''; let via = [a, b];
  if (AFST[a][b] === 2) { const m = LOC.findIndex((_, i) => AFST[a][i] === 1 && AFST[i][b] === 1); via = [a, m, b]; } else if (AFST[a][b] > 2) return '';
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

/** kies: {set, gekozen: Map plek->kleur, op}; licht: plekken die alleen oplichten */
export function Bord({ pos, agent, dicht, fiche, sporen, kies, licht, lichtKleur, opPlek, focus, schud }) {
  const doos = useRef(), [d, setD] = useState({ w: 0, h: 0 }), [v, setV] = useState(null), vr = useRef(null), pt = useRef(new Map()), bew = useRef(0), hand = useRef(false);
  useLayoutEffect(() => { const e = doos.current, f = () => setD({ w: e.clientWidth, h: e.clientHeight }); f(); const o = new ResizeObserver(f); o.observe(e); return () => o.disconnect(); }, []);
  const heel = Math.min(d.w / B, d.h / H) || 1, vol = Math.max(d.w / B, d.h / H) || 1, klein = d.w < 700;
  const begrens = (q) => { const s = Math.min(Math.max(q.s, heel), heel * 5), hw = d.w / 2 / s, hh = d.h / 2 / s; return { s, x: hw * 2 >= B ? B / 2 : Math.min(Math.max(q.x, hw), B - hw), y: hh * 2 >= H ? H / 2 : Math.min(Math.max(q.y, hh), H - hh) }; };
  const nu = begrens(v || { s: klein ? vol : heel, x: B / 2, y: H / 2 }); vr.current = nu;
  const zet = (q) => { hand.current = true; setV(begrens(q)); };
  // op een klein scherm schuift het bord vanzelf naar waar je moet kiezen
  const fs = (focus || []).join();
  useEffect(() => { if (!klein || !d.w) return; if (!fs) { setV(null); return; } const xy = fs.split(',').map((l) => LOC[l].xy), x0 = Math.min(...xy.map((p) => p[0])) - 44, x1 = Math.max(...xy.map((p) => p[0])) + 44, y0 = Math.min(...xy.map((p) => p[1])) - 52, y1 = Math.max(...xy.map((p) => p[1])) + 38; setV(begrens({ s: Math.min(d.w / (x1 - x0), d.h / (y1 - y0), vol * 1.6), x: (x0 + x1) / 2, y: (y0 + y1) / 2 })); }, [fs, d.w, d.h]);
  const neer = (e) => { pt.current.set(e.pointerId, [e.clientX, e.clientY]); if (pt.current.size === 1) bew.current = 0; };
  const sleep = (e) => {
    const m = pt.current; if (!m.has(e.pointerId)) return; const o = m.get(e.pointerId), n = [e.clientX, e.clientY], q = vr.current;
    if (m.size === 1) { const dx = n[0] - o[0], dy = n[1] - o[1]; bew.current += Math.abs(dx) + Math.abs(dy); if (bew.current > 7) { try { doos.current.setPointerCapture(e.pointerId); } catch {} zet({ s: q.s, x: q.x - dx / q.s, y: q.y - dy / q.s }); } }
    else { const a = [...m.entries()].find(([i]) => i !== e.pointerId)[1], l0 = Math.hypot(o[0] - a[0], o[1] - a[1]), l1 = Math.hypot(n[0] - a[0], n[1] - a[1]); bew.current += 20; zet({ s: q.s * l1 / (l0 || 1), x: q.x - (n[0] - o[0]) / 2 / q.s, y: q.y - (n[1] - o[1]) / 2 / q.s }); }
    m.set(e.pointerId, n);
  };
  const op = (e) => pt.current.delete(e.pointerId), tik = (f) => (e) => { e.stopPropagation(); if (bew.current <= 7) f(); };
  useEffect(() => { const e = doos.current, f = (x) => { x.preventDefault(); const q = vr.current; zet({ ...q, s: q.s * (x.deltaY < 0 ? 1.15 : 1 / 1.15) }); }; e.addEventListener('wheel', f, { passive: false }); return () => e.removeEventListener('wheel', f); }, [d.w, d.h]);
  const pm = Math.min(Math.max(12.500, 23 / nu.s), 21), nk = Math.min(1.35, Math.max(1, 1.15 / nu.s));
  const plek = {}; // waar staat elke pion: criminelen langs de linkerrand van het plein, agenten rechts
  LOC.forEach((q, l) => { [[C.filter((k) => pos[k] === l), -1], [AG.filter((n) => agent[n] === l), 1]].forEach(([w, kant]) => w.forEach((k, i) => { const st = Math.min(pm * .92, 31 / Math.max(1, w.length - 1)), t = (i - (w.length - 1) / 2) * st; plek[k] = [q.xy[0] + kant * (19 + t * .87), q.xy[1] + 5 - (pm - 12.500) * .55 - t * .5]; })); });
  const st = { width: B * nu.s + 'px', height: H * nu.s + 'px', transform: `translate(${d.w / 2 - nu.x * nu.s}px,${d.h / 2 - nu.y * nu.s}px)` };
  const actief = kies?.set;
  return html`<div class=${'bord' + (schud ? ' schud' : '')} ref=${doos} onPointerDown=${neer} onPointerMove=${sleep} onPointerUp=${op} onPointerCancel=${op} onPointerLeave=${op}>
    <div class="bordin" style=${st}>
      <img src="img/bord.webp" alt="" draggable=${false}/>
      <svg viewBox="0 0 ${B} ${H}">
        ${actief ? html`<defs><mask id="licht"><rect width=${B} height=${H} fill="#fff"/>${actief.map((l) => html`<ellipse cx=${LOC[l].xy[0]} cy=${LOC[l].xy[1] - 9} rx="49" ry="44" fill="#000"/>`)}</mask></defs><rect width=${B} height=${H} fill="#0d1830" opacity=".42" mask="url(#licht)" pointer-events="none"/>` : null}
        ${(licht || []).map((l) => html`<path key=${'li' + l} d=${ruit(...LOC[l].xy)} fill=${lichtKleur} fill-opacity=".34" stroke=${lichtKleur} stroke-width="2.600" stroke-linejoin="round"/>`)}
        ${(sporen || []).map(([a, b, kl]) => html`<path d=${pad(a, b)} fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><path class="spoor" d=${pad(a, b)} fill="none" stroke=${kl} stroke-width="3" stroke-linecap="round" stroke-dasharray="7 5"/>`)}
        ${LOC.map((q, l) => { const mag = actief?.includes(l), gk = kies?.gekozen?.get(l); return html`<g key=${'p' + l} class=${'plek' + (mag ? ' mag' : '') + (actief && !mag ? ' niet' : '')}>
          ${mag ? html`<path class=${gk ? 'gekozen' : 'puls'} d=${ruit(...q.xy, 1.02)} fill=${gk || '#fff'} fill-opacity=${gk ? .3 : .1} stroke=${gk || '#fff'} stroke-width=${gk ? 4.500 : 3} stroke-linejoin="round"/>` : null}
          <${Naambord} l=${l} k=${nk} fiche=${fiche?.[l]} dicht=${dicht.includes(l)}/>
          ${dicht.includes(l) ? html`<g transform=${`translate(${q.xy[0]} ${q.xy[1] - 24}) rotate(-8) scale(${nk})`}><rect x="-17" y="-7" width="34" height="14" rx="3" fill="#c23a2c" stroke="#fff" stroke-width="1.400"/><text class="kop" y="4" text-anchor="middle" font-size="11" fill="#fff">DICHT</text></g>` : null}
        </g>`; })}
        ${[...C, ...AG].map((k) => plek[k] && html`<g key=${'w' + k} class="wie" style=${`transform:translate(${plek[k][0]}px,${plek[k][1]}px)`}><ellipse cy=${pm * .44} rx=${pm * .42} ry=${pm * .16} fill="#0d1830" opacity=".3"/><svg x=${-pm / 2} y=${-pm / 2} width=${pm} height=${pm} viewBox="0 0 24 24">${pionG(k)}</svg></g>`)}
        ${LOC.map((q, l) => { const mag = actief?.includes(l); return html`<rect key=${'t' + l} class=${mag ? 'tik mag' : 'tik'} x=${q.xy[0] - 37} y=${q.xy[1] - 44} width="74" height=${76} fill="transparent" role="button" tabindex=${mag ? 0 : -1} aria-label=${q.n + (mag ? ', kies deze plek' : '')} onClick=${tik(() => (mag ? kies.op(l) : opPlek?.(l)))} onKeyDown=${(e) => (e.key === 'Enter' || e.key === ' ') && mag && (e.preventDefault(), kies.op(l))}/>`; })}
      </svg>
    </div>
    <div class="zoom"><button onClick=${() => zet({ ...nu, s: nu.s * 1.35 })} aria-label="Inzoomen"><${Ico} n="plus"/></button><button onClick=${() => zet({ ...nu, s: nu.s / 1.35 })} aria-label="Uitzoomen"><${Ico} n="min"/></button><button onClick=${() => setV({ s: heel, x: B / 2, y: H / 2 })} aria-label="Hele bord"><${Ico} n="heel"/></button></div>
  </div>`;
}
export { KLEUR };
