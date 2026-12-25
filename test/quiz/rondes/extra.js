// extra.js: minigames waarbij de telefoon een eigen scherm heeft: bakken, onthouden, stapelen, aankleden en overleggen.
// De telefoon laadt alleen de schermen (PAD), de tv ook de spellen zelf (SPEL).
(()=>{
const {META,PAD}=SPELEN;
// nieuwe spellen staan eerst alleen op de testpagina; haal een spel uit deze lijst om het ook in de echte quiz te zetten
const PROEF=[],TEST=/\/test\//.test(location.pathname);
const NIEUW={
 bakken:{n:"Oliebollen bakken",tel:"punten",duel:1,eigen:1,u:"Jouw oliebollen liggen recht voor je poppetje. Tik een bol op je telefoon aan om hem eruit te scheppen. Goudbruin levert 2 punten op, bijna goed 1. Rauw of zwart is niets waard.",s:"Schep ze er goudbruin uit"},
 orkest:{n:"Vuurwerkorkest",maat:"pijlen onthouden",heel:1,duel:1,eigen:1,u:"Onthoud de volgorde van de vuurpijlen en speel hem samen na. Ieder heeft zijn eigen kleuren op de telefoon. Na elke ronde wordt de reeks langer. Bij de tweede fout ligt je team eruit.",s:"Kijk, onthoud en speel na"},
 toren:{n:"Champagnetoren",maat:"glazen",heel:1,duel:1,eigen:1,u:"Zet om de beurt een glas op de toren van je team. Wie niet aan de beurt is, houdt hem recht. Zakt hij naar links? Tik dan op Rechts om hem terug te duwen, en andersom. Valt hij om, dan is het klaar. Bij 12 glazen is de toren af.",s:"Stapelen en recht houden"},
 kleed:{n:"Kleed de Kerstman aan",maat:"dingen goed",heel:1,duel:1,eigen:1,u:"Kijk goed hoe de Kerstman eruitziet. Daarna gaat het gordijn dicht en kleden jullie hem uit het hoofd aan. Ieder doet zijn eigen deel. Overleggen mag!",s:"Kijk goed en kleed hem na"},
 boom:{n:"Kerstboom optuigen",soort:"ploeg",gem:1,heel:1,duel:1,eigen:1,u:"De helft van je ploeg ziet het voorbeeld, de andere helft hangt de versiering op. Roep dus wat waar moet hangen! Na de eerste boom wisselen jullie. Wie als eerste twee bomen af heeft, wint.",s:"Roepen en ophangen"}};
for(const k in NIEUW)if(TEST||!PROEF.includes(k))META[k]=NIEUW[k];

// ---------- wat telefoon en tv allebei moeten weten ----------
const KLEUR=["#ff4d5e","#ffcf3f","#3ddc84","#3d9bff","#b77bff","#ffffff"],TEKEN=["●","▲","■","★","♥","◆"];
// aankleden: welke dingen er zijn en waaruit je kiest. Speler 1 doet het hoofd, 2 de jas, 3 de rest (nummer modulo het aantal spelers).
const DEEL=[
 {n:"Op zijn hoofd",o:["Kerstmuts","Hoge hoed","Gewei","Feesthoed"]},{n:"Kleur van de jas",o:["Rood","Groen","Blauw","Paars"],k:["#d92b3c","#1f9a58","#2f6fe0","#8a45d6"]},{n:"Kleur van de broek",o:["Rood","Zwart","Geel","Roze"],k:["#d92b3c","#2a2f45","#f2b61f","#ff7fb8"]},
 {n:"Voor zijn ogen",o:["Niets","Ronde bril","Zonnebril","Skibril"]},{n:"Op de jas",o:["Niets","Strepen","Stippen","Een ster"]},{n:"Aan zijn voeten",o:["Laarzen","Klompen","Pantoffels","Zwemvliezen"]},
 {n:"Kleur van de baard",o:["Wit","Oranje","Zwart","Lichtblauw"],k:["#ffffff","#f0802a","#33323c","#8fd8ff"]},{n:"Om zijn nek",o:["Niets","Gele sjaal","Groene sjaal","Bellen"]},{n:"In zijn hand",o:["Zuurstok","Champagne","Vuurpijl","Oliebol"]}];
const SIER=["Rode bal","Blauwe bal","Gouden ster","Zuurstok","Klok","Paarse strik"];
// plekken in de boom: x van -1 tot 1 en hoogte van 0 tot 1, per rij van boven naar beneden
const rijen=l=>l.flatMap((n,r)=>Array.from({length:n},(_,i)=>{const h=l.length<2?.5:.76-r*.3,b=.2+(1-h)*.62;return {x:n<2?0:(i/(n-1)*2-1)*b,h,rij:["boven","in het midden","onder"][r],kol:n<2?"":n===2?["links","rechts"][i]:n===3?["links","midden","rechts"][i]:["helemaal links","links","rechts","helemaal rechts"][i]}}));
const BOOM=[rijen([1,2,3]),rijen([2,3,4])];
const waar=p=>!p.kol?"helemaal bovenin":p.kol==="midden"?(p.rij==="in het midden"?"precies in het midden":"midden "+p.rij):p.kol+" "+p.rij;

// ---------- schermen op de telefoon ----------
if(typeof document!=="undefined"&&!document.getElementById("xcss")){const c=document.createElement("style");c.id="xcss";c.textContent=`
#tel .xp{flex:1;display:flex;flex-direction:column;gap:12px;touch-action:none;padding-bottom:12px;min-height:0}#tel .xp .tip{margin:0;text-align:center;font-weight:800;color:var(--ink);min-height:1.5em}
#tel .xp button{touch-action:none;min-height:0;margin:0;text-align:center;justify-content:center}
#tel .pan{flex:1;display:grid;gap:12px;background:radial-gradient(circle at 50% 40%,#f0b440,#b87414);border:8px solid #3a4258;border-radius:28px;padding:14px;max-height:62vh}
#tel .pan button{border:0;border-radius:22px;background:rgba(80,40,5,.28);display:flex;align-items:center;justify-content:center;gap:16px;font:400 22px "Archivo Black",sans-serif;color:#fff}
#tel .pan button::before{content:"";width:54px;height:50px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#fff2cf,#e2b566 60%,#b98235);box-shadow:0 5px 0 rgba(70,35,0,.5);transition:transform .12s}#tel .pan button.in::before{transform:translateY(-16px) scale(1.12)}
#tel .kl{flex:1;display:grid;grid-template-columns:repeat(var(--n),1fr);gap:14px;max-height:56vh}#tel .kl button{border:0;border-radius:26px;font-size:64px;color:rgba(10,18,45,.78);box-shadow:0 9px 0 rgba(0,0,0,.35);display:grid;place-items:center;transition:opacity .2s}#tel .kl button.in{transform:translateY(7px);box-shadow:0 2px 0 rgba(0,0,0,.35);filter:brightness(1.25)}
#tel .xdof{opacity:.32}
#tel .zet{border:0;border-radius:28px;flex:1.3;max-height:34vh;background:radial-gradient(circle at 35% 28%,#fff0b0,#ffcf3f 65%);box-shadow:0 9px 0 #a87d10;color:#1a1206;font:400 34px "Archivo Black",sans-serif}#tel .zet.in{transform:translateY(7px);box-shadow:0 2px 0 #a87d10}
#tel .duwen{flex:1;margin-top:8px;display:grid;grid-template-columns:1fr 1fr;gap:14px;max-height:36vh}#tel .duwen button{border:0;border-radius:28px;background:radial-gradient(circle at 35% 28%,#7dbcff,#2f6fe0 65%);box-shadow:0 9px 0 #173f8c;color:#fff;font:400 24px "Archivo Black",sans-serif;display:grid;place-content:center;gap:4px}#tel .duwen button b{font-size:54px;line-height:1}#tel .duwen button.in{transform:translateY(7px);box-shadow:0 2px 0 #173f8c}
#tel .duwen button.nodig{outline:6px solid var(--gold);animation:xduw .5s infinite alternate}@keyframes xduw{to{filter:brightness(1.35)}}
#tel .xp.scrol{overflow:auto;touch-action:pan-y}#tel .rijt{display:grid;gap:6px}#tel .rijt h3{margin:0;font-size:16px}#tel .rijt div{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#tel .rijt button{touch-action:manipulation;padding:4px 2px 6px;border-radius:14px;border:3px solid var(--line);background:#16284f;font-size:12px;line-height:1.1;display:grid;justify-items:center;gap:3px;color:#fff}#tel .rijt button svg{width:100%;max-width:62px;aspect-ratio:1}#tel .rijt button.nu{border-color:var(--gold);background:#2b4a8c}
#tel .xp .pri{min-height:56px;touch-action:manipulation}
#tel .bm{flex:1;min-height:0;display:grid;place-items:center}#tel .bm svg{height:100%;width:100%;max-height:54vh}#tel .keuze{display:flex;gap:8px;justify-content:center}#tel .keuze button{flex:1 1 0;max-width:120px;border-radius:16px;border:3px solid var(--line);background:#16284f;padding:6px;font-size:12px;color:#fff;display:grid;justify-items:center}#tel .keuze button svg{width:46px;height:46px}#tel .keuze button.nu{border-color:var(--gold);background:#2b4a8c}`;document.head.append(c)}
// elk scherm stuurt een lijst van alles wat je deed; gaat er een bericht verloren, dan zit het in het volgende
function basis(el,stuur,html){
  el.innerHTML=`<div class="xp">${html}</div>`;const o={w:el.firstElementChild,z:null,d:null,x:0};let n=0,log=[],laatst=0,wacht=0,dicht=false;
  const nu=()=>{clearTimeout(wacht);wacht=0;laatst=Date.now();stuur({z:o.z,x:o.x,e:[n,log]})};
  o.zend=()=>{if(wacht)return;const d=60-(Date.now()-laatst);d<=0?nu():wacht=setTimeout(nu,d)};o.doe=v=>{if(!o.z)return;n++;log=[...log,v].slice(-14);navigator.vibrate?.(14);o.zend()};
  o.tip=t=>{const e=o.w.querySelector(".tip");if(e&&e.textContent!==t)e.textContent=t};
  let me=null;try{me=JSON.parse(localStorage.getItem(QDB.key("me")))}catch{}
  if(me)QDB.luister("zie-"+me,(_,d)=>{if(dicht||!d?.z)return;const nieuw=d.z!==o.z;if(nieuw){o.z=d.z;n=d.n||0;log=[];o.x=0}o.d=d;o.toon?.(d,nieuw)});
  const hart=setInterval(()=>{if(Date.now()-laatst>900)nu()},450);nu();o.stop=()=>{dicht=true;clearInterval(hart);clearTimeout(wacht)};return o}
const druk=(b,op,los)=>{b.onpointerdown=e=>{e.preventDefault();if(b.disabled)return;b.classList.add("in");op()};b.onpointerup=b.onpointercancel=b.onpointerleave=()=>{if(!b.classList.contains("in"))return;b.classList.remove("in");los?.()};b.oncontextmenu=e=>e.preventDefault()};
const svg=(t,v="0 0 60 60")=>`<svg viewBox="${v}" aria-hidden="true">${t}</svg>`;
const sier=(i,x=30,y=30,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${i<2?`<circle r="17" cy="3" fill="${["#ff3b50","#2f86ff"][i]}"/><circle r="5" cx="-6" cy="-3" fill="#fff" opacity=".7"/><rect x="-4" y="-19" width="8" height="7" rx="2" fill="#ffd34d"/>`:i===2?`<path d="M0-21 6-7 21-6 9 4 13 19 0 11-13 19-9 4-21-6-6-7Z" fill="#ffc928"/>`:i===3?`<path d="M-7 21V-8a9 9 0 0 1 18 0v3" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M-7 21V-8a9 9 0 0 1 18 0v3" fill="none" stroke="#f0344a" stroke-width="9" stroke-dasharray="7 7"/>`:i===4?`<path d="M0-19c12 0 12 14 13 22l5 9h-36l5-9c1-8 1-22 13-22Z" fill="#ffb21f"/><circle cy="15" r="5" fill="#a86a00"/>`:`<path d="M0 0-20-13v24ZM0 0 20-13v24Z" fill="#b45cff"/><path d="M-3 2-9 21M3 2 9 21" stroke="#b45cff" stroke-width="6"/><circle r="6" fill="#d9a8ff"/>`}</g>`;
const beeld=(t,o)=>{const k=DEEL[t].k?.[o];return svg([
 ()=>["<path d='M12 42C14 18 34 8 50 26L46 30C40 26 42 34 48 42Z' fill='#e5344a'/><circle cx='50' cy='28' r='6' fill='#fff'/><rect x='8' y='40' width='44' height='10' rx='5' fill='#fff'/>","<rect x='17' y='10' width='26' height='32' fill='#39415f'/><rect x='17' y='32' width='26' height='7' fill='#e5344a'/><rect x='7' y='41' width='46' height='7' rx='3' fill='#39415f'/>","<path d='M22 52C20 34 12 32 10 12M15 28 5 24M38 52C40 34 48 32 50 12M45 28 55 24' stroke='#b57a45' stroke-width='6' fill='none' stroke-linecap='round'/>","<path d='M30 6 48 50H12Z' fill='#3dc9ff'/><circle cx='30' cy='7' r='6' fill='#ffcf3f'/><circle cx='28' cy='28' r='4' fill='#ff5fa8'/><circle cx='36' cy='41' r='4' fill='#ffcf3f'/><circle cx='22' cy='42' r='4' fill='#fff'/>"][o],
 ()=>`<path d='M18 10h24l14 14-8 9-5-4v25H17V29l-5 4-8-9Z' fill='${k}'/><path d='M30 10v44' stroke='#fff' stroke-width='5'/>`,
 ()=>`<path d='M14 8h32l3 46H34L30 26 26 54H11Z' fill='${k}' stroke='#fff' stroke-width='1.5'/>`,
 ()=>["<path d='M14 14 46 46M46 14 14 46' stroke='#8fa3d6' stroke-width='6' stroke-linecap='round'/>","<g fill='none' stroke='#ffcf3f' stroke-width='4'><circle cx='17' cy='31' r='11'/><circle cx='43' cy='31' r='11'/><path d='M28 31h4'/></g>","<path d='M3 22h54v5c0 12-6 16-13 16s-11-5-12-12h-4c-1 7-5 12-12 12S3 39 3 27Z' fill='#0a0d18' stroke='#aab6dd' stroke-width='2'/>","<rect x='4' y='17' width='52' height='27' rx='12' fill='#ff8a1f'/><rect x='9' y='22' width='42' height='17' rx='8' fill='#5fe0ff'/>"][o],
 ()=>["<path d='M14 14 46 46M46 14 14 46' stroke='#8fa3d6' stroke-width='6' stroke-linecap='round'/>","<path d='M8 14h44M8 30h44M8 46h44' stroke='#fff' stroke-width='8'/>","<g fill='#fff'><circle cx='15' cy='16' r='7'/><circle cx='42' cy='14' r='7'/><circle cx='28' cy='32' r='7'/><circle cx='13' cy='47' r='7'/><circle cx='45' cy='46' r='7'/></g>","<path d='M30 6 37 23 55 24 41 35 46 53 30 43 14 53 19 35 5 24 23 23Z' fill='#ffcf3f'/>"][o],
 ()=>["<path d='M18 8h18v28l16 6v10H18Z' fill='#262b40' stroke='#8fa3d6' stroke-width='1.5'/>","<path d='M8 24c14-6 20 8 34 6 8-2 14 2 13 6-1 12-12 16-28 16S6 44 8 24Z' fill='#ffc21f'/>","<path d='M8 26c10-6 18-4 24 4 10 2 22 4 22 12 0 6-6 8-24 8S6 50 8 26Z' fill='#ff7fb8'/><circle cx='34' cy='30' r='8' fill='#fff'/>","<path d='M22 8h12l20 40-13-4-6 8-8-8-8 8-13-4Z' fill='#1fc98a'/>"][o],
 ()=>`<path d='M8 14c4 10 14 8 22 8s18 2 22-8c4 22-6 40-22 42C14 54 4 36 8 14Z' fill='${k}' stroke='#8fa3d6' stroke-width='1.5'/><path d='M21 28q9 7 18 0' stroke='#c2344a' stroke-width='4' fill='none'/>`,
 ()=>["<path d='M14 14 46 46M46 14 14 46' stroke='#8fa3d6' stroke-width='6' stroke-linecap='round'/>",...["#ffd02e","#1fc46a"].map(c=>`<path d='M8 14q22 16 44 0v11q-9 7-14 8v21H27V34Q14 32 8 25Z' fill='${c}'/>`),"<path d='M6 14q24 30 48 0' stroke='#e5344a' stroke-width='6' fill='none'/><g fill='#ffcf3f'><circle cx='12' cy='26' r='7'/><circle cx='30' cy='34' r='8'/><circle cx='48' cy='26' r='7'/></g>"][o],
 ()=>[sier(3,28,32,1.05),"<path d='M22 6h16l3 16c0 8-5 11-9 12v15h9v6H19v-6h9V34c-4-1-9-4-9-12Z' fill='#cfe8ff'/><path d='M21 16h18l1 7c0 6-5 8-10 8s-10-2-10-8Z' fill='#ffc93f'/>","<path d='M30 3 40 18H20Z' fill='#ffcf3f'/><rect x='22' y='18' width='16' height='22' fill='#e5344a'/><path d='M30 40v18' stroke='#d9b98a' stroke-width='4'/>","<circle cx='30' cy='33' r='21' fill='#c17a2c'/><path d='M11 27c4-20 34-20 38 0-6 6-8-2-14 3-6 4-8-4-12 0s-8 2-12-3Z' fill='#fff'/>"][o]][t]())};
const boomSvg=(plek,wat,open)=>svg(`<path d="M100 18 146 86H124L166 150H138L184 222H16L62 150H34L76 86H54Z" fill="#1d8a55"/><rect x="88" y="222" width="24" height="16" fill="#7a4a26"/><path d="M100 2 106 14 119 15 109 24 112 37 100 30 88 37 91 24 81 15 94 14Z" fill="#ffd23f"/>`+plek.map((p,i)=>{const x=100+p.x*82,y=222-p.h*178;return `<g data-p="${i}">${open?`<circle cx="${x}" cy="${y}" r="24" fill="#0b1630" opacity=".3"/>`:""}<circle cx="${x}" cy="${y}" r="19" fill="${wat[i]==null||wat[i]<0?"#0d5a38":"#0b3d2a"}" stroke="#fff" stroke-width="2" stroke-dasharray="${wat[i]>=0?"0":"5 4"}"/>${wat[i]>=0?sier(wat[i],x,y,.78):wat[i]===-2?`<text x="${x}" y="${y+8}" text-anchor="middle" font-size="22" font-weight="900" fill="#fff" opacity=".45">?</text>`:""}</g>`}).join(""),"0 0 200 240");

PAD.bakken=(el,stuur)=>{const o=basis(el,stuur,`<p class="tip"></p><div class="pan"></div>`);let L=0;const maak=n=>{if(n===L)return;L=n;const w=o.w.querySelector(".pan");w.innerHTML=Array.from({length:n},(_,i)=>`<button data-i="${i}">${n===3?["Achter","Midden","Voor"][i]:["Achteraan","Tweede","Derde","Vooraan"][i]}</button>`).join("");w.querySelectorAll("button").forEach((b,i)=>druk(b,()=>o.doe(i)))};maak(3);
  o.toon=d=>{maak(d.l||3);o.tip(d.over==null?"Kijk op de tv naar de kleur":d.over?`Nog ${d.over} te scheppen`:"Alles is eruit!")};return o.stop};
PAD.orkest=(el,stuur)=>{const o=basis(el,stuur,`<p class="tip"></p><div class="kl"></div>`);let sig="";o.toon=d=>{const w=o.w.querySelector(".kl"),s=(d.c||[]).join();if(s!==sig){sig=s;w.style.setProperty("--n",d.c.length>3?2:d.c.length===1?1:d.c.length);w.innerHTML=d.c.map(c=>`<button style="background:${KLEUR[c]}">${TEKEN[c]}</button>`).join("");w.querySelectorAll("button").forEach((b,i)=>druk(b,()=>o.d?.f==="speel"&&o.doe(d.c[i])))}w.classList.toggle("xdof",d.f!=="speel");o.tip({kijk:"Kijk naar de tv en onthoud",speel:"Speel na! Dit zijn jouw kleuren",klaar:"Goed zo, het klopt!",fout:"Helaas, dat was fout",uit:"Jullie liggen eruit"}[d.f]||"")};return o.stop};
PAD.toren=(el,stuur)=>{const o=basis(el,stuur,`<p class="tip"></p><button class="zet">Zet neer!</button><div class="duwen"><button data-x="-1"><b>◀</b>Links</button><button data-x="1"><b>▶</b>Rechts</button></div>`),zet=o.w.querySelector(".zet"),dw=o.w.querySelector(".duwen");let sinds=0,was=null;
  druk(zet,()=>{if(Date.now()-sinds>350)o.doe(1)});let houd=0;const laat=()=>{clearInterval(houd);houd=0},stop0=o.stop;o.stop=()=>{laat();stop0()};
  // elke tik gaat als een los duwtje mee in de lijst, zodat ook een heel korte tik altijd aankomt; vasthouden blijft duwen
  dw.querySelectorAll("button").forEach(b=>druk(b,()=>{const d=+b.dataset.x<0?"l":"r";laat();o.doe(d);houd=setInterval(()=>b.classList.contains("in")?o.doe(d):laat(),300)},laat));
  o.toon=d=>{if(was!==d.b){was=d.b;sinds=Date.now();if(d.b)navigator.vibrate?.([40,40,40]);if(d.b&&!d.solo){laat();dw.querySelectorAll(".in").forEach(b=>b.classList.remove("in"))}}if(d.k)laat();dw.querySelectorAll("button").forEach(b=>b.classList.toggle("nodig",!!d.s&&+b.dataset.x===-d.s));zet.hidden=!d.b;dw.hidden=!!(d.b&&!d.solo);zet.style.display=d.b?"":"none";dw.style.display=dw.hidden?"none":"";o.w.classList.toggle("xdof",!!d.k);o.tip(d.k||(d.b&&!d.solo?"Jij zet nu een glas neer":d.s?`Hij valt naar ${d.s<0?"links":"rechts"}! Duw naar ${d.s<0?"rechts":"links"}`:d.b?"Zet een glas neer en houd de toren recht":"De toren staat recht"))};return o.stop};
PAD.kleed=(el,stuur)=>{const o=basis(el,stuur,`<p class="tip"></p><div class="rn" style="display:grid;gap:12px"></div><button class="pri" hidden>Klaar!</button>`),rn=o.w.querySelector(".rn"),kl=o.w.querySelector(".pri");o.w.classList.add("scrol");let sig="",keus={},klaar=false;const knop=()=>{const t=o.d?.t||[];kl.hidden=o.d?.f!=="maak"||klaar||t.some(i=>!(i in keus))};
  kl.onclick=()=>{klaar=true;o.doe("k");knop();o.tip("Klaar! Overleg gerust nog even mee")};
  o.toon=d=>{const s=d.z+d.r+d.f;if(s!==sig){sig=s;klaar=!!d.k;keus={};rn.innerHTML=d.f==="maak"?d.t.map(t=>`<div class="rijt" data-t="${t}"><h3>${DEEL[t].n}</h3><div>${DEEL[t].o.map((n,i)=>`<button data-o="${i}">${beeld(t,i)}${n}</button>`).join("")}</div></div>`).join(""):"";
      rn.querySelectorAll("button").forEach(b=>b.onclick=()=>{const t=+b.closest("[data-t]").dataset.t,i=+b.dataset.o;keus[t]=i;b.parentNode.querySelectorAll("button").forEach(q=>q.classList.toggle("nu",q===b));o.doe([t,i]);knop()})}
    knop();if(!klaar||d.f!=="maak")o.tip({kijk:"Kijk goed naar de Kerstman op de tv!",maak:d.t?.length>1?"Hoe zag dit eruit? Kies en druk op Klaar":"Hoe zag dit eruit?",toon:"Kijk op de tv wat goed is",help:"Jij mag deze ronde meedenken met je team"}[d.f]||"")};return o.stop};
PAD.boom=(el,stuur)=>{const o=basis(el,stuur,`<p class="tip"></p><div class="bm"></div><div class="keuze"></div><button class="pri" hidden>Houd vast om te kijken</button>`),bm=o.w.querySelector(".bm"),kz=o.w.querySelector(".keuze"),ky=o.w.querySelector(".pri");let vast=null,sig="",ksig="",kijkt=false;
  const teken=()=>{const d=o.d;if(!d?.b&&d?.b!==0)return;const plek=BOOM[d.b],ziet=d.v&&(!d.o||kijkt);ky.hidden=!(d.v&&d.o);const s=JSON.stringify([d.b,ziet?d.v:d.h,ziet]);if(s!==sig){sig=s;bm.innerHTML=boomSvg(plek,ziet?d.v:d.h,!ziet);if(!ziet)bm.querySelectorAll("[data-p]").forEach(g=>g.onpointerdown=e=>{e.preventDefault();if(vast==null)return o.tip("Kies eerst een versiering");o.d.h[+g.dataset.p]=vast;o.doe([d.b,+g.dataset.p,vast]);teken()})}
    const k=(d.o||[]).join();if(k!==ksig){ksig=k;vast=null;kz.innerHTML=(d.o||[]).map(i=>`<button data-o="${i}">${svg(sier(i))}${SIER[i]}</button>`).join("");kz.querySelectorAll("button").forEach(b=>b.onpointerdown=e=>{e.preventDefault();vast=+b.dataset.o;kz.querySelectorAll("button").forEach(q=>q.classList.toggle("nu",q===b))});if(d.o?.length===1)kz.querySelector("button").onpointerdown(new Event("x"))}
    o.tip(d.o&&d.v?"Kijk, kies en hang op":d.o?"Hang op wat je ploeg roept":"Jij ziet het voorbeeld. Roep wat waar moet!")};
  druk(ky,()=>{kijkt=true;teken()},()=>{kijkt=false;teken()});o.toon=teken;return o.stop};

if(!window.W3||!SPELEN.SPEL)return;

// ---------- vanaf hier alleen op de tv ----------
const {T,TAU,R,clamp,mix,zacht,sr,Bouw,bol,halve,cil,kegel,ring,pil,blok,ster,MAT,P,beweeg,doek,bordje}=W3;
const {SPEL,hulp}=SPELEN,{V,tussen,pak,ST,KL,buiten,grondvlak,publiek,rij,dorp,bos,slingers,altijd,wolk}=hulp;
const NOOT=[392,440,523,587,659,784];
const schud=l=>{const a=[...l];for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const gooiWeg=(A,m)=>{if(!m)return;m.removeFromParent();m.traverse(o=>{if(o.geometry&&!o.geometry.bewaar&&!o.isSprite)o.geometry.dispose()});if(m.isSprite){m.material.map.dispose();m.material.dispose()}};
// woorden die even omhoog zweven
const zwevers=A=>{const l=[];return {zeg(t,k,x,y,z,h=.8,ms=1.1){const m=bordje(t,k,{h});m.position.set(x,y,z);A.sc.add(m);l.push({m,a:0,ms})},stap(dt){for(const o of [...l]){o.a+=dt;o.m.position.y+=dt*1.5;o.m.material.opacity=clamp((o.ms-o.a)*3,0,1);if(o.a>o.ms){gooiWeg(A,o.m);l.splice(l.indexOf(o),1)}}}}};
// een bordje dat steeds een andere tekst krijgt
const tekst=(A,x,y,z,h=.8)=>{const op=A.sc||A;let m=null,was=null;return (t,k="#ffffff")=>{if(was===t+k)return;was=t+k;gooiWeg(A,m);m=null;if(!t)return;m=bordje(t,k,{h});m.position.set(x,y,z);op.add(m)}};
// de spelers van elk team, met de plek van hun team op een rij naast elkaar
const ploegen=(A,W)=>A.teams.map((t,i)=>({t,i,x:(i-(A.teams.length-1)/2)*W,l:A.sp.filter(p=>p.ti===i)}));
const vast=p=>{p.vast=p.eigen=1;p.q=[]};
const sluit=(A,l,rang,toon)=>{for(const q of l)for(const p of q.l){p.v=rang(q);p.w=toon(q);p.uit=true}A.stop()};
const avond=(A,o={})=>{buiten(A,{n:1,...o});grondvlak(A,"#cfdcff")};

// ---------- oliebollen bakken ----------
// Elke speler heeft een eigen rij in het vet. Er komen er een vast aantal, dus het spel is vanzelf klaar.
SPEL.bakken=A=>{
  avond(A);const mm=Math.max(...A.maten),L=mm<2?4:3,PER=mm<2?16:12,B=1.75,GAT=1.7,D=1.62,breed=A.maten.reduce((s,m)=>s+m*B,0)+GAT*(A.teams.length-1),b=new Bouw(),ZB=-(L/2*D+.55),ZV=L/2*D+.5,zw=zwevers(A);
  const og=(()=>{const q=new Bouw();q.add(bol(.6,18,14),"#ffffff",0,0,0,{sy:.84});q.add(bol(.42,12,9),"#ffffff",.24,.12,.16);q.add(bol(.4,12,9),"#ffffff",-.26,.1,-.12);for(const [x,y,z] of [[.3,.38,.32],[-.2,.42,.3],[-.42,.3,-.1],[.1,.48,-.25],[.48,.24,-.12],[0,.36,.46]])q.add(bol(.075,6,5),"#3a2010",x,y,z);return q.geo()})(),sg=(()=>{const q=new Bouw();q.add(bol(.5,14,8),"#ffffff",0,.22,0,{sy:.5});return q.geo()})();
  const kl=[[0,"#fbeec4"],[.45,"#f0cd80"],[.75,"#e3a544"],[.92,"#c9761c"],[1.08,"#b5641a"],[1.25,"#6d3513"],[1.5,"#17100d"]].map(([q,k])=>[q,new T.Color(k)]),verf=(c,q)=>{let i=0;while(i<kl.length-2&&q>kl[i+1][0])i++;const [a,k]=kl[i],[z,l]=kl[i+1];return c.copy(k).lerp(l,clamp((q-a)/(z-a),0,1))};
  const vet=[],col=[];let x=-breed/2;A.teams.forEach((t,ti)=>{const l=A.sp.filter(p=>p.ti===ti),w=l.length*B,cx=x+w/2,dz=L*D;
    b.add(blok(w+.7,1,dz+.9,.16),"#39415c",cx,.42,0);b.add(blok(w+.72,.5,.1,.04),t.c,cx,.5,dz/2+.47);b.add(blok(w+.5,.12,1.25,.05),"#f7ecd8",cx,.5,ZV+.75);
    const m=new T.Mesh(new T.PlaneGeometry(w+.25,dz+.4),new T.MeshStandardMaterial({color:"#e2a02c",roughness:.12,metalness:.1,envMapIntensity:.8,emissive:"#8a4a00",emissiveIntensity:.35}));m.rotation.x=-Math.PI/2;m.position.set(cx,.96,0);m.receiveShadow=true;A.sc.add(m);vet.push({m,w,dz});
    for(let i=1;i<l.length;i++)b.add(blok(.07,.12,dz+.3,.03),"#8b93b3",x+i*B,.98,0);
    l.forEach((p,i)=>{vast(p);p.x=x+(i+.5)*B;p.z=ZB-.55;p.y=.35;p.ry=0;p.v=0;p.nog=PER;p.af=0;p.bak=Array.from({length:L},(_,j)=>({j,o:null,wacht:.3+j*.5+R()*.8}))});b.add(blok(w+.7,.36,1.6,.08),"#8a5a34",cx,.16,ZB-.55);x+=w+GAT});
  for(const s of [-1,1])P.kraam(b,s*(breed/2+4.4),0,-3.6,-s*.35,s>0?"#0f9f98":"#e5344a",1.2);dorp(A,b,-13,-38,38);bos(b,12,-36,36,-8,8,(x)=>Math.abs(x)>breed/2+6);A.sc.add(b.mesh());publiek(A,rij(-breed*.45,breed*.45,0,-7.4,Math.round(breed*.8)));slingers(A,[[[-breed/2-2,5.4,-5.8],[breed/2+2,5.4,-5.8],40,1]]);
  A.cam={p:V(0,8.2+breed*.41,6.6+breed*.47+Math.max(0,A.sp.length-13)*.75),k:V(0,.7,-.95-Math.max(0,breed-14)*.2)};const vlieg=[];
  const nieuw=(p,v)=>{p.nog--;const h=1-p.nog/PER,m=new T.Mesh(og,new T.MeshStandardMaterial({vertexColors:true,roughness:.55}));m.castShadow=true;m.rotation.y=R()*6;A.sc.add(m);v.o={m,q:0,v:1/(tussen(4.2,8.8)*mix(1.05,.72,h)),y:4,x:p.x,z:(v.j-(L-1)/2)*D,fase:R()*9}};
  const eruit=(p,v,zwart)=>{const o=v.o,g=!zwart&&o.q>.88&&o.q<1.14,bij=!zwart&&!g&&o.q>.74&&o.q<1.28,n=g?2:bij?1:0;v.o=null;v.wacht=tussen(.25,.9);p.v+=n;p.af++;p.bord(p.v);p.f.fase=0;p.blij=n?.5:0;p.schep=.3;
    zw.zeg(g?"Goudbruin!":zwart||o.q>=1.28?"Zwart":bij?o.q<1?"Bijna":"Net te lang":"Rauw",g?"#ffd23f":bij?"#ffffff":"#ff9aa5",o.x,2.1,o.z,g?.72:.6);if(g){A.g.munt();A.vonk.knal(o.x,1.6,o.z,["#ffd23f","#ffffff"],14,4,.5,3)}else if(!n)A.g.kwijt();if(o.q>1.2)for(let i=0;i<10;i++)A.pluis.een(o.x,1.3,o.z,tussen(-.6,.6),tussen(2,4),tussen(-.6,.6),"#4a4558",1.1,-1);
    if(n){const s=new T.Mesh(sg,MAT.stof);s.position.y=.18;s.visible=g;o.m.add(s)}vlieg.push({m:o.m,a:0,x:o.x,z:o.z,tx:n?p.x+((p.goed=(p.goed||0)+1)%3-1)*.45:o.x+tussen(-1,1),tz:n?ZV+.62+((p.goed/3|0)%2)*.45:ZV+4,n,ty:n?.75+(p.goed/6|0)*.42:-2})};
  return {altijd:altijd(A,(dt,t)=>{zw.stap(dt);for(const f of vet)if(R()<.5)A.vonk.een(f.m.position.x+(R()-.5)*f.w,1.02,(R()-.5)*f.dz,0,.7,0,"#7a4a10",.35,0);
      for(const o of [...vlieg]){o.a=Math.min(1,o.a+dt*2);o.m.position.set(mix(o.x,o.tx,o.a),mix(1.1,o.ty,o.a)+Math.sin(o.a*Math.PI)*1.9,mix(o.z,o.tz,o.a));o.m.scale.setScalar(mix(1,.62,o.a));if(o.a>=1){if(!o.n){gooiWeg(A,o.m);o.m.material.dispose()}vlieg.splice(vlieg.indexOf(o),1)}}
      for(const p of A.sp)A.zie(p,{l:L,over:PER-p.af})}),
   stap(dt,t){let over=0;for(const p of A.sp){for(const i of p.q.splice(0)){const v=p.bak[i];if(v?.o&&v.o.y<=1.05)eruit(p,v)}p.blij=Math.max(0,(p.blij||0)-dt);p.f.doe=p.blij?"juich":p.af>=PER?"rust":"duw";
      for(const v of p.bak){const o=v.o;if(!o){v.wacht-=dt;if(p.nog>0){over++;if(v.wacht<0)nieuw(p,v)}continue}over++;o.y=Math.max(1,o.y-9*dt);if(o.y<=1){if(!o.in){o.in=1;A.pluis.knal(o.x,1.1,o.z,"#ffd98a",8,2.6,.4,7);A.g.tik()}o.q+=o.v*dt}
        o.m.position.set(o.x,o.y+Math.sin(t*3+o.fase)*.05,o.z);o.m.rotation.z=Math.sin(t*2+o.fase)*.12;verf(o.m.material.color,o.q);if(o.q>1.3&&R()<.25)A.pluis.een(o.x,1.5,o.z,tussen(-.3,.3),2.2,0,"#4a4558",.9,-1);if(o.q>1.5)eruit(p,v,1)}}
     if(!over){A.einde=(A.einde||0)+dt;if(A.einde>.9)A.stop()}},
   bot(p){for(const v of p.bak){const o=v.o;if(!o)continue;o.doel??=1.01+(R()+R()+R()-1.5)*.3;if(o.q>o.doel)p.q.push(v.j)}}}};

// ---------- vuurwerkorkest ----------
// De reeks groeit elke ronde met één pijl. Binnen een team heeft ieder eigen kleuren, dus je speelt hem samen na.
SPEL.orkest=A=>{
  avond(A);const T0=A.teams.length,W=clamp(26/T0,5.2,7),NC=Math.max(...A.maten)<2?4:6,b=new Bouw(),S=ploegen(A,W),X=S.length*W/2,CX=i=>(i-(NC-1)/2)*3.1,zw=zwevers(A),ZM=-6.5,HP=3.7;
  b.add(blok(NC*3.1+1.6,HP+.5,3.2,.15),"#5b2fb0",0,HP/2-.1,ZM);b.add(blok(NC*3.1+1.8,.2,3.4,.05),"#ffcf3f",0,HP+.2,ZM);b.add(blok(NC*3.1+3,1.6,4.4,.15),"#7a45d0",0,.7,ZM+.4);
  for(let i=0;i<NC;i++){b.add(cil(.72,.8,1.9,20),KLEUR[i],CX(i),HP+1.1,ZM);b.add(cil(.78,.78,.2,20),"#27304f",CX(i),HP+2.05,ZM);b.add(cil(.76,.76,.16,20),"#ffffff",CX(i),HP+.65,ZM)}
  const borden=Array.from({length:NC},(_,i)=>{const m=bordje(TEKEN[i],KLEUR[i],{h:1.25});m.position.set(CX(i),HP+1.15,ZM+1.1);m.s0=m.scale.clone();A.sc.add(m);return m});
  dorp(A,b,-17,-40,40);bos(b,14,-38,38,-12,6,x=>Math.abs(x)>X+3);
  S.forEach(q=>{b.add(blok(W-.7,.7,3.4,.16),"#e9eeff",q.x,.3,2.6);b.add(blok(W-.6,.16,3.5,.05),q.t.c,q.x,.68,2.6);const n=q.l.length,k=Math.min(1.7,(W-1.5)/Math.max(1,n-1));q.l.forEach((p,j)=>{vast(p);p.x=q.x+(j-(n-1)/2)*k;p.z=2.4+(n>3&&j%2?1:0);p.y=.76;p.ry=0;p.kleuren=n>=NC?[j%NC]:Array.from({length:NC},(_,c)=>c).filter(c=>c%n===j);p.w=p.v=0});q.hart=2;q.pos=0;q.staat="";q.rond=0;q.tel=tekst(A,q.x,.72,4.7,.62);q.hb=tekst(A,q.x,.1,5,.55)});A.sc.add(b.mesh());publiek(A,rij(-X,X,0,-9.8,Math.round(X*1.6)));
  A.langs(X+1.5,0,1);A.cam={p:V(0,7.4,15.5+X*.84+Math.max(0,X-14)*.7),k:V(0,5.7,-2)};A.camK=2;
  const pijlen=[],schiet=(x,y,z,kl,teken,groot)=>pijlen.push({x,y,z,kl,teken,groot,v:groot?13:10,a:0,top:groot?.62:.45});let reeks=[],fase="wacht",nog=.6,i=0,rond=0;
  for(let k=0;k<3;k++)reeks.push(R()*NC|0);const meer=()=>{let c;do c=R()*NC|0;while(c===reeks[reeks.length-1]&&c===reeks[reeks.length-2]);reeks.push(c)};
  const leeft=()=>S.filter(q=>q.hart>0),fout=q=>{q.staat="fout";q.hart--;A.g.kwijt();A.schok=.12;for(const p of q.l){wolk(A,p.x,1.6,p.z,12,"#5a5470",3);p.f.doe="sip"}zw.zeg(q.hart?"Fout!":"Eruit!","#ff9aa5",q.x,4.6,2.6,1);if(!q.hart)q.l.forEach(p=>p.uitl=1)};
  const klaar=()=>sluit(A,S,q=>q.rond+(q.hart>0?.5:0),q=>q.len||0);
  const stip=q=>{if(!q.hart)return q.tel("");q.tel(fase==="speel"||fase==="na"?"●".repeat(q.pos)+"○".repeat(Math.max(0,reeks.length-q.pos)):"",q.staat==="fout"?"#ff7a88":q.staat==="goed"?"#7dff9b":"#ffffff")};
  return {altijd:altijd(A,(dt,t)=>{zw.stap(dt);borden.forEach((m,k)=>{m.aan=Math.max(0,(m.aan||0)-dt*2);m.scale.copy(m.s0).multiplyScalar(1+m.aan*.8)});
      for(const o of [...pijlen]){o.a+=dt;o.y+=o.v*dt;A.vonk.een(o.x,o.y,o.z,tussen(-.5,.5),-3,tussen(-.5,.5),o.groot?o.kl:"#ffe9a0",.45,2);if(o.a>o.top){A.vonk.knal(o.x,o.y,o.z,o.groot?[o.kl,o.kl,o.kl,"#ffffff"]:["#ffe9a0","#ffffff"],o.groot?130:26,o.groot?9:4.5,o.groot?.95:.6,3);if(o.groot)zw.zeg(o.teken,o.kl,o.x,o.y,o.z+1,1.9,.55);pijlen.splice(pijlen.indexOf(o),1)}}
      for(const q of S){q.hb(q.hart>0?"♥".repeat(q.hart):"","#ff7a88");stip(q);for(const p of q.l)A.zie(p,{c:p.kleuren,f:!q.hart?"uit":fase==="speel"&&!q.staat?"speel":q.staat==="goed"?"klaar":q.staat==="fout"?"fout":"kijk"})}}),
   stap(dt){nog-=dt;
    if(fase==="wacht"&&nog<0){if(!rond)A.roep("Onthoud!");fase="toon";i=0;nog=.7;S.forEach(q=>{q.pos=0;q.staat="";if(q.hart)q.l.forEach(p=>p.f.doe="rust")})}
    else if(fase==="toon"&&nog<0){if(i<reeks.length){const c=reeks[i++];borden[c].aan=1;schiet(CX(c),HP+2.2,ZM,KLEUR[c],TEKEN[c],1);A.g.noot?.(NOOT[c],.45);nog=Math.max(.45,.9-rond*.06)}else{fase="speel";A.roep("Speel na!");S.forEach(q=>{q.stil=0;q.l.forEach(p=>p.q=[])})}}
    else if(fase==="speel"){const l=leeft();for(const q of l){if(q.staat)continue;q.stil+=dt;const ev=q.l.flatMap(p=>p.q.splice(0).map(c=>[p,c]));for(const [p,c] of ev){if(q.staat||!p.kleuren.includes(c))continue;q.stil=0;p.hup=.35;if(c!==reeks[q.pos]){fout(q);break}q.pos++;A.g.noot?.(NOOT[c],.2);schiet(p.x,3,p.z,q.t.c,"",0);if(q.pos===reeks.length){q.staat="goed";q.rond=rond+1;q.len=reeks.length;zw.zeg("Klopt!","#7dff9b",q.x,4.6,2.6,1);A.g.munt()}}
        // doet een heel team niets meer terwijl de rest klaar is, dan telt het als fout: zo blijft het spel nooit hangen
        if(!q.staat&&q.stil>(l.every(o=>o===q||o.staat)?15:40))fout(q)}
      for(const p of A.sp){p.hup=Math.max(0,(p.hup||0)-dt);const q=S[p.ti];if(q.hart&&q.staat!=="fout")p.f.doe=q.staat==="goed"?"juich":p.hup?"sprong":"rust"}
      if(l.every(q=>q.staat)){fase="na";nog=1.5}}
    else if(fase==="na"&&nog<0){rond++;const l=leeft();if(!l.length||(l.length===1&&S.length>1)||rond>=8)return klaar();meer();if(rond>3)meer();if(rond===4)A.roep("Nu steeds twee erbij!");fase="wacht";nog=.3}},
   bot(p,dt){const q=S[p.ti];if(fase!=="speel"||q.staat||!q.hart)return;q.br=(q.br??tussen(.8,1.4))-dt/q.l.length;if(q.br>0)return;const c=reeks[q.pos];if(!p.kleuren.includes(c)||p.q.length)return;q.br=tussen(.35,.8);p.q.push(R()<.02+reeks.length*.007?pak(p.kleuren):c)}}};

// ---------- champagnetoren ----------
SPEL.toren=A=>{
  avond(A);const N=12,H=.66,GR=.52,W=clamp(27/A.teams.length,5.6,7.6),S=ploegen(A,W),X=S.length*W/2,b=new Bouw(),zw=zwevers(A),Y0=1.55,MAX=.42;
  const pr=l=>l.map(a=>new T.Vector2(...a)),glasG=(()=>{const g=new T.LatheGeometry(pr([[0,0],[.3,0],[.3,.03],[.05,.07],[.045,.32],[.18,.36],[.52,.48],[.62,.66],[.58,.66],[.47,.51],[.1,.39]]),22);g.bewaar=true;return g})(),natG=(()=>{const g=new T.LatheGeometry(pr([[0,.385],[.13,.395],[.47,.52],[.55,.62],[0,.62]]),20);g.bewaar=true;return g})(),glasM=new T.MeshStandardMaterial({color:"#e4f3ff",roughness:.05,metalness:.15,transparent:true,opacity:.34,side:T.DoubleSide,envMapIntensity:1.3,depthWrite:false}),natM=new T.MeshStandardMaterial({color:"#e88a00",roughness:.4,emissive:"#c26a00",emissiveIntensity:.55,envMapIntensity:.25});
  const glas=()=>{const g=new T.Group(),a=new T.Mesh(glasG,glasM),n=new T.Mesh(natG,natM);a.castShadow=true;a.renderOrder=2;g.add(n,a);return g};
  const hand=(()=>{const q=new Bouw();q.add(pil(.3,.5),"#ffffff",0,1.35,0);q.add(cil(.36,.36,.18,16),"#ffcf3f",0,1.72,0);q.add(cil(.34,.42,.9,16),"#27304f",0,2.25,0);for(const s of [-1,1])q.add(pil(.11,.42),"#ffffff",s*.3,.88,.05,{rz:s*.35});q.add(pil(.11,.4),"#ffffff",0,.86,.26,{rx:-.3});return q.geo()})();
  dorp(A,b,-13,-40,40);bos(b,14,-38,38,-9,6,x=>Math.abs(x)>X+3);
  S.forEach(q=>{b.add(cil(1.5,1.5,.16,30),"#ffffff",q.x,1.3,0);b.add(cil(1.52,1.75,.8,30),"#f4f7ff",q.x,.92,0);b.add(cil(1.76,1.76,.12,30),q.t.c,q.x,.55,0);b.add(cil(.3,.5,.6,16),"#7a4a26",q.x,.25,0);
    q.l.forEach((p,j)=>{vast(p);const n=q.l.length,a=n<2?1:n===2?j:j%2,r=j>>1;p.x=q.x+(a?1:-1)*(2.15+r*.35);p.z=n<2?.5:n>2&&j===2?-1.7:.4-r*1.4;if(n===3&&j===2)p.x=q.x+1.3;p.ry=Math.atan2(q.x-p.x,.9-p.z);p.w=p.v=0});
    const g=new T.Group();g.position.set(q.x,Y0-.14,0);A.sc.add(g);const bl=new Bouw();bl.add(cil(1.05,.95,.1,30),"#d9a43c",0,.08,0);const blad=bl.mesh(MAT.goud);g.add(blad);const h=new T.Group(),hm=new T.Mesh(hand,MAT.stof);hm.castShadow=true;h.add(hm);const hg=glas();h.add(hg);A.sc.add(h);
    Object.assign(q,{g,h,hg,blad,gl:[],a:0,w:0,kant:0,beurt:R()*q.l.length|0,f:R()*6,sn:1.5,valt:null,t0:0,wacht:.4,naam:tekst(h,0,3.05,.2,.7),cijfer:tekst(A,q.x,.72,1.9,.95),uit:false,af:0})});A.sc.add(b.mesh());publiek(A,rij(-X,X,0,-6.8,Math.round(X*1.8)));A.langs(X+1.2,0,1);slingers(A,[[[-X-3,10.5,-6],[X+3,10.5,-6],46,1.2]]);
  A.cam={p:V(0,7.6,Math.max(21.5,X*1.62+2.5)),k:V(0,5.9,0)};let plek=0;const los=[],top=q=>q.gl.length*H+.13;
  // waar staat glas i, als de toren als een rietje doorbuigt?
  const buig=q=>{let x=0,y=.13;q.blad.rotation.z=-q.a*.6;q.gl.forEach((o,i)=>{const a=q.a*(.7+.55*i/N);o.m.position.set(x+o.x*Math.cos(a),y,0);o.m.rotation.z=-a;x+=Math.sin(a)*H;y+=Math.cos(a)*H});q.tx=x;q.ty=y};
  const duw=(q,p,d)=>{const m=q.l.length<2?1:q.l.length-1,y=Y0+Math.min(top(q)*.55,3);q.w+=d*(.27+q.gl.length*.019)/Math.sqrt(m);q.a+=d*.02/Math.sqrt(m);p.duwt=.3;for(let i=0;i<7;i++)A.pluis.een(q.x-d*tussen(1,1.5),y+tussen(-.4,.4),.5,d*tussen(3,5.5),tussen(-.4,.7),tussen(-.3,.3),"#ffffff",.35,0);zw.zeg(d<0?"◀":"▶",q.t.c,q.x-d*1.55,y,.9,.95,.45)};
  const scheef=q=>q.gl.length?q.gl.reduce((s,o,i)=>s+o.x*(1+i*.12),0)/q.gl.length:0;
  const om=q=>{q.uit=true;q.valt=null;A.g.kraak?.();A.schok=.35;A.g.kwijt();q.gl.forEach(o=>{const v=o.m.getWorldPosition(V(0,0,0));q.g.remove(o.m);A.sc.add(o.m);o.m.position.copy(v);los.push({m:o.m,vx:Math.sign(q.a||1)*(1+v.y*.55)*tussen(.6,1.2),vy:tussen(0,3),vz:tussen(-.5,2.5),r:tussen(-6,6)})});zw.zeg(`${q.gl.length} ${q.gl.length===1?"glas":"glazen"}`,"#ffffff",q.x,5,1,1.2,2);q.l.forEach(p=>p.f.doe="sip")};
  const einde=()=>sluit(A,S,q=>q.af?100-q.af:q.gl.length,q=>q.gl.length);
  return {altijd:altijd(A,(dt,t)=>{zw.stap(dt);for(const o of [...los]){o.vy-=20*dt;o.m.position.x+=o.vx*dt;o.m.position.y+=o.vy*dt;o.m.position.z+=o.vz*dt;o.m.rotation.z+=o.r*dt;if(o.m.position.y<.15){A.pluis.knal(o.m.position.x,.2,o.m.position.z,["#e4f3ff","#ffd98a"],9,3.5,.6,9);A.sc.remove(o.m);los.splice(los.indexOf(o),1)}}
      for(const q of S){buig(q);const p=q.l[q.beurt%q.l.length],aan=!q.uit&&!q.af;q.h.visible=aan;q.cijfer(`${q.gl.length}`,q.af?"#ffd23f":"#ffffff");q.naam(aan?p.naam:q.af?"Af!":"",q.t.c);for(const o of q.l)A.zie(o,{b:aan&&o===p?1:0,solo:q.l.length<2?1:0,s:aan?q.kant:0,k:q.af?"De toren is af!":q.uit?"De toren is omgevallen":""});
        if(q.af&&R()<.6)A.vonk.een(q.x+tussen(-.4,.4),Y0+N*H+tussen(0,.4),.2,tussen(-1.6,1.6),tussen(1,4),tussen(-.5,1.5),"#ffcf3f",1.1,7)}}),
   stap(dt,t){for(const q of S){if(q.uit||q.af)continue;const n=q.gl.length,p=q.l[q.beurt%q.l.length];q.t0+=dt;q.wacht-=dt;q.f+=dt*q.sn;
      // evenwicht: hoe hoger, hoe harder de toren door wil vallen; elke tik van de anderen geeft een duw terug
      const solo=q.l.length<2;let druk=0;if(!q.los0){q.los0=1;q.l.forEach(o=>o.q.splice(0))} // tikken tijdens het aftellen tellen niet mee
      for(const o of q.l)for(const e of o.q.splice(0)){if(e===1){if(o===p)druk++}else if((e==="l"||e==="r")&&(solo||o!==p))duw(q,o,e==="l"?-1:1)}
      const w=n<2?0:(Math.sin(t*1.1+q.i*2)+Math.sin(t*1.9+q.i*5))*(.07+n*.026)+Math.max(0,q.t0-7)*.02*Math.sin(t*.7+q.i);
      q.w+=((.6+n*.08)*q.a+scheef(q)*.1+w)*dt;q.w*=Math.exp(-2.9*dt);q.a+=q.w*dt;if(!n)q.a=q.w=0;if(n>1&&Math.abs(q.a)>.24&&R()<.12)A.g.tik();const kl=q.a+q.w*.3;q.kant=Math.abs(kl)>(q.kant?.05:.1)?Math.sign(kl):0;if(Math.abs(q.a)>MAX){q.kant=0;om(q);continue}
      if(!q.valt){const y=Y0+top(q)+1.55,x=q.x+Math.sin(q.f)*1.75;q.h.position.x=x;q.h.position.y+=(y-q.h.position.y)*zacht(5,dt);q.hg.visible=true;
        if(druk&&q.wacht<0){const m=glas();A.sc.add(m);m.position.copy(q.h.position);q.valt={m,vy:0};q.hg.visible=false;p.hup=.4}}
      else{const o=q.valt;o.vy-=26*dt;o.m.position.y+=o.vy*dt;const wy=q.g.position.y+(q.ty??.13);if(o.m.position.y<=wy){const d=o.m.position.x-(q.x+(q.tx||0));q.valt=null;q.beurt++;q.wacht=.35;q.t0=0;
          if(Math.abs(d)<(n?.66:.95)){A.sc.remove(o.m);q.g.add(o.m);const vorig=n?q.gl[n-1].x:0,net=Math.abs(d)<.13;q.gl.push({m:o.m,x:clamp(vorig*.35+(net?0:d),-.62,.62)});if(net){q.w*=.3;q.a*=.6;zw.zeg("Perfect!","#ffd23f",q.x,o.m.position.y+wy+.6,1,.8);A.g.munt()}else{q.w+=d*.15;A.g.tik()}A.vonk.knal(q.x+d,wy+.6,.3,["#ffd98a","#ffffff"],10,3,.4,6);q.sn=1.5+q.gl.length*.13;
            if(q.gl.length>=N){q.af=++plek;q.a=q.w=0;A.g.winst();A.vonk.knal(q.x,wy+2,0,[q.t.c,"#ffcf3f","#ffffff"],120,9,1.1,4);zw.zeg("De toren is af!","#ffd23f",q.x,6,2,1,2);q.l.forEach(o=>o.f.doe="juich")}}
          else{q.w+=Math.sign(d)*.2;los.push({m:o.m,vx:Math.sign(d)*2.5,vy:2,vz:1,r:5});A.g.kraak?.();zw.zeg("Mis!","#ff9aa5",q.x,wy+1.2,1,.8)}}}
      for(const o of q.l){o.hup=Math.max(0,(o.hup||0)-dt);o.duwt=Math.max(0,(o.duwt||0)-dt);o.f.doe=o.hup?"juich":o.duwt>0?"duw":o===p?"draag":"rust"}}
     const o=S.filter(q=>!q.uit&&!q.af);if(!o.length||(S.length>1&&o.length===1&&!plek&&o[0].gl.length>Math.max(...S.filter(q=>q.uit).map(q=>q.gl.length)))||(plek>=Math.max(1,S.length-1))){A.einde=(A.einde||0)+dt;if(A.einde>1.1)einde()}},
   bot(p,dt){const q=S[p.ti];if(q.uit||q.af)return;const p0=q.l[q.beurt%q.l.length],solo=q.l.length<2;if(p===p0||solo){if(!q.valt&&q.wacht<0&&!p.q.length){const d=q.h.position.x-(q.x+(q.tx||0));if(q.mik==null)q.mik=(R()+R()-1)*.62;if(Math.abs(d-q.mik)<.13&&Math.abs(q.a)<.2&&R()<.4){p.q.push(1);q.mik=null}}}
     if(p!==p0||solo){p.wis=(p.wis||0)-dt;if(p.wis<0){p.wis=tussen(.3,.55);const e=q.a+q.w*.5+(R()-.5)*.12;if(Math.abs(e)>.09)p.q.push(e>0?"l":"r")}}}}};

// ---------- kleed de Kerstman aan ----------
// k: keuze per deel (nummer in DEEL). Ongeveer 3,4 hoog, kijkt naar +z.
function kerstman(k){
  const b=new Bouw(),g=new Bouw(),jas=DEEL[1].k[k[1]],br=DEEL[2].k[k[2]],bd=DEEL[6].k[k[6]],huid="#ffd0ae",wit="#ffffff";
  for(const s of [-1,1]){b.add(pil(.27,.45),br,s*.33,.62,0);
    if(k[5]===0){b.add(cil(.29,.27,.42,16),"#23283b",s*.34,.32,0);b.add(bol(),"#23283b",s*.35,.16,.14,{sx:.3,sy:.17,sz:.42});b.add(ring(.29,.06),wit,s*.34,.55,0,{rx:Math.PI/2})}
    if(k[5]===1){b.add(bol(),"#ffc21f",s*.37,.17,.16,{sx:.33,sy:.2,sz:.5});b.add(kegel(.14,.32,10),"#ffc21f",s*.37,.27,.66,{rx:.9})}
    if(k[5]===2){b.add(bol(),"#ff7fb8",s*.37,.17,.14,{sx:.36,sy:.19,sz:.45});b.add(bol(.16),wit,s*.37,.33,.42)}
    if(k[5]===3){b.add(blok(.42,.08,.6,.03),"#1fc98a",s*.4,.1,.25,{ry:s*.25});for(const q of [-1,0,1])b.add(blok(.2,.08,.62,.03),"#1fc98a",s*.48+q*.21,.09,.62,{ry:s*.25+q*.3})}}
  b.add(bol(1,30,22),jas,0,1.48,0,{sx:.88,sy:.8,sz:.76});b.add(cil(.8,.92,.35,28),jas,0,.95,0,{sz:.87});b.add(ring(.88,.11),wit,0,.8,0,{rx:Math.PI/2,sy:.87});
  b.add(ring(.87,.075),"#23283b",0,1.33,0,{rx:Math.PI/2,sy:.87});b.add(blok(.3,.24,.1,.03),"#ffcf3f",0,1.33,.79);
  const op=(x,y,u=.02)=>{const q=1-(x/.88)**2-((y-1.48)/.8)**2;return .76*Math.sqrt(Math.max(.02,q))+u};
  if(k[4]===1)for(const y of [1.08,1.62,1.88]){const r=.88*Math.sqrt(1-((y-1.48)/.8)**2);b.add(ring(r,.07),wit,0,y,0,{rx:Math.PI/2,sy:.87})}
  if(k[4]===2)for(const [x,y] of [[-.42,1.75],[.44,1.72],[-.6,1.45],[.62,1.42],[-.38,1.08],[.4,1.1],[0,1.62],[0,1.05]])b.add(bol(.1),wit,x,y,op(x,y,-.03));
  if(k[4]===3)b.add(ster(.36,.1),"#ffd23f",0,1.7,.8,{rx:-.22});
  // armen: links omlaag, rechts omhoog met iets in de hand
  b.add(pil(.2,.6),jas,-.98,1.45,.08,{rz:-.5});b.add(ring(.19,.07),wit,-1.18,1.09,.1,{rx:Math.PI/2,ry:.4});b.add(bol(.21),"#2b3352",-1.25,.95,.12);
  b.add(pil(.2,.55),jas,1.02,1.72,.12,{rz:-.95});b.add(ring(.19,.07),wit,1.3,1.93,.14,{ry:1,rx:.9});b.add(bol(.22),"#2b3352",1.42,2.04,.16);
  const hx=1.44,hy=2.05,hz=.34;
  if(k[8]===0)P.stok(b,hx-.05,hy-.75,hz,.72);
  if(k[8]===1){g.add(cil(.05,.05,.4,8),"#e4f3ff",hx,hy+.05,hz);g.add(cil(.22,.22,.05,14),"#e4f3ff",hx,hy-.17,hz);g.add(cil(.26,.12,.62,16),"#ffc53a",hx,hy+.55,hz);g.add(cil(.28,.26,.12,16),wit,hx,hy+.9,hz)}
  if(k[8]===2)P.vuurpijl(b,hx,hy-.5,hz,.85,"#2f8cff");
  if(k[8]===3)P.oliebol(b,hx,hy+.42,hz,.95);
  // hoofd
  b.add(bol(1,26,18),huid,0,2.5,0,{sx:.52,sy:.52,sz:.5});b.add(bol(.12),"#ff9d8a",0,2.48,.53);for(const s of [-1,1]){b.add(bol(),"#ffab97",s*.3,2.42,.36,{sx:.1,sy:.07,sz:.06});if(k[3]!==2&&k[3]!==3){b.add(bol(),"#141a33",s*.19,2.62,.45,{sx:.065,sy:.09,sz:.05});b.add(bol(.022,6,5),wit,s*.19+.02,2.65,.5)}b.add(bol(),bd,s*.2,2.76,.43,{sx:.14,sy:.045,sz:.06,rz:-s*.25})}
  b.add(bol(1,22,16),bd,0,2.13,.3,{sx:.5,sy:.46,sz:.3});for(const [x,y,s] of [[-.36,2.3,.24],[.36,2.3,.24],[-.22,1.92,.24],[.22,1.92,.24],[0,1.8,.24]])b.add(bol(1,14,10),bd,x,y,.32,{s});for(const s of [-1,1])b.add(bol(1,14,10),bd,s*.17,2.37,.51,{sx:.2,sy:.085,sz:.1,rz:-s*.3});b.add(bol(),"#c2344a",0,2.27,.57,{sx:.1,sy:.05,sz:.05});
  if(k[3]===1){for(const s of [-1,1])b.add(ring(.16,.03),"#ffcf3f",s*.2,2.62,.52);b.add(cil(.02,.02,.1,6),"#ffcf3f",0,2.62,.54,{rz:Math.PI/2})}
  if(k[3]===2){for(const s of [-1,1])b.add(blok(.36,.25,.08,.04),"#0a0d18",s*.21,2.62,.52,{ry:s*.15});b.add(blok(1.04,.07,.06,.02),"#0a0d18",0,2.7,.44)}
  if(k[3]===3){b.add(blok(.86,.36,.16,.07),"#ff8a1f",0,2.62,.47);b.add(blok(.7,.23,.12,.05),"#5fe0ff",0,2.62,.52);b.add(ring(.52,.05),"#27304f",0,2.62,0,{rx:Math.PI/2})}
  if(k[0]===0){b.add(kegel(.52,.85,20),"#e5344a",.08,3.2,-.05,{rz:-.22});b.add(bol(.19),wit,.3,3.62,-.05);b.add(ring(.47,.13),wit,0,2.86,-.02,{rx:Math.PI/2})}
  if(k[0]===1){b.add(cil(.78,.78,.08,26),"#27304f",0,2.88,-.04);b.add(cil(.5,.46,.75,24),"#27304f",0,3.27,-.05);b.add(cil(.48,.47,.16,24),"#e5344a",0,3,-.05)}
  if(k[0]===2){b.add(ring(.5,.05),"#e5344a",0,2.7,-.02,{ry:0});for(const s of [-1,1]){b.add(pil(.075,.62),"#8d5a30",s*.36,3.2,-.05,{rz:-s*.35});b.add(pil(.06,.32),"#8d5a30",s*.66,3.28,-.05,{rz:-s*1.15});b.add(pil(.06,.26),"#8d5a30",s*.34,3.52,-.05,{rz:s*.4})}}
  if(k[0]===3){b.add(kegel(.42,1,22),"#3dc9ff",0,3.32,-.03);for(const [a,y] of [[.3,3.05],[1.2,3.2],[-.6,3.25],[.4,3.45]])b.add(bol(.07),a>1?"#ff5fa8":"#ffcf3f",Math.sin(a)*(3.82-y)*.42,y,Math.cos(a)*(3.82-y)*.42-.03);b.add(bol(.15),"#ff5fa8",0,3.85,-.03)}
  if(k[7]===1||k[7]===2){const c=k[7]===1?"#ffd02e":"#1fc46a";b.add(ring(.45,.15),c,0,2.03,.05,{rx:Math.PI/2,sy:.95});b.add(blok(.28,.85,.14,.05),c,-.42,1.62,.74,{rz:.1,rx:-.12})}
  if(k[7]===3){b.add(ring(.52,.05),"#e5344a",0,2,.1,{rx:Math.PI/2+.25});for(const a of [-1,-.5,0,.5,1])b.add(bol(.13),"#ffcf3f",Math.sin(a)*.6,1.86-Math.cos(a)*.1,.18+Math.cos(a)*.6)}
  const uit=new T.Group();uit.add(b.mesh(MAT.fig));if(g.d.length)uit.add(g.mesh(MAT.glans));return uit}
SPEL.kleed=A=>{
  avond(A,{n:1});const S=ploegen(A,clamp(30/A.teams.length,6,8.4)),W=clamp(30/A.teams.length,6,8.4),X=S.length*W/2,b=new Bouw(),zw=zwevers(A),veel=Math.max(...A.maten)>1,RONDE=veel?[3,6,9]:[3,5,7],BASIS=[0,0,0,0,0,0,0,0,0],HT=4.1,HS=1.9;
  // het toneel met het voorbeeld in het midden
  b.add(cil(4.6,5,HT,36),"#5b2fb0",0,HT/2,-5.5);b.add(cil(4.65,4.65,.16,36),"#ffcf3f",0,HT,-5.5);for(const s of [-1,1]){b.add(blok(.5,7.2,.5,.1),"#ffcf3f",s*3.7,HT+3.5,-6.2);b.add(bol(.5),"#ffffff",s*3.7,HT+7.4,-6.2)}b.add(blok(8.4,.9,.7,.2),"#8b1f3c",0,HT+6.8,-6.2);b.add(blok(7.2,6.8,.2,.05),"#2a1c55",0,HT+3.4,-7.5);
  S.forEach(q=>{b.add(cil(1.75,1.95,HS,30),"#f4f7ff",q.x,HS/2,1);b.add(cil(1.8,1.8,.12,30),q.t.c,q.x,HS,1);b.add(cil(1.98,1.98,.2,30),q.t.c,q.x,.1,1);const n=q.l.length;q.l.forEach((p,j)=>{vast(p);p.x=q.x+(n<2?-2.2:(j-(n-1)/2)*Math.min(1.75,(W-1.4)/(n-1)));p.z=n<2?1.6:4.1;p.ry=n<2?.5:0;p.v=p.w=0});q.goed=0;q.tel=tekst(A,q.x,.1,5.7,.85);q.pop=null;
    // een cadeaudoos over de Kerstman heen tot iedereen klaar is
    const d=new Bouw();d.add(blok(2.9,3.9,2.4,.12),q.t.c,0,1.95,0);d.add(blok(.4,3.95,2.46,.05),"#ffffff",0,1.96,0);d.add(blok(2.96,3.95,.4,.05),"#ffffff",0,1.96,0);d.add(blok(3.1,.45,2.6,.1),q.t.c,0,3.95,0);for(const s of [-1,1])d.add(bol(),"#ffffff",s*.45,4.4,0,{sx:.5,sy:.28,sz:.22,rz:s*.4});q.doos=d.mesh();q.doos.position.set(q.x,HS+.05,1);A.sc.add(q.doos)});
  dorp(A,b,-15,-40,40);bos(b,16,-40,40,-12,4,x=>Math.abs(x)>X+2.5);A.sc.add(b.mesh());publiek(A,[...rij(-X-1,-4.8,0,-7,Math.round(X*.8)),...rij(4.8,X+1,0,-7,Math.round(X*.8))]);A.langs(X+1.5,0,0);
  const doekG=new T.PlaneGeometry(3.6,6,24,1),dm=new T.MeshStandardMaterial({color:"#b3203f",roughness:.7,side:T.DoubleSide}),dk=[-1,1].map(s=>{const m=new T.Mesh(doekG,dm);m.position.set(s*1.75,HT+3.4,-5.2+1.2);A.sc.add(m);return m}),dp=doekG.attributes.position;for(let i=0;i<dp.count;i++)dp.setZ(i,Math.sin(dp.getX(i)*9)*.13);doekG.computeVertexNormals();
  A.cam={p:V(0,9.6,Math.max(Math.max(...A.maten)>1?25:20,X*1.5+6+(Math.max(...A.maten)>1?2.4:0))),k:V(0,5,-1)};A.camK=2;let r=0,fase="begin",nog=.5,open=0,voor=null,wens=null,delen=[],stap=0;
  const eis=t=>delen.includes(t),van=(q,t)=>q.l[(Math.max(0,delen.indexOf(t))+r)%q.l.length];
  const zetPop=q=>{gooiWeg(A,q.pop);q.pop=kerstman(BASIS.map((_,t)=>eis(t)?q.keus[t]??BASIS[t]:wens[t]));q.pop.scale.setScalar(1.12);q.pop.position.set(q.x,HS+.05,1);A.sc.add(q.pop)};
  const start=()=>{delen=schud([[0,3,6],[1,4,7],[2,5,8]].map(l=>schud(l))).flatMap((l,i)=>l.map((t,j)=>[t,j*3+i])).sort((a,c)=>a[1]-c[1]).slice(0,RONDE[r]).map(a=>a[0]).sort((a,c)=>a-c);wens=BASIS.map((_,t)=>{if(!eis(t))return BASIS[t];const n=DEEL[t].o.length;return [3,4,7].includes(t)?1+R()*(n-1)|0:R()*n|0});
    gooiWeg(A,voor);voor=kerstman(wens);voor.scale.setScalar(1.55);voor.position.set(0,HT+.08,-5.9);A.sc.add(voor);S.forEach(q=>{q.keus={};q.klaar=new Set();q.stil=0;q.doos.visible=true;q.doos.position.y=HS+.05;gooiWeg(A,q.pop);q.pop=null;q.l.forEach(p=>p.q=[])});fase="kijk";nog=2.4+RONDE[r]*.85;A.roep(r?"Nu moeilijker!":"Kijk goed!");A.g.bel?.()};
  const nodig=q=>q.l.filter(p=>delen.some(t=>van(q,t)===p));
  return {altijd:altijd(A,(dt,t)=>{zw.stap(dt);open+=((fase==="kijk"||fase==="toon"||fase==="na"?1:0)-open)*zacht(4,dt);dk.forEach((m,i)=>{const s=i?1:-1;m.scale.x=mix(1,.16,open);m.position.x=s*mix(1.75,3.35,open)});if(voor)voor.rotation.y=Math.sin(t*.9)*.35;
      for(const q of S){if(q.pop)q.pop.rotation.y=Math.sin(t*1.1+q.i)*.25;if(fase==="toon"||fase==="na"||A.klaar){q.doos.position.y+=dt*16;if(q.doos.position.y>16)q.doos.visible=false}
        q.tel(fase==="maak"?q.l.length<2?q.klaar.size?"Klaar!":"Kiest nog":`${q.klaar.size} van ${nodig(q).length}`:q.goed?`${q.goed} goed`:"",fase==="maak"&&q.klaar.size===nodig(q).length?"#7dff9b":"#ffffff");
        for(const p of q.l){const mijn=delen.filter(t=>van(q,t)===p);A.zie(p,{f:fase==="maak"?mijn.length?"maak":"help":fase==="kijk"||fase==="begin"?"kijk":"toon",r,t:mijn,k:fase==="maak"&&q.klaar.has(p)?1:0})}}}),
   stap(dt){nog-=dt;if(fase==="begin"&&nog<0)start();
    else if(fase==="kijk"&&nog<0){fase="maak";A.roep("Kleed hem aan!");A.g.fuut?.();S.forEach(q=>q.l.forEach(p=>p.q=[]))}
    else if(fase==="maak"){for(const q of S){q.stil+=dt;for(const p of q.l){for(const e of p.q.splice(0)){q.stil=0;if(e==="k"){if(!q.klaar.has(p)&&nodig(q).includes(p)){q.klaar.add(p);A.g.tik();p.f.doe="juich"}}else if(Array.isArray(e)&&eis(e[0])&&van(q,e[0])===p&&DEEL[e[0]].o[e[1]])q.keus[e[0]]=e[1]}p.f.doe=q.klaar.has(p)?"juich":"duw"}}
      const af=q=>q.klaar.size>=nodig(q).length;
      // ligt een telefoon stil terwijl de andere teams klaar zijn, dan gaat het spel door met wat er gekozen is
      if(S.every(q=>af(q)||q.stil>(S.every(o=>o===q||af(o))?25:60))){fase="toon";stap=0;nog=1.5;S.forEach(q=>{zetPop(q);q.l.forEach(p=>p.f.doe="rust")});A.g.worp()}}
    else if(fase==="toon"&&nog<0){if(stap<delen.length){const t=delen[stap++];A.roep(DEEL[t].n+": "+DEEL[t].o[wens[t]].toLowerCase(),"klein");let ja=0;for(const q of S){const ok=q.keus[t]===wens[t];if(ok){q.goed++;ja++}zw.zeg(ok?"✓":q.keus[t]==null?"–":"✗",ok?"#7dff9b":"#ff7a88",q.x+1.5,4.9,2.6,1.4,1.3);q.l.forEach(p=>p.f.doe=ok?"juich":"sip")}ja?A.g.munt():A.g.kwijt();nog=1.35}else{fase="na";nog=.9}}
    else if(fase==="na"&&nog<0){A.roep("");r++;if(r>=RONDE.length)return sluit(A,S,q=>q.goed,q=>q.goed);S.forEach(q=>q.l.forEach(p=>p.f.doe="rust"));fase="dicht";nog=1}
    else if(fase==="dicht"&&nog<0)start()},
   bot(p,dt){if(fase!=="maak"){p.br=tussen(1.5,3);return}const q=S[p.ti];if(q.klaar.has(p))return;p.br-=dt;if(p.br>0)return;p.br=tussen(.8,2);const t=delen.find(t=>van(q,t)===p&&!(t in q.keus));if(t==null)p.q.push("k");else p.q.push([t,R()<.86-.03*delen.length?wens[t]:R()*DEEL[t].o.length|0])}}};

// ---------- kerstboom optuigen (twee ploegen) ----------
const sierG=(()=>{const c={};return i=>c[i]??=(()=>{const q=new Bouw();
  if(i<2){q.add(bol(.42,20,14),["#ff2f47","#2f86ff"][i],0,0,0);q.add(cil(.1,.1,.14,10),"#ffd34d",0,.45,0);q.add(bol(.1,8,6),"#ffffff",-.16,.17,.33)}
  if(i===2)q.add(ster(.52,.16),"#ffc928",0,0,0);
  if(i===3)P.stok(q,-.2,-.62,0,.5);
  if(i===4){q.add(cil(.16,.4,.55,18),"#ffb21f",0,.02,0);q.add(halve(.17),"#ffb21f",0,.28,0);q.add(ring(.4,.06),"#ffdf7a",0,-.24,0,{rx:Math.PI/2});q.add(bol(.12),"#a86a00",0,-.36,0)}
  if(i===5){for(const s of [-1,1]){q.add(kegel(.3,.55,4),"#b45cff",s*.3,.05,0,{rz:s*Math.PI/2});q.add(blok(.17,.5,.08,.02),"#b45cff",s*.14,-.34,0,{rz:s*.35})}q.add(bol(.15),"#d9a8ff",0,.03,.06)}
  const g=q.geo();g.bewaar=true;return g})()})();
SPEL.boom=A=>{
  avond(A);const b=new Bouw(),zw=zwevers(A),BX=7.9,HV=2.1,RB=3.55,GR=.5;
  // straal van de boom op een hoogte (0 tot 1), gelijk aan de tekening op de telefoon
  const kant=[0,1].map(z=>({z,i:z,l:schud(A.kant(z)),x:z?BX:-BX,b:0,wat:[],doel:[],hang:[],goed:0,br:3,af:0}));
  for(const q of kant){b.add(cil(.55,.7,1.3,14),"#7a4a26",q.x,HV+.6,0);b.add(cil(1.6,1.3,.8,20),KL[q.z],q.x,HV+.3,0);b.add(cil(4.6,5.4,HV,34),"#f4f7ff",q.x,HV/2,0,{sz:.62});b.add(cil(4.66,4.66,.14,34),KL[q.z],q.x,HV-.02,0,{sz:.62});[[4.3,4.3,3.2],[3.3,3.8,5.6],[2.2,3.2,7.8]].forEach(([r,h,y0])=>{const y=y0+HV;b.add(kegel(r,h,26),"#17744a",q.x,y,0,{top:"#2fa868",sz:.62});b.add(new T.TorusGeometry(r*.97,.13,8,40),"#f4fbff",q.x,y-h/2+.05,0,{rx:Math.PI/2,sy:.62})});b.add(ster(.75,.2),"#ffd23f",q.x,HV+10,0)}
  dorp(A,b,-14,-40,40);bos(b,12,-42,42,-10,6,x=>Math.abs(x)>BX+8.5);
  kant.forEach(q=>{const n=q.l.length;q.l.forEach((p,j)=>{vast(p);p.x=q.x*.95+(j-(n-1)/2)*Math.min(1.9,8.6/Math.max(1,n-1));p.z=4.6+(n>4&&j%2?1.5:0);p.ry=0;p.v=0})});A.sc.add(b.mesh());publiek(A,rij(-5,5,0,-7,10));A.ringen();A.langs(BX+6.6,0,2);slingers(A,[[[-BX-7,8.5,-7],[0,9,-7],30,1.2],[[0,9,-7],[BX+7,8.5,-7],30,1.2]]);
  A.cam={p:V(0,9.6,29),k:V(0,6,0)};const plek=(q,i)=>{const p=BOOM[q.b][i],y=HV+1.7+p.h*7.4;return V(q.x+p.x*RB*1.02,y,mix(2.75,1.15,p.h)-Math.abs(p.x)*1.1+GR)};
  const ringen=kant.map(q=>[]),rol=(q,p)=>{const n=q.l.length,j=q.l.indexOf(p);if(n<2)return {kijk:0,hang:0,nk:1,nh:1};const kij=q.l.filter((_,i)=>(i+q.b)%2===0),han=q.l.filter((_,i)=>(i+q.b)%2===1),a=kij.indexOf(p),c=han.indexOf(p);return {kijk:a<0?null:a,hang:c<0?null:c,nk:kij.length,nh:han.length}};
  const nieuw=q=>{const n=BOOM[q.b].length;q.wat=Array(n).fill(-1);do q.doel=Array.from({length:n},()=>R()*6|0);while(new Set(q.doel).size<Math.min(5,n-2));q.hang.forEach(m=>m&&A.sc.remove(m));q.hang=Array(n).fill(null);ringen[q.z].forEach(m=>{A.sc.remove(m);m.geometry.dispose()});ringen[q.z]=q.doel.map((_,i)=>{const m=new T.Mesh(new T.RingGeometry(.44,.54,26),new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.75}));m.position.copy(plek(q,i));A.sc.add(m);return m});q.goed=0;q.l.forEach(p=>{p.vk=p.hk=0;p.q=[]});stand()};
  const stand=()=>A.stand(kant.map(q=>[`Boom ${Math.min(2,q.b+1)}: ${q.goed} van ${q.doel.length} goed`,KL[q.z]]));kant.forEach(nieuw);
  const hang=(q,i,o,p)=>{if(q.wat[i]===o)return;if(q.hang[i])A.sc.remove(q.hang[i]);const m=new T.Mesh(sierG(o),MAT.glans);m.castShadow=true;m.position.copy(plek(q,i));m.s=0;A.sc.add(m);q.hang[i]=m;q.wat[i]=o;ringen[q.z][i].visible=false;q.goed=q.wat.filter((v,k)=>v===q.doel[k]).length;for(const o of q.l){o.v=q.b+q.goed/20}A.g.munt();A.vonk.knal(m.position.x,m.position.y,m.position.z+.4,"#ffffff",9,3,.4,3);if(p)p.hup=.5;stand();
    if(q.goed===q.doel.length&&!q.af){q.af=1.6;A.g.winst();A.vonk.knal(q.x,9,2,[KL[q.z],"#ffcf3f","#ffffff"],140,10,1.1,4);zw.zeg(q.b?"Klaar!":"Eerste boom af!","#ffd23f",q.x,13,1,1.2,1.8)}};
  return {altijd:altijd(A,(dt,t)=>{zw.stap(dt);for(const q of kant){q.hang.forEach((m,i)=>{if(!m)return;m.s=Math.min(1,m.s+dt*5);m.scale.setScalar(1.25*m.s*(1+Math.sin(m.s*Math.PI)*.35));m.rotation.y=Math.sin(t*1.5+i)*.25});
        for(const p of q.l){const r=rol(q,p),n=q.doel.length;A.zie(p,{b:q.b,h:q.wat,v:r.kijk==null?null:q.doel.map((d,i)=>i%r.nk===r.kijk?d:-2),o:r.hang==null?null:[0,1,2,3,4,5].filter(o=>o%Math.min(6,r.nh)===r.hang%6)})}}}),
   stap(dt,t){for(const q of kant){if(q.af>0){q.af-=dt;q.l.forEach(p=>p.f.doe="juich");if(q.af<=0){q.af=0;q.b++;if(q.b>=2)return A.wint(q.z);nieuw(q);zw.zeg("Wisselen van rol!","#ffffff",q.x,9.5,3,1.1,2.2)}continue}
      for(const p of q.l){p.hup=Math.max(0,(p.hup||0)-dt);const r=rol(q,p);p.f.doe=p.hup?"sprong":r.kijk!=null&&r.hang==null?"juich":"rust";for(const e of p.q.splice(0)){if(!Array.isArray(e)||e[0]!==q.b||r.hang==null||!(e[1]>=0&&e[1]<q.doel.length)||!(e[2]>=0&&e[2]<6))continue;hang(q,e[1],e[2],p);if(q.af)break}}}},
   bot(p,dt){const q=kant[p.zij];if(q.af)return;const r=rol(q,p),mens=q.l.some(o=>!o.bot&&rol(q,o).hang!=null);p.br=(p.br??tussen(1.5,3))-dt;if(p.br>0)return;const open=q.doel.map((d,i)=>[i,d]).filter(([i,d])=>q.wat[i]!==d);
     if(r.hang!=null){p.br=tussen(2.2,4.2)*r.nh;const l=open.filter(([,d])=>d%Math.min(6,r.nh)===r.hang%6);if(l.length){const [i,d]=pak(l);p.q.push([q.b,i,R()<.86?d:R()*6|0])}else p.br=.4}
     else if(mens){p.br=tussen(3,4.4);const l=open.filter(([i])=>i%r.nk===r.kijk);if(l.length){const [i,d]=pak(l);zw.zeg(`${SIER[d]} ${waar(BOOM[q.b][i])}!`,"#ffffff",q.x,3.9,p.z+.5,.62,3);A.g.hop()}}else p.br=1}}};
})();
