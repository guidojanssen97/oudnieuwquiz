// speelt hele potjes met computerspelers, zonder netwerk; controleert ook of elke kijker dezelfde stand heeft
import { Kamer } from '../src/kamer.js'; import { speel, C, AFST, BUREAUS } from '../src/spel.js';
globalThis.localStorage = { d: {}, get length() { return 0; }, getItem() { return null; }, setItem() {}, removeItem() {}, key() {} }; globalThis.sessionStorage = globalThis.localStorage;
const [nc, na, N] = process.argv.slice(2).map(Number); let win = 0, rondes = 0, leeg = 0, tot = 0, red = {}, t0 = Date.now(), ar = 0;
for (let g = 0; g < N; g++) {
  const k = new Kamer('TEST'); k.slot = null; const { Ik, nieuwIk, kamerSleutel } = await import('../src/geheim.js'); const { Speler } = await import('../src/kamer.js');
  k.ik = await Ik.laad(await nieuwIk()); k.ikS = new Speler(k, k.ik); k.host = true; k.k = await kamerSleutel('TEST'); k.botStil = true; await k._zetLobby({});
  for (let i = 0; i < nc; i++) await k.bot('c'); for (let i = 0; i < na; i++) await k.bot('a'); await k.startSpel(); k.lijn = { stuur() {} }; k.online = 1;
  const { bot, P } = await import('../src/bot.js'); Object.assign(P, JSON.parse(process.env.P || '{}')); let n = 0;
  while (k.S.fase !== 'einde') { if (n++ > 4000) throw new Error('vast in ' + k.S.fase + ' ' + k.S.wacht); const f = k.S.fase; if (f === 'toon') { await k.rij; for (const b of k.bots) { await b.onthul(); } await k.rij; if (k.S.fase === 'toon') await new Promise((r) => setTimeout(r, 2)); continue; } if ((k.S.stap?.kijk && !k._nt()) || k.S.fase === 'open') await new Promise((r) => setTimeout(r, 5)); for (const b of k.bots) if (k.S.fase !== 'open' && k.S.fase !== 'toon' && k.S.wacht.includes(b.id)) { await b.bekijk(); await bot(b, k); await k.rij; break; } }
  const S = k.S; if (S.einde.win === 'c') win++; red[S.einde.reden] = (red[S.einde.reden] || 0) + 1; rondes += S.uit.length; for (const u of S.uit) { tot++; if (!u.overval.length) leeg++; ar += u.borg; } (globalThis.len ||= []).push(S.uit.length);
}
console.log(`${nc}x${na}: criminelen ${(100 * win / N).toFixed(0)}% van ${N}`, red, 'rondes', (rondes / N).toFixed(1), 'leeg', (100 * leeg / tot).toFixed(0) + '%', 'langste', Math.max(...len), 'arrestaties', (ar / N).toFixed(1), ((Date.now() - t0) / N).toFixed(0) + 'ms/potje'); process.exit();
