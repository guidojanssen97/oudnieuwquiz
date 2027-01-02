// Auto's en boten die over het bord bewegen. Puur sfeer: ze blokkeren niets en zeggen niets over het spel.
import { useRef, useEffect } from 'preact/hooks'; import { html } from './plaatje.js'; import { WEGEN, BRUG, VAART } from './verkeer.js';
export const RUIM = { x: -270, y: -200, w: 1094, h: 724, totaal: 1420 }; // rechts sluit dezelfde stad gespiegeld aan
const X0 = -10, Y0 = RUIM.y, BW = 574, BH = RUIM.h, N = 24, CC = .866, SS = .5;
const baan = (p) => { let t = 0; const s = p.map((q, i) => (i ? (t += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1])) : 0)); return { p, s, L: t }; };
const op = (b, d) => { let i = 1; while (i < b.s.length - 1 && b.s[i] < d) i++; const a = b.p[i - 1], c = b.p[i], f = (d - b.s[i - 1]) / (b.s[i] - b.s[i - 1] || 1); return [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, c[0] - a[0], c[1] - a[1]]; };
const hoek = (dx, dy) => { const u = dx / CC + dy / SS, v = dy / SS - dx / CC; return ((Math.round(Math.atan2(v, u) / (2 * Math.PI) * N) % N) + N) % N; };
export function Verkeer({ q }) {
  const c = useRef();
  useEffect(() => {
    const cv = c.current, g = cv.getContext('2d'), los = new Image(), bord = new Image(); let raf = 0, vorig = 0, dood = false; los.src = 'img/los.webp'; bord.src = 'img/bord.webp';
    const banen = WEGEN.map(baan), vaart = baan(VAART), R = Math.random;
    const autos = Array.from({ length: 17 }, (_, i) => { const b = banen[(i * 2 + (i % 3 === 0 ? 1 : 0)) % banen.length]; return { b, d: R() * b.L, v: 11 + R() * 7, r: i === 0 ? 5 : i % 5, w: 0 }; });
    // de boten varen achter elkaar aan, even snel: in de smalle bocht bij de Haven past er maar één langs het schip aan de kade
    const boten = [{ d: vaart.L * .26, r: 0 }, { d: vaart.L * .76, r: 1 }];
    let vuil = [];
    const teken = (dt) => {
      g.setTransform(q, 0, 0, q, -X0 * q, -Y0 * q); for (const [x, y, w, h] of vuil) g.clearRect(x, y, w, h); vuil = [];
      const plaat = (x, y, i, r, schip, a) => { const w = 14, h = schip ? 16 : 12, sx = i * 14 * 8, sy = (schip ? 72 + r * 16 : r * 12) * 8; g.globalAlpha = a; g.drawImage(los, sx, sy, w * 8, h * 8, x - w / 2, y - h / 2, w, h); vuil.push([x - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2]); };
      for (const o of boten) { o.d = (o.d + 6.5 * dt) % vaart.L; const [x, y, dx, dy] = op(vaart, o.d); plaat(x, y, hoek(dx, dy), o.r, true, 1); }
      g.globalAlpha = 1; for (const b of BRUG) { const ys = b.map((p) => p[1]), xs = b.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); if (!boten.some((o) => { const [x, y] = op(vaart, o.d); return x > x0 - 16 && x < x1 + 16 && y > y0 - 16 && y < y1 + 16; })) continue;
        g.save(); g.beginPath(); b.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.clip(); g.drawImage(bord, x0 * 6, y0 * 6, (x1 - x0) * 6, (y1 - y0) * 6, x0, y0, x1 - x0, y1 - y0); g.restore(); vuil.push([x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2]); }
      const beeld = [];
      for (const o of autos) {
        if (o.w > 0) { o.w -= dt; if (o.w <= 0 && autos.some((p) => p !== o && p.b === o.b && p.w <= 0 && p.d < 14)) o.w = .6; continue; } // pas de weg op als er plaats is
        const voor = autos.reduce((m, p) => (p !== o && p.b === o.b && p.w <= 0 && p.d > o.d && p.d < m ? p.d : m), 1e9); o.d = Math.max(o.d, Math.min(o.d + o.v * dt, voor - 11)); // afstand houden
        if (o.d >= o.b.L) { o.b = banen[Math.floor(R() * banen.length)]; o.d = 0; o.w = .4 + R() * 2; continue; }
        const [x, y, dx, dy] = op(o.b, o.d); beeld.push([y, x, hoek(dx, dy), o.r, Math.min(1, Math.max(0, o.d - 1) / 7, Math.max(0, o.b.L - o.d - 2) / 7)]);
      }
      beeld.sort((a, b) => a[0] - b[0]); for (const [y, x, i, r, a] of beeld) plaat(x, y, i, r, false, a); g.globalAlpha = 1; // wie vooraan rijdt, staat ook vooraan
    };
    const rust = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const lus = (t) => { if (dood) return; raf = requestAnimationFrame(lus); if (document.hidden || t - vorig < 30) return; const dt = Math.min(.1, (t - vorig) / 1000); vorig = t; teken(dt); };
    Promise.all([los.decode(), bord.decode()]).then(() => { if (dood) return; if (rust) teken(0); else raf = requestAnimationFrame(lus); }).catch(() => {});
    return () => { dood = true; cancelAnimationFrame(raf); };
  }, [q]);
  return html`<canvas ref=${c} class="verkeer" width=${Math.round(BW * q)} height=${Math.round(BH * q)} style=${`left:${X0 / 554 * 100}%;top:${Y0 / 324 * 100}%;width:${BW / 554 * 100}%;height:${BH / 324 * 100}%`}/>`;
}
