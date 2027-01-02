// Spelbord tussen de rondes: tv (#tv), telefoon (#team) en bediening (#quizmaster).
// De tv speelt het spel en bewaart de stand na elk team; telefoons en regie beantwoorden alleen de vraag die openstaat.
// Het bord zelf (3D) staat in berg.js, de minigames in spelen.js en de bouwdoos met figuren in wereld.js.
{
const $=id=>document.getElementById(id), TAU=Math.PI*2, R=Math.random, pick=a=>a[R()*a.length|0], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
const VIEW=location.hash==="#quizmaster"?"regie":location.hash==="#team"?"tel":"tv";
const VP=`<svg class="vp" viewBox="0 0 15 22"><path d="M7.5 9V22" stroke="#d9b98a" stroke-width="1.8"/><path d="M3.5 6h8v9h-8z" fill="#ff4d5e"/><path d="M2 6.5 7.500 0 13 6.500z" fill="#ffcf3f"/><path d="M3.500 9.500h8" stroke="#fff" stroke-width="1.600"/></svg>`, OB=`<i class="ob"></i>`;

// ---------- velden ----------
const TYPES={
 ol:{c:"#2f8cff"},kater:{c:"#e5344a"},vraag:{c:"#8a4bdb"},duel:{c:"#ff8a1f"},geluk:{c:"#1fa866"},kraam:{c:"#ffcf3f"},start:{c:"#ffffff"},top:{c:"#ffcf3f"},
 winkel:{c:"#0f8f8a"},meeuw:{c:"#5f6f94"},pot:{c:"#b5651d"},lift:{c:"#b3204d"},glij:{c:"#1c9fd6"},samen:{c:"#ff5fa8"},rad:{c:"#f0ac12"},carbid:{c:"#3d4358"},wak:{c:"#38b6e3"},
 iglo:{c:"#3f6fd8"},lawine:{c:"#7a5fd0"},wind:{c:"#4cc4b0"},slee:{c:"#26418f"},wed:{c:"#d8439a"},grot:{c:"#3b2f73"},leeg:{c:"#b9c4d9"}};
const NAAM={ol:"Oliebollenveld",kater:"Katerveld",vraag:"Vraagveld",duel:"Duel",geluk:"Pakje kiezen",kraam:"Vuurpijlkraam",winkel:"Dorpswinkel",meeuw:"Meeuw Gerrit",pot:"De grote pot",lift:"Skilift omhoog",glij:"Glijbaan omlaag",samen:"Samenveld",rad:"Rad van oudjaar",carbid:"Carbidbus",wak:"Dun ijs",iglo:"Iglo",lawine:"Losse sneeuwbal",wind:"Wind mee",slee:"Sleeveld",wed:"Voorspelveld",grot:"De berggrot",leeg:"Leeg vakje op de ladderbrug",top:"De top!",start:"De start"};

// ---------- tekenhulp ----------
function blob(c,f,...pts){c.fillStyle=f;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))p.length===2?c.lineTo(...p):p.length===4?c.quadraticCurveTo(...p):c.bezierCurveTo(...p);c.closePath();c.fill()}
const el=(c,f,x,y,rx,ry=rx,a=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill()};
const rr=(c,f,x,y,w,h,r)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const lin=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
function rocket(c,x,y,s,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.strokeStyle="#b98d55";c.lineWidth=2.4;c.beginPath();c.moveTo(0,0);c.lineTo(0,26);c.stroke();rr(c,lin(c,-6,0,6,0,"#ff7a86","#c91f39"),-6,-12,12,20,2);c.fillStyle="#fff";c.fillRect(-6,-5,12,4);blob(c,"#ffcf3f",[-8,-11],[0,-24],[8,-11]);c.restore()}
function bol(c,x,y,r){el(c,"rgba(40,50,90,.25)",x,y+r*.85,r,r*.35);const g=c.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r);g.addColorStop(0,"#eeb365");g.addColorStop(1,"#a2581b");el(c,g,x,y,r);el(c,"#6e3510",x-r*.35,y+r*.3,r*.12);el(c,"#6e3510",x+r*.4,y+r*.15,r*.13);el(c,"#fff",x-r*.05,y-r*.55,r*.5,r*.25);el(c,"#fff",x-r*.4,y-r*.35,r*.2,r*.13)}

// ---------- veldtekens ----------
function field(c,x,y,t,r=25){
  const T=TYPES[t];c.fillStyle=T.c;c.fillRect(0,0,300,300);el(c,"rgba(255,255,255,.18)",x,y,r*1.02);el(c,T.c,x,y,r*.92);
  c.save();c.translate(x,y);const k=r/21;c.scale(k,k);c.fillStyle="#fff";c.textAlign="center";c.textBaseline="middle";
  if(t==="ol")bol(c,0,-1,11);
  if(t==="kater"){c.font='26px "Archivo Black",sans-serif';c.fillRect(-9,-3,18,6)}
  if(t==="vraag"){c.font='26px "Archivo Black",sans-serif';c.fillText("?",0,1)}
  if(t==="duel"){c.font='17px "Archivo Black",sans-serif';c.fillText("VS",0,1)}
  if(t==="geluk"){c.fillRect(-10,-4,20,13);c.fillRect(-12,-9,24,6);c.fillStyle="#e5344a";c.fillRect(-2.5,-9,5,18);el(c,"#e5344a",-5,-11,4.5,3,.5);el(c,"#e5344a",5,-11,4.5,3,-.5)}
  if(t==="winkel"){c.fillRect(-10,-5,20,14);blob(c,"#fff",[-6,-5],[-6,-14,0,-14],[6,-14,6,-5],[3,-5],[3,-11,0,-11],[-3,-11,-3,-5]);el(c,"#0f8f8a",0,2,3)}
  if(t==="meeuw"){el(c,"#fff",1,1,10,8);el(c,"#9aa6bd",5,2,7,4.500,.3);el(c,"#fff",-5,-7,6);el(c,"#17203c",-7,-8,1.4);blob(c,"#ff9d2e",[-10,-7],[-17,-4],[-9,-3])}
  if(t==="pot"){rr(c,"rgba(255,255,255,.95)",-9,-8,18,18,5);c.fillRect(-7,-13,14,4);bol(c,-3,3,4);bol(c,4,4,4);bol(c,0,-2,4)}
  if(t==="lift"){c.strokeStyle="#fff";c.lineWidth=2.4;c.beginPath();c.moveTo(-14,-7);c.lineTo(14,-13);c.moveTo(0,-10);c.lineTo(0,-2);c.stroke();rr(c,"#fff",-9,-2,18,5,2);rr(c,"#fff",-9,2,4,9,2);blob(c,"#fff",[4,14],[10,6],[16,14])}
  if(t==="glij"){c.strokeStyle="#fff";c.lineWidth=5;c.lineCap="round";c.beginPath();c.moveTo(-10,-12);c.bezierCurveTo(12,-10,-12,4,8,10);c.stroke();blob(c,"#fff",[2,15],[15,13],[8,3])}
  if(t==="top"){star(c,0,1,17,"#fff");star(c,0,1,11,"#ff8a1f")}
  if(t==="samen")for(const [x,y] of [[-8,2],[8,2],[0,-3]]){el(c,"#fff",x,y-6,4.500);el(c,"#fff",x,y+6,6,6)}
  if(t==="rad"){for(let i=0;i<8;i++){c.fillStyle=i%2?"#fff":"#c0392b";c.beginPath();c.moveTo(0,0);c.arc(0,0,13,i*TAU/8,(i+1)*TAU/8);c.fill()}el(c,"#fff",0,0,4)}
  if(t==="carbid"){c.save();c.rotate(-.7);rr(c,"#cfd6e8",-9,-7,22,14,3);rr(c,"#fff",11,-8.500,5,17,2);c.restore();star(c,11,-11,7,"#ffcf3f")}
  if(t==="wak"){c.strokeStyle="#fff";c.lineWidth=2.500;c.beginPath();c.moveTo(-12,-3);c.lineTo(-4,1);c.lineTo(0,-6);c.lineTo(5,2);c.lineTo(12,0);c.moveTo(0,-6);c.lineTo(2,-12);c.moveTo(-4,1);c.lineTo(-5,9);c.moveTo(5,2);c.lineTo(8,9);c.stroke()}
  if(t==="kraam")rocket(c,0,-1,.72,.3);
  if(t==="slee"){c.scale(.8,.8);spul(c,"slee")}
  if(t==="wind"){c.strokeStyle="#fff";c.lineWidth=5;c.lineCap=c.lineJoin="round";c.beginPath();for(const y of [-9,1,11]){c.moveTo(-10,y);c.lineTo(0,y-8);c.lineTo(10,y)}c.stroke()}
  if(t==="iglo"){c.beginPath();c.arc(0,8,14,Math.PI,0);c.fill();c.strokeStyle="#3f6fd8";c.lineWidth=1.6;c.beginPath();c.moveTo(-13,2);c.lineTo(13,2);c.moveTo(-5,-5);c.lineTo(-5,2);c.moveTo(5,-5);c.lineTo(5,2);c.stroke();c.fillStyle="#1b2d63";c.beginPath();c.arc(0,8,5,Math.PI,0);c.fill()}
  if(t==="lawine"){el(c,"#cdd8f6",2,1,12);el(c,"#fff",0,-1,12);c.strokeStyle="#fff";c.lineWidth=2.4;c.lineCap="round";c.beginPath();for(const y of [-9,-3,3]){c.moveTo(-19+Math.abs(y+3)*.4,y);c.lineTo(-15,y)}c.stroke();el(c,"#cdd8f6",3,3,4,2.4)}
  if(t==="wed"){rr(c,"#fff",-7,-13,14,14,5);c.fillRect(-1.800,0,3.600,7);rr(c,"#fff",-7,6,14,4,1);c.strokeStyle="#fff";c.lineWidth=2.4;c.beginPath();c.arc(-8,-7,4,1,5);c.moveTo(12,-7);c.arc(8,-7,4,-2,2);c.stroke();c.fillStyle="#d8439a";c.font='11px "Archivo Black",sans-serif';c.fillText("?",0,-5)}
  if(t==="grot"){blob(c,"#8f86c9",[-15,11],[-15,-13,0,-14],[15,-13,15,11]);blob(c,"#150f35",[-10,11],[-10,-8,0,-9],[10,-8,10,11]);for(const x of [-4,4]){el(c,"#ffcf3f",x,1,2.6,2);el(c,"#150f35",x,1,1)}}
  if(t==="start"){c.fillStyle="#0b1630";c.font='13px "Archivo Black",sans-serif';c.fillText("START",0,1)}
  c.restore();
}

function star(c,x,y,r,f){c.fillStyle=f;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
// portretten van de figuren, gemaakt van de 3D-modellen
const FIG={},wachtFoto=[];for(const f of ["pip","sne","kur","den","ren","bal"]){const i=new Image();i.onload=()=>{i.ok=1;wachtFoto.splice(0).forEach(q=>q())};i.src="fig/"+f+".webp";FIG[f]=(c)=>{if(i.ok)c.drawImage(i,-44,-83,88,88);return i.ok}}
const FIGS=QUIZ.FIGS;
const face=(f,px=150)=>`<canvas data-f="${f}" width="${px}" height="${px}"></canvas>`;
function faces(root){root.querySelectorAll("canvas[data-f]").forEach(e=>{const c=e.getContext("2d"),k=e.width/92;c.setTransform(k,0,0,k,46*k,84*k);c.clearRect(-60,-90,120,120);if(FIG[e.dataset.f]&&!FIG[e.dataset.f](c))wachtFoto.push(()=>faces(root))});root.querySelectorAll("canvas[data-i]").forEach(e=>{const c=e.getContext("2d"),k=e.width/42;c.setTransform(k,0,0,k,e.width/2,e.height/2);c.clearRect(-30,-30,60,60);const i=e.dataset.i;if(!i.startsWith("v:"))return spul(c,i);c.save();c.beginPath();c.arc(0,0,20,0,TAU);c.clip();c.fillStyle=TYPES[i.slice(2)].c;c.fillRect(-30,-30,60,60);field(c,0,0,i.slice(2),20);c.restore()})}

// ---------- vragen voor het vraagveld: [vraag, antwoorden, nummer van het goede] ----------
const Q=[
 ["In welk land wordt het als eerste 2027?",["Japan","Kiribati","Australië","Nieuw-Zeeland"],1],
 ["Hoe heet oudejaarsavond in Schotland?",["Hogmanay","Burns Night","Beltane","Ceilidh"],0],
 ["Welk dier hoort in de Chinese dierenriem bij het jaar dat in februari 2027 begint?",["Paard","Geit","Draak","Tijger"],1],
 ["Wat gooien Denen op oudejaarsavond tegen de deur van vrienden?",["Sneeuwballen","Aardappels","Oud servies","Schoenen"],2],
 ["Welke kleur ondergoed dragen Italianen met oud en nieuw voor geluk?",["Wit","Geel","Groen","Rood"],3],
 ["Welke noedels eten Japanners op oudejaarsavond?",["Udon","Soba","Ramen","Somen"],1],
 ["Wie schreef de bekende tekst van Auld Lang Syne op?",["Walter Scott","Oscar Wilde","Robert Burns","Arthur Conan Doyle"],2],
 ["Wie componeerde de Radetzkymars?",["Johann Strauss senior","Johann Strauss junior","Franz Lehár","Johannes Brahms"],0],
 ["Welk metaal geeft vuurwerk een groene kleur?",["Strontium","Natrium","Magnesium","Barium"],3],
 ["Hoeveel liter zit er in een magnumfles champagne?",["1 liter","1,5 liter","2 liter","3 liter"],1],
 ["Hoe groot is de kans dat je met twee dobbelstenen dubbel gooit?",["1 op 4","1 op 6","1 op 12","1 op 36"],1],
 ["Hoeveel ogen staan er samen op alle kanten van een dobbelsteen?",["18","20","21","24"],2],
 ["Uit hoeveel stenen bestaat een gewoon dominospel?",["21","24","28","36"],2],
 ["Hoeveel stuks zitten er in een gros?",["100","120","144","200"],2],
 ["Hoe groot is een vel papier van formaat A0?",["Een halve vierkante meter","1 vierkante meter","1,5 vierkante meter","2 vierkante meter"],1],
 ["Welk scheikundig element heeft het symbool W?",["Wismut","Waterstof","IJzer","Wolfraam"],3],
 ["Welke planeet draait het snelst om haar as?",["Aarde","Mars","Jupiter","Saturnus"],2],
 ["Op welke planeet is het gemiddeld het warmst?",["Mercurius","Venus","Mars","Jupiter"],1],
 ["Welke kleur heeft het bloed van een octopus?",["Rood","Groen","Blauw","Geel"],2],
 ["Hoe heet het kleinste botje van je lichaam?",["Hamer","Aambeeld","Stijgbeugel","Spaakbeen"],2],
 ["Welke stof maakt een chilipeper heet?",["Capsaïcine","Piperine","Cafeïne","Solanine"],0],
 ["Welk land heeft de langste kustlijn?",["Rusland","Canada","Indonesië","Noorwegen"],1],
 ["Welk land heeft de meeste eilanden?",["Indonesië","Filipijnen","Zweden","Noorwegen"],2],
 ["Hoeveel landen grenzen aan Duitsland?",["7","8","9","10"],2],
 ["Wat is het grootste eiland in de Middellandse Zee?",["Sardinië","Cyprus","Kreta","Sicilië"],3],
 ["Wat is het grootste meer van Afrika?",["Victoriameer","Tanganyikameer","Malawimeer","Tsjaadmeer"],0],
 ["Welke zee heeft geen kust?",["Koraalzee","Sargassozee","Beringzee","Zee van Marmara"],1],
 ["Welk landdier heeft de hoogste bloeddruk?",["Olifant","Paard","Nijlpaard","Giraf"],3],
 ["Welke kleur heeft de zwarte doos van een vliegtuig?",["Zwart","Rood","Geel","Oranje"],3],
 ["Uit welk land komt halloumi?",["Griekenland","Turkije","Cyprus","Libanon"],2],
 ["Waarmee betaal je in Hongarije?",["Zloty","Forint","Leu","Euro"],1],
 ["Met welke taal is het Fins nauw verwant?",["Zweeds","Russisch","Lets","Ests"],3],
 ["Wie schilderde De tuin der lusten?",["Pieter Bruegel","Jheronimus Bosch","Jan van Eyck","Albrecht Dürer"],1],
 ["In welke stad hangt de Guernica van Picasso?",["Barcelona","Parijs","Madrid","Bilbao"],2],
 ["Welk land won in 1930 het eerste WK voetbal?",["Brazilië","Argentinië","Italië","Uruguay"],3],
 ["Welk Waddeneiland hoort bij Noord-Holland?",["Vlieland","Texel","Terschelling","Ameland"],1]];
const PRICE=10,RUIL=15,MINI=[6,4,3,2,1,1];
// Oliebollen voor de plekken in de quizronde, per aantal teams. De verschillen zijn groot, zodat de quizrondes zwaarder tellen dan de minigames.
const LOON={2:[10,4],3:[10,5,1],4:[10,6,3,1],5:[10,7,4,2,1],6:[10,7,5,3,2,1]},LOONGELIJK=5;
// Overtuigend gewonnen: alleen bovenaan, met minstens 30% meer punten dan de nummer twee (en minstens 1 punt verschil). Dat geeft een kleine bonus.
const RUIM_WINST=1.3,BONUS=3,overtuigend=r=>r.length>1&&r[0].g-r[1].g>=1&&r[0].g>=r[1].g*RUIM_WINST;

// ---------- spullen uit de winkel ----------
const SPUL={
 dubbel:{n:"Derde dobbelsteen",p:5,u:"Gooi één keer met drie dobbelstenen in plaats van twee."},
 kies:{n:"Kiesdobbelsteen",p:6,u:"Niet gooien: kies zelf 2 tot en met 12 stappen."},
 rotje:{n:"Rotje",p:4,u:"Leg het neer. Het eerste andere team dat erop komt, schrikt: 5 oliebollen kwijt en meteen stilstaan."},
 bal:{n:"Sneeuwbal",p:5,u:"Gooi naar een ander team en pak 4 oliebollen."},
 slee:{n:"Snelle slee",p:10,u:"Suis eerst omhoog tot vlak voor een vuurpijlkraam, en gooi dan pas."},
 paraplu:{n:"Paraplu",p:3,u:"Beschermt vanzelf één keer tegen een meeuw, rotje of sneeuwbal."},
 schoen:{n:"Spijkerschoenen",p:4,u:"Houden je vanzelf één keer overeind bij de grote sneeuwbal, een glijbaan of dun ijs."},
 reus:{n:"Reuzensneeuwbal",p:5,u:"Laat een grote sneeuwbal over het pad rollen, af op een team naar keuze. Wie in de weg staat, vliegt 3 plekken terug."},
 hoed:{n:"Wisselhoed",p:10,u:"Ruil van plek met een team dat hooguit 12 plekken hoger staat."}};
const TASMAX=6;
// ---------- meer dan één ding kiezen: kopen in de winkel en inzetten voor het gooien ----------
// Een vraag met meer:{} krijgt als antwoord een getal: bit i staat aan als opts[i] gekozen is.
// prijs en geld: samen niet duurder dan dit; plek: hooguit zoveel; nooit: paren die niet samen gaan.
const stootUit=(m,l,i)=>l.find(j=>m.nooit?.some(([a,b])=>a===i&&b===j||a===j&&b===i)),
 weiger=(m,l,i)=>{const over=m.prijs?m.geld-l.reduce((a,j)=>a+m.prijs[j],0)-m.prijs[i]:0;return over<0?`Nog ${-over} tekort`:m.plek!=null&&l.length>=m.plek?"De tas zit vol":""},
 uitMasker=(p,v)=>{const l=[];p.opts.forEach((_,i)=>{if(+v>>i&1&&stootUit(p.meer,l,i)===undefined&&!weiger(p.meer,l,i))l.push(i)});return l},
 masker=l=>l.reduce((a,i)=>a|1<<i,0),
 // de computer: een willekeurig eerste ding, en steeds minder vaak nog een
 autoMeer=(p,kans)=>{const l=[];for(const i of p.opts.map((_,i)=>i).sort(()=>R()-.5)){if(R()>=kans)break;if(stootUit(p.meer,l,i)===undefined&&!weiger(p.meer,l,i))l.push(i);kans=.4}return masker(l)},
 // een tik: erbij of eraf; wat niet samen gaat, wisselt om
 tikMeer=(p,l,i)=>{if(l.includes(i))return l.filter(j=>j!==i);const k=l.filter(j=>stootUit(p.meer,[j],i)===undefined);return weiger(p.meer,k,i)?l:[...k,i]};
// de volgorde waarin ingezette voorwerpen gebeuren: eerst wat je verplaatst, dan wat je daar neerlegt of laat rollen, en dan pas gooien
const VOLGORDE=["bal","hoed","slee","rotje","reus","dubbel","kies"],opVolgorde=l=>VOLGORDE.filter(i=>l.includes(i)),
 NOOIT=[["dubbel","kies"]]; // zelf je stappen kiezen of met drie stenen gooien: het is het een of het ander
function spul(c,id){ // getekend rond 0,0 in een vak van 40
  if(id==="dubbel")for(const [x,y,n] of [[-9,8,"3"],[9,8,"5"],[0,-9,"6"]]){rr(c,"#fff",x-10,y-10,20,20,5);c.fillStyle="#0b1630";c.font='13px "Archivo Black",sans-serif';c.textAlign="center";c.textBaseline="middle";c.fillText(n,x,y+1)}
  if(id==="kies"){rr(c,lin(c,-15,-15,15,15,"#7fe0ff","#2f8cff"),-15,-15,30,30,7);star(c,0,1,11,"#fff")}
  if(id==="rotje"){c.save();c.rotate(.6);rr(c,"#e5344a",-7,-10,14,26,3);c.fillStyle="#ffcf3f";c.fillRect(-7,-3,14,5);c.strokeStyle="#e8d9bd";c.lineWidth=2.500;c.beginPath();c.moveTo(0,-10);c.lineTo(0,-16);c.stroke();star(c,0,-17,6,"#ffcf3f");c.restore()}
  if(id==="bal"){el(c,"#b9cdf0",2,2,14);el(c,"#fff",0,0,14);el(c,"#dfeaff",4,5,6,4)}
  if(id==="slee"){rr(c,"#c0392b",-15,-7,28,12,4);blob(c,"#c0392b",[9,-7],[18,-16],[16,-2]);c.strokeStyle="#e8c27a";c.lineWidth=3;c.beginPath();c.moveTo(-17,12);c.lineTo(13,12);c.quadraticCurveTo(19,12,18,6);c.moveTo(-9,5);c.lineTo(-9,12);c.moveTo(7,5);c.lineTo(7,12);c.stroke()}
  if(id==="schoen"){blob(c,"#8a4b2b",[-13,-14],[-2,-14],[0,-2,8,0],[16,2,16,8],[-14,8]);rr(c,"#fff",-15,-16,14,6,3);c.fillStyle="#cfd6e8";for(const x of [-11,-4,3,10])blob(c,"#cfd6e8",[x-2.5,9],[x+2.5,9],[x,16]);c.strokeStyle="#ffcf3f";c.lineWidth=2;c.beginPath();c.moveTo(-3,-6);c.lineTo(2,-8);c.moveTo(0,-1);c.lineTo(5,-4);c.stroke()}
  if(id==="reus"){el(c,"#a9bfee",2,3,17);el(c,"#fff",0,0,17);el(c,"#dfeaff",5,6,7,5);el(c,"#17203c",-6,-4,2);el(c,"#17203c",4,-4,2);blob(c,"#ff8a1f",[-1,0],[10,3],[-1,4])}
  if(id==="hoed"){rr(c,"#8a4bdb",-10,-16,20,24,3);c.fillStyle="#ffcf3f";c.fillRect(-10,1,20,5);rr(c,"#8a4bdb",-17,7,34,5,2.5);star(c,0,-7,6,"#fff")}
  if(id==="paraplu"){c.strokeStyle="#e8c27a";c.lineWidth=3;c.beginPath();c.moveTo(0,-4);c.lineTo(0,13);c.quadraticCurveTo(0,18,5,16);c.stroke();blob(c,"#8a4bdb",[-17,0],[-15,-16,0,-17],[15,-16,17,0]);blob(c,"#c792ff",[-6,0],[-6,-14,0,-17],[6,-14,6,0])}
}
const ic=(id,px=60)=>`<canvas class="ic" data-i="${id}" width="${px}" height="${px}" title="${esc(SPUL[id]?.n||"")}"></canvas>`; // "v:ol" is het teken van een veld

// ---------- gedeelde gegevens ----------
const db=QDB.db(""),niets=async()=>{},B=p=>afscheid?{set:niets,delete:niets,onSnapshot(){}}:db.doc("bord/"+p);let afscheid=false;
let S={},setup={},players={},scores={},manual={},rteams={},vast=[],st=null,prompt=null;
const veranderd=new Set(),sein=()=>veranderd.forEach(f=>f());
function volgAlles(){
  db.doc("quiz/state").onSnapshot(s=>{S=s.exists?s.data():{};sein()});
  db.doc("quiz/setup").onSnapshot(s=>{setup=s.exists?s.data():{};sein()});
  db.doc("quiz/manual").onSnapshot(s=>{manual=s.exists?s.data():{};sein()});
  for(const id of Object.keys(QUIZ.ROUNDS)){
    db.collection(id+"/teams").onSnapshot(s=>{rteams[id]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));sein()});
    db.doc(id+"/game/scores").onSnapshot(s=>{scores[id]=s.exists?s.data():null;sein()});
  }
}
db.collection("players").onSnapshot(s=>{players=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));sein()});
// wie op pauze staat (players/<id>.uit) hoort bij het team, maar speelt niet mee
const leden=t=>t.members.filter(m=>QUIZ.speeltMee(players,m)),namen=t=>leden(t).map(m=>players[m].name).join(", ");
// "Anna gooit", maar "Pinguïns gooien"
const ww=(t,een,meer)=>`${t.name} ${FIGS.some(f=>f[1]===t.name)?meer:een}`;
// de spelers achter een teamnaam; een team van één speler heet al naar die speler
const wieIn=t=>leden(t).length&&!(t.members.length===1&&players[t.members[0]]?.name===t.name)?namen(t):"",lid=t=>wieIn(t)?`<small class="ld">${esc(wieIn(t))}</small>`:"";
const opsom=l=>l.map(t=>t.name).join(", ").replace(/, ([^,]*)$/," en $1");
const num=v=>v.toLocaleString("nl-NL",{maximumFractionDigits:1});

// ---------- tv: stand en hulpjes ----------
const TV=VIEW==="tv",{T:T3,mix,Bouw}=TV?W3:{};let O=null,N=[]; // O = de berg, N = de velden
let G={teams:[],velden:{},los:{},vallen:{},iglo:{},pot:5,ph:"",active:null,fast:false,stil:false,mstil:false,len:0,aan:[]},chk=null;
const D=ms=>ms/(G.fast?2:1),wait=ms=>new Promise(ok=>setTimeout(ok,D(ms)));
const tw=[],tween=(ms,f)=>new Promise(ok=>tw.push({t0:performance.now(),ms:D(ms),f,ok}));
// een team waarvan iedereen op pauze staat, blijft staan waar het staat: geen beurt, geen minigames, en niemand kan er iets van afpakken
const er=t=>leden(t).length>0,doen=()=>{const l=G.teams.filter(er);return l.length?l:G.teams};
const T_=id=>G.teams.find(t=>t.id===id),basis=i=>G.velden[i]||N[i].t,veld=i=>i===G.gerrit?"meeuw":basis(i),P3=i=>N[i].p.clone();
// Meer teams op één veld: rustig naast elkaar, of opzij met het midden vrij voor wie er langskomt of net aankomt.
// Per aantal een lijst van [langs het pad, dwars op het pad]; min is de bergkant.
const RUST={1:[[0,0]],2:[[-.95,0],[.95,0]],3:[[-1,-.65],[1,-.65],[0,1]],4:[[-1,-.85],[1,-.85],[-1,.95],[1,.95]],5:[[-1.75,-.8],[0,-.8],[1.75,-.8],[-.9,.95],[.9,.95]],6:[[-1.75,-.8],[0,-.8],[1.75,-.8],[-1.75,.95],[0,.95],[1.75,.95]]},
 OPZIJ={1:[[0,-1.6]],2:[[-.95,-1.45],[.95,-1.45]],3:[[-1.75,-1.2],[0,-1.65],[1.75,-1.2]],4:[[-1.75,-1.2],[0,-1.65],[1.75,-1.2],[-2.6,.55]],5:[[-1.75,-1.2],[0,-1.65],[1.75,-1.2],[-2.6,.55],[2.6,.55]]},
 GROTPLEK=[[-2.3,.1],[-2.1,1.8],[-3.9,.5],[3.4,1.5],[-3.7,2.2],[3.6,3]];
function slot(t){const i=t.at,A=G.active,p=P3(i),grot=N[i].t==="grot";p.y+=.2;if(t===A){if(grot)p.x-=.45;return p}
  const bezoek=A&&A.at===i,m=G.teams.filter(o=>o.at===i&&o!==A),[a,b]=(grot?GROTPLEK:(bezoek?OPZIJ:RUST)[Math.min(m.length,bezoek?5:6)])[m.indexOf(t)]||[0,-1.6];if(grot){p.x+=a;p.z+=b;p.y=Math.max(p.y-.2,O.grond(p.x,p.z)+.1);return p}
  const v=N[Math.max(0,Math.min(i,G.len)-1)].p,w=N[Math.min(G.len,Math.min(i,G.len)+1)].p;let x=w.x-v.x,z=w.z-v.z;if(i>G.len){x=1;z=0}const l=Math.hypot(x,z)||1;x/=l;z/=l;if(x<0){x=-x;z=-z}p.x+=x*a-z*b;p.z+=z*a+x*b;return p}
// onderweg telt een team nog niet mee: het schuift pas aan als het er is
function place(nu){for(const t of G.teams){if(t.weg&&!nu)continue;const b=slot(t);if(nu||!t.p){t.p=b;t.u=null}else if(t.p.distanceTo(b)>.03){const a=t.p.clone(),n=t.pn=(t.pn||0)+1;tween(240,p=>{if(t.pn===n&&!t.weg)t.p.lerpVectors(a,b,p)}).then(()=>{if(t.pn===n&&t!==G.active)t.ry=0})}}}
const vertrek=(t,to)=>{t.weg=1;t.at=to;place()},erIs=t=>{t.weg=0};
// figuren die elkaar toch raken, duwen elkaar zachtjes opzij; wie aan de beurt is, heeft voorrang
function ruimte(dt){const D=1.6,l=G.ph==="eind"?[]:G.teams.filter(t=>t.a&&t.p&&t.a.visible),q=l.map(t=>({t,x:t.p.x,z:t.p.z,y:t.p.y+(t.h||0)}));
  for(let r=0;r<5;r++)for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){const a=q[i],b=q[j];if(Math.abs(a.y-b.y)>2.2)continue;let x=b.x-a.x,z=b.z-a.z,d=Math.hypot(x,z);if(d>=D)continue;if(d<.05){x=.3;z=-1;d=Math.hypot(x,z);b.x+=.02}const k=(D-Math.min(d,D))/d,va=a.t===G.active?0:b.t===G.active?1:.5;a.x-=x*k*va;a.z-=z*k*va;b.x+=x*k*(1-va);b.z+=z*k*(1-va)}
  for(const t of G.teams)if(t.p){const u=t.u||(t.u={x:0,z:0}),o=q.find(o=>o.t===t),e=W3.zacht(12,dt);u.x+=((o?o.x-t.p.x:0)-u.x)*e;u.z+=((o?o.z-t.p.z:0)-u.z)*e}}
const kaal=t=>({id:t.id,fig:t.fig,name:t.name,c:t.c,members:t.members,at:t.at,ol:t.ol,vp:t.vp,gold:t.gold,tas:t.tas,stat:t.stat,rij:t.rij||0});
// elke stand gaat naar de quizserver en als kopie naar deze browser; n telt de standen, spel is het kenmerk van dit bordspel
const KOPIE="bord-stand:"+QDB.room;let gewist=0;
function stuurStand(){G.n=chk.n=(G.n||0)+1;try{localStorage.setItem(KOPIE,JSON.stringify({...chk,gewist}))}catch{}return B("game/state").set(chk).catch(()=>{})}
// De stand ophalen. De server kan traag zijn of de stand kwijt zijn: nooit zomaar op nul beginnen als er al rondes gespeeld zijn.
async function haalStand(){
  const even=()=>new Promise(ok=>setTimeout(ok,250));let d=null,nieuw=false;B("game/state").onSnapshot(s=>{d=s.exists?s.data():null});db.doc("quiz/gewist").onSnapshot(s=>{gewist=s.exists?s.data().n:0});
  try{nieuw=!!sessionStorage.getItem("bord-nieuw");sessionStorage.removeItem("bord-nieuw")}catch{}
  for(let i=0;i<20&&!S.r;i++)await even();
  const kopie=()=>{try{const k=JSON.parse(localStorage.getItem(KOPIE));return k?.len&&k.gewist===gewist&&Object.keys(k.done).some(id=>gespeeld().includes(id))?k:null}catch{return null}};
  if(!nieuw)for(let i=0;!d?.len&&i<(kopie()?12:40)&&(kopie()||gespeeld().some(id=>id!==S.r));i++){if(i===4)LAAD.stap("De vorige stand wordt opgehaald");await even()}
  const k=kopie();return k&&(!d?.len||k.spel===d.spel&&k.n>(d.n||0))?k:d;
}
function bewaar(){chk=JSON.parse(JSON.stringify({teams:G.teams.map(kaal),velden:G.velden,los:G.los,zak:G.zak,vallen:G.vallen,iglo:G.iglo,pot:G.pot,done:G.done,cur:G.cur,qi:G.qi,fast:G.fast,stil:G.stil,mstil:G.mstil,beurt:G.beurt,gerrit:G.gerrit,eis:G.eis,tol:G.tol,bal:G.bal,wil:G.wil,gehad:G.gehad,soorten:G.soorten,bonus:G.bonus,len:G.len,aan:G.aan,spel:G.spel,n:G.n,uitleg:G.uitleg,volg:G.volg,gezien:G.gezien}));return stuurStand()}
const stand=()=>Object.fromEntries(G.teams.map(t=>[t.id,[t.ol,t.vp,t.tas]]));

const {klank,reeks,geluid,zachtUit}=KLANKEN(()=>G.stil);
// muziek: vrije opnames van echte orkesten (zie muziek/bronnen.md)
// elke minigame krijgt een ander snel stuk: zacht bij het oefenen, harder en van voren af aan zodra het echt begint
const SNEL=["galop","heksen","tarantella","winter","storm","hommel","weens","belford"],HARD={bord:.32,eind:.5},OEFENT=.24,ECHT=.42,band={};let speelt=null,luid=OEFENT;
const bandje=id=>band[id]??=Object.assign(new Audio(`muziek/${id}.mp3?v=2`),{loop:true,volume:0,preload:"auto"});
function muziek(id){if(speelt===id)return;speelt=id;if(!id)return;const a=bandje(id);if(id!=="bord"&&a.readyState)a.currentTime=0}
// het bord laadt elke ronde opnieuw: welk stuk aan de beurt is, onthoudt de browser van de tv
let beurtNr=0;try{beurtNr=+localStorage.getItem("mgmuziek")||0}catch{}
const volgend=()=>SNEL[beurtNr%SNEL.length];
function spelMuziek(){const id=volgend();beurtNr++;try{localStorage.setItem("mgmuziek",beurtNr%SNEL.length)}catch{}luid=OEFENT;muziek(id)}
function spelBegint(){luid=ECHT;const a=band[speelt];if(!a||a.paused||G.stil||G.mstil)return;a.currentTime=0;a.volume=ECHT}
// rustig in- en uitfaden; zolang de browser nog geen geluid toestaat, blijven we het proberen
if(TV)setInterval(()=>{if(afscheid)return;for(const k in band){const a=band[k],d=k===speelt&&!G.stil&&!G.mstil?HARD[k]||luid:0;if(d&&a.paused&&!a.vraagt&&Date.now()-(a.keer||0)>900){a.keer=Date.now();a.vraagt=1;a.play().catch(()=>{}).finally(()=>a.vraagt=0)}if(!a.paused)a.volume=clamp(a.volume+clamp(d-a.volume,-.02,.012),0,1);if(!d&&!a.paused&&a.volume<.005)a.pause()}},60);
// De tv gaat door naar iets anders en laat dit beeld in ms vervagen. Alle geluid sterft mee weg. Het bord leeft nog even als plaatje:
// het luistert niet meer (pagehide meldt alles af, zie attach in qdb.js) en schrijft niets meer, want de quiz is al een ronde verder.
if(TV)window.AFSCHEID=ms=>{if(afscheid)return;afscheid=true;dispatchEvent(new Event("pagehide"));zachtUit(ms);
  const t0=performance.now(),l=Object.values(band).map(a=>[a,a.volume]),iv=setInterval(()=>{const p=clamp((performance.now()-t0)/ms,0,1);for(const [a,v] of l){a.volume=v*(1-p)**1.5;if(p===1)a.pause()}if(p===1)clearInterval(iv)},30)};

// vraagt iets aan teams (of aan de regie) en wacht op het eerste antwoord per team
let open=null,teller=0;
function stel(p){prompt={...p,r:S.r,id:Date.now().toString(36)+(teller++),st:stand(),n:Date.now()};B("game/prompt").set(prompt).catch(()=>{});return prompt.id}
const kijk=(txt,sub="",team=null)=>stel({kind:"kijk",txt,sub,team});
function vraag(p,wie,auto,opAntw){
  const id=stel({...p,teams:wie});
  return new Promise(ok=>{
    const got={};open={id,wie,neem(w,v){if(!wie.includes(w)||w in got)return;got[w]=v==="auto"?auto(w):v;opAntw?.(w,got[w]);
      if(Object.keys(got).length===wie.length){open=null;ok(got)}}};
    const o=open;for(const w of wie)if(w!=="regie"&&!leden(T_(w)).length)setTimeout(()=>o.neem(w,"auto"),D(1500)); // team zonder telefoon speelt vanzelf
  });
}
// ging het hele team op pauze terwijl het nog iets moest kiezen, dan kiest de computer en gaat het bord door
function pauzeBij(){for(const w of open?.wie||[])if(w!=="regie"&&T_(w)&&!er(T_(w)))open?.neem(w,"auto");for(const [id,e] of Object.entries(eigen))if(T_(id)&&!er(T_(id)))e.neem("auto");hud()}
const een=async(t,p,auto)=>(await vraag({...p,team:t.id},[t.id],auto))[t.id];
const kies=async(t,q,sub,opts,auto,extra)=>{const v=+await een(t,{kind:"kies",q,sub,opts,...extra},auto||(()=>R()*opts.length|0));return v>=0&&v<opts.length?v:0};
// Een vraag aan één team, naast wat er op de tv gebeurt. Zo gooien teams zonder op elkaar te wachten.
// maak() geeft de vraag op het moment dat hij in beeld mag (of null: niets te vragen); per team staat er één tegelijk open.
const eigen={},eRij={};
const zendEigen=()=>B("game/eigen").set({r:S.r,n:Date.now(),st:stand(),v:Object.fromEntries(Object.entries(eigen).map(([k,e])=>[k,e.q])),uit:G.cur?Object.fromEntries(G.cur.ord.slice(G.cur.i).filter(i=>i!==G.active?.id&&G.cur.keus?.[i]).map(i=>[i,planTekst(G.cur.keus[i])])):{}}).catch(()=>{});
function persoon(t,maak,auto=()=>0){
  const af=(eRij[t.id]||Promise.resolve()).then(()=>new Promise(ok=>{
    const m=maak();if(!m)return ok(null);const q={kind:"kies",...m,id:"e"+Date.now().toString(36)+(teller++)};
    const neem=v=>{if(eigen[t.id]?.q!==q)return;delete eigen[t.id];zendEigen();hud();v=v==="auto"?auto():+v;ok(q.meer?masker(uitMasker(q,v)):v>=0&&v<q.opts.length?v:0)};
    eigen[t.id]={q,neem};zendEigen();hud();if(!leden(t).length)setTimeout(()=>neem("auto"),D(1500))}));
  eRij[t.id]=af.catch(()=>{});return af}
const poort=async p=>(await vraag({kind:"gate",...p},["regie"],()=>0)).regie;

// ---------- tv: overlay ----------
function hud(){
  steenEis();
  $("turn").innerHTML=(G.beurt?`Beurt <b>${G.beurt}</b>`:"De Oudejaarsberg")+(G.cur?.ev&&NIEUWS[G.cur.ev]?` <i>${NIEUWS[G.cur.ev].k}</i>`:"");
  const h=$("hud"),sig=G.teams.map(t=>t.id+t.fig+t.name+wieIn(t)+er(t)).join();
  if(h.dataset.sig!==sig){h.dataset.sig=sig;h.style.setProperty("--n",G.teams.length);h.classList.toggle("veel",G.teams.length>4);h.innerHTML=G.teams.map(t=>`<div class="tm${er(t)?"":" pauze"}" id="h-${t.id}">${face(t.fig)}<div><span class="nm" style="color:${t.c}">${esc(t.name)}</span>${er(t)?lid(t):`<small class="ld">pauze</small>`}<span class="sc"></span></div><span class="tas"></span><i class="wrp" hidden></i></div>`).join("");faces(h)}
  for(const t of G.teams){const e=$("h-"+t.id),s=`${OB}${t.ol}|${VP}${t.vp}`;e.classList.toggle("on",G.active===t);const c=e.querySelector(".sc");if(c.dataset.s!==s){if(c.dataset.s){e.classList.remove("wip");void e.offsetWidth;e.classList.add("wip")}c.dataset.s=s;c.innerHTML=`<span>${OB}${t.ol}</span><span>${VP}${t.vp}</span>`}
    const b=e.querySelector(".wrp"),bz=t.wrp||(eigen[t.id]?"kiest nog…":"");if(b.textContent!==bz){b.textContent=bz;b.hidden=!bz}
    const k=e.querySelector(".tas"),q=t.tas.join()+t.gold;if(k.dataset.s!==q){k.dataset.s=q;k.classList.toggle("dub",t.tas.length+!!t.gold>4);k.innerHTML=(t.gold?`<i class="gd">+</i>`:"")+t.tas.map(i=>ic(i)).join("");faces(k)}}
}
function say(a,b,uit){const s=$("say");s.hidden=!a;s.className=uit?"uit":"";if(a){s.innerHTML=esc(a)+(b?`<small>${esc(b)}</small>`:"");s.style.animation="none";void s.offsetWidth;s.style.animation=""}}
function card(h,zij){const c=$("card");c.hidden=!h;c.classList.toggle("zij",!!zij);if(O)O.zij=zij;c.innerHTML=h||"";if(h)faces(c)}
// Tussen twee rondes: het scherm in vakken, één per team, precies boven de stand van dat team. Er loopt dan niemand,
// dus iedereen kan zijn poppetje iets laten doen tot de quizmaster verdergaat.
const inVakken=()=>!!O?.w.vakken;
async function vakken(aan){if(!O||aan===inVakken())return;await wissel(()=>{const e=$("vak"),n=G.teams.length;if(aan)for(const t of G.teams)if(t.mee&&t.a?.f.kunst)KUNST.stop(t.a.f);document.body.classList.toggle("vakken",aan);
  if(!aan){O.w.vakken=null;e.innerHTML="";return O.w}
  place(true);const b=(97.6-(n-1)*.9)/n,x=i=>i<=0?0:i>=n?1:(1.2+i*(b+.9)-.45)/100;
  O.w.vakken=G.teams.map((t,i)=>({t,x:x(i),b:x(i+1)-x(i),px:0,pb:1,cam:new T3.PerspectiveCamera(30,1,.5,900),volg:()=>{const h=(t.a?.f.hoog||0)-1.8;return h>0?t.p.clone().setY(t.p.y+h*.9):t.p},voor:()=>{for(const o of G.teams)if(o.a)o.a.visible=o===t;for(const m of SB.vlucht)m.visible=m.bij===t}})); // staan er twee op één vakje, dan ziet elk vak alleen het eigen poppetje
  O.w.vakken.na=()=>{for(const o of G.teams)if(o.a)o.a.visible=true;for(const m of SB.vlucht)m.visible=true};
  e.innerHTML=O.w.vakken.map(({t,x,b})=>`<div style="left:${x*100}%;width:${b*100}%;border-color:${t.c}"></div>`).join("");return O.w})}
// een plek op de berg hoort bij het vak van het team dat er het dichtst bij staat
const opTv=v=>{if(!inVakken())return W3.scherm(v,O.w.cam);let k=null,m=1e9;for(const q of O.w.vakken){const d=q.t.p.distanceTo(v);if(d<m){m=d;k=q}}const [x,y,z]=W3.scherm(v,k.cam,k);return [x,y,z&&x>k.px&&x<k.px+k.pb]};
// losse teksten die aan iets op het bord hangen
const zwevers=[];function zweef(p,txt,kl,cls="",ms=1500){const e=document.createElement("b");e.className="zw "+cls;e.innerHTML=txt;if(kl)e.style.color=kl;$("zw").append(e);const z={e,p};zwevers.push(z);if(ms)setTimeout(()=>weg(z),D(ms));return z}
const weg=z=>{const i=zwevers.indexOf(z);if(i>=0)zwevers.splice(i,1);z.e.remove()},boven=(t,h=3.4)=>()=>{const p=t.p.clone();p.x+=t.u?.x||0;p.z+=t.u?.z||0;p.y+=h+(t.h||0)+(t.a?.f.hoog||0);return p};
function gain(t,n){const o=t.ol;t.ol=Math.max(0,t.ol+n);const d=t.ol-o;if(d){zweef(boven(t,3.9),(d>0?"+":"−")+Math.abs(d)+" "+OB,d<0?"#ff8a94":"#fff","getal");if(d>0)strooi(t,Math.min(12,d));(d>0?geluid.munt:geluid.kwijt)()}hud();return d}
let bolG=null;const losse=[];function gooiBol(p,v,ms=900){if(!bolG){const b=new Bouw();W3.P.oliebol(b,0,0,0,.62);bolG=b.geo();bolG.bewaar=1}const m=new T3.Mesh(bolG,W3.MAT.stof);m.position.copy(p);O.w.scene.add(m);losse.push({m,v,ms:ms/1000,a:0})}
const vec=(x,y,z)=>new T3.Vector3(x,y,z),strooi=(t,n)=>{for(let i=0;i<n;i++){const h=R()*TAU;gooiBol(t.p.clone().add(vec(0,2.2,0)),vec(Math.cos(h)*3,6+R()*4,Math.sin(h)*2+1))}};
const burst=(p,c,n=40,y=2.6)=>O.vonk.knal(p.x,p.y+y,p.z,[c,"#ffffff","#ffcf3f"],n,6,1);
const BEL={blij:["Joepie!","Hatsikidee!","Kassa!","Lekker!"],au:["Au!","Nee hè…","Potverdorie!","Brrr!"],klaar:["Daar gaan we!","Opzij, opzij!","Komt goed!","Nu wij!"]};
const roep=(t,x)=>{if(t.bel)weg(t.bel);const z=t.bel=zweef(()=>boven(t,inVakken()?3.35:4.5)(),esc(Array.isArray(BEL[x])?pick(BEL[x]):x),"","bel",1700);setTimeout(()=>{if(t.bel===z)t.bel=null},D(1700))};
const sprong=(t,h=1.2,ms=420)=>{t.doe="sprong";return tween(ms,p=>{t.h=Math.sin(p*Math.PI)*h}).then(()=>{t.h=0;t.doe=null})};
const kwijt=(t,id)=>{const i=t.tas.indexOf(id);if(i<0)return false;t.tas.splice(i,1);hud();return true},beschermd=t=>kwijt(t,"paraplu"),schoen=t=>kwijt(t,"schoen");
const zetIglos=()=>{for(const i in G.iglo)O.zetIglo(+i,T_(G.iglo[i])?.c)};
const hoogte=t=>t.at<=G.len?t.at:N[t.at]?.van??0;

// een team kreeg een ander poppetje: alles van het team blijft staan, alleen het figuur, de kleur en de naam wisselen
function verkleed(t){
  if(t.a){const oud=t.a;KUNST.stop(oud.f);t.straks=null;t.a=O.actor(t.fig,t.c,t.name);t.a.f.rotation.y=oud.f.rotation.y;t.a.visible=oud.visible;t.a.position.copy(oud.position);O.w.scene.remove(oud)}
  if(O)zetIglos();const c=chk?.teams.find(x=>x.id===t.id);if(c){Object.assign(c,{fig:t.fig,c:t.c,name:t.name});clearTimeout(verkleed.t);verkleed.t=setTimeout(stuurStand,0)}
}
// ---------- teams op het bord volgen de vaste teams van de avond ----------
function volgTeams(){
  for(const v of vast){const t=T_(v.id);if(t){const ander=t.fig!==v.fig;Object.assign(t,{name:v.name,members:v.members,fig:v.fig,c:v.c});if(ander)verkleed(t)}
    else G.teams.push({...v,at:0,ol:5,vp:0,gold:false,tas:[],stat:{mini:0,stap:0,pech:0}})}
  for(const t of G.teams.filter(t=>!vast.some(v=>v.id===t.id)))if(t.a)O.w.scene.remove(t.a);
  G.teams=G.teams.filter(t=>vast.some(v=>v.id===t.id));if(O)G.teams.forEach(t=>{t.tas=t.tas.filter(i=>SPUL[i]);if(!t.a)Object.assign(t,{a:O.actor(t.fig,t.c,t.name),h:0,ry:0,p:null})});
}
// wat leveren de rondes sinds het vorige bord op? gemiddelde per team, gelijk is gelijk
const actief=()=>QUIZ.active(setup),gespeeld=()=>[...QUIZ.gespeeld(setup,S).filter(id=>id!==S.r),S.r],rest=()=>QUIZ.komend(setup,S).filter(id=>id!==S.r).length,isLaatste=()=>!!S.r&&S.slot===S.r; // de quizmaster zegt zelf welke ronde de laatste is
// een overgeslagen ronde telt pas mee als hij punten heeft opgeleverd; nog is de ronde van een extra beurt
let nog=null;const sinds=()=>nog?[nog]:gespeeld().filter(id=>!G.done[id]&&(id===S.r||cijfers().some(p=>p.parts.some(([k])=>k===id))));
const cijfers=()=>QUIZ.standings(players,setup,scores,manual,rteams);
const gem=(t,ids,st=cijfers())=>QUIZ.teamDelen(t,st,rteams,scores).filter(([id])=>ids.includes(id)).reduce((s,[,v])=>s+v,0);
const rang=ids=>{const st=cijfers();return G.teams.map(t=>({t,g:gem(t,ids,st)})).filter((x,_,l)=>er(x.t)||x.g||!l.some(y=>er(y.t))).sort((a,b)=>b.g-a.g)};
function loon(){
  const r=rang(sinds()),vlak=r.every(x=>x.g===r[0].g),ruim=overtuigend(r);
  return r.map(x=>{const pl=r.findIndex(y=>y.g===x.g),bonus=ruim&&!pl?BONUS:0;return {...x,bonus,ol:(vlak?LOONGELIJK:LOON[clamp(r.length,2,6)][pl]??1)+bonus,gold:!vlak&&pl<Math.ceil(r.length/2)}});
}
// Troostprijs: wie in twee quizrondes achter elkaar laatste wordt (samen laatste telt ook), krijgt een cadeautje. Daarna begint het tellen opnieuw.
// Elke ronde telt apart, ook als het bord er een paar oversloeg. Een extra beurt na dezelfde ronde telt niet nog eens; een team op pauze houdt zijn stand.
const KADO=2,KADOVOL=6;
function laatsten(){
  const rij=Object.fromEntries(G.teams.map(t=>[t.id,t.rij||0])),kado=[];
  if(!nog)for(const id of sinds()){const r=rang([id]);if(r.length<2||r.every(x=>!x.g))continue;const laag=r.at(-1).g,vlak=r[0].g===laag;
    for(const {t,g} of r){rij[t.id]=!vlak&&g===laag?rij[t.id]+1:0;if(rij[t.id]>=KADO){rij[t.id]=0;if(!kado.includes(t))kado.push(t)}}}
  return {rij,kado};
}
// de Kerstman vliegt naar het team en laat een pakje vallen; daarna loot de tv uit alle voorwerpen van de winkel
async function kerstkado(t){
  O.doel=t.p;say("Een cadeautje van de Kerstman!",`${ww(t,"was","waren")} twee keer op rij laatste.`);kijk("Een cadeautje van de Kerstman!",`Voor ${t.name}. Kijk naar de tv.`,t.id);await wait(2300);say();geluid.bel();
  const g=O.nieuweKerst(),q=new Bouw(),c=t.p.clone();g.scale.setScalar(.62);g.rotation.y=Math.PI/2;q.add(W3.blok(1,.85,1,.08),"#e5344a",0,.42,0);q.add(W3.blok(1.04,.88,.2,.03),"#ffcf3f",0,.43,0);q.add(W3.blok(.2,.88,1.04,.03),"#ffcf3f",0,.43,0);for(const k of [-1,1])q.add(W3.bol(),"#ffcf3f",k*.2,.98,0,{sx:.24,sy:.15,sz:.15});
  const m=q.mesh();m.visible=false;O.w.scene.add(m);let los=0;
  await tween(4200,p=>{const x=-17+p*34;g.position.set(c.x+x,c.y+4.4+Math.sin(p*16)*.25,c.z-1.5);O.vonk.een(g.position.x-2,g.position.y,g.position.z,-3,0,0,"#ffcf3f",1,1);
    if(p>=.5){if(!los){los=1;geluid.tik()}const v=Math.min(1,(p-.5)/.22);m.visible=v<1;m.position.set(c.x,c.y+4.2-v*v*1.8,c.z-1.5*(1-v));m.rotation.y=v*5;if(v===1&&los===1){los=2;burst(c,"#ffcf3f",60);roep(t,"blij")}}});
  O.w.scene.remove(g);O.w.scene.remove(m);m.geometry.dispose();O.kerst=null;
  if(t.tas.length>=TASMAX){gain(t,KADOVOL);say("De tas zit vol",`Dan maar ${KADOVOL} oliebollen.`);await wait(2400);say();O.doel=null;return}
  const al=Object.keys(SPUL),w=R()*al.length|0,id=al[w],n=al.length*2+w;
  card(`<p class="k">Cadeautje van de Kerstman</p><h2 style="color:${t.c}">${esc(t.name)}</h2>${lid(t)}<div class="kado">${al.map(i=>`<div>${ic(i,150)}<span>${SPUL[i].n}</span></div>`).join("")}</div><p id="kd">Wat zit erin?</p>`);
  const v=[...document.querySelectorAll(".kado div")];await wait(900);
  for(let k=0;k<=n;k++){v.forEach((e,i)=>e.classList.toggle("dit",i===k%al.length));geluid.tik();await wait(60+340*(k/n)**4)}
  await wait(350);geef(t,id);geluid.winst();v.forEach((e,i)=>e.classList.toggle("niet",i!==w));$("kd").innerHTML=`<b>${SPUL[id].n}</b> ${SPUL[id].u}`;kijk(SPUL[id].n,SPUL[id].u,t.id);zendEigen();await wait(4200);card();O.doel=null;
}
const loonKaart=()=>{const l=sinds(),kd=laatsten().kado;card(`<h2>Dit ${l.length>1?"leveren de laatste rondes":"levert "+esc(QUIZ.ROUNDS[S.r]?.name||"de ronde")} op</h2><div class="rk gelijk ${G.teams.length>4?"veel":""}">${loon().map(x=>`<div>${face(x.t.fig)}<span>${esc(x.t.name)}${lid(x.t)}<small>${num(x.g)} ${x.g===1?"punt":"punten"}</small>${x.gold?` <small class="goud">gouden dobbelsteen</small>`:""}${x.bonus?` <small class="goud">overtuigend gewonnen: ${x.bonus} extra</small>`:""}${kd.includes(x.t)?` <small class="goud">cadeautje van de Kerstman</small>`:""}</span><b>+${x.ol} ${OB}</b></div>`).join("")}</div>`,1)};

// ---------- dorpsnieuws: elke beurt gebeurt er iets ----------
const GEWOON=["ol","kater","vraag","duel","geluk","wind"],gewoon=()=>N.map((n,i)=>i).filter(i=>i&&i<G.len&&GEWOON.includes(N[i].t)),vrij=()=>gewoon().filter(i=>i!==G.gerrit&&!G.los[i]&&!G.vallen[i]&&!G.teams.some(t=>t.at===i));
const top=t=>t.at===G.len,opWeg=()=>doen().filter(t=>!top(t));
const vogels=()=>{for(let i=0;i<9;i++){const g=O.meeuwG();g.scale.setScalar(2);O.w.scene.add(g);const y=8+R()*26,z=20-y*.6,s=i*.25;tween(3600,p=>{g.position.set(-55+p*120-s*18,y+Math.sin(p*14+i)*1.4,z+4);g.rotation.y=Math.PI/2;g.vl.forEach(v=>v.rotation.z=v.k*Math.sin(p*70+i)*.7)}).then(()=>O.w.scene.remove(g))}};
// Een team een paar plekken omhoog helpen over het gewone pad. Nooit voorbij een kraam, want dan zou de hulp een vuurpijl kosten.
// Wie boven is of bij de beer staat, blijft staan; dan geeft dit de eigen plek terug.
const WIND=4,omhoog=(t,n=WIND)=>{let i=t.at;if(top(t)||N[i].t==="grot")return i;for(;n>0;n--){const k=N[i].to[0].n;if(k>=G.len&&N[k].t==="top"||veld(k)==="kraam")break;i=k}return i};
const NIEUWS={
 bal:{n:"Daar komt de grote sneeuwbal!",u:"Hij rolt over het pad omlaag. Wie geraakt wordt, valt 3 plekken terug.",k:"grote sneeuwbal",async f(){const m=opWeg().map(hoogte);await rolbal(Math.max(...m,Math.round(G.len*.3))+3,Math.max(10,Math.round(G.len*.4)))}},
 beer:{n:"De beer slaapt diep",u:"In de berggrot is deze beurt één oog minder genoeg.",k:"grot makkelijker",async f(){O.beer.diep=1;O.doel=O.beer.thuis;geluid.snurk();await wait(1700);geluid.snurk();await wait(1700);O.doel=null;O.beer.diep=0}},
 kerstman:{n:"De Kerstman komt over!",u:"Hij laat twee zakken met 3 oliebollen vallen. Wie er het eerst langskomt, krijgt hem. Eén zak per team.",k:"zakken op de berg",async f(){geluid.bel();G.zak={};const g=O.nieuweKerst(),l=zakPlek().sort((a,b)=>N[a].p.x-N[b].p.x);g.rotation.y=Math.PI/2;let k=0;await tween(6200,p=>{const x=-62+p*124;g.position.set(x,34-Math.sin(p*Math.PI)*8+Math.sin(p*20)*.5,22);while(k<l.length&&N[l[k]].p.x<x){G.los[l[k]]=ZAK;O.zetLos(l[k],1);O.hup(l[k]);geluid.tik();k++}O.vonk.een(x-3,g.position.y,22,-3,0,0,"#ffcf3f",1.2,1)});O.w.scene.remove(g);O.kerst=null;l.forEach(i=>{G.los[i]=ZAK;O.zetLos(i,1)});await wait(700)}},
 korting:{n:"Uitverkoop!",u:"Vuurpijlen kosten deze beurt 7 in plaats van 10 oliebollen.",k:"vuurpijl voor 7",async f(){for(const i of O.kr){burst(N[i].p,"#ffcf3f",50);O.hup(i)}geluid.winst();await wait(1200)}},
 vorst:{n:"Het vriest dat het kraakt",u:"Het ijs is deze beurt zo dik dat niemand erdoor zakt.",k:"ijs is veilig",async f(){geluid.winst();await wait(1200)}},
 brug:{n:"Vrije doorgang!",u:"De ladderbrug kost deze beurt geen tol.",k:"ladderbrug gratis",async f(){geluid.winst();await wait(1200)}},
 dubbel:{n:"Oliebollenregen",u:"Oliebollenvelden tellen deze beurt dubbel.",k:"oliebollen dubbel",async f(){geluid.winst();for(let i=0;i<90;i++)setTimeout(()=>gooiBol(vec((R()-.5)*60,34+R()*14,R()*30),vec(0,-4,0),2400),i*16);await wait(2400)}},
 storm:{n:"Sneeuwstorm!",u:"Een deel van de velden is veranderd.",k:"velden veranderd",async f(){O.sn.wind=1;geluid.fuut();await wait(1500);const l=gewoon().sort(()=>R()-.5).slice(0,Math.round(G.len*.4)),v=l.map(basis).sort(()=>R()-.5);l.forEach((i,k)=>{G.velden[i]=R()<.2?pick(["rad","geluk","vraag"]):v[k];O.zetVeld(i,veld(i));O.hup(i)});await wait(1500);O.sn.wind=0}},
 meeuwen:{n:"De meeuwen delen uit",u:"Ze hebben te veel gepikt. Elk team krijgt 2 oliebollen, en er vallen er 4 in de grote pot.",k:"pot gevuld",async f(){geluid.meeuw();vogels();await wait(1900);for(const t of doen()){gain(t,2);roep(t,"blij")}G.pot+=4;O.zetPot(G.pot);await wait(900)}},
 glad:{n:"Spekglad!",u:"Elke dobbelsteen krijgt er deze beurt 1 bij. Een extra dobbelsteen loont dus!",k:"elke dobbelsteen +1",async f(){geluid.fuut();G.teams.forEach(t=>sprong(t,1,500));await wait(900)}},
 gemeente:{n:"Het kerstpakket van de burgemeester",u:"Het team met de minste oliebollen krijgt er 8 en een cadeautje.",k:"kerstpakket",async f(){const t=[...doen()].sort((a,b)=>a.ol+a.vp*PRICE-b.ol-b.vp*PRICE)[0];O.doel=t.p;await wait(900);gain(t,8);geef(t);roep(t,"blij");sprong(t);await wait(1500);O.doel=null}}};
// De Kerstman komt eens per twee beurten (1, 3, 5) en laat twee zakken vallen: één vlak voor het achterste team en één vlak voor
// een ander team. Wie er het eerst langskomt, krijgt hem. Een team mag er per bezoek maar één pakken (G.zak). Een zak blijft liggen tot iemand hem pakt.
const ZAK=3;
function zakPlek(){const l=[],van=t=>top(t)?halte():hoogte(t),q=doen().filter(t=>!top(t)||opnieuw()).sort((a,b)=>van(a)-van(b));
  for(const t of [q[0],pick(q.slice(1))])if(t){const k=vrij().filter(i=>!l.includes(i)&&i>=van(t)+2),d=k.filter(i=>i<=van(t)+6),z=d.length?pick(d):k[0];if(z)l.push(z)}
  return l}
// de grote sneeuwbal komt hooguit eens in de vijf beurten vanzelf langs, en nooit in de eerste twee
const balMag=()=>G.beurt-(G.bal??-9)>=5;
const geef=(t,id)=>{if(t.tas.length>=TASMAX)return null;id=id||pick(Object.keys(SPUL).filter(i=>i!=="reus"));t.tas.push(id);hud();return id};
async function nieuws(){
  // om de beurt de Kerstman, en verder steeds iets anders dan de vorige keer
  const id=G.beurt%2===1&&zakPlek().length?"kerstman":pick(Object.keys(NIEUWS).filter(k=>k!=="kerstman"&&k!==G.vorig&&(k!=="beer"||O.beer)&&(k!=="bal"||G.beurt>2&&opWeg().length&&balMag())));G.vorig=id;G.cur.ev=id;hud();const n=NIEUWS[id];O.doel=null;
  geluid.nieuws();card(`<div class="krant"><p>Het Oudejaarsblad</p><h2>${n.n}</h2><p>${n.u}</p></div>`);kijk("Dorpsnieuws",n.n);await wait(3300);card();await n.f();
  if(isLaatste()&&G.beurt>2){say("De laatste loodjes!","Oliebollenvelden tellen nu dubbel.");await wait(2000);say()}
}
const ev=id=>G.cur?.ev===id,prijs=()=>ev("korting")?7:PRICE,maal=()=>(ev("dubbel")||(isLaatste()&&G.beurt>2))?2:1;
// de tol van de ladderbrug: elke oversteek maakt hem 1 duurder, voor alle teams
const TOL=[4,10],tol=()=>ev("brug")?0:G.tol??TOL[0],scheelt=()=>{const a=N.find(n=>n.to.some(e=>e.s==="brug")),b=a.to.find(e=>e.s==="brug");let i=b.n,k=0;while(i>G.len){k++;i=N[i].to[0].n}return i-N.indexOf(a)-1-k};
// het steile ijspad: wie er in één beurt overheen rent, glijdt 1 op de 3 keer uit; wie erop stopt, kiest daar zelf (wak)
const GLIJ=1/3,glijdt=()=>!ev("vorst")&&R()<GLIJ,ijsVan=e=>{const b=N[e.n].van;let i=e.n,k=0;while(i>G.len){k++;i=N[i].to[0].n}return {k,kort:i-b-1-k}};
const ijsTekst=(e,t,n)=>{const {k,kort}=ijsVan(e);return `Het steile ijspad: ${kort} vakjes korter. ${ev("vorst")?"Het ijs is deze beurt veilig":n>k?`1 op de 3 keer glijd je uit: 4 oliebollen kwijt, terug naar hier en je beurt is voorbij${t.tas.includes("schoen")?". Je spijkerschoenen redden je één keer":""}`:"Je stopt deze beurt op het ijs en kiest daar: rennen of schuifelen"}`};
const dicht=(e,t)=>e.s==="brug"&&t.ol<tol();

// ---------- uitleg bij de velden ----------
// De eerste twee keer dat iemand op een soort veld komt, staat erbij wat je er kunt doen; daarna gaat het vlotter.
const UITLEG={kraam:"Hier koop je vuurpijlen. Wie er om middernacht de meeste heeft, wint.",winkel:"Hier koop je voorwerpen. Je zet ze in vlak voordat je gooit.",meeuw:"Gerrit steelt voor een paar oliebollen iets van een ander team.",
 iglo:"Wie hier stopt, kan de iglo kopen. Daarna betaalt elk ander team tol.",pot:"Wie erlangs loopt, gooit er 2 oliebollen in. Wie er precies op stopt, krijgt de hele pot.",ol:"Hier vind je oliebollen.",kater:"Hier raak je oliebollen kwijt.",vraag:"Een quizvraag voor dit team. Goed is 5 oliebollen.",
 duel:"Daag een ander team uit voor een minigame. De inzet is 5 oliebollen.",geluk:"Kies een van de drie pakjes. Er kan iets goeds in zitten, of niets.",rad:"Draai aan het rad. Je kunt winnen, maar ook verliezen.",lift:"De skilift brengt je gratis een heel stuk omhoog.",glij:"Hier glij je een stuk naar beneden.",wind:"De wind blaast je een paar plekken omhoog, tot vlak voor een kraam.",slee:"De slee brengt je in één rit tot vlak voor de volgende vuurpijlkraam.",
 carbid:"Laat je omhoog schieten. Hoe meer carbid, hoe verder, maar het kan mislukken.",wak:"Ren over het ijs voor 6 oliebollen, of schuifel er veilig overheen.",lawine:"Geef de sneeuwbal een zet en raak de teams die lager op de berg staan.",wed:"Voorspel wie de volgende minigame wint. Goed is 5 oliebollen.",samen:"De minigame begint meteen, en de prijs van dit team telt dubbel."};
const BIJ={kraam:"de vuurpijlkraam",winkel:"de dorpswinkel",meeuw:"meeuw Gerrit",iglo:"de iglo",pot:"de grote pot"};
const nieuw=y=>{const u=G.uitleg||={},n=u[y]||0;u[y]=n+1;return n<2&&!!UITLEG[y]},lees=(...l)=>1500+l.join(" ").length*42;
// Onderweg even stoppen: het team loopt naar de kraam toe (of draait zich om als daar al iemand staat), de camera komt dichterbij en de tv vertelt wat er kan.
async function halt(t,y,tekst,actie,koop,d=2.4){
  const uit=nieuw(y),i=t.at,a=t.p.clone(),k=O.naast(i,d),b=a.clone().lerp(k,G.teams.some(x=>x!==t&&x.at===i)?0:.3);b.y=a.y;geluid.bel();O.hup(i);O.ver=-.24;O.doel=a.clone().lerp(k,.4);richt(t,k);t.doe="ren";await tween(420,p=>t.p.lerpVectors(a,b,p));t.doe=null;
  if(koop){kijk(NAAM[y],"Kijk op de tv wat er te koop is.",t.id);await wait(250);t.ry=0;await sprong(t,.6,380);if(actie)await actie();await koop(uit)}
  else{say(`${ww(t,"stopt","stoppen")} bij ${BIJ[y]}`,uit?`${UITLEG[y]} ${tekst}`:tekst,uit);kijk(NAAM[y],tekst,t.id);await wait(700);t.ry=0;await sprong(t,.6,380);if(actie)await actie();await wait(uit?lees(UITLEG[y],tekst):1500+tekst.length*16);say()}
  richt(t,a);t.doe="ren";await tween(300,p=>t.p.lerpVectors(b,a,p));t.doe=null;O.ver=RUIM;O.doel=t.p}

// ---------- lopen ----------
const RUIM=.28; // tijdens het lopen staat de camera iets verder weg
const richt=(t,b)=>{t.ry=Math.atan2(b.x-t.p.x,b.z-t.p.z)};
async function hop(t,to){const a=t.p.clone();vertrek(t,to);const b=slot(t);richt(t,b);geluid.hop();t.doe="sprong";await tween(400,p=>{t.p.lerpVectors(a,b,p);t.p.y=a.y+(b.y-a.y)*Math.min(1,p*1.5);t.h=Math.sin(p*Math.PI)*1.05});t.h=0;t.doe=null;t.a.f.delen.alles.scale.y=.8;erIs(t);O.hup(to);O.pluis.knal(b.x,b.y+.1,b.z,"#ffffff",6,2,.5,3);t.stat.stap++}
async function vlieg(t,to,ms=1100,h=5,doe="val"){const a=t.p.clone();vertrek(t,to);const b=slot(t);richt(t,b);t.doe=doe;await tween(ms,p=>{const e=p*p*(3-2*p);t.p.lerpVectors(a,b,e);t.h=Math.sin(p*Math.PI)*h});t.h=0;t.doe=null;erIs(t);O.hup(to);O.pluis.knal(b.x,b.y+.1,b.z,"#ffffff",16,3.5,.6,4)}
// De toonbank: de tv laat naast het team zien wat er te koop is en iedereen wacht tot het team op de telefoon heeft gekozen.
// l is de koopwaar {b:plaatje, n:naam, p:prijs, u:uitleg, nee:waarom het nu niet kan}; vraag() geeft het gekozen nummer uit l, of -1, of een lijst met nummers. Zonder vraag is er niets te kiezen.
const bollen=n=>`${n} ${n===1?"oliebol":"oliebollen"}`,tekort=(t,p)=>t.ol<p?`Nog ${p-t.ol} tekort`:"";
async function toonbank(t,{kop,sub,uit,l,ja="Gekocht!",niets},vraag){
  const e=$("waar"),a=N[t.at].p,s=5.2;O.vast=[vec(a.x*.93+s,a.y+6.4,a.z+13.5),vec(a.x+s,a.y+2.1,a.z-1)];say();
  e.innerHTML=`<h2>${esc(kop)}</h2><p>${esc(uit?`${uit} ${sub}`:sub)}</p>${l.map(x=>`<div class="wr${x.nee?" duur":""}"><span class="pl">${x.b}</span><span class="om"><b>${esc(x.n)}${x.nee?` <em>${esc(x.nee)}</em>`:""}</b><small>${esc(x.u)}</small></span><span class="pr">${x.p} ${OB}</span></div>`).join("")}<p class="vt">${esc(vraag?`${ww(t,"kiest","kiezen")} op de telefoon`:`${ww(t,"loopt","lopen")} door`)}</p>`;
  faces(e);e.hidden=false;geluid.bel();
  // ook als het team snel kiest, houden de anderen tijd om te lezen
  const [v]=await Promise.all([vraag?vraag():-1,wait((uit?2600:0)+2200+l.length*900)]);
  if(vraag){const k=e.querySelectorAll(".wr");const vs=[v].flat().filter(i=>i>=0);k.forEach((x,i)=>x.classList.add(vs.includes(i)?"dit":"niet"));e.querySelector(".vt").textContent=!vs.length?niets||`${ww(t,"koopt","kopen")} niets`:ja;if(vs.length)geluid.winst();kijk("Daar gaan we weer","Kijk naar de tv.",t.id);await wait(vs.length?1500:900)}
  e.hidden=true;O.vast=null;return v}
async function kraam(t){
  const p=prijs(),m=Math.min(3,t.ol/p|0),w=n=>n===1?"1 vuurpijl":n+" vuurpijlen",l=[1,2,3].map(n=>({b:VP.repeat(n),n:w(n),p:n*p,u:n===1?"Knalt om middernacht voor jullie.":n===2?"Dubbel feest om middernacht.":"Meer kan niet in één keer.",nee:tekort(t,n*p)}));let v;
  await halt(t,"kraam","",()=>roep(t,m?"Vuurpijlen!":"Te duur!"),async uit=>{v=await toonbank(t,{kop:"De vuurpijlkraam",uit:uit&&UITLEG.kraam,sub:p<PRICE?`Uitverkoop: ${p} oliebollen per stuk.`:`${p} oliebollen per stuk.`,l},m&&(async()=>{const k=await kies(t,"Vuurpijlen kopen?","De meeste vuurpijlen winnen om middernacht.",[...l.slice(0,m).map(x=>`${x.n} voor ${x.p} oliebollen`),"Niets kopen"],()=>m-1,{tip:m-1});return k<m?k:-1}));
    if(v>=0){gain(t,-l[v].p);await pijlErbij(t,v+1)}})}
async function winkel(t){
  // drie voorwerpen: het liefst wat dit team kan betalen, aangevuld met duurdere
  const vol=t.tas.length>=TASMAX,hus=a=>a.sort(()=>R()-.5),al=Object.keys(SPUL),k3=[...hus(al.filter(i=>SPUL[i].p<=t.ol)),...hus(al.filter(i=>SPUL[i].p>t.ol))].slice(0,3).sort((a,b)=>SPUL[a].p-SPUL[b].p),kan=vol?0:k3.filter(i=>SPUL[i].p<=t.ol).length;
  const l=k3.map(i=>({b:ic(i,150),...SPUL[i],nee:vol?"":tekort(t,SPUL[i].p)})),plek=TASMAX-t.tas.length;let v=[];
  const p={kind:"kies",q:"De dorpswinkel",sub:`Je mag meer dan één ding kopen.${plek<3?` Er ${plek===1?"past":"passen"} er nog ${plek} in de tas.`:""} Je zet ze in vlak voordat je gooit.`,opts:l.map(x=>x.n),ic:k3,meer:{prijs:l.map(x=>x.p),geld:t.ol,plek,ja:"Kopen",nee:"Niets kopen"}};
  await halt(t,"winkel","",()=>roep(t,kan?"Even winkelen!":vol?"Tas is vol!":"Te duur!"),async uit=>{v=await toonbank(t,{kop:"De dorpswinkel",uit:uit&&UITLEG.winkel,sub:vol?"De tas zit vol, dus er kan niets bij.":uit?"":"Je mag alles kopen wat je kunt betalen.",l},kan&&(async()=>uitMasker(p,await een(t,p,()=>autoMeer(p,1)))));
    if(v.length){gain(t,-v.reduce((a,i)=>a+l[i].p,0));for(const i of v)geef(t,k3[i]);roep(t,v.length>1?"Goed geslaagd!":l[v[0]].n+"!");await wait(900)}})}
// een vuurpijl daalt draaiend neer boven het team, met vonken en gejuich
async function pijlErbij(t,n=1){const b=new Bouw();W3.P.vuurpijl(b,0,0,0,1.5,t.c);const m=b.mesh(W3.MAT.glans);O.w.scene.add(m);const blij=!t.weg&&!t.doe;if(blij){t.ry=0;t.doe="juich"}geluid.winst();await tween(1500,p=>{m.position.copy(t.p);m.position.y+=3+5*(1-p)**3;m.rotation.y=p*14;if(R()<.6)O.vonk.een(m.position.x+(R()-.5)*1.6,m.position.y+R()*3,m.position.z+(R()-.5)*1.6,0,1,0,"#ffcf3f",.8,1)});O.w.scene.remove(m);m.geometry.dispose();burst(t.p,t.c,70,4);geluid.knal();t.vp+=n;hud();zweef(boven(t,4),`+${n} ${VP}`,"#ffe08a","getal");roep(t,"blij");await wait(500);if(blij&&t.doe==="juich")t.doe=null}
async function meeuw(t){
  const o=doen().filter(x=>x!==t),rijk=o.some(x=>x.ol>0),pijl=o.some(x=>x.vp>0),vol=t.tas.length>=TASMAX,tasjes=o.filter(x=>x.tas.length);
  // alles in één vraag: bij wie, en wat? Het tweede getal is de plek op de toonbank
  const op=[...(t.ol>=3?o.filter(x=>x.ol>0).map(x=>[x,0,`Oliebollen van ${x.name}, die ${ww(x,"heeft","hebben").slice(x.name.length+1)} er ${x.ol} (kost 3)`]):[]),...(t.ol>=20&&pijl?[o.reduce((a,b)=>b.vp>a.vp?b:a)].map(x=>[x,1,`Een vuurpijl van ${x.name} (kost 20)`]):[]),...(t.ol>=4&&!vol&&tasjes.length?[[pick(tasjes),2,"Een willekeurig item van een willekeurig team (kost 4)"]]:[])];
  const l=[{b:OB,n:"Oliebollen",p:3,u:"4 tot 8 oliebollen van een team naar keuze.",nee:rijk?tekort(t,3):"Niemand heeft oliebollen"},{b:VP,n:"Een vuurpijl",p:20,u:"Van het team met de meeste vuurpijlen.",nee:pijl?tekort(t,20):"Niemand heeft er een"},{b:ic("v:geluk",150),n:"Een verrassing",p:4,u:"Een willekeurig item van een willekeurig team.",nee:!tasjes.length?"Niemand heeft een item":vol?"De tas zit vol":tekort(t,4)}];let k;
  geluid.meeuw();await halt(t,"meeuw","",()=>roep(t,op.length?"Gerrit!":"Niks voor ons"),uit=>toonbank(t,{kop:"Meeuw Gerrit",uit:uit&&UITLEG.meeuw,sub:"Wat moet hij pikken?",l,ja:"Gerrit gaat op pad!"},op.length&&(async()=>{k=op[await kies(t,"Meeuw Gerrit","Wat moet Gerrit voor jullie pikken?",[...op.map(x=>x[2]),"Doorlopen"])];return k?k[1]:-1})));
  if(!k)return;
  const [w,v]=k;gain(t,-[3,20,4][v]);O.gerrit.vliegt=1;const g=O.gerrit.g,vl=async(a,b)=>{O.ver=.7;await tween(1500,p=>{const e=p*p*(3-2*p);g.position.lerpVectors(a,b,e);g.position.y+=3.4+Math.sin(p*Math.PI)*3;g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);g.vl.forEach(v=>v.rotation.z=v.k*Math.sin(p*40)*.7);O.doel=g.position});O.ver=0};
  say(`Gerrit vliegt naar ${w.name}`);geluid.meeuw();await vl(t.p.clone(),w.p.clone());O.doel=w.p;
  if(beschermd(w)){roep(w,"Mis poes!");say("Mislukt!",`${ww(w,"had","hadden")} een paraplu.`);await wait(1900);O.doel=t.p;say();return}
  roep(w,"au");let n=1,it;if(v===1){w.vp--;w.stat.pech++;hud();geluid.kwijt()}else if(v===2){it=pick(w.tas);kwijt(w,it);w.stat.pech++;geluid.kwijt()}else{n=-gain(w,-(4+(R()*5|0)));w.stat.pech++}
  sprong(w,.8);await wait(700);await vl(w.p.clone(),t.p.clone());O.doel=t.p;if(v===2)geef(t,it);else if(v!==1)gain(t,n);else await pijlErbij(t);roep(t,"blij");say(v===2?`${SPUL[it].n} gestolen!`:v===1?"Een vuurpijl gestolen!":`${n} oliebollen gestolen!`,`Van ${w.name}, voor ${t.name}.`);await wait(1900);say();
}
// Gerrit verhuist na elk bezoek, het liefst naar een plek waar deze beurt niemand meer langskomt
function gerritWeg(){
  const oud=G.gerrit,q=O.gerrit,nog=(G.cur?.ord||[]).slice(G.cur.i+1).map(T_).filter(Boolean),vrij=q.plek.filter(i=>i!==oud&&!G.teams.some(t=>t.at===i)),rust=vrij.filter(i=>!nog.some(t=>i>hoogte(t)&&i-hoogte(t)<9)),n=pick(rust.length?rust:vrij)??null; // nergens plek (kort bord): dan is hij pas de volgende beurt terug
  G.gerrit=n;O.zetVeld(oud,basis(oud));q.vliegt=1;q.paal.visible=false;geluid.meeuw();const a=q.g.position.clone(),b=n==null?a.clone().add(vec(30,22,8)):q.top(n);
  tween(2200,p=>{const e=p*p*(3-2*p);q.g.position.lerpVectors(a,b,e);q.g.position.y+=Math.sin(p*Math.PI)*5;q.g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);q.g.vl.forEach(v=>v.rotation.z=v.k*Math.sin(p*55)*.7)}).then(()=>{if(n==null){q.g.visible=false;return}gerritZet(n);O.hup(n)});
}
function gerritZet(i){G.gerrit=i;O.gerrit.zet(i);O.zetVeld(i,"meeuw")}
async function langs(t){ // dingen die je in het voorbijgaan tegenkomt; true = meteen stoppen
  const i=t.at;
  if(G.los[i]&&(G.zak??={})[t.id])roep(t,"Die is voor een ander!");
  else if(G.los[i]){const n=G.los[i];G.zak[t.id]=1;roep(t,"Een zak van de Kerstman!");delete G.los[i];O.zetLos(i,0);gain(t,n)}
  if(G.vallen[i]&&G.vallen[i]!==t.id){const v=T_(G.vallen[i]);delete G.vallen[i];O.zetVal(i,0);geluid.knal();O.schok=.5;O.vonk.knal(t.p.x,t.p.y+.6,t.p.z,["#ff8a1f","#ffcf3f","#fff"],80,9,1);
    if(beschermd(t)){say("Knal!",`Een rotje van ${v?.name||"iemand"}, maar de paraplu ving hem op.`);await wait(1500);say()}
    else{roep(t,"au");gain(t,-5);t.stat.pech++;vliegOp(t);say("Knal! Een rotje!",`Neergelegd door ${v?.name||"iemand"}. ${ww(t,"blijft","blijven")} van schrik staan.`);await wait(2100);say();return true}}
  const y=veld(i);if(y==="kraam")await kraam(t);if(y==="winkel")await winkel(t);if(y==="meeuw"){await meeuw(t);gerritWeg();t.gerrit=i}
  const baas=y==="iglo"&&T_(G.iglo[i]);if(baas&&baas!==t&&t.ol>0){const n=-gain(t,-2);gain(baas,n);await halt(t,"iglo",`Deze is van ${baas.name}: ${bollen(n)} tol betaald.`,()=>roep(baas,"Tol!"))}
  if(y==="pot"&&t.ol>0){const n=-gain(t,-2);G.pot+=n;O.zetPot(G.pot);await halt(t,"pot",`${bollen(n)} erbij. Er zitten er nu ${G.pot} in.`)}
}
const vliegOp=async t=>{t.doe="val";await tween(900,p=>{t.h=Math.sin(p*Math.PI)*4});t.h=0;t.doe="sip";setTimeout(()=>t.doe=null,D(900))};
// onderweg op het ijspad: houdt het ijs? geeft true als het team valt
async function kraakt(t){
  geluid.kraak();t.doe="sip";say("Krak… houdt het ijs?",`${ww(t,"rent","rennen")} over het steile ijspad.`);O.pluis.knal(t.p.x,t.p.y+.2,t.p.z,["#bff0ff","#fff"],18,3,.7,9);await wait(1500);t.doe=null;
  if(!glijdt()){say("Het ijs houdt!","Snel verder.");roep(t,"blij");await wait(1000);say();return false}
  if(schoen(t)){say("Spijkerschoenen!",`${ww(t,"glijdt","glijden")} uit, maar ${ww(t,"blijft","blijven").slice(t.name.length+1)} overeind.`);await wait(1700);say();return false}
  await zak(t);await wait(900);say();return true
}
async function loop(t,n){
  t.gerrit=null;let krak=0,tel=zweef(boven(t,3.7),"","","rest",0); // krak = na hoeveel stappen het ijs kraakt
  if(N[t.at].t==="grot"){await hop(t,O.grot.van);n--}
  for(;n>0&&!top(t);n--){
    tel.e.textContent=n;tel.e.hidden=false;const o=N[t.at].to.filter(e=>!dicht(e,t));let w=o[0];
    if(o.length>1){O.ver=.55;const pl=pijlen(o.map(e=>e.n));say("Welke kant op?",`${ww(t,"kiest","kiezen")} op de telefoon.${o.some(e=>e.s==="brug")?ev("brug")?" De ladderbrug is gratis.":` De ladderbrug kost nu ${bollen(tol())} tol.`:""}`);
      w=o[await kies(t,"Welke kant op?",`Nog ${n} ${n===1?"stap":"stappen"}.`,o.map(e=>e.s==="grot"?`De berggrot: gooi ${nodig()} of hoger, dan ben je in één keer een verdieping hoger`:e.s==="brug"?`De ladderbrug: ${scheelt()} vakjes korter, ${ev("brug")?"deze beurt gratis":`tol nu ${tol()} oliebollen`}${!ev("brug")&&tol()<TOL[1]?". Daarna wordt hij 1 duurder voor iedereen":""}`:e.s==="ijs"?ijsTekst(e,t,n):e.l))];pl();O.ver=0;say();kijk("Daar gaan we","Kijk naar de tv.",t.id);if(w.s==="brug"&&!ev("brug")){gain(t,-tol());G.tol=Math.min(TOL[1],tol()+1)}if(w.s)t.van=t.at;if(w.s==="ijs"){const {k}=ijsVan(w);krak=n>k&&!ev("vorst")?1+(R()*k|0):0}}
    O.ver=RUIM;await hop(t,w.n);if(N[t.at].t==="grot"){O.ver=0;weg(tel);await grot(t,true);return true}if(top(t)){n=0;break}tel.e.hidden=true;if(await langs(t)){O.ver=0;weg(tel);return true}
    if(krak&&!--krak&&await kraakt(t)){O.ver=0;weg(tel);return true}
  }
  O.ver=0;weg(tel);t.ry=0;
}
// springende gele pijlen boven de velden waar je uit kunt kiezen
function pijlen(l,cijfers){const zw=(cijfers||[]).map((c,k)=>zweef(()=>{const p=N[l[k]].p.clone();p.y+=4.2;return p},c,"#ffe08a","getal cijfer",0));const ms=l.map(i=>{const b=new Bouw();b.add(W3.kegel(.75,1.1,4),"#ffcf3f",0,.5,0,{rx:Math.PI,ry:Math.PI/4});b.add(W3.blok(.55,1.1,.55,.08),"#ffcf3f",0,1.5,0);const m=b.mesh(W3.MAT.glans);m.i=i;O.w.scene.add(m);return m}),f=(dt,n)=>ms.forEach((m,k)=>{m.position.copy(N[m.i].p);m.position.y+=1+Math.abs(Math.sin(n/260))*.9;m.rotation.y=n/600});W3.elke.add(f);return ()=>{zw.forEach(weg);W3.elke.delete(f);ms.forEach(m=>{O.w.scene.remove(m);m.geometry.dispose()})}}
// dobbelsteen boven het hoofd: draait, tot het figuurtje er van onderen tegenaan springt
let DB=null;function steen(k,goud,dx=0){if(!DB){DB={v:[]}}let s=DB.v[k];if(!s){const c=W3.doek(160,160,()=>{}),mk=g=>{const b=new Bouw();b.add(W3.blok(1.7,1.7,1.7,.3),g?"#ffc72e":"#ffffff");return b.mesh(g?W3.MAT.goud:W3.MAT.glans)};s=DB.v[k]={g:new T3.Group(),w:mk(0),y:mk(1),c};const m=new T3.MeshBasicMaterial({map:c,transparent:true});for(let i=0;i<4;i++){const p=new T3.Mesh(new T3.PlaneGeometry(1.35,1.35),m);p.position.set(Math.sin(i*Math.PI/2)*.86,0,Math.cos(i*Math.PI/2)*.86);p.rotation.y=i*Math.PI/2;s.g.add(p)}s.g.add(s.w,s.y);s.toon=n=>{if(s.n===n)return;s.n=n;c.teken(x=>{x.clearRect(0,0,160,160);x.fillStyle=s.y.visible?"#5b2433":"#14204a";x.font='124px "Archivo Black",sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText(n,80,88)})}}s.y.visible=!!goud;s.w.visible=!goud;s.dx=dx;s.n=null;O.w.scene.add(s.g);s.g.visible=true;s.g.scale.setScalar(1);return s}
const steenWeg=()=>DB?.v.forEach(s=>s&&O.w.scene.remove(s.g));
function draai(t,a,b,twee){const l=twee?[steen(0,t.gold,-1.3),steen(1,0,1.3)]:[steen(0,t.gold)];let klaar=null;const f=(dt,n)=>l.forEach((s,k)=>{s.g.position.set(t.p.x+s.dx,t.p.y+4.7+Math.sin(n/300+k)*.12,t.p.z);if(klaar){s.g.rotation.y+=(0-s.g.rotation.y)*.25;s.g.rotation.x*=.75;return}s.g.rotation.y=(n/130+k)%TAU;s.g.rotation.x=Math.sin(n/170)*.25;s.toon(a+((n/70+k*3|0)%(b-a+1)))});W3.elke.add(f);
  return {l,async stop(v,blijf){t.doe="sprong";await tween(230,p=>{t.h=p*1.1});klaar=1;l.forEach((s,k)=>{s.g.rotation.y=((s.g.rotation.y+Math.PI)%TAU)-Math.PI;s.toon(v[k]);O.vonk.knal(s.g.position.x,s.g.position.y,s.g.position.z,["#ffffff","#ffcf3f"],34,6,.7)});geluid.worp();O.schok=.15;tween(260,p=>{l.forEach(s=>s.g.scale.setScalar(1+Math.sin(p*Math.PI)*.35))});await tween(230,p=>{t.h=(1-p)*1.1});t.doe=null;await wait(750);if(!blijf){W3.elke.delete(f);steenWeg()}},weg(){W3.elke.delete(f);steenWeg()}}}
// waar kom je uit met n stappen over het gewone pad, en wat kom je onderweg tegen?
function kom(t,n){let i=N[t.at].t==="grot"?O.grot.van:t.at,k=n-(i!==t.at),zij=false;const l=[];for(;k>0&&i!==G.len;k--){const o=N[i].to.filter(e=>!dicht(e,t));if(o.length>1)zij=true;i=o[0].n;if(k>1&&veld(i)==="kraam")l.push("vuurpijlkraam");if(G.vallen[i]&&G.vallen[i]!==t.id){l.push("rotje!");break}}return {i,l,zij,y:veld(i)}}
const stapTekst=(t,n,k)=>`${n} ${n===1?"stap":"stappen"}: ${NAAM[k.y]}${k.l.length?`, langs: ${[...new Set(k.l)].join(" en ")}`:""}${k.zij?". Onderweg kun je een zijpad op":""}`;
// hoe aantrekkelijk is een plek? alleen voor een team dat zelf niet kiest
const waarde=(t,k)=>({leeg:0,kater:-4,wind:6,slee:10,glij:-7,kraam:t.ol>=prijs()?12:2,geluk:5,vraag:3,lift:9,samen:7,rad:4,carbid:6,pot:G.pot,top:20,winkel:t.ol>4?5:2}[k.y]??3)+hoogte({at:k.i})*.5+(k.l.includes("vuurpijlkraam")&&t.ol>=prijs()?10:0)-(k.l.includes("rotje!")?8:0);
const beste=a=>a.indexOf(Math.max(...a));
// welke voorwerpen kan een team nu gebruiken?
const doelen=t=>doen().filter(x=>x!==t&&x.at>0&&x.at<G.len),ruilers=t=>doen().filter(x=>x!==t&&!top(x)&&hoogte(x)>hoogte(t)&&hoogte(x)-hoogte(t)<=12);
const bruik=l=>l.some(i=>!VANZELF.includes(i)),VANZELF=["paraplu","schoen"],bruikbaar=t=>t.tas.filter(i=>!VANZELF.includes(i)&&(i!=="reus"||doelen(t).length)&&(i!=="hoed"||ruilers(t).length)&&(i!=="bal"||doen().length>1));
// met voorwerpen: kies er nul of meer, en gooi; zonder voorwerpen is er alleen de knop om te gooien
const gooiVraag=(t,l,q)=>({kind:"gooi",q,sub:`Je gooit twee dobbelstenen en loopt ze allebei.${t.gold?" Eén is van goud: die gooit 3 tot en met 8.":""} Dubbel is 3 oliebollen extra. Minder dan 7 stappen? Het verschil krijg je in oliebollen.${ev("glad")?" Spekglad: elke dobbelsteen krijgt er 1 bij.":""}`,...(l.length?{opts:l.map(i=>SPUL[i].n),ic:l,meer:{ja:"Inzetten en gooien",nee:"Gewoon gooien",nooit:NOOIT.map(x=>x.map(i=>l.indexOf(i))).filter(x=>!x.includes(-1))}}:{opts:["Gooien"]})});
// een worp: twee dobbelstenen, of drie; de eerste is van goud voor wie goed was in de quizronde
const dob=()=>1+(R()*6|0),stenen=(t,n=2)=>Array.from({length:n},(_,i)=>dob()+(t.gold&&!i?2:0)),som=l=>l.reduce((a,b)=>a+b,0),glad=xy=>ev("glad")?xy.length:0,worpTekst=k=>`${k.xy.join(" + ")}${k.g?`, plus ${k.g} van het spekglad`:""}: ${stap(k.n)}`,stap=n=>`${n} ${n===1?"stap":"stappen"}`;
// Weinig gegooid: onder de 7 stappen vult de troostprijs aan tot 7, het gemiddelde van twee stenen. Zelf gekozen stappen (kiesdobbelsteen) tellen niet.
const troost=k=>k.xy&&k.n<7?7-k.n:0,worpLoon=k=>(k.dub?3:0)+troost(k),
 loonTekst=k=>{const n=worpLoon(k);return !n?"":k.dub&&troost(k)?`Dubbel, en aangevuld tot 7: ${bollen(n)} erbij.`:k.dub?`Dubbel gegooid: ${bollen(n)} erbij.`:`Aangevuld tot 7: ${bollen(n)} erbij.`};
// zelf kiezen hoeveel stappen, met de kiesdobbelsteen
function kiesKeuze(t){const op=Array.from({length:11},(_,i)=>2+i),ks=op.map(x=>kom(t,x));return {op,auto:beste(ks.map(k=>waarde(t,k))),p:{q:"Hoeveel stappen?",sub:"",opts:op.map((x,i)=>stapTekst(t,x,ks[i])),ic:ks.map(k=>"v:"+k.y)}}}
// waar een zijpad weer op het gewone pad uitkomt
const uitZijpad=i=>{while(i>G.len)i=N[i].to[0].n;return i};
// voorwerpen die iets met het bord of een ander team doen
async function gebruik(t,id){
  const o=doen().filter(x=>x!==t),dl=doelen(t),rl=ruilers(t);if((id==="reus"&&!dl.length)||(id==="hoed"&&!rl.length)){geef(t,id);say(SPUL[id].n,"Dat heeft nu geen zin meer. Hij gaat terug in de tas.");await wait(1700);say();return}
  if(id==="rotje"){G.vallen[t.at]=t.id;O.zetVal(t.at,1);O.hup(t.at);geluid.tik();say("Er ligt een rotje","Wie erop stapt, schrikt zich rot.");await wait(1700)}
  if(id==="bal"&&o.length){const w=o[await kies(t,"Naar wie gooi je?","Raak is 4 oliebollen.",o.map(x=>`${x.name} (${x.ol} oliebollen)`))];await worp(t,w,{hard:!w.tas.includes("paraplu")});if(beschermd(w))say("Gepareerd!",`${ww(w,"had","hadden")} een paraplu.`);else{roep(w,"au");w.stat.pech++;const n=-gain(w,-4);gain(t,n);say("Raak!",`${n} oliebollen van ${w.name}.`)}await wait(1700)}
  if(id==="reus"){const w=dl[await kies(t,"Op wie rolt hij af?","Pas op: sta je zelf in de baan, dan moet je ook opzij.",dl.map(x=>`${x.name} (plek ${x.at})`))];await rolbal(w.at+3,12);O.doel=t.p}
  if(id==="hoed"){const w=rl[await kies(t,"Met wie ruil je van plek?","",rl.map(x=>`${x.name} (${hoogte(x)-hoogte(t)} hoger)`),()=>beste(rl.map(hoogte)))];await ruil(t,w,"Hocus pocus!");await wait(600)}
  if(id==="slee"){const h=t.at>G.len?uitZijpad(t.at):t.at,k=O.kr.find(k=>k>h+3);say("Snelle slee!",k?`${ww(t,"suist","suizen")} naar de vuurpijlkraam.`:`${ww(t,"suist","suizen")} acht velden omhoog.`);geluid.fuut();await sleeRit(t,k?k-1:Math.min(G.len-1,h+8));await wait(300)}
  say();
}
// een worp buiten de gezamenlijke ronde om: na het rad, of wie bij de berggrot omdraait; geeft het aantal stappen
async function gooi(t,extra){
  const d=draai(t,1,6,true),xy=stenen(t),g=glad(xy),n=som(xy)+g,k={xy,g,n,dub:xy[0]===xy[1]};t.ry=0;say(`${ww(t,"is","zijn")} aan de beurt`,extra?"Nog een keer gooien!":"Gooien doe je op je telefoon.");if(!extra)roep(t,"klaar");
  await een(t,gooiVraag(t,[],"Jullie zijn aan de beurt"),()=>0);
  kijk(stap(n),"Kijk naar de tv.",t.id);await d.stop(xy,1);d.weg();gain(t,worpLoon(k));
  say(worpTekst(k),loonTekst(k));await wait(troost(k)>2?1800:1100);say();return n;
}
// ---------- alle teams gooien tegelijk op de telefoon; daarna lopen ze achter elkaar ----------
// Een plan: n = stappen, xy = de worp, items = voorwerpen die in de eigen beurt nog iets doen, straks = de kiesdobbelsteen komt pas na die voorwerpen
const halte=()=>Math.round(G.len/2); // wie boven is, begint hier opnieuw
const planTekst=k=>k.straks?"Straks kies je je stappen":k.xy?`Je gooide ${worpTekst(k)}${worpLoon(k)?`, met ${bollen(worpLoon(k))} erbij`:""}`:`Je zet ${stap(k.n)}`;
async function plan(t){
  const zie=(x,klaar)=>{t.wrp=x+(klaar?" ✓":"");hud();if(klaar)geluid.tik()},q=top(t)?{...t,at:halte()}:t,l=[...new Set(bruikbaar(q))];zie(l.length?"voorwerp of gooien?":"gooit…");
  const gv=gooiVraag(t,l,"Gooien maar!"),v=await persoon(t,()=>gv,()=>l.length?autoMeer(gv,.6):0),in_=l.length?uitMasker(gv,v).map(i=>l[i]):[],items=opVolgorde(in_).filter(i=>i!=="dubbel"&&i!=="kies");for(const i of in_)kwijt(t,i);
  if(in_.includes("kies")){
    // verplaatst een ander voorwerp het team eerst nog, dan kiest het zijn stappen pas op de nieuwe plek
    if(items.some(i=>["hoed","slee","reus"].includes(i))){zie("kiest straks",1);return {n:0,items,straks:1}}
    zie("kiest…");const k=kiesKeuze(q),v=k.op[await persoon(t,()=>k.p,()=>k.auto)];zie(v,1);return {n:v,items}}
  const drie=in_.includes("dubbel"),xy=stenen(t,drie?3:2),g=glad(xy);geluid.worp();zie(xy.join(" + ")+(g?` (+${g})`:""),1);
  return {n:som(xy)+g,xy,g,dub:!drie&&xy[0]===xy[1],items};
}
async function samenGooien(){
  const K=G.cur.keus||={},wie=G.cur.ord.slice(G.cur.i).map(T_).filter(t=>t&&er(t)&&!K[t.id]&&N[t.at].t!=="grot"&&(!top(t)||opnieuw()));if(!wie.length)return;
  O.doel=null;const met=wie.filter(t=>bruikbaar(top(t)?{...t,at:halte()}:t).length);say(wie.length>1?"Iedereen gooit tegelijk!":`${ww(wie[0],"gooit","gooien")}`,met.length?`${opsom(met)}: jullie kunnen eerst voorwerpen inzetten!`:"Gooien doe je op je telefoon.");kijk("Even wachten op de andere teams","Daarna lopen jullie achter elkaar.");
  await Promise.all(wie.map(t=>plan(t).then(k=>{K[t.id]=k;bewaar();zendEigen()})));await wait(700);say();
}
// het plan uitvoeren als het team aan de beurt is; geeft het aantal stappen
async function voerUit(t,k){
  t.wrp="";hud();t.ry=0;kijk(`${ww(t,"is","zijn")} aan de beurt`,"Kijk naar de tv.",t.id);for(const id of k.items||(k.item?[k.item]:[])){say(SPUL[id].n,`${ww(t,"gebruikt","gebruiken")} ${SPUL[id].n.toLowerCase()}.`);await wait(1300);await gebruik(t,id);O.doel=t.p}
  if(k.straks){const q=kiesKeuze(t);say(SPUL.kies.n,`${ww(t,"kiest","kiezen")} nu de stappen.`);k={n:q.op[await kies(t,q.p.q,"Je staat nu op je nieuwe plek.",q.p.opts,()=>q.auto,{ic:q.p.ic})]};kijk(stap(k.n),"Kijk naar de tv.",t.id)}
  gain(t,worpLoon(k));roep(t,"klaar");say(k.xy?worpTekst(k):`${ww(t,"zet","zetten")} ${stap(k.n)}`,loonTekst(k));await wait(troost(k)>2?2400:1700);say();return k.n;
}
// ---------- de berggrot: het begint met 5 of hoger, en dat getal geldt voor alle teams samen ----------
// na elke mislukte worp gaat het 1 omlaag, tot en met 2
// het getal op de steen voor de grot is altijd wat een team nu moet gooien; met vonken als het verandert
let gevoerd=0; // 1 zolang het team bij de grot de beer gevoerd heeft
const steenEis=()=>{if(O?.zetEis(nodig()-gevoerd)&&G.ph)burst(O.deuren[0].steen.position,"#ffcf3f",40,3)};
const nodig=()=>Math.max(2,(G.eis??5)-(ev("beer")?1:0));
// geeft true als de beurt klaar is, en false als het team omdraait en gewoon gaat lopen
async function grot(t,net){
  const g=O.grot,bb=O.beer,op=[],doe=[];let m=nodig();const eis=k=>`${k} of hoger`;t.ry=0;place();
  op.push(`Gooien: ${eis(m)}`);doe.push("gooi");if(t.ol>=4&&m>2){op.push(`Eerst de beer 4 oliebollen voeren: dan is het ${eis(m-1)}`);doe.push("voer")}if(!net){op.push("Omdraaien en over het gewone pad lopen");doe.push("om")}
  say("De berggrot",net?`De beer ligt in de weg. ${ww(t,"heeft","hebben")} ${eis(m)} nodig.`:`Nieuwe poging: ${eis(m)} is genoeg.`);if(net)await wait(1400);
  const vr=()=>kies(t,"De berggrot","Je gooit met één dobbelsteen. Lukt het niet, dan wordt het voor alle teams makkelijker.",op,()=>0,{tip:t.ol>13&&doe[1]==="voer"?1:0});let v;
  if(m>2)await toonbank(t,{kop:"De berggrot",sub:`${ww(t,"heeft","hebben")} ${eis(m)} nodig.`,l:[{b:OB,n:"Voer voor de beer",p:4,u:`Dan is ${eis(m-1)} genoeg, alleen voor deze worp.`,nee:tekort(t,4)}],ja:"Eten voor de beer!",niets:"De beer krijgt niets"},async()=>{v=doe[await vr()];return v==="voer"?0:-1});else v=doe[await vr()];
  if(v==="om"){say("Rechtsomkeert","Toch maar het gewone pad.");await wait(1200);say();return false}
  if(v==="voer"){gain(t,-4);for(let i=0;i<4;i++)setTimeout(()=>gooiBol(t.p.clone().add(vec(0,2.4,0)),vec((bb.position.x-t.p.x)*1.2+R()-.5,4,-3),700),D(i*140));m--;gevoerd=1;steenEis();say("Mjam!",`De beer schuift een stukje op. ${eis(m)} is nu genoeg.`);await wait(1700)}
  const gd=t.gold,w=()=>1+(R()*6|0);t.gold=false;const d=draai(t,1,6);t.gold=gd;const h=w();kijk("Daar gaat de dobbelsteen",`Nodig: ${eis(m)}.`,t.id);say(`Nodig: ${eis(m)}`);await wait(1100);await d.stop([h]);
  gevoerd=0;if(h<m){G.eis=Math.max(2,(G.eis??5)-1);bb.boos=bb.brul=1;geluid.beer();steenEis();O.schok=.35;roep(t,"au");t.doe="sip";say(`Een ${h}. Grrr!`,`De beer blijft liggen. Vanaf nu is ${eis(nodig())} genoeg, voor alle teams.`);await wait(1300);bb.brul=0;await wait(1100);bb.boos=0;t.doe=null;say();return true}
  geluid.winst();roep(t,"blij");say(`Een ${h}: erdoor!`,"De beer schuift opzij.");bb.opzij=1;
  // de steen rolt weg, het team loopt de gang in en komt er een verdieping hoger weer uit
  const bij=(q,x,y,z)=>vec(q.x+x,q.y+y,q.z+z),[d0,d1]=O.deuren,rol=d=>{d.doel=1;geluid.rommel();setTimeout(geluid.rommel,D(600));O.schok=.35;for(let i=0;i<10;i++)setTimeout(()=>O.pluis.knal(d.steen.position.x,d.q.y+.25,d.q.z+1.2,["#ffffff","#c9c3e6"],10,3,.8,3),D(i*130))};
  const stap=(a,b,ms)=>tween(ms,p=>{t.p.lerpVectors(a,b,p)});t.weg=1;
  O.vast=[bij(g.in,-.6,3.3,10.8),bij(g.in,0,1.6,0)];await wait(1000);rol(d0);say("De steen rolt opzij!");await wait(1700);say();
  O.vast=[bij(g.in,.1,2.2,6.4),bij(g.in,.15,1.3,-3)];richt(t,g.in);t.doe="ren";await stap(t.p.clone(),bij(g.in,0,.12,.4),700);t.ry=Math.PI*.96;await stap(t.p.clone(),bij(g.in,.35,.08,-4.4),1500);geluid.uil();
  const scherm=async f=>{const e=$("wis");e.className="dicht";await even(430);f();await even(120);e.className="open";setTimeout(()=>{if(e.className==="open")e.className=""},450)};
  await scherm(()=>{d0.doel=0;bb.opzij=0;t.at=g.naar;t.p=bij(g.uit,.35,.08,-4.2);t.ry=0;t.a.f.rotation.y=0;O.doel=t.p;O.vast=[bij(g.uit,.4,3,10.2),bij(g.uit,0,1.7,0)];O.spring(...O.vast);place()});
  d1.doel=1;await wait(1200);await stap(t.p.clone(),bij(g.uit,0,.12,1.5),1500);O.vast=null;O.ver=0;t.weg=0;t.doe=null;await vlieg(t,g.naar,700,2,"sprong");d1.doel=0;burst(t.p,t.c,60);say("Een verdieping hoger!",`Dat scheelt ${g.naar-g.van} vakjes lopen.`);await wait(2200);say();place();return true;
}
// ---------- de grote sneeuwbal: rolt vanaf veld `van` een stuk omlaag en neemt mee wat in de weg staat ----------
const TERUG=3; // wie geraakt wordt, valt maar een klein stukje terug
async function rolbal(van,lang){
  G.bal=G.beurt;van=clamp(Math.round(van),2,G.len-1);const tot=Math.max(0,van-lang),m=O.sneeuwbal(),ap=p=>{const q=O.op(p/G.len);return q.clone?q.clone():vec(q.x,q.y,q.z)},doel=ap(van),in_=doen().filter(t=>t.at>0&&t.at<=van&&t.at>=tot).sort((a,b)=>b.at-a.at);
  const zet=(f,kant,k)=>{const q=ap(f),r=1.1+k*1.5;m.position.set(q.x,q.y+r*.92,q.z+kant*1.1);m.scale.setScalar(r)};zet(van,0,0);O.doel=doel;O.ver=.5;geluid.rommel();O.schok=.3;say("De grote sneeuwbal!",in_.length?`${opsom(in_)}: opzij!`:"Er staat gelukkig niemand in de weg.");await wait(2000);
  let k={};if(in_.length){O.doel=in_[0].p;const o=["Naar de bergkant springen","Naar de rand springen","Wegduiken achter een muurtje (1 oliebol, altijd veilig)"];say("Bergkant of rand?","De bal kiest één kant van het pad. Kies op je telefoon.");k=await vraag({kind:"kies",q:"De grote sneeuwbal!",sub:"Hij rolt langs één kant van het pad. Welke kant weet niemand.",opts:o},in_.map(t=>t.id),()=>R()*2|0);kijk("Daar komt hij!","Kijk naar de tv.")}
  const kant=R()<.5?-1:1,raak=[],vrij=[],los=[],gehad=new Set();
  await Promise.all(in_.map(t=>{const v=+k[t.id],a=t.p.clone(),z=P3(t.at).z;if(v===2)gain(t,-1);t.doe="sprong";return tween(380,p=>{t.p.z=mix(a.z,z+(v===2?-2.1:v===1?1.25:-1.25),p);t.h=Math.sin(p*Math.PI)*.9}).then(()=>{t.h=0;t.doe=v===2?"zit":null})}));say();O.ver=.55;O.doel=doel;
  let vr=0;const n=van-tot;for(let i=0;i<8;i++)setTimeout(geluid.rommel,D(i*n*42));
  await tween(1200+n*330,p=>{const e=p*p*.35+p*.65,f=van-e*n;zet(f,kant*Math.min(1,p*6),e);const v=ap(f),w=ap(Math.max(0,f-.3));doel.copy(v);m.rotation.y=Math.atan2(w.x-v.x,w.z-v.z);if(f<(m.sp??99)-.09){m.sp=f;m.spoor(m.position.x,v.y+.1,m.position.z,1.1+e*1.5)}m.rol.rotation.x+=(f?Math.abs((vr||f)-f):0)*3.2/(1.1+e*1.5);vr=f;O.schok=Math.max(O.schok,.1+e*.12);for(let i=0;i<4;i++){const h=R()*TAU,r=1.1+e*1.5;O.pluis.een(m.position.x+Math.cos(h)*r*.8,v.y+.25,m.position.z+Math.sin(h)*r*.8,Math.cos(h)*3.5,1.5+R()*3.5,Math.sin(h)*2.5,i%3?"#ffffff":"#dce9ff",.9,5)}
    for(const t of in_)if(!gehad.has(t)&&f<=t.at+.35){gehad.add(t);const v=+k[t.id],mis=v===2||(v===1?1:-1)!==kant;if(mis||schoen(t)){vrij.push(t);roep(t,mis?"Pfoe!":"Spijkers!")}else{raak.push(t);roep(t,"Aaaah!");t.stat.pech++;geluid.bots();O.schok=.7;O.pluis.knal(t.p.x,t.p.y+1,t.p.z,"#ffffff",70,9,1,6);
      const j=Math.max(0,t.at-TERUG);los.push(vlieg(t,j,1500,6).then(()=>{t.doe="sip";setTimeout(()=>{if(t.doe==="sip")t.doe=null},D(1500))}))}}});
  geluid.knal();O.schok=.6;O.pluis.knal(m.position.x,m.position.y,m.position.z,["#ffffff","#dce9ff"],150,11,1.3,7);m.visible=false;O.pluis.knal(m.position.x,m.position.y+.6,m.position.z,"#ffffff",130,6,1.7,5);await Promise.all(los);setTimeout(m.weg,D(2500));for(const t of in_)if(t.doe==="zit")t.doe=null;place();O.ver=0;
  if(in_.length)say(raak.length?`Geraakt: ${opsom(raak)}`:"Mis! Iedereen staat nog.",raak.length?`${TERUG} plekken terug.`:"De sneeuwbal spat uit elkaar.");await wait(1900);say();
}
// met een slee over de route
async function sleeRit(t,to){const s=BERG.sleeBouw(1).mesh();O.w.scene.add(s);t.doe="zit";const a=N[Math.min(t.at,G.len)].p,f0=t.at<=G.len?t.at/G.len:null,l=[];for(let k=0;k<=24;k++)l.push(f0==null?a.clone().lerp(N[to].p,k/24):O.op(mix(f0,to/G.len,k/24)));vertrek(t,to);O.ver=.4;await tween(2300,p=>{const e=p*p*(3-2*p),x=e*24,i=Math.min(23,x|0),q=l[i].clone().lerp(l[i+1],x-i);q.y+=.35;t.ry=Math.atan2(l[i+1].x-l[i].x,l[i+1].z-l[i].z);t.p.copy(q);t.h=.35;s.position.copy(q);s.rotation.y=t.ry;O.pluis.een(q.x,q.y,q.z,(R()-.5)*3,2,(R()-.5)*3,"#ffffff",.6,4)});O.ver=0;t.h=0;t.doe=null;t.ry=0;erIs(t);place();O.hup(to);O.w.scene.remove(s);s.geometry.dispose()}
// ---------- sneeuwballen ----------
// De bal vertrekt uit de hand, volgt het poppetje ook als dat beweegt, en spat uiteen op de buitenkant van het lijf.
// Wie geraakt is, wankelt en houdt een poosje sneeuw op zich; na een paar ballen kort na elkaar valt een wachtend poppetje om.
const SB={lucht:0,vlucht:new Set(),vrij:[],straal:null},midden=(t,h)=>{const q=t.a?.position||t.p;return vec(q.x,q.y+(t.h||0)+h,q.z)};
const sneeuwMat=()=>SB.mat??=new T3.MeshStandardMaterial({color:"#ffffff",roughness:.9,emissive:"#9fb4e0",emissiveIntensity:.18});
function balMesh(){let m=SB.vrij.pop();if(!m){if(!SB.geo){const b=new Bouw();b.add(W3.bol(.36,14,10),"#ffffff");for(let i=0;i<7;i++){const a=i*2.4,y=1-(i+.5)/3.5,q=Math.sqrt(1-y*y);b.add(W3.bol(.15,8,6),i%2?"#e6eeff":"#ffffff",Math.cos(a)*q*.27,y*.27,Math.sin(a)*q*.27)}SB.geo=b.geo();SB.geo.bewaar=1}m=new T3.Mesh(SB.geo,W3.MAT.stof);m.castShadow=true}O.w.scene.add(m);return m}
// waar raakt een bal die uit richting `v` (plat) komt het lijf, op hoogte h? Geeft de afstand tot het midden
function buik(w,v,h){const l=w.a?.f.delen;if(!l)return .7;SB.straal??=new T3.Raycaster();w.a.updateMatrixWorld(true);const m=midden(w,h);SB.straal.set(m.clone().addScaledVector(v,-3),v);SB.straal.far=3;const q=SB.straal.intersectObject(l.lijf,false)[0];return q?clamp(3-q.distance,.2,1.3):.5}
// sneeuw blijft plakken op de plek waar de bal het lijf echt raakt, met een paar spetters eromheen
function plak(w,punt,v,r=.3){const l=w.a?.f.delen;if(!l)return;const k=w.sneeuw??=[];SB.vlek??=Object.assign(new T3.SphereGeometry(1,10,7),{bewaar:1});w.a.updateMatrixWorld(true);
  for(let i=0;i<4;i++){const z=i?(R()-.5)*.62:0,q=punt.clone().add(vec(-v.z*z,i?(R()-.5)*.6:0,v.x*z)).addScaledVector(v,-2);SB.straal.set(q,v);SB.straal.far=4;const h=SB.straal.intersectObject(l.lijf,false)[0];if(!h||h.face.normal.clone().transformDirection(l.lijf.matrixWorld).dot(v)>-.35)continue;
    const m=new T3.Mesh(SB.vlek,sneeuwMat()),s=i?r*(.3+R()*.25):r;m.schaal=vec(s,s*.85,s*.36);m.scale.copy(m.schaal);m.quaternion.setFromUnitVectors(vec(0,0,1),h.face.normal);m.position.copy(l.lijf.worldToLocal(h.point));m.over=5+R()*3;l.lijf.add(m);k.push(m)}
  while(k.length>12)k.shift().removeFromParent()}
// elk beeld: het wankelen of omvallen bovenop de gewone houding, en de sneeuw die langzaam smelt
function sneeuwBeeld(m,dt){const f=m.a.f;
  if(m.sneeuw?.length)for(const q of [...m.sneeuw]){q.over-=dt;if(q.over<1.2){q.position.y-=dt*.12;q.scale.copy(q.schaal).multiplyScalar(clamp(q.over/1.2,0,1))}if(q.over<=0){q.removeFromParent();m.sneeuw.splice(m.sneeuw.indexOf(q),1)}}
  const w=m.stoot;f.rotation.order="ZXY";if(!w){f.rotation.x=f.rotation.z=f.position.x=f.position.z=0;return}
  w.a+=dt;let k;if(w.om&&m.doe&&m.doe!=="val")w.om=0; // het spel gaat voor: wie aan de slag moet, staat meteen weer
  if(w.om){const q=w.a;k=q<.3?(q/.3)**2*1.42:q<1.25?1.42+Math.sin((q-.3)*22)*.1*Math.exp(-(q-.3)*6):q<1.75?1.42*(1-clamp((q-1.25)/.5,0,1)**2*(3-2*clamp((q-1.25)/.5,0,1))):0;if(q>1.8)m.stoot=null}
  else{k=w.k*Math.exp(-w.a*4.2)*Math.cos(w.a*13);if(w.a>1.3)m.stoot=null}
  f.rotation.x=w.v.z*k;f.rotation.z=-w.v.x*k;const d=w.om?0:Math.max(0,k)*.35;f.position.x=w.v.x*d;f.position.z=w.v.z*d;f.position.y+=Math.sin(clamp(Math.abs(k),0,1.5))*(w.om?.5:.06)}
const worp=(t,w,{hard=0}={})=>new Promise(ok=>{
  SB.lucht++;const speelt=t===G.active,van=midden(t,1.9),hh=1.05+R()*1.15,v=midden(w,hh).sub(van).setY(0),
    // in de vakken vliegt de bal aan de zijkant het vak uit en bij het andere team weer naar binnen, zodat niemand met de rug naar het scherm staat
    kant=inVakken()?Math.sign(G.teams.indexOf(w)-G.teams.indexOf(t)):0;if(kant)v.set(kant,0,-.45);if(v.length()<.05)v.set(1,0,0);v.normalize();
  // de gooier draait zich om en haalt uit, tenzij die net aan het lopen is
  const f=t.a?.f;if(!t.doe&&!t.weg){const ry=t.ry=kant?kant*1.05:Math.atan2(v.x,v.z);setTimeout(()=>{if(t.ry===ry&&!t.doe)t.ry=0},D(1300))}if(f)f.gooi=1;
  setTimeout(()=>{if(!O||!G.teams.includes(w)||!w.a){SB.lucht--;return ok()}
    geluid.gooi();const m=balMesh(),a=midden(t,2.15).add(kant?vec(kant*.6,0,.45):vec(v.x*.7,0,v.z*.7)),r=buik(w,v,hh)+.12,doel=()=>midden(w,hh).addScaledVector(v,-r),ver=kant?7:a.distanceTo(doel()),top=1+ver*.16,dr=R()*9;let vorig=0;SB.vlucht.add(m);m.bij=t;
    tween(clamp(260+ver*30,380,1200),p=>{const b=doel();if(kant){const q=p*2;if(q<1)m.position.set(a.x+kant*3.6*q,a.y+1.1*q,a.z+.3*q);else{m.bij=w;const e=q-1;m.position.set(b.x-kant*3.6*(1-e),b.y+1.5*(1-e*e),b.z+1.6*(1-e))}}else{m.position.lerpVectors(a,b,p);m.position.y+=4*p*(1-p)*top}m.rotation.set(dr+p*9,p*5,0);if(p-vorig>.07){vorig=p;O.pluis.een(m.position.x,m.position.y,m.position.z,(R()-.5)*.6,.3,(R()-.5)*.6,"#ffffff",.45,2)}if(speelt)O.doel=m.position}).then(()=>{
      const b=m.position.clone();O.w.scene.remove(m);SB.vlucht.delete(m);m.visible=true;SB.vrij.push(m);SB.lucht--;geluid.plof();
      // de sneeuw spat terug, naar de kant waar de bal vandaan kwam
      for(let i=0;i<(SB.lucht>6?14:26);i++){const h=R()*TAU,q=1.5+R()*3;O.pluis.een(b.x,b.y,b.z,-v.x*q*.8+Math.cos(h)*q*.75,1+R()*3.2,-v.z*q*.8+Math.sin(h)*q*.75,i%3?"#ffffff":"#dce9ff",.45+R()*.4,9)}
      if(!w.weg){plak(w,b,v,hard?.38:.3);const nu=performance.now();w.raak=(w.raak||[]).filter(x=>nu-x<4500);w.raak.push(nu);
        const om=w!==G.active&&!w.doe&&!w.stoot?.om&&(hard||w.raak.length>=3);if(om)w.raak=[];
        if(!w.stoot?.om)w.stoot={a:0,v,om:om?1:0,k:w===G.active?.2:.42};
        if(w!==G.active&&!w.bel&&(om||R()<.4))roep(w,om?pick(["Oei!","Uit het veld geslagen!","Hela!"]):pick(["Brrr!","Hé!","Koud!","Wie was dat?","Bibber!"]))}
      if(speelt)setTimeout(()=>{if(G.active)O.doel=G.active.p},D(1200));ok()})},D(250));
});
// wie krijgt de bal van een wachtende speler? Het liefst een ander wachtend team dat nu in beeld is, soms het team aan de beurt
function mikpunt(t){const zicht=w=>{if(inVakken())return true;const [x,y,v]=W3.scherm(midden(w,1.5),O.w.cam),k=$("cv").getBoundingClientRect();return v&&x>20&&y>20&&x<k.width-20&&y<k.height-20},l=G.teams.filter(w=>w!==t&&!w.weg&&w.a&&zicht(w)),wacht=l.filter(w=>w!==G.active&&!w.doe);
  if(wacht.length&&(R()<.75||!l.includes(G.active)))return pick(wacht);return l.includes(G.active)?G.active:pick(l.length?l:G.teams.filter(w=>w!==t&&!w.weg&&w.a))}

// ---------- velden ----------
async function vraagveld(t){
  const [q,o,g]=Q[G.qi++%Q.length],teken=k=>card(`<p class="k">Vraag voor ${esc(t.name)}${lid(t)}</p><h2>${esc(q)}</h2><div class="opts">${o.map((x,i)=>`<div class="opt ${k!=null?(i===g?"good":"bad"):""}"><span>${esc(x)}</span>${k===i?face(t.fig):""}</div>`).join("")}</div>`);
  teken();const v=await kies(t,q,"",o,null,{goed:g});kijk("Antwoord binnen","Kijk naar de tv.",t.id);await wait(600);teken(v);(v===g?geluid.winst:geluid.kwijt)();await wait(2400);card();
  if(v===g)gain(t,5);roep(t,v===g?"blij":"au");say(v===g?"Goed!":"Helaas, fout",v===g?`5 oliebollen voor ${t.name}.`:"Geen oliebollen deze keer.");
}
const {META}=SPELEN,DUELS=()=>Object.keys(META).filter(k=>META[k].duel);
async function duel(t){
  const o=doen().filter(x=>x!==t);if(!o.length){gain(t,3);return}
  say("Duel!",`${ww(t,"kiest","kiezen")} een tegenstander.`);
  const v=o[await kies(t,"Wie daag je uit?","Inzet: 5 oliebollen.",o.map(x=>`${x.name} (${x.ol} oliebollen)`))];say();
  let id=pick(DUELS()),r;while(!(r=await mini(id,[t,v],`Duel: ${t.name} tegen ${v.name}`))){say("Een ander duel","De quizmaster kiest.");const n=await poort({txt:"Kies een minigame voor het duel",knoppen:[["ja","Speel deze"]],spellen:DUELS().map(k=>[k,META[k].n]),nu:id});if(META[n])id=n}await terug();
  if(r[0].pl===r[1].pl)say("Gelijkspel","Iedereen houdt zijn oliebollen.");else{const w=r[0].t,l=r[1].t,n=Math.min(5,l.ol);w.stat.mini++;gain(l,-n);gain(w,n);roep(w,"blij");say(`${ww(w,"wint","winnen")} het duel`,`${n} oliebollen van ${l.name}.`)}
}
const RAD=[["+10","#1fa866"],["4 omhoog","#8a4bdb"],["−3","#e5344a"],["cadeautje","#2f8cff"],["vuurpijl","#e7a816"],["iedereen +3","#1fa866"],["+5","#8a4bdb"],["nog een worp","#2f8cff"]];
async function rad(t){
  const i=R()*8|0;card(`<p class="k">${esc(t.name)}${top(t)?", boven op de berg":""}${lid(t)}</p><h2>Rad van oudjaar</h2><div class="radw"><div class="rad">${RAD.map((r,k)=>`<span style="transform:rotate(${k*45}deg)">${r[0]}</span>`).join("")}</div></div>`);
  const e=document.querySelector(".rad");e.style.background=`conic-gradient(from -22.5deg,${RAD.map((r,k)=>`${r[1]} ${k*45}deg ${k*45+45}deg`).join()})`;
  await een(t,{kind:"gooi",q:"Rad van oudjaar",sub:"Geef er een zwieper aan.",opts:["Draaien"]},()=>0);kijk("Het rad draait","Kijk naar de tv.",t.id);
  e.style.transition=`transform ${D(3800)}ms cubic-bezier(.12,.75,.15,1)`;e.style.transform=`rotate(${1440-i*45+(R()-.5)*30}deg)`;for(let k=0;k<18;k++)setTimeout(geluid.tik,D(3400)*(1-Math.sqrt(1-k/18)));await wait(4700);card();
  if(i===0){gain(t,10);say("10 oliebollen!")}
  if(i===1)await windMee(t)
  if(i===2){t.stat.pech++;roep(t,"au");gain(t,-3);say("3 oliebollen kwijt")}
  if(i===6){gain(t,5);say("5 oliebollen!")}
  if(i===3){const s=geef(t);if(!s)gain(t,4);say(s?SPUL[s].n:"De tas zit vol",s?SPUL[s].u:"Dan maar 4 oliebollen.")}
  if(i===4){say("Een gratis vuurpijl!");await pijlErbij(t)}
  if(i===5){doen().forEach(x=>gain(x,3));say("Rondje van de zaak","Iedereen krijgt 3 oliebollen.")}
  if(i===7&&top(t)){gain(t,8);say("8 oliebollen!")}else if(i===7){say("Nog een keer gooien!");await wait(1100);await loop(t,await gooi(t,true));if(top(t))await bereikt(t);else gain(t,3)}
}
// een duw omhoog; wie niet verder kan (boven, of vlak voor een kraam) krijgt oliebollen
async function windMee(t){const to=omhoog(t);if(to===t.at){gain(t,5);say("Wind mee!","Verder kan niet, dus 5 oliebollen.");return}
  const n=hoogte({at:to})-hoogte(t);say("Wind mee!",n>0?`${stapPlek(n)} omhoog.`:"Een stukje omhoog.");geluid.fuut();roep(t,"Joehoe!");O.ver=.4;await vlieg(t,to,1600,5,"sprong");O.ver=0;roep(t,"blij")}
// het sleeveld: in één rit tot vlak voor de volgende vuurpijlkraam (na de laatste kraam tot vlak voor de top)
async function sleeVeld(t){const to=omhoog(t,G.len);if(to===t.at){gain(t,5);say("Op de slee!","Verder kan niet, dus 5 oliebollen.");return}
  const n=to-t.at,kraam=to+1<G.len;say("Op de slee!",`${stapPlek(n)} omhoog, tot vlak voor ${kraam?"de volgende vuurpijlkraam":"de top"}.`);geluid.fuut();roep(t,"Joehoe!");await wait(700);await sleeRit(t,to);roep(t,"blij")}
const stapPlek=n=>`${n} ${n===1?"plek":"plekken"}`;
async function ruil(t,v,kop){say(kop,`${t.name} en ${v.name} ruilen van plek.`);geluid.fuut();await wait(900);const a=t.at,b=v.at;await Promise.all([vlieg(t,b),vlieg(v,a)])}
async function pakje(t){
  // drie pakjes, één keuze: goed, heel goed of flauw
  const o=doen().filter(x=>x!==t),L=[["7 oliebollen",()=>gain(t,7)],["Een cadeautje",()=>{const s=geef(t);if(s)return SPUL[s].n;gain(t,4)}],["Trakteren: elk team geeft je 2 oliebollen",()=>{let n=0;for(const x of o)n-=gain(x,-2);gain(t,n)}],["Een lege doos",()=>roep(t,"au")],["Dubbele portie: 12 oliebollen",()=>gain(t,12)],["Wind mee",()=>windMee(t)]].sort(()=>R()-.5).slice(0,3);
  const teken=k=>card(`<p class="k">${esc(t.name)}${lid(t)}</p><h2>${k==null?"Kies een pakje":"Uitgepakt!"}</h2><div class="pakjes">${L.map((l,i)=>`<div class="${k==null?"":i===k?"dit":"niet"}"><b style="--k:${["#e5344a","#2f8cff","#1fa866"][i]}"></b><span>${k==null?["Rood","Blauw","Groen"][i]:l[0]}</span></div>`).join("")}</div>`);
  teken();const v=await kies(t,"Kies een pakje","",["Het rode","Het blauwe","Het groene"]);teken(v);geluid.winst();kijk("Uitgepakt!",L[v][0],t.id);await wait(2500);card();const x=await L[v][1]();say(L[v][0],typeof x==="string"?x:"");
}
async function lift(t){say("De skilift!",`${ww(t,"mag","mogen")} gratis omhoog.`);await wait(900);geluid.fuut();const a=t.p.clone(),b=P3(O.N[O.lift].doel),z=O.stoel();b.y+=.2;vertrek(t,O.N[O.lift].doel);const k0=O.kabel[0],k1=O.kabel[1];await tween(500,p=>{t.p.lerpVectors(a,vec(k0.x,k0.y-1.9,k0.z),p);t.h=Math.sin(p*Math.PI)});t.doe="zit";t.ry=0;O.ver=.5;await tween(3200,p=>{t.p.lerpVectors(k0,k1,p);z.position.copy(t.p);t.p.y-=1.75});z.bezet=0;O.ver=0;const c=t.p.clone();t.doe="sprong";await tween(500,p=>{t.p.lerpVectors(c,b,p);t.h=Math.sin(p*Math.PI)});t.h=0;t.doe=null;erIs(t);O.hup(t.at);roep(t,"blij");say("Een heel stuk hoger!")}
// camerastand waarin de hele glijbaan in beeld past, met het vakje bovenaan en het vakje waar je uitkomt, vrij van tekst en balken
function heelBaan(i){
  const l=[...O.gbaan[i],N[i].p,N[N[i].doel].p],bak=new T3.Box3().setFromPoints(l),k=bak.getCenter(vec(0,0,0)),kr=vec(k.x*.02,.62,1).normalize(),c=O.w.cam.clone();let r=12;
  for(;r<60;r+=.5){c.position.copy(k).addScaledVector(kr,r);c.lookAt(k);c.updateMatrixWorld();if(l.every(q=>{const v=q.clone().project(c);return Math.abs(v.x)<.62&&v.y<.42&&v.y>-.58}))break}
  return [c.position.clone(),k]}
async function glij(t){const i=t.at,b=O.gbaan[i];if(schoen(t)){gain(t,2);say("Spijkerschoenen!",`${ww(t,"blijft","blijven")} staan op het gladde ijs.`);return}say("Glijbaan!","Daar gaat al dat klimwerk…");roep(t,"Wiiiiiiii!");await wait(900);geluid.fuut();vertrek(t,N[i].doel);t.doe="sprong";const van=t.p.clone();await tween(380,p=>{t.p.lerpVectors(van,b[0],p);t.h=Math.sin(p*Math.PI)*.8});t.doe="zit";O.ver=.45;await tween(2300,p=>{const x=p**1.4*25,k=Math.min(24,x|0),q=b[k].clone().lerp(b[k+1],x-k);t.ry=Math.atan2(b[k+1].x-b[k].x,b[k+1].z-b[k].z);t.p.copy(q);t.h=.15;O.pluis.een(q.x,q.y+.3,q.z,(R()-.5)*3,2,(R()-.5)*3,"#d8f2ff",.6,4)});O.ver=0;t.h=0;t.doe=null;t.ry=0;erIs(t);place();O.hup(t.at);O.pluis.knal(t.p.x,t.p.y+.4,t.p.z,"#ffffff",30,5,.8,5);t.stat.pech++;gain(t,4);say("Beneden!","Wel 4 oliebollen voor de lol.")}
async function carbid(t){
  say("Carbidschieten!",`${ww(t,"kruipt","kruipen")} in de melkbus. Hoeveel carbid gaat erin?`);const L=[[4,0],[8,.25],[12,.5]],v=await kies(t,"Hoeveel carbid?","Hoe meer, hoe verder, maar ook hoe vaker het misgaat.",["Een beetje: 4 plekken omhoog, altijd raak","Flink wat: 8 plekken omhoog, 1 op de 4 keer mislukt het","De hele bus: 12 plekken omhoog, de helft van de keren mislukt het"],()=>1),[n,kans]=L[v];
  say("Hou je vast!");kijk("Hou je vast!","",t.id);await wait(1500);
  if(R()<kans){geluid.plons();O.pluis.knal(t.p.x,t.p.y+1,t.p.z,["#8d93a8","#5b6078"],60,4,1.4,2);O.schok=.3;roep(t,"au");t.stat.pech++;await sprong(t,.6);gain(t,-2);say("Pffft…","Een blindganger. 2 oliebollen kwijt aan nieuw carbid.");return}
  geluid.knal();O.vonk.knal(t.p.x,t.p.y+1,t.p.z,["#ff8a1f","#ffcf3f","#fff"],140,12,1.2);O.schok=1;roep(t,"Aaaah!");
  const to=Math.min(G.len-1,t.at+n);O.ver=1;await vlieg(t,to,1900,9);O.ver=0;O.schok=.4;gain(t,3);say("Geland!",`${n} plekken hoger, met 3 oliebollen voor de moed.`);
}
// door het ijs zakken: 4 oliebollen kwijt en terug naar het begin van het ijspad
async function zak(t){geluid.kraak();O.pluis.knal(t.p.x,t.p.y+.2,t.p.z,["#bff0ff","#fff"],60,7,1,9);roep(t,"au");t.stat.pech++;const y=t.p.y;t.doe="val";await tween(500,p=>{t.p.y=y-p*2.4});gain(t,-4);say("Krak! Een nat pak","4 oliebollen kwijt, en weer naar beneden.");await wait(900);t.p.y=y;await vlieg(t,N[t.at].van??Math.max(0,G.len>>2),900,3)}
async function wak(t){
  say("Dun ijs…","Voorzichtig of vol gas?");roep(t,"Brrr!");
  if(schoen(t)){gain(t,6);say("Spijkerschoenen!","Zo loop je er gewoon overheen: 6 oliebollen.");return}
  if(await kies(t,"Dun ijs","Hoe steken jullie over?",[ev("vorst")?"Eroverheen rennen: 6 oliebollen, het ijs is deze beurt veilig":"Eroverheen rennen: 6 oliebollen, maar 1 op de 3 keer zak je erdoor en val je terug","Voorzichtig schuifelen: veilig, 1 oliebol"],()=>R()<.6?0:1)){gain(t,1);say("Voetje voor voetje","Veilig aan de overkant.");return}
  say("Houdt het?");await wait(1100);
  if(glijdt())await zak(t);
  else{gain(t,6);roep(t,"blij");say("Het houdt!","6 oliebollen voor de durf.")}
}
// een iglo is te koop; daarna betalen andere teams tol aan de eigenaar
async function iglo(t){
  const i=t.at,b=T_(G.iglo[i]);
  if(b===t){gain(t,4);say("Thuis!","Warme chocolademelk in de eigen iglo, en 4 oliebollen.");return}
  if(b){const n=-gain(t,-2);gain(b,n);roep(b,"Welkom!");say(`Overnachten bij ${b.name}`,"Dat kost nog eens 2 oliebollen.");return}
  const kan=t.ol>=6,v=await toonbank(t,{kop:"Iglo te koop!",sub:"Een eigen huisje op de berg.",l:[{b:ic("v:iglo",150),n:"De iglo",p:6,u:"Andere teams betalen de eigenaar tol: 2 oliebollen om erlangs te lopen, 4 om er te blijven staan.",nee:tekort(t,6)}]},kan&&(async()=>await kies(t,"Deze iglo kopen?","Kost 6 oliebollen. Wie erlangs loopt betaalt jullie 2 oliebollen, wie er blijft staan 4.",["Kopen","Laten staan"],()=>0)?-1:0));
  if(!kan){gain(t,2);say("Een lege iglo","Nu nog te duur, wel 2 oliebollen gevonden.");return}
  if(v<0)return;
  gain(t,-6);G.iglo[i]=t.id;zetIglos();O.hup(i);const p=O.naast(i,3);burst(p,t.c,50);geluid.winst();roep(t,"blij");say(`De iglo is van ${t.name}`,"Tol: 2 oliebollen, of 4 om te blijven staan.");
}
async function losBal(t){
  if(G.beurt-(G.bal??-9)<4){gain(t,4);say("Een verse sneeuwbal","Hij is nog te klein om te rollen. Wel 4 oliebollen gevonden.");return}
  const w=doen().filter(x=>x!==t&&x.at>0&&x.at<t.at&&x.at>=t.at-10);if(!w.length){gain(t,3);say("Een losse sneeuwbal","Er staat niemand onder. 3 oliebollen voor het netjes laten liggen.");return}
  say("Een losse sneeuwbal!",`Onder ${w.length>1?"staan":"staat"}: ${opsom(w)}.`);
  if(await kies(t,"Geef je de sneeuwbal een zet?",`Eronder: ${w.map(x=>x.name).join(", ")}. Wie geraakt wordt, vliegt ${TERUG} plekken terug.`,["Duwen!","Laten liggen: 4 oliebollen"],()=>0)){gain(t,4);say("Netjes","4 oliebollen voor het goede gedrag.");return}
  await rolbal(t.at-1,13);
}
async function wed(t){
  if(G.cur.mini){gain(t,5);say("Voorspelveld","De minigame is al gespeeld: 5 oliebollen.");return}
  const l=doen();say("Voorspelveld",`${ww(t,"voorspelt","voorspellen")} wie zo de minigame wint.`);const w=l[await kies(t,"Wie wint zo de minigame?","Goed voorspeld is 5 oliebollen.",l.map(x=>x.name))];
  (G.cur.wed||=[]).push({t:t.id,op:w.id});say(`${ww(t,"zet","zetten")} in op ${w.name}`,"Goed voorspeld is straks 5 oliebollen.");
}
// ---------- de top ----------
// zolang de laatste ronde niet is aangekondigd, gaat een team dat boven is halverwege opnieuw beginnen
const opnieuw=()=>!isLaatste();
async function omlaag(t){say("Met de slee naar beneden!",`${ww(t,"begint","beginnen")} halverwege opnieuw. Weer boven is weer een vuurpijl.`);geluid.fuut();roep(t,"Joehoe!");await sleeRit(t,halte());say()}
// boven komen is 1 vuurpijl waard, voor elk team; het allereerste team krijgt er nog 10 oliebollen bij
const EERST=10;
async function bereikt(t){
  const weer=G.aan.includes(t.id);if(!weer)G.aan.push(t.id);const k=weer?9:G.aan.length;O.ver=.5;geluid.winst();say(k===1?`${ww(t,"is","zijn")} als eerste op de top!`:`${ww(t,"is","zijn")} ${weer?"weer":"ook"} op de top!`,k===1?`Dat levert 1 vuurpijl en ${EERST} oliebollen op.`:"Dat levert 1 vuurpijl op.");kijk("De top gehaald!","Kijk naar de tv.",t.id);
  for(let i=0;i<6;i++){setTimeout(()=>{O.vonk.knal(t.p.x+(R()-.5)*10,t.p.y+5+R()*4,t.p.z-3,[t.c,"#fff","#ffcf3f"],70,8,1.3);geluid.knal()},D(i*260))}await wait(900);await pijlErbij(t);if(k===1){gain(t,EERST);await wait(900)}if(opnieuw())say("Volgende beurt: met de slee omlaag","Er is nog tijd om de berg een tweede keer te beklimmen.");else if(opWeg().length)say("Vanaf nu draaien zij aan het rad","Elke beurt een prijs, en uitzicht over de hele berg.");O.ver=0;await wait(2200);place()}
async function land(t){
  if(top(t)){await bereikt(t);say();return}
  const y=t.gerrit===t.at?"meeuw":veld(t.at),m=maal();O.hup(t.at);t.gerrit=null;const langs=["kraam","winkel","meeuw"].includes(y);
  // de eerste keren eerst vertellen wat voor veld dit is
  if(!langs&&!["ol","kater"].includes(y)&&nieuw(y)){say(NAAM[y],UITLEG[y],true);kijk(NAAM[y],UITLEG[y],t.id);await wait(lees(UITLEG[y]));say()}
  if(langs){gain(t,2);say(NAAM[y],`Hier eindigen levert ${t.name} nog 2 oliebollen op.`)}
  else if(y==="ol"||y==="start"){gain(t,3*m);say("Oliebollenveld",`${3*m} oliebollen voor ${t.name}.`)}
  else if(y==="leeg")say("Halverwege de ladderbrug","Een leeg vakje: hier gebeurt niets.");
  else if(y==="kater"){t.stat.pech++;roep(t,"au");gain(t,-3);say("Katerveld",`${ww(t,"raakt","raken")} 3 oliebollen kwijt.`)}
  else if(y==="pot"){const n=G.pot;G.pot=2;O.zetPot(2);gain(t,n);roep(t,"blij");geluid.winst();say("Het potje valt!",`${n} oliebollen voor ${t.name}.`)}
  else if(y==="vraag"){say("Vraagveld",`Alleen voor ${t.name}`);await wait(1100);say();await vraagveld(t)}
  else if(y==="duel")await duel(t);
  else if(y==="geluk")await pakje(t);
  else if(y==="wind")await windMee(t);
  else if(y==="slee")await sleeVeld(t);
  else if(y==="rad")await rad(t);
  else if(y==="lift")await lift(t);
  else if(y==="glij")await glij(t);
  else if(y==="carbid")await carbid(t);
  else if(y==="wak")await wak(t);
  else if(y==="iglo")await iglo(t);
  else if(y==="lawine")await losBal(t);
  else if(y==="wed")await wed(t);
  else if(y==="samen"){
    if(G.cur.mini){gain(t,5);say("Samenveld","De minigame is al gespeeld: 5 oliebollen.")}
    else{say("Samenveld!",`De minigame begint nu. Prijs voor ${t.name} telt dubbel.`);await wait(2200);say();await alleMini(t)}}
  await wait(1700);say();
}

// ---------- minigames op de tv ----------
let spel=null; // {invoer, stop} van de minigame die nu op de tv is
const grootRoep=(txt,cls="",kl="")=>{const e=$("roep");e.innerHTML=txt===""?"":`<b class="${cls}" ${kl?`style="color:${kl}"`:""}>${esc(String(txt))}</b>`};
const ploeg=teams=>teams.map(t=>({id:t.id,fig:t.fig,c:t.c,name:t.name,leden:leden(t).map(m=>({id:m,name:players[m].name,bot:players[m].nep?1:0}))}));
// het beeld sluit, het spel wordt achter het gordijn gebouwd en voorbereid, en pas dan gaat het open: zo hapert er niets in beeld
let rij=Promise.resolve();const even=ms=>new Promise(ok=>setTimeout(ok,ms));
// een paar echte beelden tekenen achter het gordijn: dan staan ook plaatjes en schaduwen klaar
const beelden=n=>Promise.race([even(1500),new Promise(ok=>{const f=()=>n--?requestAnimationFrame(f):ok();f()})]);
const wissel=maak=>rij=rij.then(async()=>{const e=$("wis");e.className="dicht";await even(430);try{const w=await maak();if(w!==O.w)await W3.warm(w);W3.toon(w);await beelden(4)}finally{e.className="open";setTimeout(()=>{if(e.className==="open")e.className=""},450)}});
// samenspelen: kanten() geeft per team 0 of 1, of een eigen nummer als elk team voor zich speelt. Bij "één tegen de rest" is 1 het team dat het minst vaak alleen stond.
const kanten=(id,teams,al)=>{const w=teams.map(t=>t.id===al?-1:(t.stat.alleen||0)+R()*.5);return SPELEN.zijden(id,teams.map(t=>Math.max(1,leden(t).length)),w.indexOf(Math.min(...w)))};
const tegen=(id,zij)=>{if(!zij||SPELEN.los(id,zij))return "Ieder team voor zich";const b=zij.filter(x=>x).length,a=zij.length-b,n=k=>k===1?"1 team":k+" teams";return n(Math.max(a,b))+" tegen "+n(Math.min(a,b))};
const loonMini=(id,x)=>META[id].soort==="een"?x.kant?(x.pl?2:8):(x.pl?2:5):META[id].soort&&!x.los?(x.pl?2:5):MINI[x.pl];
const toonStand=l=>$("stnd").innerHTML=l.map(([x,k])=>`<b style="color:${k}">${esc(x)}</b>`).join("");
async function mini(id,teams,kop,zij){
  zij??=kanten(id,teams);const los=SPELEN.los(id,zij),ZK=["#ff7a88","#6cb4ff"],kant=zij&&!los&&Object.fromEntries(teams.map((t,i)=>[t.id,zij[i]])),groep=(l,kl)=>`<span class="grp" style="color:${kl}">${l.map(t=>`<b>${esc(t.name)}${lid(t)}</b>`).join("")}</span>`,ik=k=>groep(teams.filter((_,i)=>zij[i]===k),ZK[k]),wie=zij&&!los?`${ik(0)}<i>tegen</i>${ik(1)}`:groep(teams,"inherit");
  const M=META[id],MU=los&&M.ul||M.u,lijst=ploeg(teams);let s=null,door=true;say();
  // iedereen speelt altijd mee; als teams niet even groot zijn, maakt het spel zelf dat eerlijk
  const gelijk=SPELEN.eerlijk(id,lijst.map(t=>t.leden.length),zij);let vrij=.7;
  // oefenen: het spel draait al achter de uitleg, wie zijn telefoon gebruikt doet meteen mee
  const oefen=()=>{if(!door)return s.w;const oud=s;toonStand([]);s=SPELEN.speel({id,teams:lijst,zij,oefen:true,geluid:{},stand:toonStand,naKlaar:()=>{if(door)wissel(oefen)}});s.w.cam.zoom=vrij*.96;s.w.cam.setViewOffset(16,9,0,4.5*(1-vrij),16,9); // het hele spel past in de ruimte boven de uitleg
    spel={invoer:s.invoer,juich:s.juich,stop(){}};if(oud)setTimeout(()=>W3.opruimen(oud.w),300);return s.w};await wissel(()=>{card();document.body.classList.add("spel");const u=$("uitl");u.innerHTML=`<div class="kp"><h2>${M.n}</h2><p class="k vs">${kop.startsWith("Duel")?`${groep([teams[0]],teams[0].c)}<i>tegen</i>${groep([teams[1]],teams[1].c)}`:wie}</p></div><p>${MU}${gelijk?` <span class="gel">${esc(gelijk)}</span>`:""}</p><div class="knop"><i class="${M.stick?"st":""}">${M.stick?"<u></u>":""}</i>${M.a||M.lr?`<i class="kn">${M.lr?"L R":""}</i>`:""}${M.b?`<i class="kn" style="background:#ffcf3f"></i>`:""}<span>${M.s}</span><small>Oefenen mag nu al op je telefoon.</small></div>`;u.hidden=false;vrij=Math.max(.5,u.offsetTop/u.offsetParent.clientHeight);u.hidden=true;return oefen()});$("uitl").hidden=false;geluid.nieuws();
  const weg=mini.weg;if(!weg)spelMuziek(); // komt er tijdens het oefenen iemand bij, dan speelt hetzelfde stuk door
  mini.weg=null;if(weg)W3.opruimen(weg);
  const mee=teams.map(t=>t.id),sp=lijst.flatMap(t=>t.leden.map(l=>l.id));
  // wie tijdens het oefenen op pauze gaat, terugkomt of erbij komt, telt meteen mee: het oefenen begint opnieuw met de nieuwe teams
  const nu=()=>kop==="Minigame"?doen():teams,wieNu=()=>JSON.stringify(nu().map(t=>[t.id,leden(t)])),was=JSON.stringify(lijst.map(t=>[t.id,t.leden.map(l=>l.id)])),kijkBij=()=>{if(wieNu()!==was&&open?.wie[0]==="regie")open.neem("regie","spelers")};
  veranderd.add(kijkBij);setTimeout(kijkBij);
  const keus=await poort({sp,txt:`${kop.startsWith("Duel")?kop:"Minigame"}: ${M.n}. ${MU} Iedereen kan nu oefenen.`,mg:id,oefen:1,mee,kant,knoppen:[["start","Start het echte spel"],["terug","Terug, kies een andere minigame"]]});
  door=false;veranderd.delete(kijkBij);if(keus==="spelers"){mini.weg=s.w;return mini(id,nu(),kop,nu().length===teams.length?zij:null)}
  if(keus==="terug"){$("uitl").hidden=true;spel=null;mini.w=s.w;kijk("Even geduld","De quizmaster kiest een andere minigame.");await terug();return null}
  let klaar;const af=new Promise(ok=>klaar=ok);await wissel(()=>{$("uitl").hidden=true;spelBegint();const oud=s;toonStand([]);s=SPELEN.speel({id,teams:lijst,zij,geluid,stand:toonStand,roep:grootRoep,naKlaar:klaar});spel={invoer:s.invoer,juich:s.juich,stop:()=>s.stop()};setTimeout(()=>W3.opruimen(oud.w),300);return s.w});
  stel({kind:"mini",mg:id,mee,kant,sp});const r=(await af).map(x=>({...x,los,t:T_(x.t.id),kant:kant?.[x.t.id]}));if(M.soort==="een")r.forEach(x=>{if(x.kant)x.t.stat.alleen=(x.t.stat.alleen||0)+1});spel=null;kijk("De minigame is klaar","Kijk naar de tv.");mini.w=s.w;return r;
}
// terug naar de berg
async function terug(){grootRoep("");await wissel(()=>{card();toonStand([]);document.body.classList.remove("spel");muziek("bord");return O.w});const w=mini.w;mini.w=null;if(w)setTimeout(()=>W3.opruimen(w),300)}
const uitslag=async(r,kop,prijs)=>{toonStand([]);card(`<h2>${kop}</h2><div class="rk ${r.length>4?"veel":""}">${r.map((x,i)=>`<div>${face(x.t.fig)}<span>${esc(x.t.name)}${lid(x.t)}</span><small>${esc(x.txt||"")}</small>${prijs?`<b>+${prijs(x)} ${OB}</b>`:""}</div>`).join("")}</div>`);await wait(4200)};
const kanSpel=n=>Object.keys(META).filter(k=>n>1?META[k].soort!=="een"||n>2:["regen","kurk"].includes(k));
// een losse minigame, wanneer de quizmaster maar wil: G.wil = {id: spel of "" voor het lot, lol: zonder oliebollen, alleen: het team dat alleen staat (testpagina)}
async function losMini(){const w=G.wil;G.wil=null;bewaar();O.doel=null;await alleMini(null,w);bewaar()}
async function alleMini(dub,los){
  bandje(volgend()); // alvast ophalen, dan speelt de muziek meteen als het spel in beeld komt
  // de mand: per soort elk spel één keer, daarna opnieuw
  const kan=kanSpel(doen().length),cur=los?{}:G.cur;O.doel=null;
  const soort=k=>META[k].soort==="ploeg"&&doen().length%2?"":META[k].soort||"";G.gehad=(G.gehad||[]).filter(k=>kan.includes(k));const was=G.soorten??=G.gehad.map(soort);
  // Meestal speelt ieder team voor zich. Pas na twee van die spellen kan er een met ploegen of één tegen de rest komen, om en om.
  const samen=[...new Set(kan.map(soort))].filter(x=>x),toe=samen.length&&was.length>1&&!was.slice(-2).some(x=>x)&&(R()<.4||was.length>3&&!was.slice(-4).some(x=>x)),vorig=was.filter(x=>x).pop();
  const keus=toe?pick(samen.filter(x=>x!==vorig).length?samen.filter(x=>x!==vorig):samen):"",bak=kan.filter(k=>soort(k)===keus);
  if(bak.every(k=>G.gehad.includes(k))){const l=G.gehad.filter(k=>bak.includes(k)).pop();G.gehad=G.gehad.filter(k=>!bak.includes(k)||k===l&&bak.length>1)}
  let id=pick(bak.filter(k=>!G.gehad.includes(k))),zelf=kan.includes(los?.id);if(zelf)id=los.id;const met=doen(),zij=kanten(id,met,los?.alleen),zijVan=id;
  // draaiende keuze op de tv, behalve als de quizmaster het spel al koos
  const naam=k=>META[k].n+(META[k].soort==="een"?" (één team tegen de rest)":soort(k)?" (twee ploegen)":"");
  // zo veel kolommen dat alle spellen in beeld passen, hoeveel het er ook zijn (maten in cqw, zie .loterij in bord.html)
  let kol=4;while(Math.ceil(bak.length/kol)*(43/kol+.5)>37)kol++;
  if(!zelf){card(`<p class="k">Minigame: ${tegen(id,zij).toLowerCase()}</p><div class="loterij n${bak.length}" style="--kol:${kol}">${bak.map(k=>`<div data-m="${k}"><img src="fig/mg-${k}.webp" alt=""><span>${META[k].n}</span></div>`).join("")}</div>`);kijk("Tijd voor een minigame",tegen(id,zij)+". Pak je telefoon erbij.");
  const vak=[...document.querySelectorAll(".loterij div")],eind=bak.indexOf(id),st=Math.max(1,Math.round(11/bak.length))*bak.length+eind;for(let i=0;i<=st;i++){vak.forEach((e,k)=>e.classList.toggle("nu",k===i%bak.length));geluid.tik();await wait(60+(i/st)**4*330)}vak[eind].classList.add("dit");geluid.winst();await wait(900)}
  const inzet=cur.wed||[];let r;
  // vanuit de uitleg kan de quizmaster terug om een ander spel te kiezen
  for(;;){const v=zelf?id:await poort({txt:`Gekozen minigame: ${META[id].n}`,knoppen:[["ja","Speel deze"],["nee","Sla de minigame over"]],spellen:kan.map(k=>[k,naam(k)]),nu:id});
  zelf=false;cur.mini=true;cur.wed=null;if(v==="nee"){card();for(const x of inzet)if(T_(x.t))gain(T_(x.t),3);return}if(META[v])id=v;
  if(r=await mini(id,doen(),"Minigame",id===zijVan&&met.length===doen().length?zij:null))break;card(`<p class="k">Andere minigame</p><h2>De quizmaster kiest</h2>`)}
  G.gehad.push(id);was.push(soort(id));const pr=los?.lol?null:x=>loonMini(id,x)*(x.t===dub?2:1);if(pr)r.forEach(x=>{if(!x.pl)x.t.stat.mini++});await uitslag(r,META[id].n,pr);await terug();if(pr)r.forEach(x=>gain(x.t,pr(x)));r.filter(x=>!x.pl).forEach(x=>{roep(x.t,"blij");sprong(x.t)});await wait(1500);
  for(const x of inzet){const t=T_(x.t),goed=r.some(y=>!y.pl&&y.t.id===x.op);if(!t)continue;if(goed)gain(t,5);say(goed?`${ww(t,"had","hadden")} het goed voorspeld`:`Mis voorspeld door ${t.name}`,goed?"5 oliebollen!":"Volgende keer beter.");await wait(1900);say()}
}

// ---------- een beurt ----------
const nacht=()=>{O.nacht=isLaatste()?.95:clamp(Object.keys(G.done).length/Math.max(1,gespeeld().length+rest()),0,.8)};
// extra: de quizmaster vraagt nog een beurt na dezelfde ronde, "met" of "zonder" de oliebollen van die ronde
async function beurt(extra){
  // de omgekeerde uitslag van de quizronde: de laatste begint; bij gelijke stand wie het laagst op de berg staat. Extra beurten houden die volgorde.
  const start=(ids,l)=>{G.beurt++;if(l)G.volg=[...l].sort((a,b)=>a.g-b.g||hoogte(a.t)-hoogte(b.t)).map(x=>x.t.id);const plek=t=>{const i=(G.volg||[]).indexOf(t.id);return i<0?99:i};G.cur={r:S.r,ids,ord:[...G.teams].sort((a,b)=>plek(a)-plek(b)||hoogte(a)-hoogte(b)).map(t=>t.id),i:0};const g=G.gerrit==null&&pick(O.gerrit.plek.filter(i=>!G.teams.some(t=>t.at===i)));if(g)gerritZet(g);hud()};
  if(extra==="zonder"){for(const t of G.teams)t.gold=false;start([S.r]);kijk("Nog een beurt!","Kijk naar de tv.");say("Nog een beurt!");await wait(1700);say();await nieuws()}
  else if(!G.cur||G.cur.r!==S.r){
    nog=extra?S.r:null;
    G.ph="loon";for(const t of G.teams)t.gold=false;hud();loonKaart();veranderd.add(loonKaart);
    await poort({txt:"De opbrengst staat op de tv",knoppen:[["1","Deel uit en laat de teams lopen"]]});
    veranderd.delete(loonKaart);const l=loon(),ids=sinds(),{rij,kado}=laatsten();nog=null;G.teams.forEach(t=>t.rij=rij[t.id]);card();l.forEach(x=>{x.t.gold=x.gold;gain(x.t,x.ol)});
    start(ids,l);
    kijk("Kijk naar de tv","De oliebollen zijn verdeeld.");await wait(1500);say("De volgorde van deze beurt",`${opsom(G.cur.ord.map(T_).filter(er))}. Wie laatste werd in de quizronde, begint.`,1);await wait(3200);say();for(const t of kado)await kerstkado(t);await nieuws();
  }
  G.ph="lopen";
  await samenGooien();
  while(G.cur.i<G.cur.ord.length){
    if(G.wil){await losMini()}
    bewaar();const t=T_(G.cur.ord[G.cur.i]);if(t&&er(t)){G.active=t;O.doel=t.p;hud();zendEigen();say(`${ww(t,"is","zijn")} aan de beurt`,wieIn(t));await wait(1800);say();if(top(t)&&opnieuw())await omlaag(t);if(top(t)){await rad(t);await wait(1500);say()}else if(N[t.at].t==="grot"&&await grot(t)){}else{const k=G.cur.keus?.[t.id];if(!await loop(t,k?await voerUit(t,k):await gooi(t)))await land(t)}t.wrp="";G.active=null;hud();place();await wait(700);t.ry=0}
    G.cur={...G.cur,i:G.cur.i+1};
  }
  O.doel=null;
  if(!G.cur.mini){bewaar();await wait(900);await alleMini()}
  G.done={...G.done,...Object.fromEntries(G.cur.ids.map(i=>[i,1])),[S.r]:1};G.cur=null;bewaar();
}
async function finale(){
  G.active=null;O.doel=null;G.ph="eind";O.nacht=1;$("rail").hidden=true;muziek(null);hud();card();say();
  if(G.vuur){clearInterval(G.vuur);G.vuur=0;O.pijl.visible=true;O.pijl.position.y-=46;$("card").classList.remove("slot")}
  if(!G.bonus){
    // er is altijd minstens één bonusvuurpijl minder dan er teams zijn, en een team kan er hooguit één winnen
    const per=actief(),P=[["Quizkampioen","de meeste punten in de quizrondes",t=>Math.round(gem(t,per)*10)],["Minigamebaas","de meeste minigames gewonnen",t=>t.stat.mini],["Pechvogel","de meeste tegenslag",t=>t.stat.pech]].slice(0,Math.max(1,G.teams.length-1)),had=[];
    const rijk=G.teams.filter(t=>t.ol>=RUIL);
    if(rijk.length){say("De kramen ruimen op",`Elke ${RUIL} oliebollen die je over hebt, worden nog één vuurpijl.`);kijk("De kramen ruimen op","Kijk naar de tv.");await wait(2600);for(const t of rijk){const n=t.ol/RUIL|0;gain(t,-n*RUIL);t.vp+=n;hud();geluid.winst();burst(t.p,t.c,60);roep(t,"blij");say(`${n} ${n===1?"vuurpijl":"vuurpijlen"} voor ${t.name}`);await wait(1400)}bewaar()}
    say(P.length>1?`Nog ${P.length===2?"twee":"drie"} bonusvuurpijlen`:"Nog één bonusvuurpijl",P.length>1?"Elk team kan er hooguit één winnen.":"");kijk("Bonusvuurpijlen!","Kijk naar de tv.");await wait(2600);say();
    for(const [n,u,f] of P){
      card(`<p class="k">Bonusvuurpijl</p><h2>${n}</h2><p>Voor ${u}.</p><div class="wie" id="bw"></div><p id="bu"></p>`);geluid.worp();await wait(2000);
      // de beste die nog niets won; bij gelijke stand het team met de minste vuurpijlen en daarna de minste oliebollen
      const m=Math.max(...G.teams.map(f)),l=G.teams.filter(t=>f(t)>0&&!had.includes(t)).sort((a,b)=>f(b)-f(a)||a.vp-b.vp||a.ol-b.ol),t=l[0];
      if(!t){$("bw").innerHTML="<b>Niemand</b>";await wait(1400);continue}
      const al=G.teams.filter(q=>f(q)===m&&f(t)<m),gelijk=l.filter(q=>f(q)===f(t)).length>1;had.push(t);t.vp++;
      $("bw").innerHTML=`<div>${face(t.fig)}<b style="color:${t.c}">${esc(t.name)}</b>${lid(t)}</div>`;faces($("bw"));
      $("bu").textContent=al.length?`${al.length>1?al.map(q=>q.name).join(" en ")+" hadden":ww(al[0],"had","hadden")} er al een, dus deze gaat door naar de volgende.`:gelijk?"Gelijke stand: dan wint het team met de minste vuurpijlen.":"";
      hud();geluid.winst();await wait(al.length||gelijk?4200:2500)
    }
    card();G.bonus=true;bewaar();
  }
  // iedereen klimt naar de top; daar gaan de vuurpijlen de lucht in
  O.eind=1;for(const i in G.los)O.zetLos(+i,0);G.los={};if(O.podium)O.podium.visible=false;const tp=N[G.len].p,z=Math.min(2.1,11/G.teams.length);G.teams.forEach((t,i)=>{t.at=G.len;t.weg=0;t.pn=(t.pn||0)+1;t.p=vec(tp.x+(i-(G.teams.length-1)/2)*z,tp.y+.2,tp.z+(i%2)*.9);t.ry=0;t.doe=null});O.vast=[vec(tp.x,tp.y+5.2,tp.z+21),vec(tp.x,tp.y+4.4,tp.z)];
  geluid.bel();say("Middernacht!","Elk team steekt zijn vuurpijlen af.");kijk("Middernacht!","Kijk naar de tv.");await wait(2900);muziek("eind");
  const r=[...G.teams].sort((a,b)=>a.vp-b.vp||a.ol-b.ol);
  for(const t of r){say(t.name,(wieIn(t)?wieIn(t)+": ":"")+(t.vp?`${t.vp} ${t.vp===1?"vuurpijl":"vuurpijlen"}`:"geen vuurpijl, wel een sterretje"));roep(t,"blij");t.doe="juich";for(let i=0;i<Math.max(1,t.vp);i++){geluid.fuut();fire(t.c,t.vp>0);await wait(t.vp>6?380:750)}await wait(900);t.doe=null}
  say();r.reverse();const w=r.filter(t=>t.vp===r[0].vp&&t.ol===r[0].ol);w.forEach(t=>t.doe="juich");r.filter(t=>!w.includes(t)).forEach(t=>t.doe="rust");
  // de reuzenvuurpijl naast de klokkentoren
  geluid.fuut();const y0=O.pijl.position.y;await tween(1500,p=>{O.pijl.position.y=y0+p*p*46;O.schok=.25*(1-p);for(let i=0;i<4;i++)O.vonk.een(O.pijl.position.x+(R()-.5),O.pijl.position.y,O.pijl.position.z,(R()-.5)*3,-6,(R()-.5)*3,pick(["#ffcf3f","#ff8a1f","#fff"]),.9,3)});O.pijl.visible=false;for(let i=0;i<14;i++){fire(w[i%w.length].c,true,i<3?2:1);await wait(230)}await wait(1000);geluid.winst();
  // erepodium: de winnaar in het midden, bovenop
  if(!O.podium){const b=new Bouw();[[0,2,"#ffcf3f"],[-2.7,1.25,"#cfd8ee"],[2.7,.75,"#d58b4c"]].forEach(([x,h,k])=>{b.add(W3.blok(2.6,h,2.4,.12),k,x,h/2,0);b.add(W3.blok(2.7,.16,2.5,.06),"#ffffff",x,h,0)});O.podium=b.mesh(W3.MAT.glans);O.podium.position.set(tp.x,tp.y+.05,tp.z+2.6);O.w.scene.add(O.podium)}O.podium.visible=true;
  r.forEach((t,i)=>{const [x,h]=[[0,2],[-2.7,1.25],[2.7,.75]][i]||[5.1+(i-3)*1.9,0];t.p=vec(tp.x+x,tp.y+.2+h,tp.z+(i>2?1.6:2.7))});O.vast=[vec(tp.x-3.9,tp.y+4.6,tp.z+20.5),vec(tp.x-3.9,tp.y+4.1,tp.z)];burst(r[0].p,w[0].c,120,4);G.vuur=setInterval(()=>fire(pick(w).c,true),1300);
  card(`<h2>${w.length>1?"Gedeelde winst: ":"Winnaar van de avond: "}${w.map(t=>esc(t.name)).join(" en ")}</h2><div class="rk ${r.length>4?"veel":""}">${r.map(t=>`<div>${face(t.fig)}<span>${esc(t.name)}${t.members.length>1?` <small>${esc(namen(t))}</small>`:""}</span><b>${VP}${t.vp}</b><b>${OB}${t.ol}</b></div>`).join("")}</div>`);$("card").classList.add("slot");
}
// een vuurpijl de lucht in, achter de top
function fire(kl,groot,k=1){if(!O.vw){O.vw=W3.deeltjes(O.w.scene,5200);O.vw.material.size=1.7;O.vw.material.toneMapped=false}const x=(R()-.5)*34,y=O.N[G.len].p.y+12+R()*9,z=-34-R()*10,x0=x*.4,y0=O.N[G.len].p.y;tween(650,p=>{const e=1-(1-p)**2;O.vw.een(x0+(x-x0)*e,y0+(y-y0)*e,z,0,-1,0,"#ffe9a8",.6,2)}).then(()=>{geluid.knal();O.vw.knal(x,y,z,[kl,kl,kl,"#ffffff"],groot?260:40,(groot?17:7)*k**.4,2.1,groot?7:4);if(groot)O.vw.knal(x,y,z,["#ffffff",kl],60,7,.9,9)})}

// opdrachten van de regie: correcties, tempo, geluid, minigame afkappen, opnieuw beginnen
let laatsteCmd="";
function opdracht(c){
  if(!c||c.id===laatsteCmd)return;laatsteCmd=c.id;B("game/cmd").delete().catch(()=>{});
  const pas=o=>{if(chk){chk={...chk,...o};stuurStand()}};
  if(c.t==="tel"){const t=T_(c.team),k=c.wat==="vp"?"vp":"ol";if(!t)return;t[k]=Math.max(0,t[k]+c.n);if(chk){const u=chk.teams.find(x=>x.id===c.team);if(u)u[k]=Math.max(0,u[k]+c.n);pas({})}hud();if(prompt){prompt={...prompt,st:stand()};B("game/prompt").set(prompt).catch(()=>{})}}
  if(c.t==="tempo"){G.fast=!!c.v;pas({fast:G.fast})}
  if(c.t==="stil"){G.stil=!!c.v;pas({stil:G.stil})}
  if(c.t==="mstil"){G.mstil=!!c.v;pas({mstil:G.mstil})}
  if(c.t==="stop"&&spel)spel.stop();
  // een losse minigame: meteen als het bord wacht, anders zodra het team aan de beurt klaar is
  if(c.t==="mini"){G.wil=c.v||null;pas({wil:G.wil});if(G.wil&&open&&["klaar","los"].includes(prompt?.kind))open.neem("regie","mini")}
  if(c.t==="opnieuw"){try{localStorage.removeItem(KOPIE);sessionStorage.setItem("bord-nieuw","1")}catch{}B("game/state").delete().then(()=>location.reload())}
}
// kreten en sneeuwballen vanaf de telefoons, voor de levendigheid
const roepTijd={};
function kreet(id,v){
  if(!QUIZ.uitgelegd(G)){if(v)roepTijd[id]=v.n;return}
  if(!v||roepTijd[id]===v.n)return;const eerst=!(id in roepTijd);roepTijd[id]=v.n;const t=G.teams.find(t=>t.members.includes(id));if(!(eerst&&Date.now()-v.n>4000)&&spel?.juich?.(id))return;if(eerst&&Date.now()-v.n>4000||!t||document.body.classList.contains("spel"))return;
  if(!$("card").hidden)return;
  if(v.w==="bal"){const d=!t.weg&&SB.lucht<12&&mikpunt(t);if(d)worp(t,d)}
  else if(["kunst","dans","ster","juich","boe"].includes(v.w)){if(t===G.active||t.weg||t.doe||t.stoot?.om)roep(t,{juich:"Hup hup!",boe:"Boeoe!"}[v.w]||"Zo meteen!");else if(t.a?.f.kunst&&t.mee)kunstje(t,v.w);/* een eigen keuze gaat voor op vanzelf meedansen */else if(t.a?.f.kunst?.wat===v.w&&t.a.f.kunst.a<1);else if(t.a?.f.kunst)t.straks=t.a.f.kunst.wat==="dans"&&v.w==="dans"?null:v.w;else kunstje(t,v.w)}
  else roep(t,"Hoi!")}

async function tv(){
  document.body.className="tv";const adem=()=>new Promise(ok=>setTimeout(ok,60));LAAD.stap("De berg wordt opgebouwd");await adem();
  if(!W3.begin($("cv")))return LAAD.meld("3D staat uit op dit scherm","Het spelbord heeft de grafische versnelling van de computer nodig. Zet die aan in de instellingen van de app of browser (zoek op ‘hardwareversnelling’) en start opnieuw. Of open de pagina in Chrome of Edge.","WebGL kon niet starten. "+navigator.userAgent);
  await adem();await Promise.race([document.fonts?.load('20px "Archivo Black"'),new Promise(ok=>setTimeout(ok,2500))]).catch(()=>{});say("De berg wordt opgebouwd…");volgAlles();await QDB.ready();
  // maar één scherm mag het spel leiden
  let mij=null;try{mij=sessionStorage.getItem("bord-tv");if(!mij)sessionStorage.setItem("bord-tv",mij=R().toString(36).slice(2))}catch{mij=R().toString(36).slice(2)}
  let h=null,gezien=0;B("game/host").onSnapshot(s=>{h=s.exists?s.data():null;gezien=performance.now()});
  await new Promise(ok=>setTimeout(ok,50));
  while(h&&h.id!==mij&&performance.now()-gezien<6000){LAAD.stap("Het bord draait al op een ander scherm. Sluit dat scherm, dan gaat het hier verder.");await new Promise(ok=>setTimeout(ok,700))}
  say();const klop=()=>B("game/host").set({id:mij,n:Date.now()}).catch(()=>{});klop();setInterval(klop,3000);
  const d=await haalStand();
  Object.assign(G,{done:{},cur:null,qi:R()*Q.length|0,beurt:0,gehad:[],bonus:false,spel:R().toString(36).slice(2),n:0},d?.len?d:{});
  // hoe langer de avond, hoe langer de route naar de top
  if(!G.len){const n=Math.max(1,Math.ceil((rest()+1)/(+setup.bordElke||1)));G.len=clamp(Math.round(n*7.5),46,76)}
  O=BERG.maak({len:G.len,icoon:(c,t)=>field(c,128,128,t,122)});N=O.N;for(const [i,t] of Object.entries(G.velden))O.zetVeld(+i,t);
  // Gerrit begint op een kwart van de route; een oude stand kan iglo's hebben op velden die nu iets anders zijn
  if(!O.gerrit.plek.includes(G.gerrit))G.gerrit=O.gerrit.plek.find(i=>i>G.len*.25)??O.gerrit.plek[0]??null;if(G.gerrit!=null)gerritZet(G.gerrit);for(const i in G.iglo)if(N[i]?.t!=="iglo")delete G.iglo[i];
  for(const i in G.los)O.zetLos(+i,1);for(const i in G.vallen)O.zetVal(+i,1);zetIglos();O.zetPot(G.pot);O.w.basis=O.w.stap;O.stap=beeld;W3.elke.add(klok);O.kd=KUNST.vonkjes(O.w.scene);const na=KUNST.klaar(O.w.scene);await W3.warm(O.w);na();W3.toon(O.w);LAAD.klaar();
  let vastV=0;const zet=x=>{const v=x.exists?x.data().v:0;if(x.exists&&v<vastV)return;vastV=v??vastV;vast=x.exists?x.data().list||[]:[];if(vast.length&&O){volgTeams();if(G.klaar){place();hud();sein()}}};db.doc("quiz/vast").onSnapshot(zet);await new Promise(ok=>setTimeout(ok,50));
  while(!vast.length){if(Object.keys(players).length)await db.doc("quiz/vast").set({list:QUIZ.maakVast(players,0,QUIZ.totalsMap(QUIZ.standings(players,setup,scores,manual,rteams))),v:vastV+1});else say("Nog geen spelers","Scan eerst de QR-code op het welkomstscherm.");await wait(500)}
  say();const bij=QUIZ.vastBij(vast,players);if(bij)await db.doc("quiz/vast").set({list:bij,v:vastV+1});volgTeams();
  place(true);nacht();await bewaar();G.klaar=true;hud();veranderd.add(pauzeBij);
  db.collection("bord/ans").onSnapshot(s=>{for(const a of s.docs){const v=a.data();if(open&&v?.p===open.id)open.neem(a.id,v.v);else if(v?.p&&eigen[a.id]?.q.id===v.p)eigen[a.id].neem(v.v)}});
  zendEigen();
  QDB.luister("spel",(id,m)=>spel?.invoer(id,m));
  db.collection("bord/roep").onSnapshot(s=>s.docs.forEach(a=>kreet(a.id,a.data())));
  B("game/cmd").onSnapshot(s=>s.exists&&opdracht(s.data()));
  if(S.los){muziek("bord");for(;;){if(!G.wil){card(`<p class="k">Tussendoor</p><h2>Tijd voor een minigame</h2><p>Pak je telefoon erbij. De quizmaster kiest het spel.</p>`,1);await poort({kind:"los",txt:"Kies hieronder een minigame"});card()}if(G.wil)await losMini()}}
  if(!G.beurt&&!G.cur){
    card(`<h2 class="titel">De Oudejaarsberg</h2><p>Na elke quizronde klimt elk team een stuk omhoog. Goede rondes leveren oliebollen op en daar koop je vuurpijlen van. Wie om middernacht de meeste vuurpijlen heeft, wint.</p><div class="kies" style="--k:${G.teams.length===4?2:Math.min(3,G.teams.length)}">${G.teams.map(t=>`<div>${face(t.fig)}<b style="color:${t.c}">${esc(t.name)}</b><small>${t.members.length>1?esc(namen(t)):""}</small></div>`).join("")}</div>`,1);
    await poort({txt:"De tv toont de teams en de bedoeling",knoppen:[["1","Laat de berg zien"]]});card();
    // van de start naar de top
    G.ph="tocht";kijk("Kijk naar de tv","Een rondje over de berg.");muziek("bord");const zie=(i,a,b,v=1)=>{const p=N[i].p,q=i&&i<G.len&&/kraam|winkel/.test(N[i].t)?O.naast(i,2.4):p;O.vast=O.gbaan[i]?heelBaan(i):i===G.len?[vec(p.x,p.y+6.5,p.z+24),vec(p.x,p.y+6.2,p.z)]:[vec((p.x+q.x)/2*.97,p.y+5*v,p.z+12.5*v),vec((p.x+q.x)/2,p.y+2.4,(p.z+q.z)/2)];say(a,b)},eerste=t=>N.findIndex(n=>n.t===t);
    for(const [i,a,b] of [[0,"De start","Hier begint iedereen, onder aan de Oudejaarsberg."],[O.kr[0],"De vuurpijlkraam","Hier koop je vuurpijlen, 10 oliebollen per stuk."],[eerste("wak"),"De steile ijstrap","Veel korter, maar niet zonder gevaar."],[O.grot.i,"De berggrot","De beer laat je door met 5 of hoger. Lukt het niet, dan wordt het voor iedereen makkelijker."],[eerste("winkel"),"De winkel","Voor dobbelstenen, rotjes en een reuzensneeuwbal."],[eerste("wind"),"Wind mee","Hier blaast de wind je een paar plekken omhoog."],[eerste("glij"),"De glijbaan","Kom je hierop, dan glij je een stuk terug."],[G.len,"De top!",`Wie hier komt, krijgt een vuurpijl. Het eerste team krijgt er ${EERST} oliebollen bij.`]])if(i>=0){zie(i,a,b,i===G.len?1.35:1);await wait(4400+b.length*28)}O.vast=null;say();
    G.gezien=true;await bewaar(); // vanaf nu mogen de poppetjes van alles doen
  }
  muziek("bord");let al=G.done[S.r]&&G.cur?.r!==S.r;if(!al)await beurt();
  nacht();G.ph="over";hud();const rn=QUIZ.ROUNDS[S.r]?.name||"deze ronde";
  for(;;){
    if(G.wil){al=false;await vakken(false);await losMini();continue}
    if(G.ph!=="eind")await vakken(true);
    const kop=()=>G.ph!=="eind"&&say(isLaatste()?"Het is bijna twaalf uur":al?`Na ${rn} is al gelopen`:"Einde van deze beurt",al&&!isLaatste()?"De quizmaster kan nog een beurt starten.":"");
    // de quizmaster kan ook nu nog zeggen dat dit de laatste ronde was
    let was=isLaatste();const kijkBij=()=>{if(was!==isLaatste()){was=!was;nacht();kop()}};kop();veranderd.add(kijkBij);
    const v=await poort({kind:"klaar",na:G.ph==="eind",ronde:rn,txt:G.ph==="eind"?"De uitslag van de avond staat op de tv":al?`Na ${rn} hebben de teams al gelopen`:"Alle teams zijn klaar op het bord"});
    veranderd.delete(kijkBij);say();if(v)await vakken(false);if(v==="finale")await finale();else if(v==="met"||v==="zonder"){al=false;await beurt(v);nacht();G.ph="over";hud()}
  }
}


// ---------- kunstjes, dansjes en sterretjes van wachtende teams (zie kunst.js) ----------
const dichtbij=(a,b)=>{const p=a.a.position,q=b.a.position;return {x:q.x-p.x,z:q.z-p.z,y:Math.abs(q.y-p.y),d:Math.hypot(q.x-p.x,q.z-p.z)}};
const KE={t:0,geluid,get vonk(){return O.vonk},get fijn(){return O.kd.fijn},get wolk(){return O.kd.wolk},grond:(x,z)=>O.grond(x,z),
  // hoe krap is het links, rechts en voor dit poppetje? 0 = ruim, 1 = er staat iemand vlak naast
  buur(f){const n={l:0,r:0,v:0},t=!inVakken()&&G.teams.find(t=>t.a?.f===f);if(t)for(const o of G.teams){if(o===t||!o.a||!o.p)continue;const {x,z,y,d}=dichtbij(t,o);if(y>2.4||d>3.4)continue;const k=1-clamp((d-2.1)/1.3,0,1);if(Math.abs(x)>Math.abs(z)*.45){const s=x>0?"r":"l";n[s]=Math.max(n[s],k)}if(z>Math.abs(x)*.6)n.v=Math.max(n.v,k)}return n}};
const vrijVoor=t=>t!==G.active&&!t.weg&&!t.doe&&!t.stoot?.om&&t.a&&!t.a.f.kunst;
function kunstje(t,wat,stil,d){const s=KUNST.begin(t.a.f,wat,KE,{d});if(!s)return;t.mee=!!stil;t.ry=0;if(!stil)roep(t,s.roep);
  // wie vlakbij staat te wachten, danst vanzelf mee tot dezelfde tel, behalve in de vakken: daar kiest elk team zelf
  if(wat==="dans"&&!stil&&!inVakken())G.teams.filter(o=>o!==t&&vrijVoor(o)&&(q=>q.y<1.5&&q.d<6)(dichtbij(t,o))).forEach((o,i)=>setTimeout(()=>{const k=t.a?.f.kunst;if(k?.wat==="dans"&&!inVakken()&&vrijVoor(o)&&!o.straks&&k.d-k.a>1.5)kunstje(o,"dans",1,k.d-k.a)},D(350+i*220)))}
function kunstBeeld(m,dt,t){const f=m.a.f,k=f.kunst;KE.t=t;
  if(k&&(m.weg||m.doe||m.stoot?.om)){KUNST.stop(f);m.straks=null}
  else if(!k&&m.straks&&!f.na_){const w=m.straks;m.straks=null;if(vrijVoor(m))kunstje(m,w)}
  // zwevende muzieknoten op de maat
  if(k?.wat==="dans"){const b=Math.floor(t*KUNST.TEL/2);if(b!==m.noot){m.noot=b;if((b+G.teams.indexOf(m))%2){const p=boven(m,2.6)(),x=(b%4>1?1:-1)*(.8+R()*.3),t0=t;zweef(()=>{const q=p.clone();q.x+=x+Math.sin((KE.t-t0)*4)*.18;q.y+=(KE.t-t0)*.9;return q},R()<.5?"♪":"♫",m.c,"noot",1500)}}}
  KUNST.beeld(f,dt,KE)}
// elk beeld: bewegingen, figuren en zwevende teksten bijwerken
const klok=()=>{const n=performance.now();for(const w of [...tw]){const p=clamp((n-w.t0)/w.ms,0,1);w.f(p);if(p>=1){tw.splice(tw.indexOf(w),1);w.ok()}}};
function beeld(dt,t){
  O.kd?.stap(dt);  ruimte(dt);
  for(const m of G.teams){if(!m.a||!m.p)continue;m.a.position.set(m.p.x+(m.u?.x||0),m.p.y,m.p.z+(m.u?.z||0));m.a.f.position.y=m.h||0;let d=((m.ry-m.a.f.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI;m.a.f.rotation.y+=d*W3.zacht(13,dt);m.a.f.doe=m.doe||"rust";W3.beweeg(m.a.f,dt,t,1);kunstBeeld(m,dt,t);sneeuwBeeld(m,dt);m.a.kring.scale.setScalar(m===G.active?1.12+Math.sin(t*5)*.1:1);m.a.naam.position.y=3.15+(m.h||0)+(m.a.f.hoog||0);m.a.naam.visible=!inVakken()&&m!==G.active&&G.ph!=="eind"&&!G.teams.some(q=>q!==m&&q.p&&Math.abs(q.p.x-m.p.x)+Math.abs(q.p.z-m.p.z)<2.6)}
  O.vw?.stap(dt);
  for(const o of [...losse]){o.a+=dt;o.v.y-=16*dt;o.m.position.addScaledVector(o.v,dt);o.m.rotation.x+=dt*5;o.m.scale.setScalar(clamp((o.ms-o.a)*4,0,1));if(o.a>o.ms){O.w.scene.remove(o.m);losse.splice(losse.indexOf(o),1)}}
  const bz=W3.actief===O.w&&$("card").hidden;$("zw").hidden=!bz;const vk=inVakken(),hoog=innerWidth*.078; // in een vak blijft een ballonnetje ook bij een hoge sprong in beeld
  if(bz)for(const z of zwevers){let [x,y,v]=opTv(z.p());if(vk&&z.e.classList.contains("bel"))y=Math.max(y,hoog);z.e.style.translate=`calc(${x}px - 50%) calc(${y}px - 100%)`;z.e.style.visibility=v?"":"hidden"}
  // de hoogtemeter rechts
  const r=$("rail");if(r.dataset.s!==G.teams.map(q=>q.id+q.fig).join()){r.dataset.s=G.teams.map(q=>q.id+q.fig).join();r.innerHTML=`<i>Top</i>${G.teams.map(q=>`<div data-r="${q.id}" style="border-color:${q.c}">${face(q.fig,90)}</div>`).join("")}<i>Start</i>`;faces(r)}
  G.teams.forEach((q,i)=>{const e=r.querySelector(`[data-r="${q.id}"]`),h=x=>hoogte(x)/G.len,v=h(q),k=G.teams.slice(0,i).filter(x=>Math.abs(h(x)-v)<.07).length;if(e){e.style.bottom=Math.min(82,6+v*76+(k>>1)*8)+"%";e.style.left=(k%2)*46+"%";e.style.zIndex=q===G.active?9:i}})
}

// ---------- telefoon ----------
function tel(){
  document.body.className="tel";const ik=()=>{try{return JSON.parse(localStorage.getItem(QDB.key("me")))}catch{return null}};
  let sig="",stop=null,bezig="",was=false,sindsT=0;const klaar=new Set();
  const stuur=(t,v,id)=>{if(Date.now()-sindsT<350)return;klaar.add(id);navigator.vibrate?.(20);B("ans/"+t.id).set({p:id,v}).catch(()=>{klaar.delete(id);teken(true)});teken()};
  const el=$("tel");let mk={id:null,l:[]}; // wat er is aangetikt, blijft staan als het scherm opnieuw wordt getekend
  function meerKeuze(t,p,kop,tas){
    const m=p.meer,koop=!!m.prijs,zelf=tas.filter((i,k)=>VANZELF.includes(i)&&tas.indexOf(i)===k);if(mk.id!==p.id)mk={id:p.id,l:[]};
    el.innerHTML=kop+`<div><h2>${koop?esc(p.q):"Eerst voorwerpen inzetten?"}</h2><p class="mute">${koop?esc(p.sub):"Je mag er meer dan één kiezen. Dat kan alleen nu, voordat je gooit."}</p></div>`
      +p.opts.map((o,i)=>`<button data-m="${i}" class="inzet">${ic(p.ic[i],90)}<span><b>${esc(o)}${koop?` <em>${m.prijs[i]} ${OB}</em>`:""}</b><small>${esc(SPUL[p.ic[i]].u)}</small><small class="nee"></small></span><i class="vink"></i></button>`).join("")
      +`<p class="klein" id="mkv" aria-live="polite"></p><button data-v class="pri mid"></button>${koop?"":`<p class="mute klein">${zelf.length?esc(opsom(zelf.map(i=>({name:SPUL[i].n})))+" "+(zelf.length>1||zelf[0]==="schoen"?"werken":"werkt")+" vanzelf. "):""}${esc(p.sub)}</p>`}`;
    const werk=()=>{const l=mk.l;el.querySelectorAll("[data-m]").forEach(b=>{const i=+b.dataset.m,ja=l.includes(i),x=ja?undefined:stootUit(m,l,i),n=ja||x!==undefined?"":weiger(m,l,i);b.setAttribute("aria-pressed",ja);b.disabled=!!n;b.querySelector(".nee").textContent=x!==undefined?`Kan niet samen met de ${SPUL[p.ic[x]].n.toLowerCase()}. Tik om te wisselen.`:n});
      const v=opVolgorde(l.map(i=>p.ic[i])).map(i=>SPUL[i].n.toLowerCase()),som=koop?l.reduce((a,i)=>a+m.prijs[i],0):0;$("mkv").textContent=koop?(l.length?`Samen ${som} oliebollen, dan heb je er nog ${m.geld-som}.`:""):v.length>1?`Dit gebeurt in deze volgorde: ${v.join(", ")}.`:"";$("mkv").hidden=!$("mkv").textContent;
      el.querySelector("[data-v]").textContent=!l.length?m.nee:koop?`${m.ja} voor ${som} oliebollen`:m.ja};
    el.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{navigator.vibrate?.(10);mk.l=tikMeer(p,mk.l,+b.dataset.m);werk()});
    el.querySelector("[data-v]").onclick=()=>stuur(t,masker(mk.l),p.id);werk()}
  function speel(p,kop,t){ // de telefoon is de controller; het spel zelf draait op de tv
    bezig=soortSpel(p);el.innerHTML=kop+`<div class="spelk"><h2>${META[p.mg].n}</h2><p id="oef"></p>${p.kant?`<p class="sam">${samen(p,t)}</p>`:""}</div><div class="mg"></div>`;faces(el);stop=SPELEN.pad(el.querySelector(".mg"),p.mg,m=>QDB.stuur("spel/"+ik(),m),p.kant?.[t.id]===1)}
  const soortSpel=p=>p.mg+JSON.stringify(p.kant||0);
  // met wie speel je samen en tegen wie?
  const samen=(p,t)=>{const l=k=>st.teams.filter(q=>p.mee.includes(q.id)&&q.id!==t.id&&(p.kant[q.id]===p.kant[t.id])===k),m=l(true),e=SPELEN.rol(p.mg,p.kant[t.id]===1);return esc((m.length?`Samen met ${opsom(m)} tegen ${opsom(l(false))}.`:`Tegen ${opsom(l(false))}.`)+(e.een&&p.kant[t.id]?" "+e.u:""))};
  function teken(force){
    const t=st?.teams?.find(t=>t.members.includes(ik())),zelf=t&&eigenDoc&&eigenDoc.r===S.r&&eigenDoc.v?.[t.id];let p=prompt;
    // een vraag voor alleen dit team, behalve als de tv nu iets van ons wil of we in een minigame zitten
    if(zelf&&!klaar.has(zelf.id)&&!(p?.teams?.includes(t.id)&&!klaar.has(p.id))&&!(p?.mg&&p.mee?.includes(t.id)))p={...zelf,teams:[t.id]};
    const mee=p?.mg&&p.mee?.includes(t?.id)&&(!p.sp||p.sp.includes(ik()));if(bezig&&!(mee&&soortSpel(p)===bezig)){stop?.();stop=null;bezig=""}
    if(mee){if(!bezig){sig="";speel(p,`<div class="me">${face(t.fig,84)}<span>${esc(t.name)}</span></div>`,t)}$("oef").textContent=p.oefen?"Even oefenen: "+SPELEN.rol(p.mg,p.kant?.[t.id]===1).s.toLowerCase()+".":"Nu is het echt!";return}
    const worp=eigenDoc&&eigenDoc.r===S.r&&t&&eigenDoc.uit?.[t.id],vers=(eigenDoc&&eigenDoc.r===S.r&&eigenDoc.n>(prompt?.n||0)?eigenDoc:prompt)?.st,s=JSON.stringify([t?.id,t?.fig,t?.name,p,vers?.[t?.id],klaar.has(p?.id),worp,QUIZ.uitgelegd(st)]);if(s===sig&&!force)return;sig=s;
    const aan=t&&p?.teams?.includes(t.id)&&!klaar.has(p.id),wie=st?.teams?.find(x=>x.id===p?.team),sc=vers?.[t?.id]||[t?.ol??0,t?.vp??0,t?.tas??[]];
    if(aan&&was&&was!==p.id)sindsT=Date.now();was=aan?p.id:false; // geen misklik als er net een andere vraag verschijnt
    const kop=t?`<div class="me">${face(t.fig,84)}<span>${esc(t.name)}</span><span class="r"><span>${OB} ${sc[0]}</span><span>${VP} ${sc[1]}</span></span></div>`:"",tas=(sc[2]||[]).length?`<div class="tasje">${sc[2].map(i=>`<span>${ic(i,90)}${SPUL[i].n}</span>`).join("")}</div>${bruik(sc[2])?`<p class="mute klein">Voorwerpen zet je in vlak voordat je gooit. De knoppen verschijnen hier vanzelf.</p>`:""}`:"";
    if(!t)el.innerHTML=`<div class="grow"><h2>Het spelbord</h2><p class="mute">Je krijgt zo een team. Kijk naar de tv.</p></div>`;
    else if(aan&&p.kind==="getal"){const m=p.max[t.id]||0;el.innerHTML=kop+`<h2>${esc(p.q)}</h2><p>${esc(p.sub)}</p><p class="regel" id="gv">0</p><input type="range" id="gi" min="0" max="${m}" value="0" aria-label="${esc(p.q)}"><button class="pri mid">Bieden</button>`;$("gi").oninput=e=>$("gv").textContent=e.target.value;el.querySelector("button").onclick=()=>stuur(t,+$("gi").value,p.id)}
    // meer dan één ding kiezen: tik aan wat je wilt, en bevestig onderaan
    else if(aan&&p.meer)meerKeuze(t,p,kop,sc[2]||[]);
    else if(aan){const g=p.kind==="gooi";el.innerHTML=kop+(g?`<div class="grow">${face(t.fig)}<h2>${t.members.length===1&&p.q.startsWith("Jullie")?"Jij bent aan de beurt":esc(p.q)}</h2><p class="mute">${esc(p.sub)}</p></div>`:`<h2>${esc(p.q)}</h2>${p.sub?`<p>${esc(p.sub)}</p>`:""}`)+p.opts.map((o,i)=>`<button data-v="${i}" class="${g&&!i?"pri mid":""}">${p.ic?.[i]?ic(p.ic[i],90):""}<span>${esc(o)}${wieBij(o,t)}</span></button>`).join("");
      el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>stuur(t,+b.dataset.v,p.id))}
    else{const [a,b]=worp&&p?.kind!=="los"?[worp,"Jullie lopen zo. Kijk naar de tv."]:klaar.has(p?.id)?["Verstuurd","Kijk naar de tv."]:p?.kind==="kijk"?[p.txt,p.sub]:p?.kind==="los"?["Tijd voor een minigame","De quizmaster kiest het spel."]:p?.kind==="klaar"?["Einde van deze beurt",p.na?"De quizmaster gaat zo verder.":"Je poppetje staat groot op de tv. Laat het iets doen!"]:p?.mg&&p.mee?.includes(t.id)?["De minigame is al bezig","Bij de volgende doe je mee."]:p?.kind==="mini"?["Er is een duel bezig","Kijk naar de tv."]:wie?[`${ww(wie,"is","zijn")} aan de beurt`,"Kijk naar de tv."]:["Kijk naar de tv",""];
      el.innerHTML=kop+`<div class="grow">${face((wie||t).fig)}<h2>${esc(a)}</h2>${wieBij(a,t)}<p class="mute">${esc(b)}</p></div>${tas}${QUIZ.uitgelegd(st)?`<div class="kreten">${QUIZ.kreten(t.fig).map(([k,n])=>`<button data-k="${k}">${n}</button>`).join("")}</div>`:""}`;
      el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{navigator.vibrate?.(15);el.querySelectorAll("[data-k]").forEach(x=>{x.disabled=true;setTimeout(()=>x.disabled=false,1800)});B("roep/"+ik()).set({n:Date.now(),w:b.dataset.k}).catch(()=>{})})}
    faces(el);
  }
  veranderd.add(teken);volgBord();
}
// op de telefoon: staat er een ander team in de tekst, dan komen de spelers van dat team eronder
const wieBij=(x,ik)=>(st?.teams||[]).filter(t=>t.id!==ik?.id&&x.includes(t.name)).map(lid).join("");
// een vraag die nog van de vorige ronde is, telt niet meer
let eigenDoc=null; // de vragen aan één team tegelijk
function volgBord(){B("game/eigen").onSnapshot(s=>{eigenDoc=s.exists?s.data():null;sein()});let ruw=null;const kies=()=>{prompt=ruw&&ruw.r===S.r?ruw:null;sein()};db.doc("quiz/state").onSnapshot(s=>{S=s.exists?s.data():{};kies()});db.doc("quiz/setup").onSnapshot(s=>{setup=s.exists?s.data():{};sein()});B("game/state").onSnapshot(s=>{st=s.exists?s.data():null;sein()});B("game/prompt").onSnapshot(s=>{ruw=s.exists?s.data():null;kies()})}

// ---------- regie ----------
function regie(){
  document.body.className="regie";let sig="",mgLos="",helpOpen=false;const mk={}; // mk: wat de quizmaster per vraag heeft aangetikt
  const meerRij=(w,p)=>{const l=mk[p.id]||[];return p.opts.map((o,i)=>{const x=!l.includes(i)&&weiger(p.meer,l,i);return `<button data-m="${i}" data-w="${w}" data-p="${p.id}" aria-pressed="${l.includes(i)}"${x?" disabled":""}>${esc(o)}</button>`}).join("")+`<button class="pri" data-w="${w}" data-v="${masker(l)}" data-p="${p.id}">${esc(l.length?p.meer.ja:p.meer.nee)}</button>`};
  const ans=(w,v,p=prompt.id)=>B("ans/"+w).set({p,v}),cmd=c=>B("game/cmd").set({...c,id:R().toString(36).slice(2)});
  function teken(){
    const p=prompt;
    const ev=eigenDoc&&eigenDoc.r===S.r?eigenDoc.v||{}:{},s=JSON.stringify([p,st,ev,Object.entries(players).map(([k,p])=>k+!!p.uit),isLaatste(),rest()]);if(s===sig)return;sig=s;const el=$("regie"),T=st?.teams||[],nm=w=>T.find(t=>t.id===w)?.name||w;
    if(!p||!st){el.innerHTML=`<p class="mute">Het bord start zodra de tv het laat zien.</p>`;return}
    let h="";
    if(p.kind==="gate")h=`<p>${esc(p.txt)}${/[.!?]$/.test(p.txt)?"":"."}</p><div class="rij">${p.knoppen.map(([v,l],i)=>`<button class="${i?"":"pri"}" data-g="${esc(v)}">${esc(l)}</button>`).join("")}</div>${p.spellen?`<label>Of kies een andere: <select id="mgk">${p.spellen.map(([k,n])=>`<option value="${k}"${k===p.nu?" selected":""}>${esc(n)}</option>`).join("")}</select></label>`:""}`;
    else if(p.kind==="klaar")h=`<p>${esc(p.txt)}. ${isLaatste()&&!p.na?"Dit was de laatste ronde: tijd voor de vuurpijlen.":p.na||rest()?"Klik links op de rode knop om verder te gaan.":"Er staan geen rondes meer klaar. Zet er links nog een aan, of sluit de avond hier af."}</p><button class="${isLaatste()&&!p.na?"pri":""}" data-g="finale">${p.na?"Vuurpijlen nog een keer":"Middernacht: bonusvuurpijlen en winnaar"}</button>${p.na?"":`<h3>Nog een beurt lopen</h3><p class="mute">Dit kan zo vaak als je wilt. De knoppen komen na elke beurt terug.</p><div class="rij"><button data-g="zonder">Nog een beurt</button><button data-g="met">Nog een beurt, en eerst weer oliebollen voor ${esc(p.ronde||"deze ronde")}</button></div>`}`;
    else if(p.kind==="los")h=`<p>${esc(p.txt)}. Klik links op de rode knop om terug te gaan.</p>`;
    else if(p.kind==="mini")h=p.oefen?`<p><b>${esc(META[p.mg].n)}</b>: de teams oefenen, het duel begint zo.</p>`:`<p><b>${esc(META[p.mg].n)}</b> is bezig op de tv.</p><button data-stop>Stop en tel de uitslag</button><p class="mute">Alleen nodig als het spel vastzit. Het stopt anders vanzelf.</p>`;
    else if(p.teams)h=p.teams.map(w=>`<div class="wacht"><p>Wacht op <b>${esc(nm(w))}</b>${p.q?`: ${esc(p.q)}`:""}</p>${p.goed!=null?`<p class="mute">Goed antwoord: ${esc(p.opts[p.goed])}</p>`:""}<div class="rij">${p.meer?meerRij(w,p):(p.opts||[]).map((o,i)=>`<button data-w="${w}" data-v="${i}">${esc(o)}</button>`).join("")}${p.kind==="getal"?`<button data-w="${w}" data-v="auto">Laat de computer bieden</button>`:""}</div></div>`).join("")+`<p class="mute">Doet een telefoon het niet? Dan kies je hier voor dat team.</p>`;
    else h=`<p>${esc(p.txt||p.q)}</p><p class="mute">Het bord speelt.</p>`;
    // teams die op hun eigen telefoon bezig zijn met gooien
    const ew=Object.keys(ev);if(ew.length&&p.kind!=="mini")h+=`<h3>Bezig op de telefoon</h3><p>${ew.map(w=>`<b>${esc(nm(w))}</b>: ${esc(ev[w].q)}`).join("<br>")}</p><details id="help"${helpOpen?" open":""}><summary>Doet een telefoon het niet? Kies hier voor een team</summary>${ew.map(w=>`<div class="wacht"><p><b>${esc(nm(w))}</b>: ${esc(ev[w].q)}</p><div class="rij">${ev[w].meer?meerRij(w,ev[w]):ev[w].opts.map((o,i)=>`<button data-w="${w}" data-v="${i}" data-p="${ev[w].id}">${esc(o)}</button>`).join("")}</div></div>`).join("")}</details>`;
    // een minigame tussendoor kan altijd, behalve als er al een loopt
    const vrij=["klaar","los"].includes(p.kind),spl=kanSpel(T.length).map(k=>[k,META[k].n]).sort((a,b)=>a[1].localeCompare(b[1])),ml=p.mg||p.spellen?"":st.wil?`<h3>Minigame tussendoor</h3><p>${esc(META[st.wil.id]?.n||"Een minigame naar keuze van het lot")} staat klaar en begint zodra het bord even vrij is.</p><button data-los="uit">Toch niet</button>`
      :`<h3>Minigame tussendoor</h3><p class="mute">${vrij?"Begint meteen.":"Begint zodra het team dat nu loopt klaar is."}</p><label>Spel: <select id="mlk"><option value="">Laat het lot kiezen</option>${spl.map(([k,n])=>`<option value="${k}"${k===mgLos?" selected":""}>${esc(n)}</option>`).join("")}</select></label><div class="rij"><button data-los="punt">Speel om oliebollen</button><button data-los="lol">Speel voor de lol</button></div>`;
    el.innerHTML=`<h2>Spelbord</h2><section>${h}</section>${ml?`<section>${ml}</section>`:""}<section><h3>Stand op het bord</h3>${T.map(t=>{const [o,v]=(eigenDoc&&eigenDoc.r===S.r&&eigenDoc.n>(p.n||0)?eigenDoc:p).st?.[t.id]||[t.ol,t.vp];return `<div class="ts">${face(t.fig,84)}<span><b>${esc(t.name)}</b><small>${esc(namen(t)||"op pauze")}</small></span>${[["ol",OB,o,"oliebollen"],["vp",VP,v,"vuurpijlen"]].map(([k,i,x,l])=>`<span class="pm"><button data-k="${k}" data-t="${t.id}" data-n="-1" aria-label="Minder ${l}">−</button><span>${i} ${x}</span><button data-k="${k}" data-t="${t.id}" data-n="1" aria-label="Meer ${l}">+</button></span>`).join("")}</div>`}).join("")}</section>
      <section class="rij"><button data-zet="tempo" aria-pressed="${!!st.fast}">Dubbel tempo</button><button data-zet="mstil" aria-pressed="${!!st.mstil}">${st.mstil?"Achtergrondmuziek aan":"Achtergrondmuziek uit"}</button><button data-zet="stil" aria-pressed="${!!st.stil}">${st.stil?"Alle geluid aan":"Alle geluid uit"}</button><button data-nieuw>Bord opnieuw beginnen</button></section>`;
    faces(el);
  }
  $("regie").addEventListener("toggle",e=>{if(e.target.id==="help")helpOpen=e.target.open},true);
  $("regie").onchange=e=>{if(e.target.id==="mlk")mgLos=e.target.value};
  $("regie").onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.g){b.disabled=true;if(d.g==="finale"&&!isLaatste())db.doc("quiz/state").set({...S,slot:S.r}).catch(()=>{});ans("regie",d.g==="ja"&&$("mgk")?$("mgk").value:d.g)}else if(d.m){const q=[prompt,...Object.values(eigenDoc?.v||{})].find(x=>x?.id===d.p);if(q){mk[d.p]=tikMeer(q,mk[d.p]||[],+d.m);sig="";teken()}}
    else if(d.w){b.disabled=true;ans(d.w,d.v==="auto"?"auto":+d.v,d.p)}else if(d.k)cmd({t:"tel",team:d.t,wat:d.k,n:+d.n});
    else if(d.los){b.disabled=true;cmd({t:"mini",v:d.los==="uit"?null:{id:mgLos,lol:d.los==="lol"}})}
    else if("stop" in d)cmd({t:"stop"});
    else if(d.zet)cmd({t:d.zet,v:!st[d.zet==="tempo"?"fast":d.zet]});
    else if("nieuw" in d){if(!d.zeker){d.zeker=1;b.textContent="Zeker? Alles op het bord vervalt";setTimeout(()=>{if(b.isConnected){delete d.zeker;b.textContent="Bord opnieuw beginnen"}},4000)}else cmd({t:"opnieuw"})}};
  veranderd.add(teken);volgBord();
}


if(VIEW==="tv")tv();else if(VIEW==="tel")tel();else regie();
}