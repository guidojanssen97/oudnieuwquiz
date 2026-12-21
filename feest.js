// Feestelijk thema voor de hele quiz: lichtjesslinger, sneeuw, grachtenpanden en vuurwerk.
// Wordt geladen door index.html (tv en regie), speel.html (telefoons) en alle rondes.
(() => {
  if (window.FEEST) return;
  const W = window, D = document;
  const still = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const q = new URLSearchParams(location.search), hash = location.hash, path = location.pathname;
  const inRound = /\/rondes\//.test(path);

  // ---------- welke weergave? ----------
  let mode = "tv";
  if (q.get("v") === "regie" || /quizmaster/.test(hash)) mode = "qm";
  else if (/speel\.html$/.test(path) || /team/.test(hash)) mode = "phone";
  else if (W.parent !== W){
    try { if (/speel\.html$/.test(W.parent.location.pathname)) mode = "phone"; else if (/v=regie/.test(W.parent.location.search)) mode = "qm"; } catch {}
  }

  // ---------- stijl ----------
  const css = `
.fx-snow,.fx-fire{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
.fx-snow{z-index:-1}
.fx-fire{z-index:60}
.fx-garland{position:fixed;left:0;right:0;top:0;height:60px;pointer-events:none;z-index:45;overflow:hidden}
.fx-garland svg{position:absolute;inset:0;width:100%;height:100%}
.fx-garland .b{position:absolute;width:10px;height:15px;margin-left:-5px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:var(--c);box-shadow:0 0 6px 1px var(--c),0 0 16px 3px color-mix(in srgb,var(--c) 55%,transparent);animation:fxTw 2.4s ease-in-out infinite;transform-origin:50% -3px}
.fx-garland .b::before{content:"";position:absolute;left:2px;top:-4px;width:6px;height:5px;border-radius:2px;background:#5d6b62}
.fx-garland .b::after{content:"";position:absolute;left:2px;top:3px;width:3px;height:5px;border-radius:50%;background:rgba(255,255,255,.55)}
@keyframes fxTw{0%,100%{opacity:1;filter:none}50%{opacity:.35;box-shadow:none}}
.fx-garland.sm{height:44px}.fx-garland.sm .b{width:7px;height:11px;margin-left:-3.5px}
.fx-town{position:fixed;left:0;right:0;bottom:0;height:16vh;pointer-events:none;z-index:-1}
.fx-town svg{width:100%;height:100%;display:block}
.fx-town .w{animation:fxWin 7s steps(1) infinite}
@keyframes fxWin{0%,100%{opacity:1}40%{opacity:.25}}
.fx-hang{position:fixed;top:0;pointer-events:none;z-index:44;transform-origin:50% 0;animation:fxSwing 4.5s ease-in-out infinite alternate}
.fx-hang svg{display:block;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
@keyframes fxSwing{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
.fx-count{position:fixed;right:16px;bottom:14px;z-index:46;pointer-events:none;display:flex;align-items:center;gap:10px;padding:8px 16px 8px 12px;border-radius:999px;background:rgba(6,14,30,.72);border:1px solid rgba(255,207,63,.35);color:#fff4d6;font:800 clamp(14px,1.2vw,20px)/1 Archivo,system-ui,sans-serif;font-variant-numeric:tabular-nums;backdrop-filter:blur(4px)}
.fx-count b{color:#ffcf3f;font-family:"Archivo Black",Archivo,sans-serif;font-weight:400}
.fx-santa{position:fixed;left:0;top:0;width:clamp(260px,26vw,560px);z-index:58;pointer-events:none;will-change:transform}
.fx-santa svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 8px 14px rgba(0,0,0,.35))}
.fx-santa .deer{animation:fxGallop .5s ease-in-out infinite alternate}
.fx-santa .deer:nth-of-type(2){animation-delay:-.17s}.fx-santa .deer:nth-of-type(3){animation-delay:-.34s}
@keyframes fxGallop{from{transform:translateY(-2px) rotate(-2deg)}to{transform:translateY(2px) rotate(2deg)}}
.fx-santa .nose{animation:fxNose 1s ease-in-out infinite alternate}
@keyframes fxNose{from{opacity:.6}to{opacity:1}}
.fx-hide{display:none!important}
@media(prefers-reduced-motion:reduce){.fx-garland .b,.fx-hang,.fx-town .w{animation:none}}
`;
  const st = D.createElement("style"); st.textContent = css; D.head.appendChild(st);

  const el = (tag, cls, html) => { const e = D.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const BULBS = ["#ff3b4e", "#ffcf3f", "#3ddc84", "#4cc9ff", "#ff8fd0"];

  // ---------- lichtjesslinger ----------
  function garland(small){
    const g = el("div", "fx-garland" + (small ? " sm" : ""));
    const draw = () => {
      const w = innerWidth, seg = small ? 90 : 130, n = Math.ceil(w / seg) + 1, sag = small ? 10 : 16;
      let d = "", b = "";
      for (let i = 0; i < n; i++){
        const x0 = i * seg;
        d += `${i ? "" : "M0,2 "}Q${x0 + seg / 2},${2 + sag * 2} ${x0 + seg},2 `;
        for (const t of [0.25, 0.5, 0.75]){
          const x = x0 + seg * t, y = 2 + sag * 4 * t * (1 - t);
          const k = (i * 3 + t * 4) | 0;
          b += `<span class="b" style="left:${x}px;top:${y + 3}px;--c:${BULBS[k % BULBS.length]};animation-delay:${(-(k * 0.37) % 2.4).toFixed(2)}s;transform:rotate(${((t - .5) * -36).toFixed(0)}deg)"></span>`;
        }
      }
      g.innerHTML = `<svg aria-hidden="true"><path d="${d}" fill="none" stroke="#24382c" stroke-width="2"/></svg>${b}`;
    };
    draw(); addEventListener("resize", draw);
    D.body.appendChild(g);
    return g;
  }

  // ---------- sneeuw ----------
  function snow(density){
    const c = el("canvas", "fx-snow"); c.setAttribute("aria-hidden", "true");
    D.body.prepend(c);
    const x = c.getContext("2d"); let F = [], w = 0, h = 0, dpr = 1;
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight;
      c.width = w * dpr; c.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(w * h / density);
      while (F.length < n) F.push(flake(true)); F.length = n;
    };
    const flake = any => ({ x:rnd(0, w), y:any ? rnd(0, h) : -6, r:rnd(.8, 3.2), s:rnd(.35, 1.1), a:rnd(.35, .9), p:rnd(0, 6.28), d:rnd(.004, .015) });
    size(); addEventListener("resize", size);
    const frame = () => {
      x.clearRect(0, 0, w, h);
      for (const f of F){
        if (!still){ f.y += f.s * (0.6 + f.r * .35); f.p += f.d; f.x += Math.sin(f.p) * .5; if (f.y > h + 6){ Object.assign(f, flake(false)); } }
        x.globalAlpha = f.a; x.fillStyle = "#fff"; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283); x.fill();
      }
      x.globalAlpha = 1;
      if (!still) requestAnimationFrame(frame);
    };
    frame();
    return c;
  }

  // ---------- grachtenpanden onderaan het tv-scherm ----------
  function town(){
    const t = el("div", "fx-town");
    const draw = () => {
      const W0 = 1600, H0 = 160; let x0 = 0, s = "", wins = "", i = 0;
      const pick = (a) => a[(Math.random() * a.length) | 0];
      while (x0 < W0){
        const w = pick([62, 70, 78, 86]), h = rnd(70, 125), top = H0 - h, kind = i++ % 4 === 3 ? 3 : (Math.random() * 3) | 0, c = pick(["#0a1730", "#0d1c38", "#0b1a33", "#101f3d"]);
        let roof;
        if (kind === 0){ // trapgevel
          const st = w / 7; roof = `M${x0},${top} v-${st} h${st} v-${st} h${st} v-${st} h${st} v-${st * 1.2} h${st} v${st * 1.2} h${st} v${st} h${st} v${st} h${st} v${st}`;
        } else if (kind === 1){ // klokgevel
          roof = `M${x0},${top} C${x0},${top - 18} ${x0 + w * .25},${top - 14} ${x0 + w * .3},${top - 30} L${x0 + w * .3},${top - 44} Q${x0 + w / 2},${top - 62} ${x0 + w * .7},${top - 44} L${x0 + w * .7},${top - 30} C${x0 + w * .75},${top - 14} ${x0 + w},${top - 18} ${x0 + w},${top}`;
        } else if (kind === 2){ // halsgevel
          roof = `M${x0},${top} h${w * .2} v-26 h${w * .1} v-18 l${w * .2},-14 l${w * .2},14 v18 h${w * .1} v26 h${w * .2}`;
        } else { // puntgevel
          roof = `M${x0},${top} L${x0 + w / 2},${top - 40} L${x0 + w},${top}`;
        }
        s += `<path d="${roof} V${H0} H${x0} Z" fill="${c}"/>`;
        // sneeuw op de daklijn
        s += `<path d="${roof}" fill="none" stroke="#e9f1ff" stroke-opacity=".55" stroke-width="2.5" stroke-linejoin="round"/>`;
        // ramen
        const cols = w > 74 ? 3 : 2, gap = w / (cols + 1);
        for (let r = 0; top + 14 + r * 26 < H0 - 20; r++) for (let k = 1; k <= cols; k++){
          if (Math.random() < .45) continue;
          const lit = Math.random() < .8;
          wins += `<rect class="${lit && Math.random() < .25 ? "w" : ""}" style="animation-delay:${rnd(-7, 0).toFixed(1)}s" x="${(x0 + k * gap - 5).toFixed(1)}" y="${top + 14 + r * 26}" width="10" height="14" rx="1.5" fill="${lit ? pick(["#ffd76a", "#ffc24a", "#ffe8a3"]) : "#1b2b4a"}" opacity="${lit ? .9 : 1}"/>`;
        }
        // kerstboompje achter een raam of op de stoep, af en toe
        if (Math.random() < .18) s += `<path d="M${x0 + w / 2},${H0 - 34} l10,16 h-5 l8,12 h-26 l8,-12 h-5 z" fill="#1f7a4d"/><circle cx="${x0 + w / 2}" cy="${H0 - 35}" r="2.4" fill="#ffcf3f"/>`;
        x0 += w + 2;
      }
      t.innerHTML = `<svg viewBox="0 0 ${W0} ${H0}" preserveAspectRatio="none" aria-hidden="true">${s}${wins}<rect y="${H0 - 6}" width="${W0}" height="6" fill="#e9f1ff" opacity=".35"/></svg>`;
    };
    draw(); D.body.appendChild(t); return t;
  }

  // ---------- kerstballen die aan een draadje hangen ----------
  function baubles(){
    const mk = (left, len, r, col, delay) => {
      const h = el("div", "fx-hang");
      h.style.left = left; h.style.animationDelay = delay + "s";
      const H = len + r * 2 + 10;
      h.innerHTML = `<svg width="${r * 2 + 8}" height="${H}" viewBox="0 0 ${r * 2 + 8} ${H}" aria-hidden="true">
        <line x1="${r + 4}" y1="0" x2="${r + 4}" y2="${len}" stroke="#d9c27a" stroke-width="1.5"/>
        <rect x="${r - 2}" y="${len - 2}" width="12" height="9" rx="2" fill="#c9a640"/>
        <circle cx="${r + 4}" cy="${len + r + 5}" r="${r}" fill="${col}"/>
        <path d="M${r * .25 + 4},${len + r + 2} q${r * .75},${r * .5} ${r * 1.5},0" stroke="rgba(255,255,255,.55)" stroke-width="${r * .18}" fill="none"/>
        <ellipse cx="${r * .65 + 4}" cy="${len + r * .55 + 5}" rx="${r * .22}" ry="${r * .32}" fill="rgba(255,255,255,.6)" transform="rotate(30 ${r * .65 + 4} ${len + r * .55 + 5})"/>
      </svg>`;
      D.body.appendChild(h); return h;
    };
    const v = Math.min(innerWidth, innerHeight) / 1000;
    const at = (vw, r) => `calc(${vw}vw - ${r + 4}px)`;
    return [mk(at(97, 30 * v + 8), 90 * v + 20, 30 * v + 8, "#2f9e6f", -.8), mk(at(92.5, 16 * v + 6), 40 * v + 14, 16 * v + 6, "#4cc9ff", -2.3), mk(at(88.5, 24 * v + 8), 70 * v + 16, 24 * v + 8, "#e63946", 0), mk(at(84.5, 15 * v + 6), 25 * v + 12, 15 * v + 6, "#ffcf3f", -1.6)];
  }

  // ---------- aftellen naar het nieuwe jaar ----------
  const NY = new Date(new Date().getFullYear() + (new Date().getMonth() === 0 && new Date().getDate() <= 1 ? 0 : 1), 0, 1);
  function countdown(){
    const c = el("div", "fx-count"); c.setAttribute("aria-hidden", "true"); D.body.appendChild(c);
    const tick = () => {
      const ms = NY - Date.now(), Y = NY.getFullYear();
      if (ms <= 0){ c.innerHTML = `🥂 <span>Gelukkig nieuwjaar!</span> <b>${Y}</b>`; return; }
      const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), hh = String(Math.floor(s / 3600) % 24).padStart(2, "0"), mm = String(Math.floor(s / 60) % 60).padStart(2, "0"), ss = String(s % 60).padStart(2, "0");
      c.innerHTML = `🎆 <span>Nog</span> <b>${d ? d + (d === 1 ? " dag " : " dagen ") : ""}${hh}:${mm}:${ss}</b> <span>tot ${Y}</span>`;
    };
    tick(); setInterval(tick, 1000); return c;
  }

  // ---------- vuurwerk ----------
  let fire = null, fx, P = [], R = [], running = false, show = null;
  const FC = ["#ffcf3f", "#ff3b4e", "#4cc9ff", "#3ddc84", "#ff8fd0", "#ffffff", "#ffa94d"];
  function ensureFire(){
    if (fire) return;
    fire = el("canvas", "fx-fire"); fire.setAttribute("aria-hidden", "true"); D.body.appendChild(fire); fx = fire.getContext("2d");
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); fire.width = innerWidth * d; fire.height = innerHeight * d; fx.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener("resize", size);
  }
  function burst(x, y, big){
    const col = FC[(Math.random() * FC.length) | 0], col2 = Math.random() < .4 ? FC[(Math.random() * FC.length) | 0] : col, n = big ? 110 : 70, sp = big ? 7 : 5;
    const ring = Math.random() < .3;
    for (let i = 0; i < n; i++){
      const a = (i / n) * 6.283 + rnd(-.05, .05), v = ring ? sp : rnd(.6, 1) * sp * Math.sqrt(Math.random() * .7 + .3);
      P.push({ x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, life:rnd(55, 85), age:0, c:i % 2 ? col : col2, s:rnd(1.4, 2.6), tw:Math.random() < .3 });
    }
  }
  function launch(big){
    ensureFire();
    const w = innerWidth, h = innerHeight, tx = rnd(w * .12, w * .88), ty = rnd(h * .12, h * .45);
    if (still){ burst(tx, ty, big); loop(); return; }
    R.push({ x:tx + rnd(-60, 60), y:h + 10, tx, ty, big, c:FC[(Math.random() * FC.length) | 0] });
    loop();
  }
  function loop(){
    if (running) return; running = true;
    const step = () => {
      const w = innerWidth, h = innerHeight;
      fx.globalCompositeOperation = "destination-out"; fx.fillStyle = "rgba(0,0,0,.22)"; fx.fillRect(0, 0, w, h);
      fx.globalCompositeOperation = "lighter";
      for (const r of R){
        const dx = r.tx - r.x, dy = r.ty - r.y; r.x += dx * .06; r.y += dy * .06 - 1.5;
        fx.fillStyle = r.c; fx.beginPath(); fx.arc(r.x, r.y, 2.2, 0, 6.283); fx.fill();
        if (Math.random() < .7) P.push({ x:r.x, y:r.y, vx:rnd(-.3, .3), vy:rnd(.5, 1.2), life:18, age:0, c:"#ffd9a0", s:1.1 });
        if (r.y <= r.ty + 6){ r.done = true; burst(r.x, r.y, r.big); }
      }
      R = R.filter(r => !r.done);
      for (const p of P){
        p.age++; p.vx *= .975; p.vy = p.vy * .975 + .055; p.x += p.vx; p.y += p.vy;
        const k = 1 - p.age / p.life; if (k <= 0) continue;
        fx.globalAlpha = p.tw && (p.age >> 2) % 2 ? k * .3 : k;
        fx.fillStyle = p.c; fx.beginPath(); fx.arc(p.x, p.y, p.s * (0.5 + k * .5), 0, 6.283); fx.fill();
      }
      fx.globalAlpha = 1;
      P = P.filter(p => p.age < p.life);
      if (P.length || R.length) requestAnimationFrame(step);
      else { running = false; fx.globalCompositeOperation = "source-over"; fx.clearRect(0, 0, w, h); }
    };
    requestAnimationFrame(step);
  }
  function vuurwerk(n = 5, spread = 2200, big = false){
    for (let i = 0; i < n; i++) setTimeout(() => { if (!D.hidden) launch(big || Math.random() < .3); }, i === 0 ? 0 : rnd(0, spread));
  }
  function feest(on, every = 1600){
    clearInterval(show); show = null;
    if (on){ vuurwerk(3, 800); show = setInterval(() => vuurwerk(Math.random() < .3 ? 3 : 1, 900), every); }
  }

  // ---------- kerstman met slee en rendieren ----------
  const DEER = `<path d="M8,25 q-4,-2 -6,1" stroke="#f3e6d3" stroke-width="3" stroke-linecap="round" fill="none"/>
    <g stroke="#6b4423" stroke-width="3.2" stroke-linecap="round"><path d="M36,31 L47,36 L50,34"/><path d="M33,33 L41,42 L44,41"/><path d="M15,31 L5,35 L2,33"/><path d="M17,33 L10,41 L7,41"/></g>
    <ellipse cx="25" cy="27" rx="17" ry="8.5" fill="#8b5a2b"/><ellipse cx="25" cy="31" rx="12" ry="4" fill="#b98557"/>
    <path d="M36,23 L43,10 L49,12 L43,28 Z" fill="#8b5a2b"/>
    <ellipse cx="48" cy="10" rx="6.5" ry="4.5" fill="#8b5a2b"/><ellipse cx="54" cy="11.5" rx="3.5" ry="2.8" fill="#a8774a"/>
    <path d="M44,7 l-4,-3 l1,4 z" fill="#6b4423"/><circle cx="49" cy="8.5" r="1" fill="#1b1208"/>
    <path d="M46,6 L42,-2 M43.5,1 L38.5,-1 M42.5,-1 L41,-5 M48,6 L51,-3 M49.5,1 L54,-1 M51,-2 L53,-6" stroke="#e2c48f" stroke-width="1.8" stroke-linecap="round" fill="none"/>
    <path d="M18,21 Q25,24 34,21" stroke="#c81e2c" stroke-width="3" fill="none"/><circle cx="26" cy="23" r="1.8" fill="#ffcf3f"/>`;
  const SANTA = `<svg viewBox="-6 -10 340 86" aria-hidden="true">
    <path d="M96,40 L135,34 L195,34 L255,34" stroke="#d9b77a" stroke-width="1.4" fill="none"/>
    <path d="M70,22 L130,24" stroke="#d9b77a" stroke-width="1.4" fill="none"/>
    ${[130, 190, 250].map((x, i) => `<g class="deer" style="transform-box:fill-box;transform-origin:center"><g transform="translate(${x},${10 - i * 2})">${DEER}${i === 2 ? `<circle class="nose" cx="57.5" cy="11.5" r="2.6" fill="#ff3b4e" style="filter:drop-shadow(0 0 4px #ff3b4e)"/>` : `<circle cx="57.5" cy="11.5" r="1.8" fill="#2b1a0c"/>`}</g></g>`).join("")}
    <path d="M14,32 q-4,-16 8,-20 q10,-3 16,8 q4,10 -4,14 z" fill="#7a4f2a"/><path d="M22,13 q4,-4 8,0" stroke="#5a3a1e" stroke-width="2" fill="none"/>
    <rect x="18" y="8" width="8" height="7" rx="1" fill="#2f9e6f" transform="rotate(-12 22 11)"/><rect x="27" y="6" width="7" height="8" rx="1" fill="#4cc9ff" transform="rotate(10 30 10)"/>
    <circle cx="66" cy="30" r="11" fill="#d62839"/><rect x="56" y="31" width="20" height="3.5" fill="#1b1208"/><rect x="64" y="30.5" width="4" height="4.5" fill="#ffcf3f"/>
    <path d="M70,26 L80,22" stroke="#d62839" stroke-width="5" stroke-linecap="round"/><circle cx="81" cy="21.5" r="2.6" fill="#1b1208"/>
    <circle cx="68" cy="14" r="6.5" fill="#f2c9a0"/><path d="M61,15 q7,13 14,0 q-3,3 -7,3 q-4,0 -7,-3 z" fill="#fff"/><circle cx="70.5" cy="12.5" r="1" fill="#1b1208"/><circle cx="73" cy="15" r="1.6" fill="#f08a7a"/>
    <path d="M61,10 Q64,-3 76,1 Q70,3 75,9 z" fill="#d62839"/><rect x="60" y="8.5" width="16" height="3.5" rx="1.7" fill="#fff"/><circle cx="77" cy="2" r="2.8" fill="#fff"/>
    <path d="M6,58 L12,30 Q14,26 20,30 L32,40 L84,40 Q93,38 96,28 L103,28 Q104,58 88,58 Z" fill="#c81e2c"/>
    <path d="M12,30 Q14,26 20,30 L32,40 L84,40 Q93,38 96,28 L103,28" stroke="#ffcf3f" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
    <path d="M30,48 q6,-6 12,0 q6,6 12,0" stroke="#ffcf3f" stroke-width="1.6" fill="none"/>
    <path d="M-2,54 Q-6,66 6,66 L94,66 Q110,66 108,52" stroke="#e2c48f" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <path d="M22,58 V66 M78,58 V66" stroke="#e2c48f" stroke-width="2.6"/>
  </svg>`;
  let santaBusy = false;
  function kerstman(){
    if (santaBusy || still || D.hidden) return; santaBusy = true;
    const s = el("div", "fx-santa", SANTA); D.body.appendChild(s);
    const w = s.offsetWidth, vw = innerWidth, vh = innerHeight, rtl = Math.random() < .5;
    const y0 = rnd(vh * .08, vh * .3), dy = rnd(-vh * .08, vh * .08), dur = rnd(9000, 12000);
    const fr = [];
    for (let i = 0; i <= 10; i++){
      const t = i / 10, x = -w - 40 + (vw + w + 80) * t, y = y0 + dy * t + Math.sin(t * Math.PI * 2) * vh * .03;
      fr.push({ transform:`translate(${rtl ? vw - x - w : x}px,${y}px) ${rtl ? "scaleX(-1)" : ""} rotate(${(Math.cos(t * Math.PI * 2) * -3 + (dy > 0 ? 2 : -2)).toFixed(1)}deg)` });
    }
    const an = s.animate(fr, { duration:dur, easing:"linear" });
    ensureFire();
    let live = true;
    const trail = () => {
      if (!live) return;
      const b = s.getBoundingClientRect(), bx = rtl ? b.right - b.width * .02 : b.left + b.width * .02, by = b.top + b.height * .78;
      for (let k = 0; k < 2; k++) P.push({ x:bx + rnd(-4, 4), y:by + rnd(-6, 6), vx:(rtl ? 1 : -1) * rnd(.2, 1), vy:rnd(-.2, .5), life:rnd(40, 70), age:0, c:["#ffcf3f", "#fff4c2", "#ffffff"][(Math.random() * 3) | 0], s:rnd(1, 2.2), tw:true });
      loop(); requestAnimationFrame(trail);
    };
    trail();
    an.onfinish = () => { live = false; s.remove(); santaBusy = false; };
  }
  let santaT = null;
  function santaLoop(first){ clearTimeout(santaT); santaT = setTimeout(() => { kerstman(); santaLoop(); }, first || rnd(80000, 150000)); }

  // ---------- scènes ----------
  let deco = [], cur = null;
  function scene(name){
    if (name === cur) return; cur = name;
    const shell = name !== "ronde";
    for (const d of deco) d.classList.toggle("fx-hide", !shell);
    if (gar) gar.classList.toggle("sm", !shell);
    feest(false);
    if (mode === "tv"){
      if (name === "welkom") feest(true, 5200);
      else if (name === "intro") vuurwerk(2, 900);
      else if (name === "klaar") vuurwerk(7, 3000);
      else if (name === "stand") vuurwerk(3, 1500);
      else if (name === "eind") feest(true, 1300);
    } else if (mode === "phone"){
      if (name === "klaar") vuurwerk(2, 1200);
      else if (name === "eind") feest(true, 2600);
    }
  }

  let gar = null;
  function start(){
    if (inRound && mode !== "qm"){
      const g = D.createElement("style");
      g.textContent = `body{background-image:radial-gradient(ellipse 70% 45% at 50% -12%,rgba(255,207,63,.13),transparent 65%),radial-gradient(ellipse 45% 40% at 104% 104%,rgba(255,77,94,.16),transparent 70%),radial-gradient(ellipse 45% 40% at -4% 104%,rgba(47,158,111,.18),transparent 70%);background-attachment:fixed}`;
      D.head.appendChild(g);
    }
    const isShell = !inRound;
    if (mode === "qm"){ if (isShell) garland(true); }
    else if (mode === "phone"){ if (isShell){ garland(true); snow(14000); } }
    else { // tv
      // binnen de tv-pagina hangt de slinger al in de schil (die ligt over de ronde heen)
      if (isShell || W.parent === W) gar = garland(false);
      snow(isShell ? 7000 : 12000);
      if (isShell && q.get("room")){ deco = [town(), ...baubles(), countdown()]; santaLoop(20000); }
      else if (W.parent === W && inRound) santaLoop(30000);
    }
  }
  W.FEEST = { mode, vuurwerk, feest, scene, launch, kerstman };
  if (D.body) start(); else D.addEventListener("DOMContentLoaded", start);
})();
