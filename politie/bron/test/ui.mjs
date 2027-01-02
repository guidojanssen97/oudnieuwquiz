// Opent het echte spel in meerdere schermen en speelt via de knoppen. node test/ui.mjs <criminelen> <agenten> <kijkers> <rondes> <map>
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/')('playwright');
import { broker } from './broker.mjs'; import { createServer } from 'http'; import { readFile } from 'fs/promises'; import { mkdirSync } from 'fs';
const [nc, na, nk, nr, uit] = [...process.argv.slice(2, 6).map(Number), process.argv[6] || '/tmp/ui']; mkdirSync(uit, { recursive: true });
const pp = 9000 + Math.floor(Math.random() * 900) * 2, b = await broker(pp), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2' };
const srv = createServer(async (q, r) => { const p = q.url.split('?')[0]; try { const f = await readFile(new URL('../site' + (p === '/' ? '/index.html' : p), import.meta.url)); r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'text/html' }); r.end(f); } catch { r.writeHead(404); r.end(); } }); await new Promise((o) => srv.listen(pp + 1, o));
const url = `http://localhost:${pp + 1}/?mq=ws://localhost:${pp}${process.env.TEMPO ? '&tempo=' + process.env.TEMPO : ''}`, br = await chromium.launch({ executablePath: process.env.CHROME || undefined }); const fouten = [];
const maten = [{ width: 1366, height: 768 }, { width: 390, height: 844 }, { width: 360, height: 640 }, { width: 844, height: 390 }, { width: 390, height: 844 }, { width: 1024, height: 768 }, { width: 412, height: 915 }, { width: 390, height: 844 }, { width: 390, height: 844 }, { width: 390, height: 844 }];
const sp = []; async function open(naam) { const i = sp.length, c = await br.newContext({ viewport: maten[i], hasTouch: maten[i].width < 900, isMobile: maten[i].width < 900, deviceScaleFactor: 1 }), p = await c.newPage(); p.on('pageerror', (e) => fouten.push(naam + ': ' + e.message)); p.on('console', (m) => m.type() === 'error' && fouten.push(naam + ' console: ' + m.text())); await p.goto(url); sp.push({ naam, p, c }); return sp[i]; }
const namen = ['Guido', 'Mia', 'Sem', 'Fien', 'Bas', 'Noor', 'Job', 'Lot', 'Kijk1', 'Kijk2'], foto = (s, n) => s.p.screenshot({ path: `${uit}/${n}.png` }).catch(() => {}), slaap = (t) => new Promise((r) => setTimeout(r, t));
const klaar = async (c) => { console.log('FOUTEN', fouten.length, [...new Set(fouten)].slice(0, 8)); await br.close(); b.stop(); srv.close(); process.exit(c); };
setTimeout(async () => { console.log('TIJD OP'); for (const s of sp) await foto(s, 'vast-' + s.naam); await klaar(2); }, 1000 * (+process.env.TIJD || 110));
const m = await open('Guido'); await foto(m, '00-begin'); await m.p.fill('#naam', 'Guido'); await m.p.click('text=Nieuw potje maken'); await m.p.waitForSelector('.grotecode'); const code = (await m.p.textContent('.grotecode')).trim(); console.log('code', code);
for (let i = 1; i < nc + na; i++) { const s = await open(namen[i]); await s.p.fill('#naam', namen[i]); await s.p.fill('#code', code.toLowerCase()); await s.p.click('text=Meedoen'); await s.p.waitForSelector('.lobby'); await s.p.waitForSelector('text=Je doet mee'); }
// kanten goed zetten
for (let i = 0; i < nc + na; i++) { const w = i < nc ? 'rood' : 'blauw', s = sp[i]; for (let t = 0; t < 20; t++) { if (await s.p.locator(`.kantvak.${w} em:has-text("jij")`).count()) break; await s.p.locator('li:has(em:has-text("jij")) .ib').first().click(); await slaap(400); } }
await foto(sp[0], '01-lobby'); await foto(sp[1], '02-lobby-tel'); await m.p.click('text=Start het spel'); await m.p.waitForSelector('.spel'); await slaap(900);
for (let i = 0; i < nk; i++) { const s = await open('Kijk' + (i + 1)); s.kijk = 1; await s.p.fill('#naam', s.naam); await s.p.fill('#code', code); await s.p.click('text=Meedoen'); await s.p.waitForSelector('.spel'); }
for (const s of sp) if (!s.kijk) { await foto(s, `03-rol-${s.naam}`); await s.p.click('text=Ik ben er klaar voor'); }
const gezien = new Set(); let eind = 0;
async function zet(s) { // één klik op een zinvolle knop
  const p = s.p, h = (await p.locator('.paneel h2').first().textContent({ timeout: 300 }).catch(() => '')) || '', ron = (await p.locator('.ronde b').textContent().catch(() => '')) || '';
  const sl = s.naam + ':' + h.replace(/\b[ABCD]\b|[0-9]/g, '_').slice(0, 26); if (!gezien.has(sl) && !h.includes('kiest')) { gezien.add(sl); await foto(s, `1${String(gezien.size).padStart(2, '0')}-${s.naam}-${h.replace(/\W+/g, '-').slice(0, 30)}`); }
  if (await p.locator('.einde').count()) { s.klaar = 1; return; }
  const gooi = async (sel) => { const q = p.locator(sel), n = await q.count(); if (!n) return false; await q.nth(Math.floor(Math.random() * n)).click({ timeout: 1000 }).catch(() => {}); return true; };
  const prim = p.locator('.paneel .plak .knop:not(.licht):not(:disabled)'); if (await prim.count()) { await prim.first().click({ timeout: 1000 }).catch(() => {}); return; }
  if (!(await p.locator('.aanzet').count())) return;
  if (await p.locator('.agentkeus').count()) { if (await p.locator('.agentkeus .aan:has-text("blijft"),.agentkeus .aan:has(b)').count() || !(await p.locator('.agentkeus .aan').count())) { const q = p.locator('.agentkeus button:not(:disabled):not(:has(b)):not(:has-text("blijft"))'); if (await q.count()) await q.first().click({ timeout: 500 }).catch(() => {}); } return gooi('.tik.mag'); }
  for (const sel of ['.tik.mag', '.planknop:not(.aan)', '.duokeus button:not(.aan)', '.telkeus button:not(:disabled):not(.aan)', '.naarwie button', '.bureaurij .knop:not(.gekozen)']) if (await gooi(sel)) return;
}
while (!sp.filter((s) => !s.kijk).every((s) => s.klaar)) { await Promise.all(sp.map((s) => zet(s).catch((e) => fouten.push(s.naam + ' stap ' + e.message.slice(0, 120))))); const r = parseInt(await m.p.locator('.ronde b').textContent()); if (nr && r > nr) break; await slaap(60); }
await slaap(1500); const teksten = await Promise.all(sp.map((s) => s.p.evaluate(() => [document.querySelector('.ronde b')?.textContent, [...document.querySelectorAll('.pot span')].map((x) => x.textContent).join(' ')].join(' ')))); console.log('stand per scherm', [...new Set(teksten)]); for (const s of sp) await foto(s, '90-eind-' + s.naam); await klaar(0);
