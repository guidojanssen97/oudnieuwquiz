// Alle geluiden worden hier zelf gemaakt (geen bestanden). Kort en zacht: het is sfeer, geen wekker.
const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext); let ac = null;
const toon = (c, uit, t0, hz, t, d, v = .13, soort = 'triangle') => { const o = c.createOscillator(), g = c.createGain(), s = t0 + t; o.type = soort; o.frequency.value = hz; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .015); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(uit); o.start(s); o.stop(s + d + .05); return o; };
const filter = (c, uit, soort, hz, q = .7) => { const f = c.createBiquadFilter(); f.type = soort; f.frequency.value = hz; f.Q.value = q; f.connect(uit); return f; };
const ruis = (c, uit, t0, t, d, v) => { const b = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.setValueAtTime(v, t0 + t); g.gain.exponentialRampToValueAtTime(.0008, t0 + t + d); s.connect(g).connect(uit); s.start(t0 + t); };
const reeks = (l) => (c, u, t) => l.forEach(([hz, s, d]) => toon(c, u, t, hz, s, d));
export const KLANK = {
  ding: reeks([[660, 0, .18], [880, .14, .3]]), onthul: reeks([[392, 0, .16], [523, .15, .16], [659, .3, .35]]),
  // een politieauto een paar straten verderop: tatu tatu, gedempt, zwelt aan en sterft weg
  sirene(c, u, t) { const g = c.createGain(), f = filter(c, u, 'lowpass', 1100), o = c.createOscillator(); o.type = 'triangle'; for (let i = 0; i < 6; i++) o.frequency.setValueAtTime(i % 2 ? 585 : 440, t + i * .34); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06, t + .5); g.gain.setValueAtTime(.06, t + 1.2); g.gain.linearRampToValueAtTime(0, t + 2.05); o.connect(g).connect(f); o.start(t); o.stop(t + 2.1); },
  // de alarmbel van de winkel, en daarna de kassa
  alarm(c, u, t) { const f = filter(c, u, 'bandpass', 2300, .8); for (let i = 0; i < 14; i++) { toon(c, f, t, 2093, i * .065, .075, .085, 'square'); toon(c, f, t, 2640, i * .065, .06, .04, 'square'); } [[784, 1.1], [988, 1.19], [1319, 1.28]].forEach(([hz, s]) => toon(c, u, t, hz, s, .3, .09)); },
  betrapt(c, u, t) { [[620, 0], [466, .22], [620, .44], [466, .66]].forEach(([hz, s]) => toon(c, u, t, hz, s, .24, .09)); },
  // een celdeur: schuiven, een zware klap en het naklinken van de tralies
  tralies(c, u, t) { const r = filter(c, u, 'bandpass', 1500, 1.2); for (let i = 0; i < 7; i++) ruis(c, r, t, i * .075, .06, .12); ruis(c, filter(c, u, 'lowpass', 700), t, .56, .22, .15); [[138, .5, .1], [412, .9, .06], [677, .8, .05], [1093, .6, .035], [1741, .45, .03]].forEach(([hz, d, v]) => toon(c, u, t, hz, .56, d, v, 'sine')); },
};
const open = () => { ac ||= new AC(); if (ac.state === 'suspended') ac.resume(); return ac; };
export const Geluid = { aan: true, speel(naam, na = 0) { if (!this.aan || document.hidden) return; try { const c = open(); KLANK[naam](c, c.destination, c.currentTime + .02 + na); } catch {} } };
if (AC) addEventListener('pointerdown', () => { try { open(); } catch {} }, { once: true });
