import { render } from 'preact'; import { useState, useEffect, useRef, useReducer } from 'preact/hooks';
import qrcode from 'qrcode-generator';
import { html, Ico, Pion, Schild, KLEUR, INKT, RAND } from './plaatje.js';
import { Bord } from './bord.js'; import { Uitleg, Kaart, Eis, plekUitleg } from './uitleg.js';
import { Kamer, nette } from './kamer.js'; import { nieuweCode, schoneCode } from './geheim.js';
import { LOC, NL, C, AG, AFST, BANK, STAPPEN, SKILL, DOEL, RONDES, FICHE, MINIMUM, bereikC, bereikA, ploegen, kan, plaatsen, mag } from './spel.js';
const qs = new URLSearchParams(location.search), mq = qs.get('mq'), servers = mq && /^ws:\/\/(localhost|127\.0\.0\.1):\d+$/.test(mq) ? [mq] : undefined;
const lees = (k) => { try { return localStorage.getItem(k); } catch { return null; } }, schrijf = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const opsom = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1]);
const N = (l) => LOC[l].n, meerv = (n, e, m) => `${n} ${n === 1 ? e : m}`;

// ---- geluid: een korte toon als je aan de beurt bent ----
let ac = null; const Geluid = { aan: lees('pc-geluid') !== 'uit', toon(f) { if (!this.aan) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); f.forEach(([hz, t, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(0, ac.currentTime + t); g.gain.linearRampToValueAtTime(.13, ac.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t + d); o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + d + .05); }); } catch {} } };
const DING = [[660, 0, .18], [880, .14, .3]], ONTHUL = [[392, 0, .16], [523, .15, .16], [659, .3, .35]];
addEventListener('pointerdown', () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }, { once: true });

// ---------------------------------------------------------------- beginscherm
function Begin({ op, fout, code0 }) {
  const [naam, setNaam] = useState(lees('pc-naam') || ''), [code, setCode] = useState(code0 || ''), [uitleg, setU] = useState(false), [m, setM] = useState(''), oud = Kamer.bewaard().filter((x) => x.lobby);
  const goed = nette(naam).length > 0, ga = (x) => { if (!goed) { setM('Vul eerst je naam in.'); document.getElementById('naam')?.focus(); return; } schrijf('pc-naam', nette(naam)); op({ naam: nette(naam), ...x }); };
  const mee = (e) => { e.preventDefault(); if (code.length !== 4) return setM('Een code heeft 4 tekens.'); ga({ code }); };
  return html`<main class="begin"><div class="beginkop"><h1>Politie <span>tegen</span> criminelen</h1><p>Beraam in stilte een overval, of luister mee en wees ze voor. Voor 3 tot en met 8 spelers, ieder op een eigen telefoon of laptop.</p></div>
    <div class="blok">
      <label for="naam">Je naam</label><input id="naam" value=${naam} maxlength="14" autocomplete="off" placeholder="Hoe heet je?" onInput=${(e) => { setNaam(e.target.value); setM(''); }}/>
      <form onSubmit=${mee}><label for="code">Code van een potje</label><div class="coderij"><input id="code" class="code" value=${code} maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck=${false} placeholder="ABCD" onInput=${(e) => { const c = schoneCode(e.target.value); e.target.value = c; setCode(c); setM(''); }}/><button class="knop">Meedoen</button></div></form>
      <div class="of"><span>of</span></div>
      <button class="knop goud breed" onClick=${() => ga({ maak: true })}>Nieuw potje maken</button>
      ${m || fout ? html`<p class="fout" role="alert">${m || fout}</p>` : null}
      ${oud.length ? html`<div class="oud">${oud.slice(0, 2).map((x) => html`<button class="knop licht breed" onClick=${() => op({ naam: x.naam, code: x.code })}>Terug naar potje ${x.code} als ${x.naam}</button>`)}</div>` : null}
      <button class="link" onClick=${() => setU(true)}>Hoe werkt het spel?</button>
    </div>${uitleg ? html`<${Venster} dicht=${() => setU(false)}><${Uitleg} dicht=${() => setU(false)}/><//>` : null}</main>`;
}
function Venster({ dicht, children, titel, smal }) {
  const r = useRef(); useEffect(() => { const f = (e) => e.key === 'Escape' && dicht?.(); addEventListener('keydown', f); r.current?.focus(); return () => removeEventListener('keydown', f); }, []);
  return html`<div class="sluier" onClick=${(e) => e.target === e.currentTarget && dicht?.()}><div class=${'venster' + (smal ? ' smal' : '')} role="dialog" aria-modal="true" aria-label=${titel || 'Venster'} tabindex="-1" ref=${r}>${titel ? html`<h2>${titel}</h2>` : null}${dicht ? html`<button class="kruis" aria-label="Sluiten" onClick=${dicht}><${Ico} n="sluit"/></button>` : null}${children}</div></div>`;
}

// ---------------------------------------------------------------- lobby
function adres(code) { const u = new URL(location.href); u.hash = code; return u.href; }
function Deel({ code }) {
  const [ok, setOk] = useState(false), u = adres(code), q = qrcode(0, 'M'); q.addData(u); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  const deel = async () => { try { if (navigator.share && matchMedia('(pointer:coarse)').matches) return await navigator.share({ title: 'Politie tegen criminelen', text: `Doe mee met code ${code}`, url: u }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(u); setOk(true); setTimeout(() => setOk(false), 2500); } catch { prompt('Kopieer deze link:', u); } };
  return html`<div class="deel"><div><span class="klein">Code</span><div class="grotecode" aria-label=${'Code ' + code.split('').join(' ')}>${code}</div><button class="knop licht" onClick=${deel}><${Ico} n=${ok ? 'vink' : 'deel'}/>${ok ? 'Link gekopieerd' : 'Link delen'}</button></div><svg class="qr" viewBox=${`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label="QR-code van de link"><rect x="-2" y="-2" width=${n + 4} height=${n + 4} fill="#fff"/><path d=${d} fill="#22304a"/></svg></div>`;
}
function Lobby({ k, weg }) {
  const l = k.lobby, ik = k.inLobby, host = k.host, zit = plaatsen(l.sp), nc = l.sp.filter((p) => p.kant === 'c').length, na = l.sp.length - nc, [uitleg, setU] = useState(false), baas = l.sp.find((p) => p.id === l.host);
  const waarom = mag(nc, na) ? '' : l.sp.length < 3 ? `Nog ${meerv(3 - l.sp.length, 'speler', 'spelers')} nodig. Je kunt ook een computerspeler toevoegen.` : nc < 2 ? 'Er zijn minstens 2 criminele spelers nodig.' : nc > 4 ? 'Hooguit 4 spelers kunnen crimineel zijn.' : na < 1 ? 'Er is minstens 1 agentspeler nodig.' : na > 4 ? 'Hooguit 4 spelers kunnen agent zijn.' : 'Met 3 of 4 agentspelers zijn er 4 criminele spelers nodig.';
  const kant = (w) => { const lijst = l.sp.filter((p) => p.kant === w), c = w === 'c', vol = lijst.length >= 4; return html`<section class=${'kantvak ' + (c ? 'rood' : 'blauw')}><h2>${c ? 'Criminelen' : 'Agenten'}</h2><p class="klein">${c ? '2 tot en met 4 spelers' : '1 tot en met 4 spelers'}</p>
    <ul>${lijst.map((p) => { const z = zit.find((x) => x.id === p.id), w2 = [...z.c, ...z.a]; return html`<li key=${p.id}><span class=${'stip ' + (k.isOnline(p.id) ? 'aan' : '')} title=${k.isOnline(p.id) ? 'verbonden' : 'even weg'}/><span class="nm">${p.naam}${p.id === k.ik.id ? html` <em>(jij)</em>` : p.id === l.host ? html` <em>(maker)</em>` : ''}</span><span class="pionnen">${w2.map((x) => html`<${Pion} wie=${x} z="24"/>`)}</span>
      ${host || p.id === k.ik.id ? html`<button class="ib" title="Naar de andere kant" aria-label=${p.naam + ' naar de andere kant'} onClick=${() => k.kant(p.id, c ? 'a' : 'c')}><${Ico} n="hussel" z="18"/></button>` : null}${host && p.id !== k.ik.id ? html`<button class="ib" title="Verwijderen" aria-label=${p.naam + ' verwijderen'} onClick=${() => k.verwijder(p.id)}><${Ico} n="sluit" z="18"/></button>` : null}</li>`; })}${!lijst.length ? html`<li class="leeg">Nog niemand</li>` : null}</ul>
    ${ik && ik.kant !== w ? html`<button class="knop licht breed" disabled=${vol} onClick=${() => k.kant(k.ik.id, w)}>Ik wil hier bij</button>` : null}${host ? html`<button class="link" disabled=${vol || l.sp.length >= 8} onClick=${() => k.bot(w)}><${Ico} n="robot" z="18"/>Computerspeler erbij</button>` : null}</section>`; };
  return html`<main class="lobby" data-net=${k.online}><header class="balk"><button class="ib" aria-label="Terug naar het begin" onClick=${weg}><${Ico} n="terug"/></button><h1>Wie doet er mee?</h1><button class="ib" aria-label="Uitleg" onClick=${() => setU(true)}><${Ico} n="vraag"/></button></header>
    <${Deel} code=${k.code}/><div class="kanten">${kant('c')}${kant('a')}</div>
    <div class="onder">${!host && baas && !k.isOnline(baas.id) ? html`<p class="fout">${baas.naam} is even weg. Het potje kan pas beginnen als ${baas.naam} dit scherm weer open heeft.</p>` : null}${host ? html`<div class="knoppen"><button class="knop licht" onClick=${() => k.hussel()} disabled=${l.sp.length < 3}><${Ico} n="hussel"/>Verdeel willekeurig</button><button class="knop goud" disabled=${!k.startklaar} onClick=${() => k.startSpel()}>Start het spel</button></div><p class="klein">${waarom || 'Klaar om te beginnen. Na de start kan niemand meer meedoen, alleen nog meekijken.'}</p>`
    : ik ? html`<p><b>Je doet mee.</b> ${baas?.naam || 'De maker'} start het spel. ${waarom}</p>` : k.w.mee && !k.wasIn && l.sp.length < 8 ? html`<p><b>Even wachten, ${baas?.naam || 'de maker'} laat je binnen…</b></p>` : html`<p><b>${l.sp.length >= 8 ? 'Alle 8 plekken zijn bezet. Je kijkt mee.' : 'Je doet nu niet mee.'}</b></p>${l.sp.length < 8 ? html`<button class="knop" onClick=${() => k.wens({ mee: true })}>Toch meedoen</button>` : null}`}
      <button class="knop licht breed" onClick=${() => setU(true)}>Eerste keer? Lees de uitleg (2 minuten)</button>
      ${k.bots.length ? html`<p class="klein">De computerspelers draaien op jouw apparaat. Houd dit scherm open tijdens het spel. Val je toch weg, dan neemt iemand anders ze over, zolang er nog twee mensen over zijn.</p>` : null}</div>
    ${uitleg ? html`<${Venster} dicht=${() => setU(false)}><${Uitleg} dicht=${() => setU(false)}/><//>` : null}</main>`;
}

// ---------------------------------------------------------------- spel: wat kan ik nu doen?
const Kaarten = ({ c, set, gk, op, dicht, fiche, kl }) => html`<div class="kaarten">${set.map((l) => html`<button key=${l} class=${'kk' + (gk === l ? ' aan' : '')} style=${`--kl:${kl || '#1f57c3'}`} onClick=${() => op(l)} aria-pressed=${gk === l} aria-label=${N(l)}>${l < NL ? html`<${Kaart} c=${c} l=${l} alt=""/>` : html`<span class="bureaukaart"><${Schild} z="30"/>${N(l)}</span>`}${l < NL && dicht.includes(l) ? html`<i class="dichtlabel">dicht</i>` : l < NL ? html`<i class="munt" style=${fiche[l] ? `background:${RAND[LOC[l].p]};color:${LOC[l].p === 4 ? '#3a2703' : '#fff'}` : ''}>${fiche[l] ? FICHE[LOC[l].p] : MINIMUM[LOC[l].p]}</i>` : null}</button>`)}</div>`;
function PlekInfo({ S, l, kort }) {
  if (l == null || l >= NL) return null; const w = S.fiche[l] ? FICHE[LOC[l].p] : MINIMUM[LOC[l].p], er = C.filter((k) => AFST[S.pos[k]][l] <= STAPPEN), pl = ploegen(l).filter((g) => g.every((k) => er.includes(k)));
  return html`<div class="plekinfo"><div class="pk"><b>${N(l)}</b><${Eis} l=${l}/><span class="waarde">${w} geld</span></div>${S.dicht.includes(l) ? html`<p class="fout">Deze ronde dicht. Je mag er staan, maar er is geen overval.</p>` : html`<p>Nodig: ${plekUitleg(l)}. ${pl.length ? html`Deze ronde kan dat met ${opsomOf(pl.map((g) => g.join('+')))}.` : 'Deze ronde kan geen enkele ploeg hier komen.'}</p>`}</div>`;
}
const opsomOf = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' of ' + a[a.length - 1]);
const Kop = ({ n, van, t, c }) => html`<div class="stapkop">${c ? html`<${Pion} wie=${c} z="34"/>` : null}<div>${van > 1 ? html`<span class="klein">Keuze ${n} van ${van}</span>` : null}<h2>${t}</h2></div></div>`;

function useActie(k, stapnr) {
  const S = k.S, ikS = k.ikS, p = ikS.plek, w = ikS.weet || { plan: {}, niet: {}, kies: {}, tap: {} }, sl = [k.lobby.g, S.r, S.fase, S.beurt, S.stap?.i, S.stap?.kijk].join(), bewaar = useRef({}), [, her] = useReducer((x) => x + 1, 0), [druk, setDruk] = useState(false);
  if (bewaar.current.sl !== sl) bewaar.current = { sl, d: {}, h: [] };
  const b = bewaar.current, st = b.d; stapnr.current = sl + '/' + b.h.length; const zet = (x) => { b.h.push({ ...st }); b.d = { ...st, nu: undefined, ...x }; her(); }, wissel = (x) => { b.d = { ...st, ...x }; her(); }, terug = b.h.length ? () => { b.d = b.h.pop(); her(); } : null;
  const doe = async (f) => { if (druk) return; setDruk(true); try { await f(); } finally { setDruk(false); } };
  const Ga = ({ f, t, uit, info }) => html`<div class="plak voet">${info || null}<div class="knoppen">${terug ? html`<button class="knop licht" onClick=${terug}>Terug</button>` : null}<button class="knop goud" disabled=${uit || druk} onClick=${() => doe(f)}>${t}</button></div></div>`;
  const TerugKnop = () => (terug ? html`<div class="knoppen"><button class="knop licht" onClick=${terug}>Terug</button></div>` : null);
  if (!p || !S.wacht.includes(p.id) || k.overgenomen(p.id)) return null;
  if (S.fase === 'agent' && S.as.length === 1 && S.stap.kijk && (w.r !== S.r || w.tap[S.stap.kijk] == null)) return { paneel: html`<div class="status"><h2>Je luistert mee met telefoon ${S.stap.kijk}…</h2><div class="golfjes"><i/><i/><i/></div></div>` };
  // ---- agenten kiezen hun bureau ----
  if (S.fase === 'bureau') {
    const bank = C.every((c) => AFST[S.pos[c]][BANK] <= STAPPEN), m = st.m || Object.fromEntries(p.a.map((n, i) => [n, p.a.length === 4 ? (i < (bank ? 1 : 2) ? 12 : 13) : null])), klaar = p.a.every((n) => m[n] != null);
    return { paneel: html`<${Kop} t="Waar beginnen je agenten?"/><p>De criminelen staan al op het bord. Zet elke agent op een politiebureau. Overleg mag.</p>${bank ? html`<div class="tip"><b>Tip:</b> alle vier de criminelen kunnen nu al bij de Bank komen (10 geld). Van het rechterbureau kunnen agenten daar op tijd zijn, van het linkerbureau niet. Zet er 3 rechts.</div>` : null}
      ${p.a.map((n) => html`<div class="bureaurij"><${Pion} wie=${n} z="32"/>${[12, 13].map((l) => html`<button class=${'knop licht' + (m[n] === l ? ' gekozen' : '')} aria-pressed=${m[n] === l} onClick=${() => wissel({ m: { ...m, [n]: l } })}>${l === 12 ? 'Links' : 'Rechts'}</button>`)}</div>`)}<${Ga} t="Klaar" uit=${!klaar} f=${() => ikS.bureau(m)}/>`, agent: m, focus: [] };
  }
  // ---- bellen ----
  if (S.fase === 'bel') {
    const twee = p.c.length > 1, van = (twee ? 2 : 0) + 1 + p.c.length + (S.naar.length > 1 ? 1 : 0), pc = twee ? p.c.find((c) => c !== st.vc) : p.c[0], n = st.n || {}, N0 = (i) => (twee ? 2 : 0) + i;
    const kiesPlek = (c, t, uitleg, kop, zetter, uit = [], kl) => { const set = bereikC(S.pos[c]).filter((l) => !uit.includes(l)), nu = set.includes(st.nu) ? st.nu : null, kiesbaar = { set, gekozen: new Map(nu != null ? [[nu, kl || KLEUR[c]]] : []), op: (l) => wissel({ nu: l }) }; return { kies: kiesbaar, focus: set, wie: c, paneel: html`<${Kop} n=${kop} van=${van} t=${t} c=${c}/><p>${uitleg}</p><${Kaarten} c=${c} set=${set} gk=${nu} op=${kiesbaar.op} dicht=${S.dicht} fiche=${S.fiche} kl=${kl || KLEUR[c]}/><div class="plak voet">${kl ? null : html`<${PlekInfo} S=${S} l=${nu}/>`}<div class="knoppen">${terug ? html`<button class="knop licht" onClick=${terug}>Terug</button>` : null}<button class="knop goud" disabled=${nu == null} onClick=${() => { if (set.includes(nu)) zet(zetter(nu)); }}>${nu == null ? 'Kies een plek' : kl ? `Zeker niet op ${N(nu)}` : `Kies ${N(nu)}`}</button></div></div>` }; };
    if (twee && !st.vc) return { paneel: html`<${Kop} n="1" van=${van} t="Van wie leg je de bestemming nu al vast?"/><p>Jij speelt ${p.c[0]} en ${p.c[1]}. Van één van de twee kies je nu de definitieve bestemming. De ander bespreek je met een medespeler en mag later nog van plan veranderen.</p><div class="duokeus">${p.c.map((c) => html`<button onClick=${() => zet({ vc: c })}><${Kaart} c=${c} l="crimineel"/><b>${c} ligt vast</b></button>`)}</div>` };
    if (twee && st.vl == null) return kiesPlek(st.vc, `Waar gaat ${st.vc} naartoe?`, 'Dit staat vast. Je kunt het na het tappen niet meer veranderen.', 2, (l) => ({ vl: l }));
    if (st.pl == null) return kiesPlek(pc, twee ? `Wat is het plan van ${pc}?` : 'Waar wil je heen?', 'Dit is je plan. Je laat het straks aan één andere crimineel zien. Je mag er later nog van afwijken.', N0(1), (l) => ({ pl: l }));
    for (let i = 0; i < p.c.length; i++) { const c = p.c[i]; if (n[c] == null) { const d = c === pc ? st.pl : st.vl; return kiesPlek(c, `Waar is ${twee ? c : 'jouw crimineel'} zeker niet?`, 'Je niet-kaart. Alle criminelen zien hem. De agenten zien hem alleen als ze je telefoon tappen. Je mag er deze ronde echt niet heen.', N0(2 + i), (l) => ({ n: { ...n, [c]: l } }), [d], '#22304a'); } }
    const naar = st.naar || (S.naar.length === 1 ? S.naar[0] : null), P = (id) => S.cs.find((x) => x.id === id), eind = S.gebeld.length === S.cs.length - 1;
    return { paneel: html`<${Kop} n=${van} van=${S.naar.length > 1 ? van : 1} t=${S.naar.length > 1 ? 'Wie mag je plan zien?' : `Bel ${P(naar).naam}`}/><p>${S.naar.length > 1 ? 'Alleen deze speler ziet je plan, en is daarna aan de beurt.' : eind ? `Jij bent de laatste. Je plan gaat naar ${P(naar).naam}, die deze ronde begon.` : 'Er is nog één speler over. Die ziet je plan en is daarna aan de beurt.'}</p>
      ${S.naar.length > 1 ? html`<div class="naarwie">${S.naar.map((id) => html`<button class=${'knop licht' + (naar === id ? ' gekozen' : '')} aria-pressed=${naar === id} onClick=${() => wissel({ naar: id })}>${P(id).c.map((c) => html`<${Pion} wie=${c} z="26"/>`)}${P(id).naam}</button>`)}</div>` : null}
      <div class="overzicht">${twee ? html`<figure><${Kaart} c=${st.vc} l=${st.vl}/><figcaption>${st.vc}: staat vast</figcaption></figure>` : null}<figure><${Kaart} c=${pc} l=${st.pl}/><figcaption>${twee ? pc + ': ' : ''}je plan</figcaption></figure>${p.c.map((c) => html`<figure class="niet"><${Kaart} c=${c} l=${n[c]}/><figcaption>${twee ? c + ': ' : ''}zeker niet</figcaption></figure>`)}</div>
      <${Ga} t=${naar ? `Bel ${P(naar).naam}` : 'Kies wie je belt'} uit=${!naar} f=${() => ikS.bel({ vast: twee ? { c: st.vc, l: st.vl } : null, plan: { c: pc, l: st.pl }, niet: n, naar })}/>` };
  }
  // ---- tappen ----
  if (S.fase === 'tap') {
    const hoeveel = S.as.length === 1 ? 2 : 1, mijn = (S.tapv[p.id] || []).filter((c) => !S.taps[c]), eig = hoeveel === 2 ? st.bij || [] : mijn, ander = (c) => S.as.find((q) => q.id !== p.id && (S.taps[c]?.id === q.id || S.tapv[q.id]?.includes(c)));
    const kiesC = (c) => { const o = eig.includes(c) ? eig.filter((x) => x !== c) : [...eig, c].slice(-hoeveel); if (hoeveel === 2) wissel({ bij: o }); else doe(() => ikS.tapv(o)); };
    return { telKies: { op: kiesC, mag: C.filter((c) => !S.taps[c]), aan: eig }, paneel: html`<${Kop} t=${hoeveel === 2 ? 'Welke twee telefoons tap je?' : 'Welke telefoon tap je?'}/><p>${hoeveel === 2 ? 'Straks zie je van deze twee criminelen waar ze zeker niet zijn.' : 'Straks zie je waar deze crimineel zeker niet is. Kies ieder een andere. Overleg mag, tot alle fiches vastliggen.'}</p>
      <div class="telkeus">${C.map((c) => { const a = ander(c), vast = !!S.taps[c]; return html`<button class=${eig.includes(c) ? 'aan' : ''} disabled=${vast} aria-pressed=${eig.includes(c)} onClick=${() => kiesC(c)}><${Kaart} c=${c} l="achter"/><b>${S.eigC(c).naam} (${c})</b>${eig.includes(c) ? html`<span class="tapf"><${Ico} n="oor"/></span>` : null}<small>${a ? `${a.naam}${vast ? '' : ' twijfelt hier'}` : ' '}</small></button>`; })}</div>
      <${Ga} t=${eig.length < hoeveel ? `Kies ${meerv(hoeveel - eig.length, 'telefoon', 'telefoons')}` : hoeveel === 2 ? 'Leg de tapfiches neer' : 'Leg mijn tapfiche neer'} uit=${eig.length < hoeveel} f=${() => ikS.tap(eig)}/>` };
  }
  // ---- bestemming kiezen ----
  if (S.fase === 'kies') {
    const pl = w.plan[p.id]; if (!pl || w.r !== S.r) return { paneel: html`<p>Even laden…</p>` }; const c = pl.c, getapt = S.taps[c], set = bereikC(S.pos[c]).filter((l) => l !== w.niet[c] && l !== pl.l), nu = st.nu ?? null, kies = { set: [pl.l, ...set], gekozen: new Map(nu != null ? [[nu, KLEUR[c]]] : []), op: (l) => wissel({ nu: l, ander: l !== pl.l || st.ander }) };
    return { kies, focus: kies.set, wie: c, paneel: html`<${Kop} t=${`Waar gaat ${p.c.length > 1 ? c : 'jouw crimineel'} echt heen?`} c=${c}/>
      ${w.vast ? html`<p>${w.vast.c} gaat naar ${N(w.vast.l)}. Dat stond al vast.</p>` : null}<p>${getapt ? html`<b>Je wordt getapt.</b> De agenten zien straks dat ${c} niet op ${N(w.niet[c])} is.` : 'Je telefoon wordt deze ronde niet getapt.'} Houd je aan je plan, of verras iedereen.</p>
      <div class="duokeus"><button class=${nu === pl.l ? 'aan' : ''} aria-pressed=${nu === pl.l} onClick=${() => wissel({ nu: pl.l, ander: false })}><${Kaart} c=${c} l="plan"/><b>${N(pl.l)}</b></button><button class=${st.ander ? 'aan' : ''} aria-pressed=${!!st.ander} onClick=${() => wissel({ nu: nu === pl.l ? null : nu, ander: true })}><span class="anderkaart"><${Ico} n="hussel" z="40"/></span><b>Toch ergens anders</b></button></div>
      ${st.ander ? html`<${Kaarten} c=${c} set=${set} gk=${nu} op=${kies.op} dicht=${S.dicht} fiche=${S.fiche} kl=${KLEUR[c]}/>` : null}
      <${Ga} info=${html`<${PlekInfo} S=${S} l=${nu}/>`} t=${nu == null ? 'Kies een plek' : nu === pl.l ? `Volgens plan naar ${N(nu)}` : `Toch naar ${N(nu)}`} uit=${nu == null} f=${() => ikS.kies({ [c]: { l: nu, p: nu === pl.l } })}/>` };
  }
  // ---- agenten bewegen ----
  if (S.fase === 'agent') {
    const s = S.stap, tel = S.as.length === 1;
    if (!s.kijk) return { telKies: { op: (c) => doe(() => ikS.kijk(c)), mag: s.open, aan: [] }, paneel: html`<${Kop} t=${s.open.length > 1 ? 'Welke telefoon luister je eerst af?' : 'Luister de telefoon af'}/><p>${s.open.length > 1 ? 'Daarna verzet je 2 agenten. Pas dan hoor je de andere telefoon en verzet je de laatste 2.' : tel ? 'Dit is je tweede telefoon. Daarna verzet je je laatste 2 agenten.' : 'Je ziet waar deze crimineel zeker niet is. Daarna verzet je je agenten.'}</p><div class="telkeus">${s.open.map((c) => html`<button onClick=${() => doe(() => ikS.kijk(c))}><${Kaart} c=${c} l="achter"/><b>${S.eigC(c).naam} (${c})</b></button>`)}</div>` };
    const m = st.m || {}, vast = s.vrij.length === s.aantal, wie = st.wie ?? (vast ? s.vrij.find((n) => m[n] == null) ?? s.vrij[0] : null), gek = Object.keys(m).map(Number), kanWie = (n) => vast || m[n] != null || gek.length < s.aantal, set = wie ? bereikA(S.agent[wie]) : null;
    const naar = (l) => { const m2 = { ...m, [wie]: l }, nog = s.vrij.find((n) => m2[n] == null); wissel({ m: m2, wie: vast && nog ? nog : wie }); }, kies = set && { set, gekozen: new Map(m[wie] != null ? [[m[wie], '#1f57c3']] : []), op: naar };
    const af = w.r === S.r ? w.tap[s.kijk] : null, ber = bereikC(S.pos[s.kijk]).filter((l) => l !== af);
    return { kies, focus: set, agent: { ...S.agent, ...m }, paneel: html`<div class="afluister"><${Kaart} c=${s.kijk} l=${af ?? 'achter'}/><div><h2>${af == null ? 'Je hoort niets…' : html`${s.kijk} is zeker <u>niet</u> op ${N(af)}`}</h2><p>${af == null ? 'De niet-kaart kon niet worden gelezen.' : `${s.kijk} kan nog wel naar: ${opsomOf(ber.map(N))}.`}</p></div></div>
      <p><b>${vast ? (s.aantal > 1 ? 'Verzet je agenten.' : `Verzet agent ${s.vrij[0]}.`) : 'Kies 2 agenten en verzet ze.'}</b> Hooguit 2 straten, blijven staan mag ook.</p>
      <div class="agentkeus">${s.vrij.map((n) => html`<button class=${wie === n ? 'aan' : ''} disabled=${!kanWie(n)} aria-pressed=${wie === n} onClick=${() => wissel({ wie: n })}><${Pion} wie=${n} z="34"/><span>${m[n] == null ? N(S.agent[n]) : m[n] === S.agent[n] ? 'blijft staan' : html`naar <b>${N(m[n])}</b>`}</span></button>`)}</div>
      ${!vast && gek.length ? html`<button class="link" onClick=${() => wissel({ m: {}, wie: null })}>Opnieuw kiezen</button>` : null}
      ${set ? html`<div class="plekken">${set.map((l) => html`<button class=${m[wie] === l ? 'aan' : ''} style=${`--r:${RAND[LOC[l].p]}`} onClick=${() => naar(l)}>${N(l)}${l === S.agent[wie] ? ' (blijven)' : ''}${S.dicht.includes(l) ? html` <i>dicht</i>` : ''}</button>`)}</div>` : html`<p class="klein">Tik op een agent om hem te verzetten.</p>`}
      <${Ga} t=${gek.length < s.aantal ? `Nog ${meerv(s.aantal - gek.length, 'agent', 'agenten')}` : 'Zet de agenten neer'} uit=${gek.length < s.aantal} f=${() => ikS.beweeg(m)}/>` };
  }
  // ---- oppakken ----
  if (S.fase === 'pak') {
    const q = S.pakken.find((x) => x.id === p.id), g = st.w || []; if (!q) return null;
    return { focus: [q.l], paneel: html`<${Kop} t=${`Wie pak je op bij ${N(q.l)}?`}/><p>${meerv(q.ag.length, 'agent staat', 'agenten staan')} hier tegenover ${q.g.length} criminelen. Je pakt er ${q.n} op. ${S.as.length > 1 ? 'Overleg mag weer. ' : ''}Een arrestant gaat naar het politiebureau.</p><div class="duokeus vier">${q.g.map((c) => html`<button class=${g.includes(c) ? 'aan' : ''} aria-pressed=${g.includes(c)} onClick=${() => wissel({ w: g.includes(c) ? g.filter((x) => x !== c) : [...g, c].slice(-q.n) })}><${Kaart} c=${c} l="crimineel"/><b>${S.eigC(c).naam}</b></button>`)}</div><${Ga} t=${g.length < q.n ? `Kies er nog ${q.n - g.length}` : `Pak ${opsom([...g].sort())} op`} uit=${g.length < q.n} f=${() => ikS.pak(q.l, g)}/>` };
  }
  return null;
}

// ---------------------------------------------------------------- spel: uitslag
function Uitslag({ u, S, klein }) {
  return html`<div class="uitslag"><div class="reisjes">${C.map((c) => html`<div><${Pion} wie=${c} z="28"/><span><b>${N(u.naar[c])}</b>${u.plan[c] ? html`<small>volgens plan</small>` : html`<small>${u.naar[c] === u.van[c] ? 'bleef staan' : ' '}</small>`}</span></div>`)}</div>
    ${u.overval.map((o) => html`<div class=${'overval ' + (o.buit ? 'gelukt' : 'mislukt')}><img src=${`k/${o.g[0]}-${LOC[o.l].k}.webp`} alt=""/><div><b>${o.buit ? 'Overval gelukt' : 'Overval mislukt'}: ${N(o.l)}</b><div class="rij">${o.g.map((c) => html`<${Pion} wie=${c} z="24" uit=${o.wie.includes(c)}/>`)}${o.ag.length ? html`<span class="tegen">tegen</span>${o.ag.map((n) => html`<${Pion} wie=${n} z="24"/>`)}` : null}</div>
      <p>${!o.ag.length ? 'Geen agent te zien.' : o.wie.length === o.g.length ? `${opsom(o.wie)} ${o.wie.length > 1 ? 'zijn' : 'is'} opgepakt. Geen buit.` : `${opsom(o.wie)} ${o.wie.length > 1 ? 'zijn' : 'is'} opgepakt, ${opsom(o.g.filter((c) => !o.wie.includes(c)))} ${o.g.length - o.wie.length > 1 ? 'ontsnappen' : 'ontsnapt'}.`}${o.buit ? html` <b>+${o.buit} geld</b>` : ''}</p></div></div>`)}
    ${u.stil.map((o) => html`<p class="klein">${opsom(o.g)} ${o.g.length > 1 ? 'stonden' : 'stond'} bij ${N(o.l)}, maar die plek was dicht.</p>`)}
    ${LOC.slice(0, NL).map((_, l) => [l, C.filter((c) => u.naar[c] === l)]).filter(([l, g]) => g.length > 1 && !kan(l, g) && !u.dichtWas.includes(l)).map(([l, g]) => html`<p class="klein">${opsom(g)} stonden bij ${N(l)}, maar daar zijn ${plekUitleg(l)} nodig.</p>`)}
    ${!u.overval.length ? html`<p class="geen"><b>Geen overval deze ronde.</b> Er stond nergens een ploeg met genoeg mensen en de juiste skills.</p>` : null}
    <p class="som">Pot: ${u.potVoor}${u.buit ? html` <b class="plus">+ ${u.buit} buit</b>` : ''}${u.borg ? html` <b class="min">− ${u.borg} borg</b>` : ''} = <b class="tot">${u.potVoor + u.buit - u.borg < 0 ? 'te weinig' : u.potNa}</b></p></div>`;
}
const FASEN = [['bel', 'Bellen'], ['tap', 'Tappen'], ['kies', 'Kiezen'], ['agent', 'Agenten'], ['toon', 'Onthullen']];
function Status({ k, S, p }) {
  const P = (id) => k.start.sp.find((x) => x.id === id), w = S.wacht.map(P), namen = opsom(w.map((x) => x.naam)), weg = w.filter((x) => !k.isOnline(x.id)), mensen = w.filter((x) => !x.bot && x.id !== p?.id && (!k.isOnline(x.id) || k.wachtLang(x.id))), s = S.stap, [vraag, setVraag] = useState(null);
  const t = { bureau: ['De agenten kiezen hun politiebureau', 'De criminelen staan al op hun startplek.'], bel: [`${namen} belt`, 'De criminelen bellen om de beurt. Ze laten elk hun plan aan één ander zien en leggen een niet-kaart bij hun telefoon.'], tap: ['De agenten tappen telefoons', 'Ze kiezen bij wie ze straks de niet-kaart bekijken.'], kies: ['De criminelen kiezen hun bestemming', `Nog niet klaar: ${namen}.`],
    agent: [s?.kijk ? `${namen} luistert telefoon ${s.kijk} af en verzet agenten` : `${namen} gaat een telefoon afluisteren`, s ? `Beurt ${s.i + 1} van ${s.van}. De criminelen hebben al gekozen.` : ''], toon: ['De kaarten gaan open', 'Even geduld.'], pak: ['Er is een overval!', `${namen} kiest wie er wordt opgepakt.`] }[S.fase] || ['', ''];
  const af = S.fase === 'kies' && p && S.gekozen.includes(p.id);
  return html`<div class="status"><h2>${af ? 'Je hebt gekozen' : t[0]}</h2><p>${t[1]}</p>${weg.length && weg[0].bot ? html`<p class="fout">${weg[0].naam} draait op het apparaat van iemand die nu weg is. ${k.kanOver(weg[0].id) ? 'Een ander apparaat neemt het zo vanzelf over.' : 'Het spel wacht tot dat apparaat terug is.'}</p>` : mensen.length ? mensen.map((x) => html`<div class="wegvak"><p><b>${x.naam}</b> ${k.isOnline(x.id) ? 'denkt al meer dan 3 minuten na.' : 'is even weg. Meestal is dat zo voorbij.'}</p>${p && !k.overgenomen(p.id) ? (k.kanOver(x.id) ? html`<button class="knop" disabled=${vraag === x.id} onClick=${() => { setVraag(x.id); setTimeout(() => setVraag(null), 15000); k.neemOver(x.id); }}>${vraag === x.id ? 'Een ogenblik…' : 'Laat de computer verder spelen'}</button><p class="klein">Komt ${x.naam} terug, dan kan die zelf weer verder.</p>` : html`<p class="klein">Er zijn nu te weinig andere spelers verbonden om de plek over te nemen.</p>`) : null}</div>`) : html`<div class="golfjes" aria-hidden="true"><i/><i/><i/></div>`}</div>`;
}
function Praten({ S, p }) {
  if (!p) return null; const c = p.c.length > 0; if (!c && S.as.length === 1) return null;
  const mag = c ? !['bel', 'tap', 'kies', 'agent', 'toon'].includes(S.fase) : !['kies', 'agent', 'toon'].includes(S.fase);
  return html`<span class=${'praat ' + (mag ? 'ja' : 'nee')}><${Ico} n=${mag ? 'praat' : 'zwijg'} z="18"/>${mag ? 'Overleg mag' : 'Niet praten'}</span>`;
}
function Weet({ S, p, w }) {
  if (!p || !S.r || w?.r !== S.r || S.einde) return null; const r = [];
  if (p.c.length) {
    if (w.vast) r.push([w.vast.c, html`<b>${w.vast.c}</b> (jij) gaat zeker naar <b>${N(w.vast.l)}</b>`]);
    for (const [id, q] of Object.entries(w.plan)) if (q) r.push([q.c, id === p.id ? html`Je plan voor <b>${q.c}</b> is <b>${N(q.l)}</b>` : html`<b>${S.eigC(q.c).naam}</b> wil met ${q.c} naar <b>${N(q.l)}</b>`]);
    for (const c of C) if (w.niet[c] != null) r.push([c, html`<b>${c}</b> is zeker niet op <b>${N(w.niet[c])}</b>`]);
    for (const c of Object.keys(w.kies)) if (!w.kies[c].p) r.push([c, html`Je koos toch voor <b>${N(w.kies[c].l)}</b> met ${c}`]);
  } else for (const c of S.gedaan?.concat(S.stap?.kijk || []) || []) if (w.tap[c] != null && !r.some((x) => x[0] === c)) r.push([c, html`<b>${c}</b> is zeker niet op <b>${N(w.tap[c])}</b>`]);
  return r.length ? html`<section class="weet"><h3><${Ico} n="slot" z="16"/>Dit weet jij deze ronde</h3><ul>${r.map(([c, t]) => html`<li><${Pion} wie=${c} z="20"/><span>${t}</span></li>`)}</ul></section>` : null;
}

// ---------------------------------------------------------------- spel: telefoons onder het bord
function Telefoons({ k, S, p, w, telKies, op, wie, rust }) {
  return html`<div class="telefoons">${S.cs.flatMap((q) => q.c.map((c) => {
    const ik = p?.id === q.id, aan = !rust && (S.beurt === q.id || (S.fase === 'kies' && S.wacht.includes(q.id))), gebeld = !rust && S.gebeld?.includes(q.id) && !S.einde, tap = !rust && S.taps?.[c], ken = w?.r === S.r ? w : null, niet = ken?.niet[c] ?? (S.stap?.kijk === c || S.gedaan?.includes(c) ? ken?.tap[c] : undefined), dest = S.gekozen?.includes(q.id) || S.bel?.[q.id]?.vast === c, kan = telKies?.mag.includes(c);
    const voorstel = !tap && S.as.find((a) => S.tapv?.[a.id]?.includes(c) && S.wacht.includes(a.id)), licht = telKies?.aan.includes(c);
    return html`<button key=${c} class=${'tel' + (aan ? ' beurt' : '') + (ik ? ' ik' : '') + (wie === c ? ' open' : '') + (kan ? ' kan' : '')} style=${`--kl:${KLEUR[c]};--in:${INKT[c]}`} onClick=${() => (kan && !(S.fase === 'agent') ? telKies.op(c) : op(c))} aria-label=${`Crimineel ${c} van ${q.naam}, staat op ${N(S.pos[c])}`}>
      <span class="kop2"><i style=${`background-image:url(k/${c}-crimineel.webp)`}/><span><b>${c}</b><em>${q.naam}${ik ? ' (jij)' : ''}</em></span>${!k.isOnline(q.id) ? html`<span class="stip weg" title="even weg"/>` : null}</span>
      <span class="sk">${SKILL[c].map((s) => html`<${Ico} n=${s} z="15"/>`)}</span>
      <span class="vakken"><span class=${'vak' + (gebeld ? ' vol' : '')}>${gebeld ? html`<${Kaart} c=${c} l=${niet ?? 'achter'} alt=${niet != null ? 'niet-kaart ' + N(niet) : 'gesloten niet-kaart'}/>` : null}<small>niet</small>${tap || voorstel || licht ? html`<span class=${'tapf' + (tap ? '' : ' half')}><${Ico} n="oor" z="18"/></span>` : null}</span><span class=${'vak' + (dest && gebeld ? ' vol' : '')}>${dest && gebeld ? html`<${Kaart} c=${c} l=${ik && ken ? (ken.vast?.c === c ? ken.vast.l : ken.kies[c]?.l ?? 'achter') : 'achter'}/>` : null}<small>naar</small></span></span></button>`; }))}</div>`;
}

// ---------------------------------------------------------------- spel: het hele scherm
function Spel({ k, weg }) {
  const S = k.S, p = k.ikS.plek, w = k.ikS.weet, stapnr = useRef(''), actie = useActie(k, stapnr), [open, setOpen] = useState(null), [vak, setVak] = useState(null), gkey = k.code + k.lobby.g, [gez, setGez] = useState(() => Math.max(Number(sessionStorage.getItem('pc-gez' + gkey) ?? S.uit.length), 0)), [rol, setRol] = useState(() => !!p && !sessionStorage.getItem('pc-rol' + gkey)), [fase0, setF0] = useState(0), [geluid, setG] = useState(Geluid.aan), paneel = useRef();
  // wie binnenkomt of achterloopt, hoeft geen oude uitslagen weg te tikken
  const t0 = useRef(Date.now()), achter = S.uit.length - gez;
  useEffect(() => { if (achter > 1 || (achter === 1 && Date.now() - t0.current < 5000 && !S.einde)) { const n = S.uit.length - (achter > 1 && Date.now() - t0.current >= 5000 ? 1 : 0); setGez(n); try { sessionStorage.setItem('pc-gez' + gkey, n); } catch {} } }, [S.uit.length]);
  const u = achter > 0 ? S.uit[S.uit.length - 1] : null, toonU = !!u;
  useEffect(() => { if (!u || p) return; const t = setTimeout(() => verder(), 12000); return () => clearTimeout(t); }, [u?.r]); // kijkers gaan vanzelf verder
  useEffect(() => { if (!u) return; setF0(0); Geluid.toon(ONTHUL); const t = setTimeout(() => setF0(1), 1700); return () => clearTimeout(t); }, [u?.r]);
  const beurt = !!actie && !toonU, sl = beurt ? [S.r, S.fase, S.beurt, S.stap?.i].join() : '';
  useEffect(() => { document.title = beurt ? 'Jij bent aan de beurt!' : 'Politie tegen criminelen'; if (beurt) { Geluid.toon(DING); try { navigator.vibrate?.(60); } catch {} } }, [sl]);
  useEffect(() => { paneel.current?.scrollTo?.(0, 0); setOpen(null); }, [stapnr.current, beurt, toonU, S.fase, fase0]);
  useEffect(() => { let l = null, weg = false; const f = async () => { try { if (!document.hidden && !weg) l = await navigator.wakeLock?.request('screen'); } catch {} }; f(); document.addEventListener('visibilitychange', f); return () => { weg = true; document.removeEventListener('visibilitychange', f); l?.release?.().catch(() => {}); }; }, []);
  const verder = () => { const n = k.S.uit.length; try { sessionStorage.setItem('pc-gez' + gkey, n); } catch {} setGez(n); };
  const rolWeg = () => { try { sessionStorage.setItem('pc-rol' + gkey, '1'); } catch {} setRol(false); };
  // wat laat het bord zien?
  const nuUit = toonU ? u : null, pos = nuUit ? nuUit.naar : S.pos, agent = nuUit ? nuUit.agent : actie?.agent || S.agent, dicht = nuUit ? (fase0 ? nuUit.dicht : nuUit.dichtWas) : S.dicht, fiche = nuUit ? (fase0 ? nuUit.fiche : S.uit[S.uit.length - 2]?.fiche || LOC.map((q) => q.p > 1)) : S.fiche, pot = nuUit ? (fase0 ? nuUit.potNa : nuUit.potVoor) : S.pot, ronde = nuUit ? nuUit.r : S.r;
  const sporen = nuUit ? C.map((c) => [nuUit.van[c], nuUit.naar[c], KLEUR[c]]) : S.fase === 'pak' ? C.map((c) => [S.uit.at(-1)?.na[c] ?? k.start.pos[c], S.pos[c], KLEUR[c]]) : [];
  const ber = open && !nuUit ? (typeof open === 'string' ? bereikC(S.pos[open]) : bereikA(S.agent[open])) : null, einde = S.einde && !toonU, P = (id) => k.start.sp.find((x) => x.id === id);
  const fnr = FASEN.findIndex(([f]) => f === (S.fase === 'pak' ? 'toon' : S.fase)), focus = toonU ? (u.overval.length ? u.overval.map((o) => o.l) : null) : actie?.focus || ber;
  return html`<div class="spel">
    <header class="balk speelbalk"><button class="ib" aria-label="Menu" onClick=${() => setVak('menu')}><${Ico} n="menu"/></button><div class="ronde"><small>Ronde</small><b>${ronde || 1}<i>/${RONDES}</i></b></div>
      <div class="pot" aria-label=${`Pot ${pot} van ${DOEL}`}><div class="potlijn"><i style=${`width:${Math.min(100, pot / DOEL * 100)}%`}/></div><span><small>Pot</small><b>${pot}</b><i>/${DOEL}</i></span></div>
      <button class="ib" aria-label="Uitleg" onClick=${() => setVak('uitleg')}><${Ico} n="vraag"/></button></header>
    ${!k.online ? html`<div class="lint">Geen verbinding. We proberen het opnieuw…</div>` : !p ? html`<div class="lint blauw"><${Ico} n="oog" z="18"/>Je kijkt mee. Geheime kaarten blijven voor jou gesloten.</div>` : null}
    <div class="speelveld"><div class="links"><${Bord} pos=${pos} agent=${agent} dicht=${dicht} fiche=${fiche} sporen=${sporen} kies=${toonU ? null : actie?.kies} licht=${ber} lichtKleur=${typeof open === 'string' ? KLEUR[open] : '#1f57c3'} focus=${focus} opPlek=${(l) => l < NL && setVak({ plek: l })}/>
        <div class="agentrij">${S.as.map((a) => html`<div class=${'ag' + (S.wacht.includes(a.id) && !toonU ? ' beurt' : '') + (p?.id === a.id ? ' ik' : '')}>${a.a.map((n) => html`<button class=${open === n ? 'open' : ''} aria-label=${'Bereik van agent ' + n} onClick=${() => setOpen(open === n ? null : n)}><${Pion} wie=${n} z="26"/></button>`)}<span>${a.naam}${p?.id === a.id ? ' (jij)' : ''}</span>${!k.isOnline(a.id) ? html`<span class="stip weg" title="even weg"/>` : null}</div>`)}</div>
        <${Telefoons} k=${k} S=${S} p=${p} w=${w} rust=${toonU || !!S.einde} telKies=${toonU ? null : actie?.telKies} wie=${open} op=${(c) => setOpen(open === c ? null : c)}/></div>
      <aside class=${'paneel' + (beurt ? ' aanzet' : '')} ref=${paneel}>
        ${einde ? html`<${Einde} k=${k} S=${S} p=${p} weg=${weg} terug=${() => setVak('rondes')}/>` : html`
        <ol class="fasen" aria-label="Fases van de ronde">${FASEN.map(([f, t], i) => html`<li class=${toonU ? (i === 4 ? 'nu' : 'af') : i === fnr ? 'nu' : i < fnr ? 'af' : ''}><i>${i + 1}</i><span>${t}</span></li>`)}</ol>
        ${toonU ? html`<h2>${fase0 ? `Uitslag van ronde ${u.r}` : 'De kaarten gaan open…'}</h2>${fase0 ? html`<${Uitslag} u=${u} S=${S}/><div class="knoppen plak"><button class="knop goud" onClick=${verder}>${S.einde ? 'Naar de einduitslag' : `Verder naar ronde ${u.r + 1}`}</button></div>` : html`<div class="golfjes"><i/><i/><i/></div>`}`
        : html`${open ? html`<div class="bereik"><${Pion} wie=${open} z="26"/><p><b>${typeof open === 'string' ? 'Crimineel' : 'Agent'} ${open}</b> staat op ${N((typeof open === 'string' ? S.pos : S.agent)[open] ?? 12)} en kan naar: ${opsom(ber.map(N))}.</p><button class="ib" aria-label="Sluiten" onClick=${() => setOpen(null)}><${Ico} n="sluit" z="18"/></button></div>` : null}
          ${p && k.overgenomen(p.id) ? html`<div class="wegvak"><p><b>De computer speelt nu voor jou</b>, omdat je even weg was.</p><button class="knop goud" onClick=${() => k.terug()}>Ik speel zelf weer verder</button></div>` : null}
          ${actie ? html`<div class="jij"><span>Jij bent aan de beurt</span><${Praten} S=${S} p=${p}/></div>${actie.paneel}` : html`<div class="jij rust"><span/><${Praten} S=${S} p=${p}/></div><${Status} k=${k} S=${S} p=${p}/>`}<${Weet} S=${S} p=${p} w=${w}/>`}`}
      </aside></div>
    ${vak === 'uitleg' ? html`<${Venster} dicht=${() => setVak(null)}><${Uitleg} dicht=${() => setVak(null)} kort="Terug naar het spel"/><//>` : null}
    ${vak === 'menu' ? html`<${Venster} smal titel="Menu" dicht=${() => setVak(null)}><div class="menu"><p>Code van dit potje: <b class="codeklein">${k.code}</b>. Met deze code kunnen anderen meekijken.${k.kijkers ? ` Nu ${k.kijkers === 1 ? 'kijkt 1 persoon' : `kijken ${k.kijkers} mensen`} mee.` : ''}</p><button class="knop licht breed" onClick=${() => setVak('uitleg')}><${Ico} n="vraag"/>Uitleg</button><button class="knop licht breed" onClick=${() => setVak('rondes')}><${Ico} n="lijst"/>Vorige rondes</button><button class="knop licht breed" onClick=${() => { Geluid.aan = !geluid; schrijf('pc-geluid', geluid ? 'uit' : 'aan'); setG(!geluid); }}><${Ico} n=${geluid ? 'geluid' : 'stil'}/>Geluid staat ${geluid ? 'aan' : 'uit'}</button>${k.host ? html`<button class="knop licht breed" onClick=${() => setVak('stop')}><${Ico} n="terug"/>Stop dit potje voor iedereen</button>` : null}<button class="knop licht breed" onClick=${weg}><${Ico} n="uit"/>Naar het beginscherm</button><p class="klein">Ga je naar het beginscherm, dan wacht het spel op je. De anderen kunnen de computer voor je laten spelen. Je komt terug met dezelfde code. Verbonden met ${k.online} van de ${k.servers.length} servers.</p></div><//>` : null}
    ${vak === 'stop' ? html`<${Venster} smal titel="Dit potje stoppen?" dicht=${() => setVak(null)}><p>Iedereen gaat terug naar de lijst met spelers. De stand gaat verloren.</p><div class="knoppen"><button class="knop licht" onClick=${() => setVak(null)}>Doorspelen</button><button class="knop rood" onClick=${() => k.naarLobby()}>Stoppen</button></div><//>` : null}
    ${vak === 'rondes' ? html`<${Venster} titel="Vorige rondes" dicht=${() => setVak(null)}>${S.uit.length ? [...S.uit].reverse().filter((x) => x.r <= gez || einde).map((x) => html`<h3>Ronde ${x.r}</h3><${Uitslag} u=${x} S=${S}/>`) : html`<p>Er is nog geen ronde gespeeld.</p>`}<//>` : null}
    ${vak?.plek != null ? html`<${Venster} smal dicht=${() => setVak(null)}><div class="plekvenster"><${Kaart} c=${p?.c[0] || 'A'} l=${vak.plek}/><${PlekInfo} S=${S} l=${vak.plek}/></div><//>` : null}
    ${rol ? html`<${Rol} k=${k} S=${S} p=${p} dicht=${rolWeg} uitleg=${() => { rolWeg(); setVak('uitleg'); }}/>` : null}</div>`;
}
function Rol({ k, S, p, dicht, uitleg }) {
  const c = p.c.length > 0, maten = (c ? S.cs : S.as).filter((x) => x.id !== p.id).map((x) => x.naam);
  return html`<${Venster}><div class="rol"><span class="klein">Jouw rol</span><h2>${c ? `Jij bent crimineel ${opsom(p.c)}` : p.a.length > 1 ? `Jij speelt agent ${opsom(p.a)}` : `Jij bent agent ${p.a[0]}`}</h2>
    ${c ? html`<div class="beeld">${p.c.map((x) => html`<${Kaart} c=${x} l="crimineel"/>`)}</div>` : html`<div class="rij">${p.a.map((n) => html`<${Pion} wie=${n} z="58"/>`)}</div>`}
    ${maten.length ? html`<p>Je speelt samen met ${opsom(maten)}.</p>` : html`<p>Jij neemt het alleen op tegen alle criminelen.</p>`}
    <ul>${c ? html`<li>Zorg dat jullie met genoeg mensen en de juiste skills op dezelfde plek uitkomen.</li><li>Haal samen ${DOEL} geld. Praten mag niet, bellen wel.</li><li>Het spel zegt steeds wat je kunt doen.</li>` : html`<li>Raad waar de overval komt en zet je agenten daar.</li><li>Houd de pot ${RONDES} rondes onder de ${DOEL}.</li><li>Het spel zegt steeds wat je kunt doen.</li>`}</ul>
    <div class="knoppen"><button class="knop licht" onClick=${uitleg}>Eerst de uitleg</button><button class="knop goud" onClick=${dicht}>Ik ben er klaar voor</button></div></div><//>`;
}
function Einde({ k, S, p, weg, terug }) {
  const e = S.einde, c = e.win === 'c', ik = p && (p.c.length > 0) === c, bu = S.uit.reduce((t, u) => t + u.buit, 0), ar = S.uit.reduce((t, u) => t + u.overval.reduce((a, o) => a + o.wie.length, 0), 0), ov = S.uit.reduce((t, u) => t + u.overval.filter((o) => o.buit).length, 0);
  return html`<div class=${'einde ' + (c ? 'rood' : 'blauw')}><span class="klein">${p ? (ik ? 'Gewonnen!' : 'Verloren') : 'Afgelopen'}</span><h2>De ${c ? 'criminelen' : 'agenten'} winnen</h2><div class="rij">${(c ? C : AG).map((x) => html`<${Pion} wie=${x} z="46"/>`)}</div>
    <p>${e.reden === 'doel' ? `In ronde ${e.r} kwam er ${S.pot} geld in de pot. Dat is genoeg.` : e.reden === 'borg' ? `In ronde ${e.r} kon de pot de borg niet betalen.` : `Na ${RONDES} rondes zat er ${S.pot} geld in de pot. Dat is niet genoeg.`}</p>
    <dl><div><dt>Geslaagde overvallen</dt><dd>${ov}</dd></div><div><dt>Totale buit</dt><dd>${bu}</dd></div><div><dt>Arrestaties</dt><dd>${ar}</dd></div></dl>
    ${k.host ? html`<button class="knop goud breed" onClick=${() => k.naarLobby()}>Nieuw potje met dezelfde groep</button>` : html`<p>${k.start.sp.find((x) => x.id === k.lobby.host)?.naam || 'De maker'} kan een nieuw potje klaarzetten. Blijf gerust hier.</p>`}<button class="knop licht breed" onClick=${terug}>Bekijk alle rondes</button><button class="knop licht breed" onClick=${weg}>Naar het beginscherm</button></div>`;
}

// ---------------------------------------------------------------- app
function App() {
  const [k, setK] = useState(null), [fout, setFout] = useState(''), [, her] = useReducer((x) => x + 1, 0), [hash, setHash] = useState(schoneCode(location.hash.slice(1))), [traag, setT] = useState(false), kr = useRef(null);
  const stop = (f = '') => { kr.current?.stop(); kr.current = null; setK(null); setFout(f); setT(false); history.replaceState(null, '', location.pathname + location.search); setHash(''); document.title = 'Politie tegen criminelen'; };
  const begin = async ({ naam, code, maak }) => {
    setFout(''); setT(false); let c = maak ? nieuweCode() : code; const nk = new Kamer(c, { servers, bij: () => her() }); kr.current = nk; setK(nk); nk.nieuw = maak; nk.t0 = Date.now(); if ((await nk.begin({ naam, maak })) === false) { if (kr.current === nk) { kr.current = null; setK(null); } return; }
    history.replaceState(null, '', '#' + c);
    if (maak) { const t = setInterval(async () => { if (kr.current !== nk) return clearInterval(t); if (!nk.ooit || Date.now() - nk.ooitT < 1500) return; clearInterval(t); if (nk.lobby) { nk.stop(); return begin({ naam, maak }); } nk.nieuw = false; await nk.maak(); }, 200); }
    else if (!nk.host && !nk.lobby?.sp.some((x) => x.id === nk.ik.id) && !nk.w.mee) nk.wens({ mee: true, kant: null });
  };
  useEffect(() => { const c = schoneCode(location.hash.slice(1)); if (c.length === 4 && Kamer.bewaard().some((x) => x.code === c) && (sessionStorage.getItem('pc:' + c))) begin({ code: c }); const f = () => { const h = schoneCode(location.hash.slice(1)); if (h && h !== kr.current?.code) { kr.current?.stop(); kr.current = null; setK(null); setHash(h); } }; addEventListener('hashchange', f); addEventListener('pagehide', () => kr.current?.dag()); addEventListener('pageshow', (e) => e.persisted && kr.current?.hart()); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { if (!k) return; const t = setInterval(() => { if (!k.lobby) { const s = Date.now() - k.t0; if (k.ooit && !k.nieuw && Date.now() - k.ooitT > 9000) stop(`Er is geen potje gevonden met code ${k.code}. Klopt de code?`); else if (s > 15000) setT(true); } }, 500); return () => clearInterval(t); }, [k]);
  if (!k) return html`<${Begin} key=${hash} op=${begin} fout=${fout} code0=${hash}/>`;
  if (!k.lobby || (k.lobby.fase === 'spel' && !k.S)) return html`<main class="laden"><div class="golfjes"><i/><i/><i/></div><p>${k.nieuw ? 'Je potje wordt gemaakt…' : `Potje ${k.code} zoeken…`}</p>${traag && !k.ooit ? html`<p class="klein">Het verbinden duurt lang. Zit je op een netwerk van werk of school? Dat houdt spellen soms tegen. Probeer het dan met mobiel internet.</p>` : null}<button class="knop licht" onClick=${() => stop()}>Terug</button></main>`;
  if (k.lobby.fase === 'spel') return html`<${Spel} key=${k.code + k.lobby.g} k=${k} weg=${() => stop()}/>`;
  return html`<${Lobby} k=${k} weg=${() => { if (!k.host) k.wens({ mee: false }); setTimeout(() => stop(), k.host ? 0 : 250); }}/>`;
}
const doel = document.getElementById('app'); doel.textContent = ''; render(html`<${App}/>`, doel);
