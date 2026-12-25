// bewerk.js: vragen aanpassen vanuit de regie. De oorspronkelijke vragen blijven in het html-bestand van de ronde staan;
// een aanpassing is een los document <ronde>/game/vragen = { at, q:{ sleutel: velden } } dat eroverheen wordt gelegd.
// index.html bewaart datzelfde document ook in de browser en zet het terug in elke nieuwe quiz.
window.BEWERK = (() => {
  const VELDEN = ["v","naam","opties","leugen","goed","uitleg","van","tot","items","antwoord","ok","hints","eenheid"];
  const MEDIA = ["beeld","clip","geluid","fragment"];
  const LET = "ABCDEFGH";
  const sleutel = q => [q.v, q.antwoord, q.naam].filter(Boolean).join("|");
  // e = de aangepaste velden; alleen bekende velden tellen, plaatjes en clips komen altijd uit het bestand
  function leg(q, e){
    if (!e) return q;
    const n = { ...q };
    for (const k of VELDEN) if (k in e) n[k] = e[k];
    if (e.kaal) for (const k of MEDIA) delete n[k];
    return n;
  }
  const media = q => MEDIA.find(k => q[k]);

  // formulier; q = de vraag zoals die nu is, o = de oorspronkelijke
  function html(R, q, o, { esc, norm }){
    const veld = (naam, label, w, x = "") => `<label class="bv">${label}<input name="${naam}" value="${esc(w ?? "")}" autocomplete="off" ${x}></label>`;
    const vak = (naam, label, w, rijen = 2, x = "") => `<label class="bv">${label}<textarea name="${naam}" rows="${rijen}" ${x}>${esc(w ?? "")}</textarea></label>`;
    const groep = (titel, inhoud) => `<fieldset><legend>${titel}</legend>${inhoud}</fieldset>`;
    const kies = (goed, i, wat) => `<label class="bk"><input type="radio" name="goed" value="${i}" ${goed === i ? "checked" : ""}> ${wat}</label>`;
    const uitleg = () => vak("uitleg", "Uitleg bij het onthullen (mag leeg)", q.uitleg);
    const t = R.type;
    let h = vak("v", R.vraag ? "Vraag (leeg: “" + esc(R.vraag) + "”)" : "Vraag", q.v);
    if (t === "leugen") h += veld("naam", "Korte naam in jouw lijst", q.naam) + q.opties.map((x, i) => groep("Bericht " + LET[i], vak("t" + i, "Bericht", x.t) + vak("u" + i, "Uitleg bij het onthullen", x.u, 1) + kies(q.leugen, i, "Dit is de leugen"))).join("");
    if (t === "keuze" || t === "inzet" || t === "kudde") h += groep(t === "kudde" ? "Antwoorden" : "Antwoorden, met een stip bij het goede", Array.from({ length:Math.max(4, q.opties.length) }, (_, i) => `<div class="br">${t === "kudde" ? `<b>${LET[i]}</b>` : kies(q.goed, i, LET[i])}<input name="o${i}" value="${esc(q.opties[i] ?? "")}" autocomplete="off" aria-label="Antwoord ${LET[i]}"></div>`).join(""));
    if (t === "open" || t === "gok") h += veld("antwoord", "Goed antwoord", q.antwoord)
      + vak("ok", "Ook goed rekenen, één per regel. Kleine typefouten zijn vanzelf goed.", q.ok.filter(x => norm(x) !== norm(q.antwoord)).join("\n"), 3);
    if (t === "open" && media(o)) h += `<label class="bk"><input type="checkbox" name="media" ${media(q) ? "checked" : ""}> ${o.beeld ? "Laat het plaatje bij deze vraag zien" : "Speel de muziek of clip bij deze vraag"}</label>`;
    if (t === "gok") h += groep("Hints, van moeilijk naar makkelijk", q.hints.map((x, i) => veld("h" + i, "Hint " + (i + 1), x)).join(""));
    if (t === "marge") h += `<div class="b2">${veld("getal", "Goed antwoord (getal)", String(q.goed).replace(".", ","), `inputmode="decimal"`)}${veld("eenheid", "Eenheid, bijvoorbeeld meter", q.eenheid)}</div>`;
    if (t === "volgorde") h += `<div class="b2">${veld("van", "Bovenaan staat", q.van)}${veld("tot", "Onderaan staat", q.tot)}</div>` + groep("Zet ze hier in de goede volgorde", q.items.map((x, i) => `<div class="br b3"><b>${i + 1}</b><input name="i${i}" value="${esc(x[0])}" autocomplete="off" aria-label="Onderdeel ${i + 1}"><input name="w${i}" value="${esc(x[1])}" autocomplete="off" aria-label="Waarde bij onderdeel ${i + 1}" placeholder="waarde"></div>`).join(""));
    return h + (t === "leugen" || t === "kudde" ? "" : uitleg());
  }

  // leest het formulier; geeft { e } terug of { fout, veld }
  function lees(f, R, q, { norm, num, lijkt }){
    const w = n => (f.elements[n]?.value ?? "").trim(), t = R.type, e = {};
    const mis = (fout, veld) => ({ fout, veld });
    e.v = w("v"); if (!e.v && !R.vraag) return mis("Vul de vraag in.", "v");
    const goed = +(f.querySelector("[name=goed]:checked")?.value ?? -1);
    if (t === "leugen"){
      e.opties = q.opties.map((_, i) => ({ t:w("t" + i), u:w("u" + i) }));
      const leeg = e.opties.findIndex(x => !x.t); if (leeg >= 0) return mis("Vul alle drie de berichten in.", "t" + leeg);
      e.leugen = goed; e.naam = w("naam") || e.opties[0].t.slice(0, 40);
    }
    if (t === "keuze" || t === "inzet" || t === "kudde"){
      const alle = []; for (let i = 0; f.elements["o" + i]; i++) alle.push(w("o" + i));
      e.opties = alle.filter(Boolean);
      if (e.opties.length < 2) return mis("Vul minstens twee antwoorden in.", "o" + alle.findIndex(x => !x));
      if (t !== "kudde"){
        if (!alle[goed]) return mis("Zet de stip bij een ingevuld antwoord.", "o" + Math.max(0, goed));
        e.goed = alle.slice(0, goed).filter(Boolean).length; // lege antwoorden ervoor vallen weg
      }
    }
    if (t === "open" || t === "gok"){
      e.antwoord = w("antwoord"); if (!norm(e.antwoord)) return mis("Vul het goede antwoord in.", "antwoord");
      const rest = w("ok").split("\n").map(x => x.trim()).filter(x => norm(x));
      const was = q.ok.filter(x => norm(x) !== norm(q.antwoord));
      // een heel ander antwoord met de oude varianten er nog onder: die horen er dan niet meer bij
      const oud = rest.join("\n") === was.join("\n") && !lijkt(e.antwoord, q.ok);
      e.ok = [e.antwoord, ...(oud ? [] : rest)];
    }
    if (t === "open" && f.elements.media && !f.elements.media.checked) e.kaal = true;
    if (t === "gok"){
      e.hints = q.hints.map((_, i) => w("h" + i));
      const leeg = e.hints.findIndex(x => !x); if (leeg >= 0) return mis("Vul alle hints in.", "h" + leeg);
    }
    if (t === "marge"){
      e.goed = num(w("getal")); if (!(e.goed > 0)) return mis("Vul als antwoord een getal groter dan nul in.", "getal");
      e.eenheid = w("eenheid");
    }
    if (t === "volgorde"){
      e.van = w("van"); e.tot = w("tot");
      e.items = q.items.map((_, i) => [w("i" + i), w("w" + i)]);
      const leeg = e.items.findIndex(x => !x[0]); if (leeg >= 0) return mis("Vul alle onderdelen in.", "i" + leeg);
    }
    if (f.elements.uitleg) e.uitleg = w("uitleg");
    return { e };
  }
  return { sleutel, leg, html, lees };
})();
