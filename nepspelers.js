// nepspelers.js: spelers van de computer, om de quiz te testen of aan te vullen.
// Een nepspeler is een gewone speler met nep:true. Alleen de tv laat ze denken; zonder nepspelers doet dit bestand niets.
// De rondes leveren zelf een geloofwaardig antwoord via window.NEP(team, qn):
//   undefined = de ronde is nog niet zover, null = nu geen antwoord, { col, doc } = dit document wegschrijven.
(function(){
const NAMEN = ["Nep-Anna","Nep-Bram","Nep-Cees","Nep-Dewi","Nep-Evert","Nep-Fatima","Nep-Gijs","Nep-Hanneke"];
const R = Math.random, slaap = ms => new Promise(ok => setTimeout(ok, ms));

async function erbij(db, players, n = 1){
  const l = Object.values(players);
  for (let i = 0; i < n; i++){
    const name = NAMEN.find(x => !l.some(p => p.name === x)) || "Nep-speler " + (l.length + 1);
    const color = QUIZ.COLORS.find(c => !l.some(p => p.color === c)) || QUIZ.COLORS[l.length % QUIZ.COLORS.length];
    const p = { name, color, at:Date.now() + i, nep:true }; l.push(p);
    await db.doc("players/n" + R().toString(36).slice(2, 10)).set(p);
  }
}

// stand(): { S, players, vast, rteams } van de tv; frame(): het iframe met de ronde
function start({ db, frame, stand }){
  const nep = id => !!stand().players[id]?.nep;
  const alleenNep = t => { const l = (t?.members || []).filter(m => QUIZ.speeltMee(stand().players, m)); return l.length > 0 && l.every(nep); };

  // ---------- quizrondes ----------
  for (const [rid, ronde] of Object.entries(QUIZ.ROUNDS)){
    if (ronde.kind !== "phone") continue;
    let G = null;
    const sleutel = () => G ? [G.key ?? G.qn, G.phase, G.step | 0].join("|") : "";
    const bezig = k => k === sleutel() && stand().S.screen === "ronde" && stand().S.r === rid;
    async function speel(id, k){
      await slaap(G.phase === "vlucht" ? 0 : 2500 + R() * 6500);
      for (let i = 0; i < 40 && bezig(k); i++){
        let a; try { a = await frame()?.contentWindow?.NEP?.(id, G.key ?? G.qn); } catch (e) { console.error("nepspeler", rid, e); return; }
        if (a === undefined){ await slaap(700); continue; }
        if (a && bezig(k)) await db.doc(`${rid}/answers/${id}`).set({ at:Date.now(), ...a.doc });
        return;
      }
    }
    let gedaan = new Set(), vorige = "";
    function kijk(){
      const { S, rteams } = stand(), k = sleutel();
      if (!G || S.screen !== "ronde" || S.r !== rid || !["open", "vlucht"].includes(G.phase)) return;
      if (k !== vorige){ vorige = k; gedaan = new Set(); }
      if (ronde.ieder){ // elke nepspeler speelt voor zichzelf
        for (const id of Object.values(rteams[rid] || {}).flatMap(t => t.members || [])) if (nep(id) && !gedaan.has(id)){ gedaan.add(id); speel(id, k).catch(e => console.warn("nepspeler", e.message)); }
        return;
      }
      for (const [id, t] of Object.entries(rteams[rid] || {})){
        if (gedaan.has(id)) continue;
        if (alleenNep(t)){ gedaan.add(id); speel(id, k).catch(e => console.warn("nepspeler", e.message)); }
        // zit er een mens in het team, dan speelt die op de telefoon
        else if (nep(t.cap)){ const mens = t.members.find(m => stand().players[m] && !nep(m)); if (mens){ gedaan.add(id); db.doc(`${rid}/teams/${id}`).update({ cap:mens }).catch(() => {}); } }
      }
    }
    db.doc(rid + "/game/state").onSnapshot(s => { G = s.exists ? s.data() : null; kijk(); });
    luisteraars.push(kijk);
  }

  // ---------- spelbord: keuzes van teams met alleen nepspelers ----------
  // De minigames spelen ze op de tv zelf (rondes/bord.js geeft nep door als bot).
  const kies = (p, id) => {
    const n = p.opts?.length || 1, gok = () => R() * n | 0;
    if (p.meer) return "auto"; // meer dan één ding kiezen: bord.js weet wat samen kan
    if (p.kind === "getal") return Math.min(p.max?.[id] || 0, R() * 12 | 0);
    if (p.tip != null) return R() < .8 ? p.tip : gok();
    if (p.goed != null) return R() < .65 ? p.goed : gok();
    if (p.kind === "gooi") return n > 1 && R() < .5 ? 1 + (R() * (n - 1) | 0) : 0;
    return gok();
  };
  let prompt = null;
  db.doc("bord/game/prompt").onSnapshot(s => {
    const p = prompt = s.exists ? s.data() : null;
    if (!p || p.kind === "gate" || p.kind === "klaar" || p.r !== stand().S.r) return;
    for (const id of p.teams || []){
      if (id === "regie" || !alleenNep(stand().vast.find(t => t.id === id))) continue;
      slaap(1800 + R() * 2200).then(() => { if (prompt?.id === p.id) return db.doc("bord/ans/" + id).set({ p:p.id, v:kies(p, id) }); }).catch(e => console.warn("nepspeler", e.message));
    }
  });
  // een poppetje kiezen, net als een gewoon team: uit wat nog vrij is, en opnieuw als een ander team sneller was
  const kiezend = new Set();
  async function kiesPop(id){
    const T = () => stand().S.screen === "kies" && stand().vast.find(t => t.id === id && !t.k && alleenNep(t));
    while (T()){
      await slaap(2000 + R() * 5000); if (!T()) break;
      const vrij = QUIZ.FIGS.map(f => f[0]).filter(f => !stand().vast.some(t => t.k && t.fig === f));
      await db.doc("keuze/n" + R().toString(36).slice(2, 10)).set({ t:id, f:vrij[R() * vrij.length | 0], p:T().members[0] });
    }
  }
  luisteraars.push(() => {
    if (stand().S.screen === "kies") for (const t of stand().vast) if (!t.k && !kiezend.has(t.id) && alleenNep(t)){ kiezend.add(t.id); kiesPop(t.id).catch(e => console.warn("nepspeler", e.message)).finally(() => kiezend.delete(t.id)); }
  });
  // vragen aan één team: gooien en kopen, terwijl de tv iets anders laat zien
  let los = null; const gehad = new Set();
  db.doc("bord/game/eigen").onSnapshot(s => {
    los = s.exists ? s.data() : null;
    if (!los || los.r !== stand().S.r) return;
    for (const [id, p] of Object.entries(los.v || {})){
      if (gehad.has(p.id) || !alleenNep(stand().vast.find(t => t.id === id))) continue;
      gehad.add(p.id);
      slaap(1800 + R() * 2200).then(() => { if (los?.v?.[id]?.id === p.id) return db.doc("bord/ans/" + id).set({ p:p.id, v:kies(p, id) }); }).catch(e => console.warn("nepspeler", e.message));
    }
  });
}
const luisteraars = [];
window.NEPSPELERS = { erbij, start, gewijzigd: () => luisteraars.forEach(f => f()) };
})();
