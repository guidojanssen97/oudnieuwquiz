// Spelbord tussen de rondes: tv (#tv), telefoon (#team) en bediening (#quizmaster).
// De tv speelt het spel en bewaart de stand na elk team; telefoons en regie beantwoorden alleen de vraag die openstaat.
{
const $=id=>document.getElementById(id), TAU=Math.PI*2, R=Math.random, pick=a=>a[R()*a.length|0], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
const VIEW=location.hash==="#quizmaster"?"regie":location.hash==="#team"?"tel":"tv";
const W=1600,H=900;
let seed=7; const sr=()=>(seed=(seed*16807)%2147483647)/2147483647; // vaste toevalsreeks voor het decor
const VP=`<svg class="vp" viewBox="0 0 15 22"><path d="M7.5 9V22" stroke="#d9b98a" stroke-width="1.8"/><path d="M3.5 6h8v9h-8z" fill="#ff4d5e"/><path d="M2 6.5 7.500 0 13 6.500z" fill="#ffcf3f"/><path d="M3.500 9.500h8" stroke="#fff" stroke-width="1.600"/></svg>`, OB=`<i class="ob"></i>`;

// ---------- route ----------
const SEG=[
 ["S","A",[[170,715],[300,765],[520,740],[740,755]]],
 ["A","C",[[740,755],[870,768],[1000,770]]],
 ["C","B",[[1000,770],[1230,738],[1410,690],[1478,560],[1455,430]]],
 ["C","D",[[1000,770],[1035,685],[1120,605],[1150,525],[1160,450]]],
 ["B","T",[[1455,430],[1430,290],[1290,205],[1080,215],[870,200]]],
 ["T","L",[[870,200],[640,178],[400,172],[205,245],[140,440]]],
 ["L","S",[[140,440],[112,580],[170,715]]],
 ["A","M",[[740,755],[795,650],[765,540],[785,450]]],
 ["B","D",[[1455,430],[1290,466],[1160,450]]],
 ["D","M",[[1160,450],[1000,430],[785,450]]],
 ["M","L",[[785,450],[560,482],[340,452],[140,440]]],
 ["M","T",[[785,450],[868,330],[870,200]]]];
const LABEL={"A>C":"Rechtdoor, naar het meer","C>B":"Om het meer heen","C>D":"Het dunne ijs over, naar de molen","A>M":"De brug over, naar het plein","B>T":"Omhoog, langs de grachtenpanden","B>D":"Linksaf, langs de molen","M>L":"Linksaf, langs de klokkentoren","M>T":"Omhoog, naar de panden"};
const N=[],key={},curves=[];
function spline(p){const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let k=0;k<30;k++){const t=k/30,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}o.push(p[p.length-1]);return o}
const node=(x,y,k)=>{if(k&&key[k]!=null)return key[k];N.push({x,y,to:[],t:"ol",k});if(k)key[k]=N.length-1;return N.length-1};
for(const [a,b,p] of SEG){
  const c=spline(p);curves.push(c);let L=0;const d=[0];for(let i=1;i<c.length;i++)d.push(L+=Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]));
  const n=Math.round(L/77);let prev=node(...p[0],a);
  for(let i=1;i<=n;i++){let q;if(i===n)q=node(...p[p.length-1],b);else{const w=L*i/n,j=d.findIndex(v=>v>=w);q=node(...c[j])}
    N[prev].to.push({n:q,l:LABEL[a+">"+b],s:a+">"+b});if(i<n){N[q].s=a+">"+b;N[q].i=i}prev=q}
}
// vaste plekken: [stuk route, hoeveelste veld, soort, naam van de halte]
const VASTE=[["S>A",5,"winkel"],["B>T",4,"winkel"],["C>B",4,"meeuw"],["T>L",6,"meeuw"],["M>L",4,"pot"],["S>A",1,"halte","het startplein"],["B>T",8,"halte","de grachtenpanden"],["C>B",8,"halte","de oostkant"],["M>L",7,"halte","de westkant"],
 ["C>B",6,"samen"],["T>L",2,"samen"],["D>M",3,"samen"],["S>A",3,"rad"],["C>B",2,"rad"],["T>L",9,"rad"],["M>L",2,"rad"],["T>L",4,"carbid"],["A>M",2,"carbid"],["B>T",2,"carbid"]];
const CYC=["ol","vraag","geluk","kater","duel","ol","geluk","vraag"];
let ci=0;N.forEach(n=>{const v=n.s&&VASTE.find(v=>v[0]===n.s&&v[1]===n.i);n.t=n.k==="S"?"start":n.k?"ol":n.s==="C>D"?"wak":v?v[2]:CYC[ci++%CYC.length];if(v?.[3])n.halte=v[3]});
const plek=t=>N.findIndex(n=>n.t===t),START=[["S>A",4],["C>B",7],["T>L",5],["D>M",2]].map(([s,i])=>N.findIndex(n=>n.s===s&&n.i===i));
const TYPES={
 ol:{c:"#2f8cff"},kater:{c:"#e5344a"},vraag:{c:"#8a4bdb"},duel:{c:"#ff8a1f"},geluk:{c:"#1fa866"},kraam:{c:"#ffcf3f"},start:{c:"#ffffff"},
 winkel:{c:"#0f8f8a"},meeuw:{c:"#5f6f94"},pot:{c:"#b5651d"},halte:{c:"#b3204d"},samen:{c:"#ff5fa8"},rad:{c:"#f0ac12"},carbid:{c:"#3d4358"},wak:{c:"#38b6e3"}};

// ---------- tekenhulp ----------
function blob(c,f,...pts){c.fillStyle=f;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))p.length===2?c.lineTo(...p):p.length===4?c.quadraticCurveTo(...p):c.bezierCurveTo(...p);c.closePath();c.fill()}
const el=(c,f,x,y,rx,ry=rx,a=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill()};
const rr=(c,f,x,y,w,h,r)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const lin=(c,x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach((v,i)=>g.addColorStop(i/(s.length-1),v));return g};
function rocket(c,x,y,s,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.strokeStyle="#b98d55";c.lineWidth=2.4;c.beginPath();c.moveTo(0,0);c.lineTo(0,26);c.stroke();rr(c,lin(c,-6,0,6,0,"#ff7a86","#c91f39"),-6,-12,12,20,2);c.fillStyle="#fff";c.fillRect(-6,-5,12,4);blob(c,"#ffcf3f",[-8,-11],[0,-24],[8,-11]);c.restore()}
function bol(c,x,y,r){el(c,"rgba(40,50,90,.25)",x,y+r*.85,r,r*.35);const g=c.createRadialGradient(x-r*.3,y-r*.4,r*.1,x,y,r);g.addColorStop(0,"#eeb365");g.addColorStop(1,"#a2581b");el(c,g,x,y,r);el(c,"#6e3510",x-r*.35,y+r*.3,r*.12);el(c,"#6e3510",x+r*.4,y+r*.15,r*.13);el(c,"#fff",x-r*.05,y-r*.55,r*.5,r*.25);el(c,"#fff",x-r*.4,y-r*.35,r*.2,r*.13)}

// ---------- veldtekens ----------
function field(c,x,y,t,r=25){
  const T=TYPES[t];el(c,"rgba(70,45,20,.35)",x,y+5,r+1,r*.86);el(c,"#fffaf0",x,y,r,r*.86);el(c,T.c,x,y,r-4,(r-4)*.86);el(c,"rgba(255,255,255,.2)",x,y-r*.2,(r-6)*.86,r*.42);
  c.save();c.translate(x,y);const k=r/25;c.scale(k,k);c.fillStyle="#fff";c.textAlign="center";c.textBaseline="middle";
  if(t==="ol")bol(c,0,-1,11);
  if(t==="kater"){c.font='26px "Archivo Black",sans-serif';c.fillRect(-9,-3,18,6)}
  if(t==="vraag"){c.font='26px "Archivo Black",sans-serif';c.fillText("?",0,1)}
  if(t==="duel"){c.font='17px "Archivo Black",sans-serif';c.fillText("VS",0,1)}
  if(t==="geluk"){c.fillRect(-10,-4,20,13);c.fillRect(-12,-9,24,6);c.fillStyle="#e5344a";c.fillRect(-2.5,-9,5,18);el(c,"#e5344a",-5,-11,4.5,3,.5);el(c,"#e5344a",5,-11,4.5,3,-.5)}
  if(t==="winkel"){c.fillRect(-10,-5,20,14);blob(c,"#fff",[-6,-5],[-6,-14,0,-14],[6,-14,6,-5],[3,-5],[3,-11,0,-11],[-3,-11,-3,-5]);el(c,"#0f8f8a",0,2,3)}
  if(t==="meeuw"){el(c,"#fff",1,1,10,8);el(c,"#9aa6bd",5,2,7,4.500,.3);el(c,"#fff",-5,-7,6);el(c,"#17203c",-7,-8,1.4);blob(c,"#ff9d2e",[-10,-7],[-17,-4],[-9,-3])}
  if(t==="pot"){rr(c,"rgba(255,255,255,.95)",-9,-8,18,18,5);c.fillRect(-7,-13,14,4);bol(c,-3,3,4);bol(c,4,4,4);bol(c,0,-2,4)}
  if(t==="halte"){rr(c,"#fff",-12,-6,20,9,3);blob(c,"#fff",[5,-6],[12,-13],[11,-2]);c.strokeStyle="#fff";c.lineWidth=2.500;c.beginPath();c.moveTo(-13,9);c.lineTo(9,9);c.quadraticCurveTo(13,9,13,5);c.stroke()}
  if(t==="samen")for(const [x,y] of [[-8,2],[8,2],[0,-3]]){el(c,"#fff",x,y-6,4.500);el(c,"#fff",x,y+6,6,6)}
  if(t==="rad"){for(let i=0;i<8;i++){c.fillStyle=i%2?"#fff":"#c0392b";c.beginPath();c.moveTo(0,0);c.arc(0,0,13,i*TAU/8,(i+1)*TAU/8);c.fill()}el(c,"#fff",0,0,4)}
  if(t==="carbid"){c.save();c.rotate(-.7);rr(c,"#cfd6e8",-9,-7,22,14,3);rr(c,"#fff",11,-8.500,5,17,2);c.restore();star(c,11,-11,7,"#ffcf3f")}
  if(t==="wak"){c.strokeStyle="#fff";c.lineWidth=2.500;c.beginPath();c.moveTo(-12,-3);c.lineTo(-4,1);c.lineTo(0,-6);c.lineTo(5,2);c.lineTo(12,0);c.moveTo(0,-6);c.lineTo(2,-12);c.moveTo(-4,1);c.lineTo(-5,9);c.moveTo(5,2);c.lineTo(8,9);c.stroke()}
  if(t==="kraam")rocket(c,0,-1,.72,.3);
  if(t==="start"){c.fillStyle="#0b1630";c.font='13px "Archivo Black",sans-serif';c.fillText("START",0,1)}
  c.restore();
}

// ---------- decor (één keer getekend) ----------
const canal=[[-40,640],[120,622],[400,598],[770,602],[1000,606],[1240,612],[1470,585],[1660,600]];
function strokeC(c,p,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin="round";c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()}
function pine(c,x,y,s){el(c,"rgba(50,70,130,.28)",x+12*s,y,26*s,8*s);c.fillStyle="#6b4327";c.fillRect(x-4*s,y-12*s,8*s,13*s);
  for(let i=0;i<3;i++){const w=(27-i*6)*s,b=y-(9+i*17)*s,t=b-27*s;blob(c,"#1c6b56",[x-w,b],[x,b+7*s,x+w,b],[x,t]);blob(c,"#114b45",[x+w,b],[x+w*.4,b+5*s,x+w*.15,b+3*s],[x,t]);blob(c,"#f7fbff",[x-w*.62,b-9*s],[x-w*.2,b-5*s,x-w*.05,b-12*s],[x+w*.2,b-7*s,x+w*.4,b-14*s],[x,t-2*s])}}
const lamps=[],smoke=[];
function house(c,x,y,w,h,col,kind){
  el(c,"rgba(50,70,130,.25)",x+w*.6,y,w*.65,7);c.fillStyle=col;c.fillRect(x,y-h,w,h);c.fillStyle="rgba(20,20,60,.18)";c.fillRect(x+w*.72,y-h,w*.28,h);
  const t=y-h;let g;
  if(kind===0){const s=w/7;g=[[x,t],[x,t-s],[x+s,t-s],[x+s,t-2*s],[x+2*s,t-2*s],[x+2*s,t-3*s],[x+3*s,t-3*s],[x+3*s,t-4.2*s],[x+4*s,t-4.2*s],[x+4*s,t-3*s],[x+5*s,t-3*s],[x+5*s,t-2*s],[x+6*s,t-2*s],[x+6*s,t-s],[x+w,t-s],[x+w,t]]}
  else if(kind===1)g=[[x,t],[x+w*.12,t-20,x+w*.3,t-20],[x+w*.32,t-34],[x+w*.5,t-46,x+w*.68,t-34],[x+w*.7,t-20],[x+w*.88,t-20,x+w,t]];
  else g=[[x-3,t],[x+w/2,t-32],[x+w+3,t]];
  blob(c,col,...g);c.strokeStyle="#fff";c.lineWidth=5;c.lineJoin="round";c.beginPath();c.moveTo(...g[0]);for(const p of g.slice(1))p.length===2?c.lineTo(...p):c.quadraticCurveTo(...p);c.stroke();
  const cols=w>50?3:2;for(let r=0;r<Math.floor((h-24)/22);r++)for(let k=1;k<=cols;k++){const a=x+w*k/(cols+1)-5,b=t+7+r*22;c.fillStyle="#fff";c.fillRect(a-1.5,b-1.5,13,17);c.fillStyle=sr()<.75?"#ffd877":"#46588c";c.fillRect(a,b,10,14);if(c.fillStyle==="#ffd877")lamps.push([a+5,b+7,16]);c.fillStyle="#fff";c.fillRect(a+4.300,b,1.4,14)}
  rr(c,"#5b2433",x+w/2-6,y-18,12,18,[5,5,0,0]);
}
const TOWER=[455,436];
function tower(c,x,y){
  el(c,"rgba(50,70,130,.28)",x+22,y,52,11);
  rr(c,lin(c,x-26,0,x+26,0,"#c96f52","#94412f"),x-26,y-150,52,150,2);c.fillStyle="#f1dfc3";for(const b of [y-150,y-96])c.fillRect(x-30,b,60,6);c.fillRect(x-27,y-7,54,7);
  rr(c,"#4a2030",x-9,y-32,18,32,[9,9,0,0]);for(const k of [-13,13]){rr(c,"#ffd877",x+k-4,y-76,8,18,[4,4,0,0]);lamps.push([x+k,y-68,18])}
  blob(c,"#3c6f7a",[x-31,y-150],[x-24,y-172,x-13,y-176],[x-10,y-196],[x,y-228],[x+10,y-196],[x+13,y-176],[x+24,y-172,x+31,y-150]);blob(c,"#27505e",[x+31,y-150],[x+24,y-172,x+13,y-176],[x+10,y-196],[x,y-228],[x+6,y-150]);
  blob(c,"#fff",[x-31,y-150],[x-26,y-168,x-13,y-175],[x-10,y-190],[x-3,y-176,x-8,y-164],[x-16,y-160,x-20,y-150]);el(c,"#ffcf3f",x,y-229,4);
}
const MILL=[1195,424];
function mill(c,x,y){el(c,"rgba(50,70,130,.28)",x+18,y,48,11);blob(c,lin(c,x-32,0,x+32,0,"#f3e6cf","#b9a488"),[x-32,y],[x-19,y-92],[x+19,y-92],[x+32,y]);rr(c,"#5b2433",x-8,y-26,16,26,[8,8,0,0]);rr(c,"#ffd877",x-6,y-62,12,15,2);lamps.push([x,y-55,20]);blob(c,"#7c4a2c",[x-24,y-90],[x-20,y-122,x,y-124],[x+20,y-122,x+24,y-90]);blob(c,"#fff",[x-23,y-94],[x-18,y-122,x,y-125],[x+14,y-122,x+17,y-112],[x,y-116,x-23,y-94])}
const XT=[640,440];
const bg=document.createElement("canvas");bg.width=W*2;bg.height=H*2;
function paintBg(){
  const c=bg.getContext("2d");c.setTransform(2,0,0,2,0,0);seed=7;lamps.length=0;
  c.fillStyle=lin(c,0,0,0,H,"#dfeaff","#c3d6fa","#b2c8f4");c.fillRect(0,0,W,H);
  for(let i=0;i<46;i++)el(c,i%2?"rgba(255,255,255,.5)":"rgba(140,168,226,.22)",sr()*W,120+sr()*760,60+sr()*130,16+sr()*30);
  // ijs
  strokeC(c,canal,104,"#8fa9dc");strokeC(c,canal,94,"#fff");el(c,"#8fa9dc",1105,612,226,84);el(c,"#fff",1105,610,221,79);strokeC(c,canal,78,"#9adcf2");el(c,lin(c,0,540,0,690,"#b5ecfa","#83c9ea"),1105,611,212,70);
  c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=2;for(let i=0;i<34;i++){const x=i<14?920+sr()*350:sr()*W,y=i<14?570+sr()*80:592+sr()*26,l=20+sr()*46;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y+(sr()-.5)*22,x+l,y+(sr()-.5)*10);c.stroke()}
  // pad
  const ijs=curves[SEG.findIndex(s=>s[0]==="C"&&s[1]==="D")],land=curves.filter(p=>p!==ijs);
  strokeC(c,ijs,66,"rgba(255,255,255,.55)");c.setLineDash([3,17]);strokeC(c,ijs,58,"rgba(110,180,220,.8)");c.setLineDash([]);strokeC(c,ijs,50,"#dff6ff");
  for(const p of land)strokeC(c,p.map(q=>[q[0],q[1]+9]),70,"#9a6a3c");
  for(const p of land)strokeC(c,p,70,"#fffdf7");
  for(const p of land)strokeC(c,p,59,"#f6d9a4");
  c.save();for(const p of land)for(let i=0;i<p.length;i+=2)el(c,"rgba(190,140,80,.28)",p[i][0]+(sr()-.5)*46,p[i][1]+(sr()-.5)*42,2+sr()*4,1.5+sr()*2);c.restore();
  // brugleuningen
  for(const [x,y,w] of [[116,618,40],[779,602,40],[1472,590,40]])for(const s of [-1,1]){strokeC(c,[[x+s*w,y-52],[x+s*(w-2),y],[x+s*w,y+48]],8,"#8b2f3c");strokeC(c,[[x+s*w,y-56],[x+s*(w-2),y-4],[x+s*w,y+44]],3.5,"#fff");for(const k of [-50,0,46])el(c,"#ffcf3f",x+s*w,y+k-4,5)}
  // panden bovenaan
  const cols=["#b5483f","#d98a4b","#4c6f9e","#7f3b52","#e0b25c","#5a8a7b","#96503a"];let x=300,i=0;while(x<1290){const w=44+sr()*20,h=62+sr()*26;house(c,x,132,w,h,cols[i%7],i%3);if(i%3===1)smoke.push([x+w/2,132-h-44]);x+=w+3;i++}
  // dorpsplein en molen
  house(c,248,420,56,58,"#d98a4b",2);house(c,310,424,50,72,"#4c6f9e",0);
  tower(c,...TOWER);mill(c,...MILL);house(c,960,396,58,56,"#b5483f",2);house(c,1024,400,48,76,"#5a8a7b",0);smoke.push([989,300]);
  // kerstboom op het plein
  el(c,"#fff",XT[0],XT[1],52,14);pine(c,...XT,1.95);
  // bomen
  const T=[[60,330],[40,420],[52,240],[110,180],[190,130],[60,130],[250,95],[30,520],[45,750],[60,820],[1545,300],[1500,220],[1560,410],[1420,170],[1500,120],[1350,110],[1570,200],[1540,730],[1500,790],[1575,790],[1560,500],[1350,380],[1310,330],[1075,340],[905,325],[930,400],[720,330],[560,300],[280,300],[330,320],[760,285],[250,555],[320,540],[440,548],[640,545],[560,556],[300,690],[380,685],[620,690],[470,682],[680,672],[880,540],[1330,530],[1380,560],[870,700],[1300,690],[180,840],[420,838],[900,845],[1150,842],[1330,815]].sort((a,b)=>a[1]-b[1]);
  for(const [a,b] of T)pine(c,a,b,.75+sr()*.45);
  // lantaarns
  for(const [a,b] of [[240,690],[610,530],[900,560],[1330,650],[960,300],[400,250],[1400,480]]){c.strokeStyle="#28345a";c.lineWidth=4;c.beginPath();c.moveTo(a,b);c.lineTo(a,b-40);c.stroke();rr(c,"#ffe49a",a-6,b-54,12,15,3);blob(c,"#28345a",[a-9,b-53],[a,b-62],[a+9,b-53]);lamps.push([a,b-46,46])}
}
// velden als plaatjes, zodat ze per beurt kunnen veranderen en opveren
const sprites=new Map();
function sprite(t){if(!sprites.has(t)){const c=document.createElement("canvas");c.width=c.height=180;const x=c.getContext("2d");x.setTransform(3,0,0,3,90,86);field(x,0,0,t);sprites.set(t,c)}return sprites.get(t)}

// ---------- figuren ----------
const eyes=(c,y,d,b,r=3.4)=>{for(const s of [-1,1]){if(b){c.fillStyle="#17203c";c.fillRect(s*d-3,y,6,1.8)}else{el(c,"#17203c",s*d,y,r,r*1.25);el(c,"#fff",s*d-1,y-1.4,1.2)}}};
const smile=(c,y,w=5)=>{c.strokeStyle="#17203c";c.lineWidth=2;c.lineCap="round";c.beginPath();c.arc(0,y,w,.25,Math.PI-.25);c.stroke()};
const FIG={
 pip(c,b){for(const s of [-1,1])el(c,"#ff9d2e",s*9,-2,8,4);el(c,"#24407f",0,-28,21,27);el(c,"#1a2f63",9,-26,11,23);el(c,"#fff",0,-22,14,19);for(const s of [-1,1])el(c,"#24407f",s*21,-24,5,13,s*-.45);el(c,"#24407f",0,-52,16,14);for(const s of [-1,1])el(c,"#fff",s*5.5,-50,7,8);eyes(c,-51,5.5,b);blob(c,"#ff9d2e",[-5,-46],[5,-46],[0,-39]);rr(c,"#4cc9ff",-17,-42,34,7,3);rr(c,"#4cc9ff",7,-40,8,17,3);blob(c,"#4cc9ff",[-15,-60],[-12,-74,0,-74],[12,-74,15,-60]);rr(c,"#fff",-17,-63,34,6,3);el(c,"#fff",0,-75,5)},
 sne(c,b){el(c,"#b9c9ee",3,-15,21,17);el(c,"#fff",0,-16,20,17);el(c,"#c8d5f3",3,-44,15,14);el(c,"#fff",0,-45,15,14);for(const y of [-20,-11])el(c,"#17203c",0,y,2.200);rr(c,"#ff4d5e",-15,-35,30,7,3);rr(c,"#d42c44",5,-32,8,18,3);eyes(c,-48,6,b,3);blob(c,"#ff8a1f",[-1,-46],[17,-41],[0,-41]);smile(c,-41,5);rr(c,"#2b2f4a",-17,-58,34,5,2);rr(c,"#2b2f4a",-11,-76,22,20,3);rr(c,"#ff4d5e",-11,-62,22,4,0);c.strokeStyle="#7a4b2a";c.lineWidth=3;for(const s of [-1,1]){c.beginPath();c.moveTo(s*17,-22);c.lineTo(s*30,-34);c.stroke()}},
 kur(c,b){for(const s of [-1,1])el(c,"#7a4b2a",s*8,-2,7,4);rr(c,lin(c,-15,0,15,0,"#e9c08a","#b98048"),-15,-36,30,34,6);for(const [x,y] of [[-8,-10],[5,-16],[9,-7],[-3,-22]])el(c,"#a06a38",x,y,2,1.5);rr(c,"#c79a63",-17,-40,34,6,3);blob(c,lin(c,-20,-70,20,-40,"#ffe795","#e79b10"),[-19,-39],[-27,-72,0,-73],[27,-72,19,-39]);el(c,"rgba(255,255,255,.55)",-9,-62,4,7,.5);eyes(c,-54,7,b);smile(c,-49,6);c.strokeStyle="#cfd6e8";c.lineWidth=2;c.beginPath();c.moveTo(-16,-38);c.lineTo(-12,-24);c.lineTo(12,-24);c.lineTo(16,-38);c.stroke()},
 den(c,b){for(const s of [-1,1])el(c,"#6b4327",s*7,-2,7,4);c.fillStyle="#6b4327";c.fillRect(-5,-12,10,10);for(let i=0;i<3;i++){const w=25-i*6,y=-9-i*17;blob(c,"#37b877",[-w,y],[0,y+7,w,y],[0,y-29]);blob(c,"#208a58",[w,y],[w*.5,y+5,w*.3,y+2],[0,y-29])}for(const [x,y,k] of [[-14,-13,"#ff4d5e"],[13,-14,"#ffcf3f"],[-2,-12,"#4cc9ff"],[11,-46,"#ff8fd0"]])el(c,k,x,y,3.4);el(c,"#fff",-5.500,-30,5,6);el(c,"#fff",5.500,-30,5,6);eyes(c,-30,5.500,b,3);smile(c,-25,4);star(c,0,-74,9,"#ffcf3f")}};
function star(c,x,y,r,f){c.fillStyle=f;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
FIG.ren=(c,b)=>{for(const s of [-1,1])el(c,"#4a2c1a",s*9,-2,7,4);el(c,"#8a5532",0,-22,18,21);el(c,"#d9b48a",0,-18,11,14);c.strokeStyle="#5d3a20";c.lineWidth=4;c.lineCap="round";for(const s of [-1,1]){c.beginPath();c.moveTo(s*7,-60);c.lineTo(s*15,-78);c.moveTo(s*11,-69);c.lineTo(s*22,-72);c.stroke();el(c,"#8a5532",s*18,-55,7,4,s*-.4)}el(c,"#9c6239",0,-50,16,15);el(c,"#d9b48a",0,-43,10,7);eyes(c,-54,6,b);el(c,"#ff3b4e",0,-46,5,4.4);el(c,"#fff",-1.5,-47.500,1.500);rr(c,"#1fa866",-14,-37,28,6,3);el(c,"#ffcf3f",0,-31,4)};
FIG.bal=(c,b)=>{for(const s of [-1,1])el(c,"#4b2a7d",s*9,-2,7,4);el(c,"#6b34b8",3,-30,26,27);el(c,"#a968f0",0,-31,25,26);rr(c,"#ffcf3f",-22,-22,44,5,2);el(c,"rgba(255,255,255,.55)",-11,-46,5,8,.6);eyes(c,-37,7,b);smile(c,-32,6);rr(c,"#e7a816",-7,-63,14,8,2);c.strokeStyle="#e7a816";c.lineWidth=2.500;c.beginPath();c.arc(0,-67,5,0,TAU);c.stroke()};
const FIGS=QUIZ.FIGS;
const face=(f,px=150)=>`<canvas data-f="${f}" width="${px}" height="${px}"></canvas>`;
function faces(root){root.querySelectorAll("canvas[data-f]").forEach(e=>{const c=e.getContext("2d"),k=e.width/92;c.setTransform(k,0,0,k,46*k,84*k);c.clearRect(-60,-90,120,120);FIG[e.dataset.f]?.(c,false)});root.querySelectorAll("canvas[data-i]").forEach(e=>{const c=e.getContext("2d"),k=e.width/42;c.setTransform(k,0,0,k,e.width/2,e.height/2);c.clearRect(-30,-30,60,60);spul(c,e.dataset.i)})}

// ---------- vragen voor het vraagveld: [vraag, antwoorden, nummer van het goede] ----------
const Q=[
 ["In welk land wordt het als eerste 2027?",["Japan","Kiribati","Australië","Nieuw-Zeeland"],1],
 ["Hoeveel druiven eten Spanjaarden om middernacht voor geluk?",["7","10","12","24"],2],
 ["Hoe heet oudejaarsavond in Schotland?",["Hogmanay","Burns Night","Beltane","Ceilidh"],0],
 ["Op welk plein in New York zakt om middernacht een lichtende bal?",["Union Square","Washington Square","Times Square","Herald Square"],2],
 ["Op welke dag valt de naamdag van de heilige Silvester?",["6 december","24 december","31 december","6 januari"],2],
 ["Uit welke streek komt echte champagne?",["Bordeaux","Champagne","Bourgogne","De Loire"],1],
 ["Hoeveel seconden zitten er in een uur?",["360","1.440","3.600","86.400"],2],
 ["Welk dier hoort in de Chinese dierenriem bij het jaar dat in februari 2027 begint?",["Paard","Geit","Draak","Tijger"],1],
 ["Welk gas geeft de bubbels in bubbelwijn?",["Zuurstof","Stikstof","Helium","Koolzuurgas"],3],
 ["Hoeveel toetsen heeft een gewone piano?",["66","76","88","96"],2],
 ["Wat is de hoofdstad van Canada?",["Toronto","Ottawa","Montreal","Vancouver"],1],
 ["Welke planeet is de grootste van ons zonnestelsel?",["Saturnus","Neptunus","Jupiter","Aarde"],2],
 ["Hoeveel harten heeft een octopus?",["Eén","Twee","Drie","Acht"],2],
 ["Wie schilderde De Nachtwacht?",["Vermeer","Rembrandt","Frans Hals","Jan Steen"],1],
 ["Welk metaal is bij kamertemperatuur vloeibaar?",["Kwik","Lood","Tin","Zink"],0],
 ["Hoeveel spelers van één volleybalteam staan er in het veld?",["5","6","7","9"],1],
 ["Wat is de hoofdstad van Friesland?",["Sneek","Drachten","Leeuwarden","Harlingen"],2],
 ["Hoeveel zijden heeft een zeshoek?",["5","6","7","8"],1],
 ["Welk scheikundig symbool heeft goud?",["Go","Ag","Gd","Au"],3],
 ["In welk land staat de Taj Mahal?",["India","Pakistan","Iran","Turkije"],0],
 ["Welk Waddeneiland ligt het meest naar het westen?",["Vlieland","Texel","Ameland","Terschelling"],1],
 ["Hoeveel kaarten heeft een kaartspel zonder jokers?",["48","50","52","54"],2],
 ["Wie schreef Romeo en Julia?",["Charles Dickens","William Shakespeare","Oscar Wilde","Jane Austen"],1],
 ["Welk vitamine maakt je huid aan door zonlicht?",["A","B12","C","D"],3],
 ["Hoeveel snaren heeft een viool?",["Vier","Vijf","Zes","Acht"],0],
 ["In welke stad staat het Colosseum?",["Athene","Napels","Rome","Milaan"],2],
 ["Welke kleur krijg je als je blauwe en gele verf mengt?",["Paars","Groen","Oranje","Bruin"],1],
 ["Hoeveel ringen staan er op de olympische vlag?",["Vier","Vijf","Zes","Zeven"],1],
 ["Welke rivier stroomt door Parijs?",["De Seine","De Rhône","De Loire","De Maas"],0],
 ["Welk dier is het grootste ter wereld?",["Olifant","Walvishaai","Blauwe vinvis","Orka"],2],
 ["Hoeveel graden is een rechte hoek?",["45","90","120","180"],1],
 ["Van welk graan wordt popcorn gemaakt?",["Tarwe","Rijst","Maïs","Haver"],2],
 ["Welke taal spreken de meeste mensen in Brazilië?",["Spaans","Portugees","Frans","Engels"],1],
 ["Uit hoeveel stukken bestaat een schaakspel aan het begin, wit en zwart samen?",["24","30","32","64"],2]];
const dial=id=>`<svg viewBox="-60 -60 120 120"><circle r="56" fill="#fff7ea" stroke="#ffcf3f" stroke-width="6"/>${[...Array(12)].map((_,i)=>`<path d="M0-49V${i%3?-44:-39}" stroke="#0b1630" stroke-width="${i?3:6}" transform="rotate(${i*30})"/>`).join("")}<text y="-22" text-anchor="middle" font-family="Archivo Black" font-size="15" fill="#e5344a">12</text><path data-h="${id}" d="M0 8V-46" stroke="#e5344a" stroke-width="5" stroke-linecap="round"/><circle r="6" fill="#0b1630"/></svg>`;
const PRICE=10,RUIL=15,LOON=[10,8,6,4,3,2],MINI=[10,7,5,3,2,1];

// ---------- spullen uit de winkel ----------
const SPUL={
 dubbel:{n:"Dubbele dobbelsteen",p:3,u:"Gooi met twee dobbelstenen."},
 kies:{n:"Kiesdobbelsteen",p:4,u:"Kies zelf hoeveel stappen je zet."},
 rotje:{n:"Rotje",p:3,u:"Leg het neer. Het eerste andere team dat erop komt, schrikt: 5 oliebollen kwijt en meteen stilstaan."},
 bal:{n:"Sneeuwbal",p:3,u:"Gooi naar een ander team en pak 4 oliebollen."},
 slee:{n:"Snelle slee",p:8,u:"Rijd meteen naar vlak voor een vuurpijlkraam."},
 paraplu:{n:"Paraplu",p:3,u:"Beschermt vanzelf één keer tegen een meeuw, rotje of sneeuwbal."}};
const TASMAX=3;
function spul(c,id){ // getekend rond 0,0 in een vak van 40
  if(id==="dubbel")for(const [x,y,n] of [[-8,4,"3"],[8,-5,"5"]]){rr(c,"#fff",x-10,y-10,20,20,5);c.fillStyle="#0b1630";c.font='13px "Archivo Black",sans-serif';c.textAlign="center";c.textBaseline="middle";c.fillText(n,x,y+1)}
  if(id==="kies"){rr(c,lin(c,-15,-15,15,15,"#7fe0ff","#2f8cff"),-15,-15,30,30,7);star(c,0,1,11,"#fff")}
  if(id==="rotje"){c.save();c.rotate(.6);rr(c,"#e5344a",-7,-10,14,26,3);c.fillStyle="#ffcf3f";c.fillRect(-7,-3,14,5);c.strokeStyle="#e8d9bd";c.lineWidth=2.500;c.beginPath();c.moveTo(0,-10);c.lineTo(0,-16);c.stroke();star(c,0,-17,6,"#ffcf3f");c.restore()}
  if(id==="bal"){el(c,"#b9cdf0",2,2,14);el(c,"#fff",0,0,14);el(c,"#dfeaff",4,5,6,4)}
  if(id==="slee"){rr(c,"#c0392b",-15,-7,28,12,4);blob(c,"#c0392b",[9,-7],[18,-16],[16,-2]);c.strokeStyle="#e8c27a";c.lineWidth=3;c.beginPath();c.moveTo(-17,12);c.lineTo(13,12);c.quadraticCurveTo(19,12,18,6);c.moveTo(-9,5);c.lineTo(-9,12);c.moveTo(7,5);c.lineTo(7,12);c.stroke()}
  if(id==="paraplu"){c.strokeStyle="#e8c27a";c.lineWidth=3;c.beginPath();c.moveTo(0,-4);c.lineTo(0,13);c.quadraticCurveTo(0,18,5,16);c.stroke();blob(c,"#8a4bdb",[-17,0],[-15,-16,0,-17],[15,-16,17,0]);blob(c,"#c792ff",[-6,0],[-6,-14,0,-17],[6,-14,6,0])}
}
const ic=(id,px=60)=>`<canvas class="ic" data-i="${id}" width="${px}" height="${px}" title="${SPUL[id].n}"></canvas>`;

// ---------- gedeelde gegevens ----------
const db=QDB.db(""),B=p=>db.doc("bord/"+p);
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
const leden=t=>t.members.filter(m=>players[m]),namen=t=>leden(t).map(m=>players[m].name).join(", ");
// "Anna gooit", maar "Pinguïns gooien"
const ww=(t,een,meer)=>`${t.name} ${FIGS.some(f=>f[1]===t.name)?meer:een}`;
const num=v=>v.toLocaleString("nl-NL",{maximumFractionDigits:1});

// ---------- tv: stand en hulpjes ----------
let G={teams:[],stalls:[],velden:{},los:{},vallen:{},pot:5,night:0,ph:"",active:null,dice:null,arrows:null,fw:[],float:[],bel:[],fx:[],hup:{},fast:false,stil:false},chk=null;
const D=ms=>ms/(G.fast?2:1),wait=ms=>new Promise(ok=>setTimeout(ok,D(ms)));
const tw=[],tween=(ms,f)=>new Promise(ok=>tw.push({t0:performance.now(),ms:D(ms),f,ok}));
const T_=id=>G.teams.find(t=>t.id===id),veld=i=>G.velden[i]||N[i].t;
function slot(t){const m=G.teams.filter(o=>o.at===t.at),i=m.indexOf(t),r=i/3|0,n=Math.min(3,m.length-r*3);return [N[t.at].x+(i%3-(n-1)/2)*(m.length>1?27:0),N[t.at].y+6+(m.length>3?(r?14:-14):0)+(n>2&&i%2?6:0)]}
function place(now){for(const t of G.teams){const [x,y]=slot(t);if(now){t.x=x;t.y=y}else if(Math.abs(t.x-x)>1||Math.abs(t.y-y)>1){const a=t.x,b=t.y;tween(250,p=>{t.x=a+(x-a)*p;t.y=b+(y-b)*p})}}}
const kaal=t=>({id:t.id,fig:t.fig,name:t.name,c:t.c,members:t.members,at:t.at,ol:t.ol,vp:t.vp,gold:t.gold,tas:t.tas,stat:t.stat});
function bewaar(){chk=JSON.parse(JSON.stringify({teams:G.teams.map(kaal),stalls:G.stalls,velden:G.velden,los:G.los,vallen:G.vallen,pot:G.pot,done:G.done,cur:G.cur,qi:G.qi,fast:G.fast,stil:G.stil,beurt:G.beurt,gehad:G.gehad,bonus:G.bonus}));return B("game/state").set(chk).catch(()=>{})}
const stand=()=>Object.fromEntries(G.teams.map(t=>[t.id,[t.ol,t.vp,t.tas]]));

// geluid, gemaakt in de browser zelf
let AC=null;
function klank(f,d=.12,o={}){if(G.stil)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state!=="running"){AC.resume();return}
  const t=AC.currentTime+(o.na||0),g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.12,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(AC.destination);
  if(o.ruis){const b=AC.createBuffer(1,AC.sampleRate*d,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=R()*2-1;const s=AC.createBufferSource(),l=AC.createBiquadFilter();l.type="lowpass";l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(80,t+d);s.buffer=b;s.connect(l);l.connect(g);s.start(t)}
  else{const s=AC.createOscillator();s.type=o.w||"triangle";s.frequency.setValueAtTime(f,t);if(o.naar)s.frequency.exponentialRampToValueAtTime(o.naar,t+d);s.connect(g);s.start(t);s.stop(t+d+.02)}}catch{}}
const reeks=(a,s=.09,o={})=>a.forEach((f,i)=>klank(f,s*2,{...o,na:i*s}));
const geluid={hop:()=>klank(420+R()*80,.09,{naar:620,v:.06}),munt:()=>reeks([988,1319],.07),kwijt:()=>reeks([330,247,196],.1,{w:"sawtooth",v:.05}),winst:()=>reeks([523,659,784,1047],.1),knal:()=>klank(1800,.7,{ruis:1,v:.3}),worp:()=>reeks([300,340,380,420,460],.05,{v:.05}),bel:()=>reeks([1568,1319,1568,1319],.12,{w:"sine"}),nieuws:()=>reeks([392,523,659,523,784],.11),meeuw:()=>reeks([1100,900,1100,800],.12,{w:"sawtooth",v:.04}),tik:()=>klank(900,.04,{v:.05}),fuut:()=>klank(400,.6,{naar:1800,w:"sine",v:.06})};

// vraagt iets aan teams (of aan de regie) en wacht op het eerste antwoord per team
let open=null,teller=0;
function stel(p){prompt={...p,r:S.r,id:Date.now().toString(36)+(teller++),st:stand()};B("game/prompt").set(prompt).catch(()=>{});return prompt.id}
const kijk=(txt,sub="",team=null)=>stel({kind:"kijk",txt,sub,team});
function vraag(p,wie,auto,opAntw){
  const id=stel({...p,teams:wie});
  return new Promise(ok=>{
    const got={};open={id,neem(w,v){if(!wie.includes(w)||w in got)return;got[w]=v==="auto"?auto(w):v;opAntw?.(w,got[w]);
      if(Object.keys(got).length===wie.length){open=null;ok(got)}}};
    const o=open;for(const w of wie)if(w!=="regie"&&!leden(T_(w)).length)setTimeout(()=>o.neem(w,"auto"),D(1500)); // team zonder telefoon speelt vanzelf
  });
}
const een=async(t,p,auto)=>(await vraag({...p,team:t.id},[t.id],auto))[t.id];
const kies=async(t,q,sub,opts,auto,extra)=>{const v=+await een(t,{kind:"kies",q,sub,opts,...extra},auto||(()=>R()*opts.length|0));return v>=0&&v<opts.length?v:0};
const poort=async p=>(await vraag({kind:"gate",...p},["regie"],()=>0)).regie;

// ---------- tv: overlay ----------
function hud(){
  $("turn").innerHTML=(G.beurt?`Beurt <b>${G.beurt}</b>`:"Het spelbord")+(G.cur?.ev&&NIEUWS[G.cur.ev]?` <i>${NIEUWS[G.cur.ev].k}</i>`:"");
  const h=$("hud"),sig=G.teams.map(t=>t.id+t.name).join();
  if(h.dataset.sig!==sig){h.dataset.sig=sig;h.style.setProperty("--n",G.teams.length);h.classList.toggle("veel",G.teams.length>4);h.innerHTML=G.teams.map(t=>`<div class="tm" id="h-${t.id}">${face(t.fig)}<div><span class="nm" style="color:${t.c}">${esc(t.name)}</span><span class="sc"></span></div><span class="tas"></span></div>`).join("");faces(h)}
  for(const t of G.teams){const e=$("h-"+t.id),s=`${OB}${t.ol}|${VP}${t.vp}`;e.classList.toggle("on",G.active===t);const c=e.querySelector(".sc");if(c.dataset.s!==s){if(c.dataset.s){e.classList.remove("wip");void e.offsetWidth;e.classList.add("wip")}c.dataset.s=s;c.innerHTML=`<span>${OB}${t.ol}</span><span>${VP}${t.vp}</span>`}
    const k=e.querySelector(".tas"),q=t.tas.join()+t.gold;if(k.dataset.s!==q){k.dataset.s=q;k.innerHTML=(t.gold?`<i class="gd">+</i>`:"")+t.tas.map(i=>ic(i)).join("");faces(k)}}
}
function say(a,b){const s=$("say");s.hidden=!a;if(a){s.innerHTML=esc(a)+(b?`<small>${esc(b)}</small>`:"");s.style.animation="none";void s.offsetWidth;s.style.animation=""}}
function card(h){const c=$("card");c.hidden=!h;c.innerHTML=h||"";if(h)faces(c)}
function gain(t,n){const o=t.ol;t.ol=Math.max(0,t.ol+n);const d=t.ol-o;if(d){G.float.push({t,txt:(d>0?"+":"−")+Math.abs(d),c:d<0?"#e5344a":"#0b1630",a:0});if(d>0)strooi(t,Math.min(12,d));(d>0?geluid.munt:geluid.kwijt)()}hud();return d}
const strooi=(t,n)=>{for(let i=0;i<n;i++)G.fx.push({a:0,d:.8,x:t.x,y:t.y-50,u:(R()-.5)*150,v:-120-R()*130,f(o,q){bol(X,o.x+o.u*q*o.d,o.y+o.v*q*o.d+300*(q*o.d)**2,8)}})};
const BEL={blij:["Joepie!","Hatsikidee!","Kassa!","Lekker!"],au:["Au!","Nee hè…","Potverdorie!","Brrr!"],klaar:["Daar gaan we!","Opzij, opzij!","Komt goed!","Nu wij!"]};
const roep=(t,x)=>{G.bel=G.bel.filter(b=>b.t!==t);G.bel.push({t,txt:Array.isArray(BEL[x])?pick(BEL[x]):x,a:0})};
const sprong=(t,h=46,ms=420)=>tween(ms,p=>{t.h=Math.sin(p*Math.PI)*h}).then(()=>{t.h=0});
const beschermd=t=>{const i=t.tas.indexOf("paraplu");if(i<0)return false;t.tas.splice(i,1);hud();return true};

// ---------- teams op het bord volgen de vaste teams van de avond ----------
function volgTeams(){
  for(const v of vast){const t=T_(v.id);if(t)Object.assign(t,{name:v.name,members:v.members});
    else G.teams.push({...v,at:key.S,ol:5,vp:0,gold:false,tas:[],stat:{mini:0,stap:0,pech:0},x:N[key.S].x,y:N[key.S].y,h:0,sq:1})}
  G.teams=G.teams.filter(t=>vast.some(v=>v.id===t.id));
}
// wat leveren de rondes sinds het vorige bord op? gemiddelde per team, gelijk is gelijk
const actief=()=>QUIZ.active(setup),rest=()=>actief().length-1-actief().indexOf(S.r),isLaatste=()=>rest()===0;
const sinds=()=>actief().slice(0,actief().indexOf(S.r)+1).filter(id=>!G.done[id]);
const punten=ids=>Object.fromEntries(QUIZ.standings(players,setup,scores,manual,rteams).map(p=>[p.id,p.parts.filter(([id])=>ids.includes(id)).reduce((s,[,v])=>s+v,0)]));
const gem=(t,per)=>{const l=leden(t);return l.length?l.reduce((s,m)=>s+(per[m]||0),0)/l.length:0};
function loon(){
  const per=punten(sinds()),r=G.teams.map(t=>({t,g:gem(t,per)})).sort((a,b)=>b.g-a.g),vlak=r.every(x=>x.g===r[0].g);
  return r.map(x=>{const pl=r.findIndex(y=>y.g===x.g);return {...x,ol:vlak?5:LOON[pl],gold:!vlak&&pl<Math.ceil(r.length/2)}});
}
const loonKaart=()=>{const l=sinds();card(`<h2>Dit ${l.length>1?"leveren de laatste rondes":"levert "+esc(QUIZ.ROUNDS[S.r]?.name||"de ronde")} op</h2><div class="rk gelijk ${G.teams.length>4?"veel":""}">${loon().map(x=>`<div>${face(x.t.fig)}<span>${esc(x.t.name)}</span><small>${num(x.g)} ${x.g===1?"punt":"punten"}</small>${x.gold?`<small class="goud">gouden dobbelsteen</small>`:""}<b>+${x.ol} ${OB}</b></div>`).join("")}</div>`)};

// ---------- dorpsnieuws: elke beurt gebeurt er iets ----------
const gewoon=N.map((n,i)=>i).filter(i=>N[i].t==="ol"||N[i].t==="kater"||N[i].t==="vraag"||N[i].t==="duel"||N[i].t==="geluk").filter(i=>!N[i].k);
const vrij=()=>gewoon.filter(i=>!G.stalls.includes(i)&&!G.los[i]&&!G.vallen[i]&&!G.teams.some(t=>t.at===i));
const NIEUWS={
 kerstman:{n:"De Kerstman komt over!",u:"Hij laat zakken oliebollen vallen. Kom je erlangs, dan mag je ze houden.",k:"zakken op straat",async f(){geluid.bel();const l=QUIZ&&vrij().sort(()=>R()-.5).slice(0,10).sort((a,b)=>N[a].x-N[b].x);await Promise.all([santa(4200),(async()=>{for(const i of l){await wait(330);G.los[i]=3;G.hup[i]=1;geluid.tik()}})()])}},
 korting:{n:"Uitverkoop!",u:"Vuurpijlen kosten deze beurt maar 5 oliebollen.",k:"vuurpijl voor 5",async f(){for(const s of G.stalls)burst(N[s].x,N[s].y-80,"#ffcf3f",46);geluid.winst()}},
 dooi:{n:"De dooi valt in",u:"Het pad over het meer is deze beurt gesloten.",k:"meer gesloten",async f(){geluid.kwijt()}},
 brug:{n:"Schip op komst!",u:"De brug naar het plein staat deze beurt open.",k:"brug open",async f(){geluid.fuut();await schip()}},
 dubbel:{n:"Oliebollenregen",u:"Oliebollenvelden en katervelden tellen deze beurt dubbel.",k:"velden dubbel",async f(){geluid.winst();for(let i=0;i<60;i++)G.fx.push({a:-R()*1.2,d:1.4,x:R()*W,y:-20,f(o,q){bol(X,o.x,q*W*.7,10)}});await wait(1600)}},
 storm:{n:"Sneeuwstorm!",u:"Een deel van de velden is veranderd.",k:"velden veranderd",async f(){G.storm=1;geluid.fuut();await wait(1300);const l=[...gewoon].sort(()=>R()-.5).slice(0,18),v=l.map(veld).sort(()=>R()-.5);l.forEach((i,k)=>{G.velden[i]=R()<.2?pick(["rad","geluk","vraag"]):v[k];G.hup[i]=1});await wait(1400);G.storm=0}},
 meeuwen:{n:"Meeuwenplaag",u:"Elk team raakt 2 oliebollen kwijt. Ze belanden in het potje bij de klokkentoren.",k:"potje gevuld",async f(){geluid.meeuw();for(let i=0;i<9;i++)G.fx.push({a:-i*.09,d:2,x:-60,y:120+R()*560,f(o,q){GULL(X,o.x+q*1800,o.y+Math.sin(q*14)*26,1.5)}});await wait(1300);for(const t of G.teams)G.pot-=gain(t,-2)}},
 glad:{n:"Spekglad!",u:"Iedereen loopt deze beurt twee stappen extra.",k:"2 stappen extra",async f(){geluid.fuut();G.teams.forEach(t=>sprong(t,30,500));await wait(600)}},
 gemeente:{n:"Het kerstpakket van de burgemeester",u:"Het team met de minste oliebollen krijgt er 8 en een cadeautje.",k:"kerstpakket",async f(){const t=[...G.teams].sort((a,b)=>a.ol+a.vp*PRICE-b.ol-b.vp*PRICE)[0];gain(t,8);geef(t);roep(t,"blij");await wait(900)}}};
const geef=(t,id)=>{if(t.tas.length>=TASMAX)return null;id=id||pick(Object.keys(SPUL));t.tas.push(id);hud();return id};
const SANTA=new Image();if(VIEW==="tv")SANTA.src="../kerstman.webp";
const santa=ms=>new Promise(ok=>{G.fx.push({a:0,d:ms/1000,f(o,q){const h=SANTA.naturalHeight/4;if(h)X.drawImage(SANTA,0,(performance.now()/110|0)%4*h,SANTA.naturalWidth,h,-760+q*2500,60+Math.sin(q*7)*40,720,720*h/SANTA.naturalWidth)}});setTimeout(ok,D(ms))});
const schip=()=>new Promise(ok=>{G.fx.push({a:0,d:4.200,onder:1,f(o,q){const x=-160+q*1950,y=606+Math.sin(q*30)*3;el(X,"rgba(255,255,255,.7)",x-10,y+20,110,11);blob(X,"#7f2435",[x-92,y-14],[x+100,y-18],[x+72,y+20],[x-74,y+20]);rr(X,"#fff7ea",x-46,y-46,78,32,4);for(let i=0;i<3;i++)rr(X,"#7cc6fe",x-38+i*23,y-39,15,12,2);rr(X,"#ffcf3f",x-18,y-76,18,32,2);for(let i=0;i<4;i++)el(X,`rgba(255,255,255,${.6-i*.13})`,x-14-i*18,y-88-i*9,8+i*4)}});setTimeout(ok,D(2600))});
async function nieuws(){
  // het eerste nieuws is altijd de Kerstman, daarna steeds iets anders dan de vorige keer
  const id=G.beurt===1?"kerstman":pick(Object.keys(NIEUWS).filter(k=>k!==G.vorig));G.vorig=id;G.cur.ev=id;hud();const n=NIEUWS[id];
  geluid.nieuws();card(`<div class="krant"><p>Het Oudejaarsblad</p><h2>${n.n}</h2><p>${n.u}</p></div>`);kijk("Dorpsnieuws",n.n);await wait(3300);card();await n.f();
  if(rest()<2&&G.beurt>2){say("De laatste loodjes!","Oliebollenvelden en katervelden tellen nu dubbel.");await wait(2000);say()}
}
const ev=id=>G.cur?.ev===id,prijs=()=>ev("korting")?5:PRICE,maal=()=>(ev("dubbel")||(rest()<2&&G.beurt>2))?2:1;
const dicht=e=>(ev("dooi")&&e.s==="C>D")||(ev("brug")&&e.s==="A>M");

// ---------- lopen ----------
async function hop(t,to){const a=[t.x,t.y],b=[N[to].x,N[to].y+6];geluid.hop();await tween(300,p=>{t.x=a[0]+(b[0]-a[0])*p;t.y=a[1]+(b[1]-a[1])*p;t.h=Math.sin(p*Math.PI)*34;t.sq=p>.85?.88:1.06});t.h=0;t.sq=1;t.at=to;G.hup[to]=1;t.stat.stap++}
async function vlieg(t,to,ms=1100,h=170){const a=[t.x,t.y],b=[N[to].x,N[to].y+6];await tween(ms,p=>{const e=p*p*(3-2*p);t.x=a[0]+(b[0]-a[0])*e;t.y=a[1]+(b[1]-a[1])*e;t.h=Math.sin(p*Math.PI)*h});t.h=0;t.at=to;G.hup[to]=1}
async function kraam(t){
  const p=prijs();
  if(t.ol<p){say("De vuurpijlkraam!",`Een vuurpijl kost ${p} oliebollen. ${ww(t,"komt","komen")} er nog ${p-t.ol} tekort.`);await wait(1900);say();return}
  let n=0;
  while(t.ol>=p&&n<3){
    say("De vuurpijlkraam!",`${t.name}: ${n?"nog een":"een"} vuurpijl voor ${p} oliebollen?`);
    if(await kies(t,n?"Nog een vuurpijl?":"Vuurpijl kopen?",`Dat kost ${p} oliebollen. De meeste vuurpijlen winnen om middernacht.`,["Kopen","Doorlopen"],()=>0))break;
    n++;gain(t,-p);t.vp++;hud();geluid.winst();burst(N[t.at].x,N[t.at].y-90,t.c,46);roep(t,"blij");await sprong(t)}
  if(n){kijk(n>1?`${n} vuurpijlen gekocht!`:"Vuurpijl gekocht!","",t.id);say(`${n>1?n+" vuurpijlen":"Een vuurpijl"} voor ${t.name}!`,"De kraam verhuist naar een andere plek.");await wait(1900);
    const i=G.stalls.indexOf(t.at),l=vrij().filter(n=>Math.hypot(N[n].x-N[t.at].x,N[n].y-N[t.at].y)>420);G.stalls[i]=pick(l);G.hup[G.stalls[i]]=1}
  say();
}
async function winkel(t){
  if(t.ol<3)return;if(t.tas.length>=TASMAX){say("De dorpswinkel",`De tas van ${t.name} zit vol.`);await wait(1200);say();return}
  const l=Object.keys(SPUL).filter(i=>SPUL[i].p<=t.ol).sort(()=>R()-.5).slice(0,3).sort((a,b)=>SPUL[a].p-SPUL[b].p);
  say("De dorpswinkel",`${ww(t,"kijkt","kijken")} rond op de telefoon.`);
  const v=await kies(t,"De dorpswinkel","Je mag één ding kopen. Je gebruikt het vóór een worp.",[...l.map(i=>`${SPUL[i].n} (${SPUL[i].p}): ${SPUL[i].u}`),"Niets kopen"],()=>R()*l.length|0,{ic:l});
  if(l[v]){gain(t,-SPUL[l[v]].p);geef(t,l[v]);geluid.winst();say(SPUL[l[v]].n,SPUL[l[v]].u);await wait(2000)}say();
}
async function meeuw(t){
  const o=G.teams.filter(x=>x!==t),kan=t.ol>=3&&o.some(x=>x.ol>0),vp=t.ol>=20&&o.some(x=>x.vp>0);if(!kan)return;
  geluid.meeuw();say("Meeuw Gerrit","Voor een kleine vergoeding pikt Gerrit iets bij een ander team.");
  const op=["Oliebollen pikken (kost 3)",...(vp?["Een vuurpijl pikken (kost 20)"]:[]),"Doorlopen"],v=await kies(t,"Meeuw Gerrit","Wat moet Gerrit voor jullie stelen?",op);
  if(v===op.length-1){say();return}
  const d=o.filter(x=>v===1?x.vp>0:x.ol>0),w=d[await kies(t,"Bij welk team?","",d.map(x=>v===1?`${x.name} (${x.vp} ${x.vp===1?"vuurpijl":"vuurpijlen"})`:`${x.name} (${x.ol} oliebollen)`))];
  gain(t,v===1?-20:-3);const a=[t.x,t.y],vl=async(x0,y0,x1,y1,mee)=>{await new Promise(ok=>{G.fx.push({a:0,d:1/(G.fast?2:1),f(o,q){const e=q*q*(3-2*q),x=x0+(x1-x0)*e,y=y0+(y1-y0)*e-60-Math.sin(q*Math.PI)*60;GULL(X,x,y,1.6);if(mee)v===1?rocket(X,x-26,y+4,.8):bol(X,x-26,y+4,12)}});setTimeout(ok,D(1000))})};
  say(`Gerrit vliegt naar ${w.name}`);geluid.meeuw();await vl(a[0],a[1],w.x,w.y);
  if(beschermd(w)){roep(w,"Mis poes!");say("Mislukt!",`${ww(w,"had","hadden")} een paraplu.`);await wait(1900);say();return}
  roep(w,"au");let n=1;if(v===1){w.vp--;t.vp++;hud();geluid.kwijt()}else{n=-gain(w,-(4+(R()*5|0)));w.stat.pech++}
  await vl(w.x,w.y,a[0],a[1],true);if(v!==1)gain(t,n);roep(t,"blij");say(v===1?"Een vuurpijl gestolen!":`${n} oliebollen gestolen!`,`Van ${w.name}, voor ${t.name}.`);await wait(1900);say();
}
async function langs(t){ // dingen die je in het voorbijgaan tegenkomt; true = meteen stoppen
  const i=t.at;
  if(G.los[i]){const n=G.los[i];delete G.los[i];gain(t,n)}
  if(G.vallen[i]&&G.vallen[i]!==t.id){const v=T_(G.vallen[i]);delete G.vallen[i];geluid.knal();burst(N[i].x,N[i].y-10,"#ff8a1f",50);
    if(beschermd(t)){say("Knal!",`Een rotje van ${v?.name||"iemand"}, maar de paraplu ving hem op.`);await wait(1500);say()}
    else{roep(t,"au");gain(t,-5);t.stat.pech++;sprong(t,70);say("Knal! Een rotje!",`Neergelegd door ${v?.name||"iemand"}. ${ww(t,"blijft","blijven")} van schrik staan.`);await wait(2100);say();return true}}
  if(G.stalls.includes(i))await kraam(t);
  const y=veld(i);if(y==="winkel")await winkel(t);if(y==="meeuw")await meeuw(t);
  if(y==="pot"&&t.ol>0){const n=-gain(t,-2);G.pot+=n;G.hup[i]=1}
}
async function loop(t,n){
  for(;n>0;n--){
    G.dice={v:n,small:true};const o=N[t.at].to.filter(e=>!dicht(e));let w=o[0];
    if(o.length>1){G.arrows=o.map(e=>e.n);say("Welke kant op?",`${ww(t,"kiest","kiezen")} op de telefoon.`);
      w=o[await kies(t,"Welke kant op?",`Nog ${n} ${n===1?"stap":"stappen"}.`,o.map(e=>e.l))];G.arrows=null;say();kijk("Daar gaan we","Kijk naar de tv.",t.id)}
    await hop(t,w.n);const d=G.dice;G.dice=null;if(await langs(t))return true;G.dice=d;
  }
  G.dice=null;
}
// een voorwerp gebruiken en gooien; geeft het aantal stappen
async function gooi(t,extra){
  let [a,b]=t.gold?[3,8]:[1,6],twee=false,zelf=0;G.dice={spin:true,gold:t.gold};say(`${ww(t,"is","zijn")} aan de beurt`,extra?"Nog een keer gooien!":"Gooien doe je op je telefoon.");if(!extra)roep(t,"klaar");
  const l=extra?[]:t.tas.filter(i=>i!=="paraplu"),v=+await een(t,{kind:"gooi",q:"Jullie zijn aan de beurt",sub:t.gold?"Gouden dobbelsteen: 3 tot en met 8.":"Gewone dobbelsteen: 1 tot en met 6.",opts:["Gooien",...l.map(i=>"Gebruik: "+SPUL[i].n)],ic:[null,...l]},()=>l.length&&R()<.6?1:0),id=l[v-1];
  if(id){
    t.tas.splice(t.tas.indexOf(id),1);hud();const o=G.teams.filter(x=>x!==t);
    if(id==="dubbel")twee=true;
    if(id==="kies"){G.dice=null;const op=Array.from({length:b-a+1},(_,i)=>a+i);say("Kiesdobbelsteen",`${ww(t,"kiest","kiezen")} zelf.`);zelf=op[await kies(t,"Hoeveel stappen?","",op.map(x=>`${x} ${x===1?"stap":"stappen"}`))]}
    if(id==="rotje"){G.dice=null;G.vallen[t.at]=t.id;G.hup[t.at]=1;geluid.tik();say("Er ligt een rotje","Wie erop stapt, schrikt zich rot.");await wait(1700)}
    if(id==="bal"&&o.length){G.dice=null;const w=o[await kies(t,"Naar wie gooi je?","Raak is 4 oliebollen.",o.map(x=>`${x.name} (${x.ol} oliebollen)`))];await worp(t,w);if(beschermd(w))say("Gepareerd!",`${ww(w,"had","hadden")} een paraplu.`);else{roep(w,"au");w.stat.pech++;const n=-gain(w,-4);gain(t,n);say("Raak!",`${n} oliebollen van ${w.name}.`)}await wait(1700)}
    if(id==="slee"){G.dice=null;const d=N.map((n,i)=>i).filter(i=>N[i].to.some(e=>G.stalls.includes(e.n)));say("Snelle slee!",`${ww(t,"suist","suizen")} naar de vuurpijlkraam.`);geluid.fuut();t.slee=1;await vlieg(t,pick(d),1300,60);t.slee=0;await wait(300)}
    G.dice={spin:true,gold:t.gold};if(!zelf){kijk("Daar gaat de dobbelsteen","",t.id);await wait(600)}
  }
  geluid.worp();const w=()=>a+(R()*(b-a+1)|0),x=zelf||w(),y=twee?w():0,g=ev("glad")?2:0,tot=x+y+g;G.dice={v:twee?`${x}+${y}`:x,gold:t.gold,breed:twee};say(g?`${x+y} en 2 van de gladheid`:null);
  kijk(`${ww(t,"gooit","gooien")} ${x+y}`,"Kijk naar de tv.",t.id);await wait(1000);say();return tot;
}
const worp=(t,w)=>new Promise(ok=>{G.fx.push({a:0,d:.7,f(o,q){el(X,"#fff",t.x+(w.x-t.x)*q,t.y-40+(w.y-t.y)*q-Math.sin(q*Math.PI)*120,10)}});setTimeout(()=>{for(let i=0;i<14;i++){const h=R()*TAU;G.fx.push({a:0,d:.5,f(o,q){el(X,`rgba(255,255,255,${1-q})`,w.x+Math.cos(h)*q*46,w.y-36+Math.sin(h)*q*40,6*(1-q)+2)}})}ok()},700)});

// ---------- velden ----------
async function vraagveld(t){
  const [q,o,g]=Q[G.qi++%Q.length],teken=k=>card(`<p class="k">Vraag voor ${esc(t.name)}</p><h2>${esc(q)}</h2><div class="opts">${o.map((x,i)=>`<div class="opt ${k!=null?(i===g?"good":"bad"):""}"><span>${esc(x)}</span>${k===i?face(t.fig):""}</div>`).join("")}</div>`);
  teken();const v=await kies(t,q,"",o,null,{goed:g});kijk("Antwoord binnen","Kijk naar de tv.",t.id);await wait(600);teken(v);(v===g?geluid.winst:geluid.kwijt)();await wait(2400);card();
  if(v===g)gain(t,5);roep(t,v===g?"blij":"au");say(v===g?"Goed!":"Helaas, fout",v===g?`5 oliebollen voor ${t.name}.`:"Geen oliebollen deze keer.");
}
const DUELS=()=>Object.keys(MG).filter(k=>MG[k].duel);
async function duel(t){
  const o=G.teams.filter(x=>x!==t);if(!o.length){gain(t,3);return}
  say("Duel!",`${ww(t,"kiest","kiezen")} een tegenstander.`);
  const v=o[await kies(t,"Wie daag je uit?","Inzet: 5 oliebollen.",o.map(x=>`${x.name} (${x.ol} oliebollen)`))];say();
  const r=await mini(pick(DUELS()),[t,v],`Duel: ${t.name} tegen ${v.name}`);card();
  if(r[0].pl===r[1].pl)say("Gelijkspel","Iedereen houdt zijn oliebollen.");else{const w=r[0].t,l=r[1].t,n=Math.min(5,l.ol);w.stat.mini++;gain(l,-n);gain(w,n);roep(w,"blij");say(`${ww(w,"wint","winnen")} het duel`,`${n} oliebollen van ${l.name}.`)}
}
const RAD=[["+10","#1fa866"],["ruilen","#8a4bdb"],["−5","#e5344a"],["cadeautje","#2f8cff"],["vuurpijl","#e7a816"],["iedereen +3","#1fa866"],["−3","#e5344a"],["nog een worp","#2f8cff"]];
async function rad(t){
  const i=R()*8|0;card(`<p class="k">${esc(t.name)}</p><h2>Rad van oudjaar</h2><div class="radw"><div class="rad">${RAD.map((r,k)=>`<span style="transform:rotate(${k*45}deg)">${r[0]}</span>`).join("")}</div></div>`);
  const e=document.querySelector(".rad");e.style.background=`conic-gradient(from -22.5deg,${RAD.map((r,k)=>`${r[1]} ${k*45}deg ${k*45+45}deg`).join()})`;
  await een(t,{kind:"gooi",q:"Rad van oudjaar",sub:"Geef er een zwieper aan.",opts:["Draaien"]},()=>0);kijk("Het rad draait","Kijk naar de tv.",t.id);
  e.style.transition=`transform ${D(3800)}ms cubic-bezier(.12,.75,.15,1)`;e.style.transform=`rotate(${1440-i*45+(R()-.5)*30}deg)`;for(let k=0;k<18;k++)setTimeout(geluid.tik,D(3400)*(1-Math.sqrt(1-k/18)));await wait(4700);card();
  const o=G.teams.filter(x=>x!==t);
  if(i===0){gain(t,10);say("10 oliebollen!")}
  if(i===1&&o.length)await ruil(t,pick(o));
  if(i===2||i===6){t.stat.pech++;roep(t,"au");gain(t,i===2?-5:-3);say(i===2?"5 oliebollen kwijt":"3 oliebollen kwijt")}
  if(i===3){const s=geef(t);if(!s)gain(t,4);say(s?SPUL[s].n:"De tas zit vol",s?SPUL[s].u:"Dan maar 4 oliebollen.")}
  if(i===4){t.vp++;hud();geluid.winst();burst(t.x,t.y-90,t.c,60);roep(t,"blij");say("Een gratis vuurpijl!")}
  if(i===5){G.teams.forEach(x=>gain(x,3));say("Rondje van de zaak","Iedereen krijgt 3 oliebollen.")}
  if(i===7){say("Nog een keer gooien!");await wait(1100);await loop(t,await gooi(t,true));gain(t,3)}
}
async function ruil(t,v){say("Windvlaag!",`${t.name} en ${v.name} ruilen van plek.`);geluid.fuut();await wait(900);const a=t.at,b=v.at;await Promise.all([vlieg(t,b),vlieg(v,a)])}
async function pakje(t){
  // drie pakjes, één keuze: goed, heel goed of flauw
  const o=G.teams.filter(x=>x!==t),L=[["7 oliebollen",()=>gain(t,7)],["Een cadeautje",()=>{const s=geef(t);if(s)return SPUL[s].n;gain(t,4)}],["Trakteren: elk team geeft je 2 oliebollen",()=>{let n=0;for(const x of o)n-=gain(x,-2);gain(t,n)}],["Een lege doos",()=>roep(t,"au")],["Dubbele portie: 12 oliebollen",()=>gain(t,12)],["Een windvlaag",()=>o.length?ruil(t,pick(o)):gain(t,3)]].sort(()=>R()-.5).slice(0,3);
  const teken=k=>card(`<p class="k">${esc(t.name)}</p><h2>${k==null?"Kies een pakje":"Uitgepakt!"}</h2><div class="pakjes">${L.map((l,i)=>`<div class="${k==null?"":i===k?"dit":"niet"}"><b style="--k:${["#e5344a","#2f8cff","#1fa866"][i]}"></b><span>${k==null?["Rood","Blauw","Groen"][i]:l[0]}</span></div>`).join("")}</div>`);
  teken();const v=await kies(t,"Kies een pakje","",["Het rode","Het blauwe","Het groene"]);teken(v);geluid.winst();kijk("Uitgepakt!",L[v][0],t.id);await wait(2500);card();const x=await L[v][1]();say(L[v][0],typeof x==="string"?x:"");
}
async function halte(t){
  const H=N.map((n,i)=>i).filter(i=>veld(i)==="halte"&&i!==t.at),nm=i=>N[i].halte;
  if(t.ol<2){gain(t,3);say("Arrenslee","Geen geld voor een kaartje, wel 3 oliebollen van de koetsier.");return}
  say("Halte van de arrenslee",`${ww(t,"mag","mogen")} voor 2 oliebollen meerijden.`);const v=await kies(t,"Meerijden met de arrenslee?","Een rit kost 2 oliebollen.",[...H.map(i=>"Naar "+nm(i)),"Hier blijven"]);
  if(!H[v]){say();gain(t,3);return}gain(t,-2);geluid.bel();say(`Op weg naar ${nm(H[v])}`);t.slee=1;await vlieg(t,H[v],1900,26);t.slee=0;
}
async function carbid(t){
  say("Carbidschieten!",`${ww(t,"kruipt","kruipen")} in de melkbus…`);kijk("Hou je vast!","",t.id);await wait(1500);geluid.knal();burst(t.x,t.y-20,"#ff8a1f",70);G.schok=1;roep(t,"Aaaah!");
  const l=vrij().filter(i=>Math.hypot(N[i].x-t.x,N[i].y-t.y)>500);await vlieg(t,pick(l),1600,420);G.schok=.5;gain(t,4);say("Geland!","En 4 oliebollen voor de moed.");
}
async function wak(t){
  say("Dun ijs…","Houdt het?");roep(t,"Brrr!");await wait(1300);
  if(R()<.35){geluid.knal();roep(t,"au");t.stat.pech++;await tween(500,p=>{t.sq=1-p*.75});gain(t,-4);say("Krak! Een nat pak","4 oliebollen kwijt, en opdrogen bij de molen.");await wait(900);t.sq=1;await vlieg(t,key.D,900,90)}
  else{gain(t,6);roep(t,"blij");say("Het houdt!","6 oliebollen voor de durf.")}
}
async function land(t){
  const y=veld(t.at),m=maal();G.hup[t.at]=1;
  if(G.stalls.includes(t.at)||y==="winkel"||y==="meeuw"){gain(t,2)}
  else if(y==="ol"||y==="start"){gain(t,3*m);say("Oliebollenveld",`${3*m} oliebollen voor ${t.name}.`)}
  else if(y==="kater"){t.stat.pech++;roep(t,"au");gain(t,-3*m);say("Katerveld",`${ww(t,"raakt","raken")} ${3*m} oliebollen kwijt.`)}
  else if(y==="pot"){const n=G.pot;G.pot=2;gain(t,n);roep(t,"blij");geluid.winst();say("Het potje valt!",`${n} oliebollen voor ${t.name}.`)}
  else if(y==="vraag"){say("Vraagveld",`Alleen voor ${t.name}`);await wait(1100);say();await vraagveld(t)}
  else if(y==="duel")await duel(t);
  else if(y==="geluk")await pakje(t);
  else if(y==="rad")await rad(t);
  else if(y==="halte")await halte(t);
  else if(y==="carbid")await carbid(t);
  else if(y==="wak")await wak(t);
  else if(y==="samen"){
    if(G.cur.mini){gain(t,5);say("Samenveld","De minigame is al gespeeld: 5 oliebollen.")}
    else{say("Samenveld!",`De minigame begint nu. Prijs voor ${t.name} telt dubbel.`);await wait(2200);say();await alleMini(t)}}
  await wait(1700);say();
}

// ---------- minigames op de tv ----------
let spel=null; // {id, res:{speler:uitslag}, pr:{speler:voortgang}}
const plaats=(r,gelijk)=>{r.forEach((x,i)=>x.pl=i&&gelijk(r[i-1],x)?r[i-1].pl:i);return r};
async function mini(id,teams,kop){
  const M=MG[id],duelN=teams.length===2;
  card(`<p class="k">${esc(kop)}</p><h2>${M.n}</h2><p class="uit">${M.u}</p><div class="wie">${teams.map(t=>`<div>${face(t.fig)}<b style="color:${t.c}">${esc(t.name)}</b></div>`).join("")}</div>`);geluid.nieuws();
  if(kop.startsWith("Duel")){stel({kind:"uitleg",mg:id,teams:teams.map(t=>t.id),q:M.n,sub:M.u});await wait(4200)}
  else await vraag({kind:"gate",txt:`Minigame: ${M.n}. ${M.u}`,uit:id,knoppen:[["start","Start de minigame"]]},["regie"],()=>0);
  if(id==="samen")return samen(teams);if(id==="ijs")return dunijs(teams);if(id==="veiling")return veiling(teams);
  const wie=teams.flatMap(leden);spel={res:{},pr:{},stop:false};
  // touwtrekken kent twee kanten; elk team hoort bij één kant
  const A=teams.filter((_,i)=>i%2===0),Z=teams.filter((_,i)=>i%2===1);
  if(id==="touw")card(`<p class="k">${esc(kop)}</p><h2>${M.n}</h2><div class="touw"><div class="ploeg">${A.map(t=>face(t.fig)).join("")}</div><div class="lijn"><i></i></div><div class="ploeg">${Z.map(t=>face(t.fig)).join("")}</div></div><p>Wie trekt de strik over de streep?</p>`);
  else card(`<p class="k">${esc(kop)}</p><h2>${M.n}</h2><div class="banen ${teams.length>4?"veel":""}">${teams.map(t=>`<div data-b="${t.id}"><span style="color:${t.c}">${esc(t.name)}</span><div>${face(t.fig)}</div><small></small></div>`).join("")}</div>`);
  spel.id=stel({kind:"mini",mg:id,zaad:R()*1e9|0,teams:teams.map(t=>t.id),wie});
  const zonder=teams.filter(t=>!leden(t).length),t0=performance.now();let pos=0,vorige=performance.now();
  for(;;){
    await new Promise(ok=>setTimeout(ok,140));const nu=performance.now();
    if(id==="touw"){const k=l=>{const s=l.flatMap(leden);return s.length?s.reduce((a,m)=>a+(spel.pr[m]||0),0)/s.length:(nu-t0)/1000*4.5};pos=clamp((k(Z)-k(A))/22,-1,1);document.querySelector(".lijn i").style.left=50+pos*42+"%";if(Math.abs(pos)>=1||spel.stop)break;continue}
    for(const t of teams){const l=leden(t),n=l.filter(m=>spel.res[m]!=null).length,p=l.length?l.reduce((s,m)=>s+(spel.res[m]!=null?1:spel.pr[m]||0),0)/l.length:clamp((nu-t0)/D(7000),0,1),b=document.querySelector(`[data-b="${t.id}"]`);if(!b)continue;b.querySelector("canvas").style.left=p*88+"%";b.querySelector("small").textContent=n===l.length?"klaar":l.length>1?`${n} van ${l.length} klaar`:""}
    if(spel.stop||(wie.every(m=>spel.res[m]!=null)&&(!zonder.length||nu-t0>D(7000))))break;
  }
  const sp=spel;spel=null;kijk("De minigame is klaar","Kijk naar de tv.");let r;
  if(id==="touw"){const L=pos<0?A:Z,V=pos<0?Z:A;r=pos===0?teams.map(t=>({t,pl:0})):[...L.map(t=>({t,pl:0})),...V.map(t=>({t,pl:L.length}))];r.forEach(x=>x.txt=x.pl||pos===0?"":"aan de winnende kant");
  }else{
    r=teams.map(t=>{const l=leden(t).map(m=>sp.res[m]).filter(v=>v!=null),v=leden(t).length?(l.length?l.reduce((a,b)=>a+b,0)/l.length:null):M.auto();return {t,v}});
    r.sort((a,b)=>a.v==null?(b.v==null?0:1):b.v==null?-1:M.hoog?b.v-a.v:a.v-b.v);plaats(r,(a,b)=>a.v===b.v);r.forEach(x=>x.txt=x.v==null?"niet meegedaan":(leden(x.t).length>1?"gemiddeld ":"")+M.t(Math.round(x.v*100)/100))}
  await wait(700);geluid.winst();return r;
}
const uitslag=async(r,kop,prijs)=>{card(`<h2>${kop}</h2><div class="rk ${r.length>4?"veel":""}">${r.map((x,i)=>`<div>${face(x.t.fig)}<span>${esc(x.t.name)}</span><small>${esc(x.txt||"")}</small>${prijs?`<b>+${prijs(x)} ${OB}</b>`:""}</div>`).join("")}</div>`);await wait(4200)};
async function alleMini(dub){
  // de mand: elk spel één keer, daarna opnieuw
  const n=G.teams.length,kan=Object.keys(MG).filter(k=>!(n<2&&["touw","ijs","veiling"].includes(k))&&!(k==="samen"&&G.teams.flatMap(leden).length<3)&&!(k==="veiling"&&!G.teams.some(t=>t.ol>5)));
  G.gehad=(G.gehad||[]).filter(k=>kan.includes(k));if(G.gehad.length>=kan.length)G.gehad=[];let id=pick(kan.filter(k=>!G.gehad.includes(k)));
  // draaiende keuze op de tv
  card(`<p class="k">Minigame voor iedereen</p><h2 id="mgn">…</h2>`);kijk("Tijd voor een minigame","Pak je telefoon erbij.");for(let i=0;i<14;i++){$("mgn").textContent=MG[pick(kan)].n;geluid.tik();await wait(70+i*14)}$("mgn").textContent=MG[id].n;geluid.winst();await wait(700);
  const v=await poort({txt:`Gekozen minigame: ${MG[id].n}`,knoppen:[["ja","Speel deze"],["nee","Sla de minigame over"]],spellen:kan.map(k=>[k,MG[k].n]),nu:id});
  G.cur.mini=true;if(v==="nee"){card();return}if(MG[v])id=v;G.gehad.push(id);
  const r=await mini(id,G.teams,"Minigame voor iedereen");if(id==="samen"){card();return}
  if(id==="veiling"){card();return}
  const pr=x=>MINI[x.pl]*(x.t===dub?2:1);r.forEach(x=>{if(!x.pl)x.t.stat.mini++});await uitslag(r,MG[id].n,pr);card();r.forEach(x=>gain(x.t,pr(x)));r.filter(x=>!x.pl).forEach(x=>roep(x.t,"blij"));await wait(1200);
}
async function samen(teams){
  const l=teams.flatMap(leden).sort(()=>R()-.5),k=l.length<6?2:1,n=Math.min(12,l.length*k),nrs=Array.from({length:n},(_,i)=>i+1).sort(()=>R()-.5),deel={};nrs.forEach((x,i)=>(deel[l[i%l.length]]??=[]).push(x));
  spel={druk:[],stop:false,res:{},pr:{}};spel.id=stel({kind:"mini",mg:"samen",deel,teams:teams.map(t=>t.id),wie:Object.keys(deel)});let goed=0,mis=0,gezien=0,over=[...nrs].sort((a,b)=>b-a);
  const teken=(m="")=>card(`<p class="k">Iedereen samen</p><h2>Stil aftellen</h2><div class="stil"><b>${over.length&&gezien?over[0]+1:over.length?"?":"0"}</b><div><p>Er zijn ${n} getallen. Druk van hoog naar laag, zonder te praten.</p><p class="k">${m||`${goed} goed, ${mis} mis`}</p></div></div>`);teken();
  while(over.length&&!spel.stop){await new Promise(ok=>setTimeout(ok,80));while(spel.druk.length>gezien){const x=spel.druk[gezien++];if(!over.includes(x))continue;if(x===over[0]){goed++;over.shift();geluid.munt();teken()}else{const o=over.filter(y=>y>x);mis+=o.length;over=over.filter(y=>y<x);geluid.kwijt();teken(`Oei, ${o.join(" en ")} ${o.length>1?"waren":"was"} eerst!`)}}}
  spel=null;kijk("Klaar met aftellen","Kijk naar de tv.");const p=Math.round(goed/n*8);await wait(1300);card(`<h2>${mis?`${goed} van de ${n} goed`:"Foutloos afgeteld!"}</h2><p>Ieder team krijgt ${p} oliebollen.</p>`);await wait(2600);card();teams.forEach(t=>gain(t,p));await wait(1000);return teams.map(t=>({t,pl:0}));
}
async function dunijs(teams){
  const RY=5,KO=4,pad=[R()*KO|0];while(pad.length<RY)pad.push(clamp(pad.at(-1)+(R()*3|0)-1,0,KO-1));
  const w=Object.fromEntries(teams.map(t=>[t.id,{r:-1,k:0,top:-1}]));let wak=null,win=null;
  const teken=(a,m)=>{card(`<p class="k">Minigame voor iedereen</p><div class="ijsw"><div><h2>Dun ijs</h2><p>${m}</p><div class="wal">${teams.filter(t=>w[t.id].r<0).map(t=>face(t.fig)).join("")}</div></div><div class="ijs">${Array.from({length:RY*KO},(_,i)=>{const r=RY-1-(i/KO|0),k=i%KO;return `<div class="${wak&&wak[0]===r&&wak[1]===k?"wak":""}">${teams.filter(t=>w[t.id].r===r&&w[t.id].k===k).map(t=>face(t.fig)).join("")}</div>`}).join("")}</div></div>`)};
  for(let b=0;!win&&b<60;b++){const t=teams[b%teams.length],p=w[t.id],op=p.r<0?[0,1,2,3]:[p.k-1,p.k,p.k+1].filter(k=>k>=0&&k<KO);teken(t,`${esc(t.name)} zet een stap.`);
    const nm=k=>p.r<0?`Vak ${k+1} van links`:k<p.k?"Schuin links":k>p.k?"Schuin rechts":"Rechtdoor",k=op[await kies(t,"Dun ijs",p.r<0?"Waar stap je het ijs op?":"Waar zet je je voet?",op.map(nm),()=>R()<.55?Math.max(0,op.indexOf(pad[p.r+1])):R()*op.length|0)];
    p.r++;p.k=k;if(pad[p.r]===k){p.top=Math.max(p.top,p.r);geluid.munt();teken(t,"Het houdt!");if(p.r===RY-1)win=t;await wait(900)}else{wak=[p.r,k];p.r=-1;geluid.knal();teken(t,`Krak! ${esc(ww(t,"moet","moeten"))} terug naar de wal.`);kijk("Krak!","Terug naar de wal. Onthoud de plek.",t.id);await wait(1700);wak=null}}
  const r=teams.map(t=>({t,s:t===win?9:w[t.id].top})).sort((a,b)=>b.s-a.s);plaats(r,(a,b)=>a.s===b.s);r.forEach(x=>x.txt=x.t===win?"veilig aan de overkant":`${x.s+1} van ${RY} rijen`);return r;
}
async function veiling(teams){
  card(`<p class="k">Minigame voor iedereen</p><h2>Blinde veiling</h2><p>Onder de hamer: één vuurpijl. Bied in het geheim op je telefoon.</p><div class="kavel">${VP}</div>`);
  const a=await vraag({kind:"getal",q:"Hoeveel bied je?",sub:"Alleen de hoogste bieder betaalt. Bij gelijk bod krijgt niemand de vuurpijl.",max:Object.fromEntries(teams.map(t=>[t.id,t.ol]))},teams.map(t=>t.id),w=>R()*Math.min(16,T_(w).ol+1)|0);
  const r=teams.map(t=>({t,b:clamp(Math.round(+a[t.id]||0),0,t.ol)})).sort((x,y)=>y.b-x.b);plaats(r,(x,y)=>x.b===y.b);r.forEach(x=>x.txt=`bood ${x.b}`);kijk("De hamer valt","Kijk naar de tv.");geluid.worp();await wait(900);
  const enig=r[0].b>0&&(!r[1]||r[1].b<r[0].b);await uitslag(r,enig?`Verkocht aan ${esc(r[0].t.name)}!`:"Gelijk bod: niet verkocht");if(enig){gain(r[0].t,-r[0].b);r[0].t.vp++;hud();geluid.winst()}return r;
}

// ---------- een beurt ----------
function nacht(){G.night=clamp(Object.keys(G.done).length/Math.max(1,actief().length),0,.95)}
async function beurt(){
  if(!G.cur||G.cur.r!==S.r){
    G.ph="loon";for(const t of G.teams)t.gold=false;hud();loonKaart();veranderd.add(loonKaart);
    await poort({txt:"De opbrengst staat op de tv",knoppen:[["1","Deel uit en laat de teams lopen"]]});
    veranderd.delete(loonKaart);const l=loon(),ids=sinds();card();G.beurt++;l.forEach(x=>{x.t.gold=x.gold;gain(x.t,x.ol)});
    const k=G.beurt%G.teams.length;G.cur={r:S.r,ids,ord:G.teams.map((_,i)=>G.teams[(i+k)%G.teams.length].id),i:0};hud();
    kijk("Kijk naar de tv","De oliebollen zijn verdeeld.");await wait(1500);await nieuws();
  }
  G.ph="lopen";
  while(G.cur.i<G.cur.ord.length){
    bewaar();const t=T_(G.cur.ord[G.cur.i]);if(t){G.active=t;hud();await wait(500);if(!await loop(t,await gooi(t)))await land(t);G.dice=null;G.active=null;hud();place()}
    G.cur={...G.cur,i:G.cur.i+1};
  }
  if(!G.cur.mini){bewaar();await wait(600);await alleMini()}
  G.done={...G.done,...Object.fromEntries(G.cur.ids.map(i=>[i,1])),[S.r]:1};G.cur=null;bewaar();
}
async function finale(){
  G.active=null;G.ph="eind";G.night=1;hud();card();say();
  if(!G.bonus){
    const per=punten(actief()),P=[["Quizkampioen","de meeste punten in de quizrondes",t=>Math.round(gem(t,per)*10)],["Minigamebaas","de meeste minigames gewonnen",t=>t.stat.mini],["Wandelaar","de meeste stappen gezet",t=>t.stat.stap],["Pechvogel","de meeste tegenslag",t=>t.stat.pech]];
    const rijk=G.teams.filter(t=>t.ol>=RUIL);
    if(rijk.length){say("De kramen ruimen op",`Elke ${RUIL} oliebollen die je over hebt, worden nog één vuurpijl.`);kijk("De kramen ruimen op","Kijk naar de tv.");await wait(2600);for(const t of rijk){const n=t.ol/RUIL|0;gain(t,-n*RUIL);t.vp+=n;hud();geluid.winst();burst(t.x,t.y-90,t.c,50);roep(t,"blij");say(`${n} ${n===1?"vuurpijl":"vuurpijlen"} voor ${t.name}`);await wait(1400)}bewaar()}
    say("Eerst nog dit","Vier bonusvuurpijlen worden uitgereikt.");kijk("Bonusvuurpijlen!","Kijk naar de tv.");await wait(2600);say();
    for(const [n,u,f] of P){const m=Math.max(...G.teams.map(f));card(`<p class="k">Bonusvuurpijl</p><h2>${n}</h2><p>Voor ${u}.</p><div class="wie" id="bw"></div>`);geluid.worp();await wait(2000);if(m<=0){$("bw").innerHTML="<b>Niemand</b>";await wait(1400);continue}const w=G.teams.filter(t=>f(t)===m);w.forEach(t=>t.vp++);$("bw").innerHTML=w.map(t=>`<div>${face(t.fig)}<b style="color:${t.c}">${esc(t.name)}</b></div>`).join("");faces($("bw"));hud();geluid.winst();await wait(2500)}
    card();G.bonus=true;bewaar();
  }
  geluid.bel();say("Middernacht!","Elk team steekt zijn vuurpijlen af.");kijk("Middernacht!","Kijk naar de tv.");await wait(2200);
  const r=[...G.teams].sort((a,b)=>a.vp-b.vp||a.ol-b.ol);
  for(const t of r){say(t.name,t.vp?`${t.vp} ${t.vp===1?"vuurpijl":"vuurpijlen"}`:"Geen vuurpijl, wel een sterretje");roep(t,"blij");for(let i=0;i<Math.max(1,t.vp);i++){geluid.fuut();setTimeout(geluid.knal,D(650));fire(250+R()*1100,t.c,t.vp?190:28);await wait(t.vp>6?380:750)}await wait(700)}
  say();r.reverse();const w=r.filter(t=>t.vp===r[0].vp&&t.ol===r[0].ol);for(let i=0;i<10;i++){fire(200+R()*1200,w[i%w.length].c,200);setTimeout(geluid.knal,D(650));w.forEach(t=>sprong(t,60,220));await wait(230)}await wait(1200);geluid.winst();
  card(`<h2>${w.length>1?"Gedeelde winst: ":"Winnaar van de avond: "}${w.map(t=>esc(t.name)).join(" en ")}</h2><div class="rk ${r.length>4?"veel":""}">${r.map(t=>`<div>${face(t.fig)}<span>${esc(t.name)}${t.members.length>1?` <small>${esc(namen(t))}</small>`:""}</span><b>${VP}${t.vp}</b><b>${OB}${t.ol}</b></div>`).join("")}</div>`);
}
// opdrachten van de regie: correcties, tempo, geluid, minigame afkappen, opnieuw beginnen
let laatsteCmd="";
function opdracht(c){
  if(!c||c.id===laatsteCmd)return;laatsteCmd=c.id;B("game/cmd").delete().catch(()=>{});
  const pas=o=>{if(chk){chk={...chk,...o};B("game/state").set(chk).catch(()=>{})}};
  if(c.t==="tel"){const t=T_(c.team),k=c.wat==="vp"?"vp":"ol";if(!t)return;t[k]=Math.max(0,t[k]+c.n);if(chk){const u=chk.teams.find(x=>x.id===c.team);if(u)u[k]=Math.max(0,u[k]+c.n);pas({})}hud();if(prompt){prompt={...prompt,st:stand()};B("game/prompt").set(prompt).catch(()=>{})}}
  if(c.t==="tempo"){G.fast=!!c.v;pas({fast:G.fast})}
  if(c.t==="stil"){G.stil=!!c.v;pas({stil:G.stil})}
  if(c.t==="stop"&&spel)spel.stop=true;
  if(c.t==="opnieuw")B("game/state").delete().then(()=>location.reload());
}
// kreten en sneeuwballen vanaf de telefoons, voor de levendigheid
const roepTijd={};
function kreet(id,v){
  if(!v||roepTijd[id]===v.n)return;const eerst=!(id in roepTijd);roepTijd[id]=v.n;const t=G.teams.find(t=>t.members.includes(id));if(eerst&&Date.now()-v.n>4000||!t||!$("card").hidden)return;
  if(v.w==="bal"){const d=G.active&&G.active!==t?G.active:pick(G.teams.filter(x=>x!==t));if(d)worp(t,d).then(()=>{if(d!==G.active)sprong(d,16,240)})}
  else if(t!==G.active){roep(t,{juich:"Hup hup!",boe:"Boeoe!"}[v.w]||"Hoi!");sprong(t,v.w==="juich"?46:14,360)}else roep(t,{juich:"Hup hup!",boe:"Boeoe!"}[v.w]||"Hoi!");
}
async function tv(){
  document.body.className="tv";paintBg();document.fonts?.load('20px "Archivo Black"').then(()=>{smoke.length=0;paintBg();sprites.clear()}).catch(()=>{});
  requestAnimationFrame(frame);volgAlles();await QDB.ready();
  // maar één scherm mag het spel leiden
  let mij=null;try{mij=sessionStorage.getItem("bord-tv");if(!mij)sessionStorage.setItem("bord-tv",mij=R().toString(36).slice(2))}catch{mij=R().toString(36).slice(2)}
  let h=null,gezien=0;B("game/host").onSnapshot(s=>{h=s.exists?s.data():null;gezien=performance.now()});
  await new Promise(ok=>setTimeout(ok,50));
  while(h&&h.id!==mij&&performance.now()-gezien<6000){say("Het bord draait al op een ander scherm","Sluit dat scherm, dan gaat het hier verder.");await new Promise(ok=>setTimeout(ok,700))}
  say();const klop=()=>B("game/host").set({id:mij,n:Date.now()}).catch(()=>{});klop();setInterval(klop,3000);
  const s=await B("game/state").get(),d=s.exists?s.data():null;
  Object.assign(G,{done:{},cur:null,qi:R()*Q.length|0,beurt:0,gehad:[],bonus:false,stalls:START.map(i=>i)},d||{});
  const zet=x=>{vast=x.exists?x.data().list||[]:[];if(vast.length){volgTeams();if(G.klaar){place();hud()}}};db.doc("quiz/vast").onSnapshot(zet);await new Promise(ok=>setTimeout(ok,50));
  while(!vast.length){if(Object.keys(players).length)await db.doc("quiz/vast").set({list:QUIZ.maakVast(players,0,QUIZ.totalsMap(QUIZ.standings(players,setup,scores,manual,rteams)))});else say("Nog geen spelers","Scan eerst de QR-code op het welkomstscherm.");await wait(500)}
  say();const bij=QUIZ.vastBij(vast,players);if(bij)await db.doc("quiz/vast").set({list:bij});volgTeams();
  G.teams.forEach(t=>Object.assign(t,{x:0,y:0,h:0,sq:1}));place(true);nacht();await bewaar();G.klaar=true;hud();
  db.collection("bord/ans").onSnapshot(s=>{for(const a of s.docs){const v=a.data();if(open&&v?.p===open.id)open.neem(a.id,v.v)}});
  db.collection("bord/spel").onSnapshot(s=>{if(!spel)return;for(const a of s.docs){const v=a.data();if(v?.p!==spel.id)continue;if(v.druk){for(const x of v.druk)if(!spel.druk?.includes(x))spel.druk?.push(x)}else{if(v.pr!=null)spel.pr[a.id]=v.pr;if(typeof v.v==="number")spel.res[a.id]=v.v}}});
  db.collection("bord/roep").onSnapshot(s=>s.docs.forEach(a=>kreet(a.id,a.data())));
  B("game/cmd").onSnapshot(s=>s.exists&&opdracht(s.data()));
  if(!G.beurt&&!G.cur){
    card(`<h2>De teams van vanavond</h2><p>Goede rondes leveren oliebollen op. Koop daar onderweg vuurpijlen van: wie er om middernacht de meeste heeft, wint.</p><div class="kies">${G.teams.map(t=>`<div>${face(t.fig)}<b style="color:${t.c}">${esc(t.name)}</b><small>${t.members.length>1?esc(namen(t)):""}</small></div>`).join("")}</div>`);
    await poort({txt:"De tv toont de teams en de bedoeling",knoppen:[["1","Laat het dorp zien"]]});card();
    // rondje over het dorp
    G.ph="tocht";kijk("Kijk naar de tv","Een rondje over het bord.");for(const [i,a,b] of [[START[0],"De vuurpijlkraam","Hier koop je vuurpijlen, 10 oliebollen per stuk."],[plek("winkel"),"De dorpswinkel","Voor dobbelstenen, rotjes en sneeuwballen."],[plek("meeuw"),"Meeuw Gerrit","Hij steelt voor je, tegen betaling."],[plek("pot"),"Het potje","Iedereen doet er wat in. Land erop en alles is van jou."],[plek("wak"),"Dun ijs","Korter, maar niet zonder gevaar."]]){G.kijk=N[i];say(a,b);await wait(2700)}G.kijk=null;say();
  }
  if(!G.done[S.r])await beurt();
  nacht();G.ph="over";hud();
  for(;;){
    if(G.ph!=="eind")say(isLaatste()?"Het is bijna twaalf uur":"Einde van deze beurt");
    const v=await poort({kind:"klaar",laatste:isLaatste(),na:G.ph==="eind",txt:G.ph==="eind"?"De uitslag van de avond staat op de tv":"Alle teams zijn klaar op het bord"});
    say();if(v==="finale")await finale();
  }
}

// ---------- telefoon ----------
function tel(){
  document.body.className="tel";const ik=()=>{try{return JSON.parse(localStorage.getItem(QDB.key("me")))}catch{return null}};
  let sig="",klaar="",stop=null,bezig="";
  const stuur=(t,v)=>{klaar=prompt.id;navigator.vibrate?.(20);B("ans/"+t.id).set({p:prompt.id,v}).catch(()=>{klaar="";teken(true)});teken()};
  const el=$("tel");
  function speel(t,p,kop){ // minigame: draait helemaal op deze telefoon
    bezig=p.id;const M=MG[p.mg],doc=B("spel/"+ik());el.innerHTML=kop+`<h2>${M.n}</h2><div class="mg"><p>${M.u}</p><b class="af">3</b></div>`;faces(el);const d=el.querySelector(".mg");
    if(p.mg==="samen"){const n=[...p.deel[ik()]].sort((a,b)=>b-a),ged=[];d.innerHTML=`<p>${n.length>1?"Jouw geheime getallen":"Jouw geheime getal"}. Druk als iedereen met een hoger getal is geweest.</p>${n.map(x=>`<button class="pri mid geheim" data-x="${x}">${x}</button>`).join("")}`;d.onclick=e=>{const b=e.target.closest("[data-x]");if(!b||b.disabled)return;b.disabled=true;ged.push(+b.dataset.x);doc.set({p:p.id,druk:ged}).catch(()=>{})};stop=()=>{};return}
    let i=3,s=p.zaad>>>0,laatst=0,wacht=0,af=false;const rnd=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
    const meld=v=>{wacht=v;const n=Date.now();if(af||n-laatst<350)return;laatst=n;doc.set({p:p.id,pr:Math.round(v*100)/100}).catch(()=>{})};
    let einde=null;const to=setInterval(()=>{i--;if(i>0){d.querySelector(".af").textContent=i;return}clearInterval(to);d.innerHTML="";einde=M.speel(d,rnd,meld,v=>{if(af)return;af=true;doc.set({p:p.id,pr:1,v}).catch(()=>setTimeout(()=>doc.set({p:p.id,pr:1,v}).catch(()=>{}),2000));setTimeout(()=>{if(bezig===p.id)d.insertAdjacentHTML("beforeend",`<p class="uitsl">${esc(M.t(v))}<small>Even wachten op de rest.</small></p>`)},400)})},700);
    const na=p.mg==="touw"?setInterval(()=>{if(wacht)doc.set({p:p.id,pr:wacht}).catch(()=>{})},500):0;
    stop=()=>{clearInterval(to);clearInterval(na);af=true;einde?.()};
  }
  function teken(force){
    const t=st?.teams?.find(t=>t.members.includes(ik())),p=prompt;
    if(bezig){if(p?.id===bezig)return;stop?.();stop=null;bezig=""}
    const s=JSON.stringify([t?.id,t?.name,p,klaar===p?.id]);if(s===sig&&!force)return;sig=s;
    const aan=t&&p?.teams?.includes(t.id)&&klaar!==p.id&&p.kind!=="uitleg",wie=st?.teams?.find(x=>x.id===p?.team),sc=p?.st?.[t?.id]||[t?.ol??0,t?.vp??0,t?.tas??[]];
    const kop=t?`<div class="me">${face(t.fig,84)}<span>${esc(t.name)}</span><span class="r"><span>${OB} ${sc[0]}</span><span>${VP} ${sc[1]}</span></span></div>`:"",tas=(sc[2]||[]).length?`<div class="tasje">${sc[2].map(i=>`<span>${ic(i,90)}${SPUL[i].n}</span>`).join("")}</div>`:"";
    if(!t)el.innerHTML=`<div class="grow"><h2>Het spelbord</h2><p class="mute">Je krijgt zo een team. Kijk naar de tv.</p></div>`;
    else if(p?.kind==="mini"&&p.wie.includes(ik())){speel(t,p,kop);return}
    else if(aan&&p.kind==="getal"){const m=p.max[t.id]||0;el.innerHTML=kop+`<h2>${esc(p.q)}</h2><p>${esc(p.sub)}</p><p class="regel" id="gv">0</p><input type="range" id="gi" min="0" max="${m}" value="0" aria-label="${esc(p.q)}"><button class="pri mid">Bieden</button>`;$("gi").oninput=e=>$("gv").textContent=e.target.value;el.querySelector("button").onclick=()=>stuur(t,+$("gi").value)}
    else if(aan){const g=p.kind==="gooi";el.innerHTML=kop+(g?`<div class="grow">${face(t.fig)}<h2>${t.members.length===1&&p.q.startsWith("Jullie")?"Jij bent aan de beurt":esc(p.q)}</h2><p class="mute">${esc(p.sub)}</p></div>`:`<h2>${esc(p.q)}</h2>${p.sub?`<p>${esc(p.sub)}</p>`:""}`)+p.opts.map((o,i)=>`<button data-v="${i}" class="${g&&!i?"pri mid":""}">${p.ic?.[i]?ic(p.ic[i],90):""}<span>${esc(o)}</span></button>`).join("");
      el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>stuur(t,+b.dataset.v))}
    else{const [a,b]=klaar&&klaar===p?.id?["Verstuurd","Kijk naar de tv."]:p?.kind==="uitleg"||p?.uit?[MG[p.mg||p.uit].n,MG[p.mg||p.uit].u]:p?.kind==="kijk"?[p.txt,p.sub]:p?.kind==="klaar"?["Einde van deze beurt","De quizmaster gaat zo verder."]:p?.kind==="mini"?["Er is een duel bezig","Kijk naar de tv."]:wie?[`${ww(wie,"is","zijn")} aan de beurt`,"Kijk naar de tv."]:["Kijk naar de tv",""];
      el.innerHTML=kop+`<div class="grow">${face((wie||t).fig)}<h2>${esc(a)}</h2><p class="mute">${esc(b)}</p></div>${tas}<div class="kreten"><button data-k="juich">Juichen</button><button data-k="boe">Boe!</button><button data-k="bal">Sneeuwbal</button></div>`;
      el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{navigator.vibrate?.(15);el.querySelectorAll("[data-k]").forEach(x=>{x.disabled=true;setTimeout(()=>x.disabled=false,1800)});B("roep/"+ik()).set({n:Date.now(),w:b.dataset.k}).catch(()=>{})})}
    faces(el);
  }
  veranderd.add(teken);volgBord();
}
// een vraag die nog van de vorige ronde is, telt niet meer
function volgBord(){let ruw=null;const kies=()=>{prompt=ruw&&ruw.r===S.r?ruw:null;sein()};db.doc("quiz/state").onSnapshot(s=>{S=s.exists?s.data():{};kies()});B("game/state").onSnapshot(s=>{st=s.exists?s.data():null;sein()});B("game/prompt").onSnapshot(s=>{ruw=s.exists?s.data():null;kies()})}

// ---------- regie ----------
function regie(){
  document.body.className="regie";let sig="",SP={};
  const ans=(w,v)=>B("ans/"+w).set({p:prompt.id,v}),cmd=c=>B("game/cmd").set({...c,id:R().toString(36).slice(2)});
  db.collection("bord/spel").onSnapshot(s=>{SP=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));if(prompt?.kind==="mini")teken()});
  function teken(){
    const p=prompt,open=p?.kind==="mini"?p.wie.filter(m=>!(SP[m]?.p===p.id&&(SP[m].v!=null||(p.deel&&SP[m].druk?.length===p.deel[m]?.length)))):[];
    const s=JSON.stringify([p,st,Object.keys(players),open]);if(s===sig)return;sig=s;const el=$("regie"),T=st?.teams||[],nm=w=>T.find(t=>t.id===w)?.name||w;
    if(!p||!st){el.innerHTML=`<p class="mute">Het bord start zodra de tv het laat zien.</p>`;return}
    let h="";
    if(p.kind==="gate")h=`<p>${esc(p.txt)}${/[.!?]$/.test(p.txt)?"":"."}</p><div class="rij">${p.knoppen.map(([v,l],i)=>`<button class="${i?"":"pri"}" data-g="${esc(v)}">${esc(l)}</button>`).join("")}</div>${p.spellen?`<label>Of kies een andere: <select id="mgk">${p.spellen.map(([k,n])=>`<option value="${k}"${k===p.nu?" selected":""}>${esc(n)}</option>`).join("")}</select></label>`:""}`;
    else if(p.kind==="klaar")h=`<p>${esc(p.txt)}. ${p.laatste&&!p.na?"Dit was de laatste ronde: tijd voor de vuurpijlen.":"Klik links op de rode knop om verder te gaan."}</p><button class="${p.laatste&&!p.na?"pri":""}" data-g="finale">${p.na?"Vuurpijlen nog een keer":"Middernacht: bonusvuurpijlen en winnaar"}</button>`;
    else if(p.kind==="mini")h=`<p><b>${esc(MG[p.mg].n)}</b> is bezig.</p><p>${open.length?`Nog bezig: ${open.map(m=>esc(players[m]?.name||"?")).join(", ")}`:"Iedereen is klaar."}</p><button data-stop>Stop en tel de uitslag</button><p class="mute">Alleen nodig als iemand is weggelopen of vastzit.</p>`;
    else if(p.teams&&p.kind!=="uitleg")h=p.teams.map(w=>`<div class="wacht"><p>Wacht op <b>${esc(nm(w))}</b>${p.q?`: ${esc(p.q)}`:""}</p>${p.goed!=null?`<p class="mute">Goed antwoord: ${esc(p.opts[p.goed])}</p>`:""}<div class="rij">${(p.opts||[]).map((o,i)=>`<button data-w="${w}" data-v="${i}">${esc(o)}</button>`).join("")}${p.kind==="getal"?`<button data-w="${w}" data-v="auto">Laat de computer bieden</button>`:""}</div></div>`).join("")+`<p class="mute">Doet een telefoon het niet? Dan kies je hier voor dat team.</p>`;
    else h=`<p>${esc(p.txt||p.q)}</p><p class="mute">Het bord speelt.</p>`;
    el.innerHTML=`<h2>Spelbord</h2><section>${h}</section><section><h3>Stand op het bord</h3>${T.map(t=>{const [o,v]=p.st?.[t.id]||[t.ol,t.vp];return `<div class="ts">${face(t.fig,84)}<span><b>${esc(t.name)}</b><small>${esc(namen(t))}</small></span>${[["ol",OB,o,"oliebollen"],["vp",VP,v,"vuurpijlen"]].map(([k,i,x,l])=>`<span class="pm"><button data-k="${k}" data-t="${t.id}" data-n="-1" aria-label="Minder ${l}">−</button><span>${i} ${x}</span><button data-k="${k}" data-t="${t.id}" data-n="1" aria-label="Meer ${l}">+</button></span>`).join("")}</div>`}).join("")}</section>
      <section class="rij"><button data-zet="tempo" aria-pressed="${!!st.fast}">Dubbel tempo</button><button data-zet="stil" aria-pressed="${!!st.stil}">Geluid uit</button><button data-nieuw>Bord opnieuw beginnen</button></section>`;
    faces(el);
  }
  $("regie").onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.g){b.disabled=true;ans("regie",d.g==="ja"&&$("mgk")?$("mgk").value:d.g)}else if(d.w){b.disabled=true;ans(d.w,d.v==="auto"?"auto":+d.v)}else if(d.k)cmd({t:"tel",team:d.t,wat:d.k,n:+d.n});
    else if("stop" in d)cmd({t:"stop"});
    else if(d.zet)cmd({t:d.zet,v:!(d.zet==="tempo"?st.fast:st.stil)});
    else if("nieuw" in d){if(!d.zeker){d.zeker=1;b.textContent="Zeker? Alles op het bord vervalt";setTimeout(()=>{if(b.isConnected){delete d.zeker;b.textContent="Bord opnieuw beginnen"}},4000)}else cmd({t:"opnieuw"})}};
  veranderd.add(teken);volgBord();
}
window.BORD={el,rr,lin,blob,bol,FIG,star,pine,rocket,dial};

// ---------- vuurwerk ----------
function burst(x,y,c,r){G.fw.push({x,y,c,r,a:0,n:[...Array(r>60?64:26)].map(()=>[R()*TAU,.35+R()*.65])})}
function fire(x,c,r){const y=140+R()*250,o={x,y:H,c,up:true};G.fw.push(o);tween(650,p=>{o.y=H-(H-y)*(1-(1-p)**2)}).then(()=>{o.dead=true;burst(x,y,c,r)})}

// ---------- beeld ----------
const cv=$("cv"),X=cv.getContext("2d");let vw=0,vh=0;
const ro=VIEW==="tv"&&new ResizeObserver(()=>{const r=$("tv").getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);vw=cv.width=Math.round(r.width*d);vh=cv.height=Math.round(r.height*d)});if(ro)ro.observe($("tv"));
const cam={x:800,y:450,z:1};let night=0,lt=0;
const flakes=[...Array(110)].map(()=>({x:R(),y:R(),r:1+R()*2.6,s:.02+R()*.04,p:R()*9}));
const skaters=[...Array(6)].map((_,i)=>({p:i*1.05,c:["#ff4d5e","#ffcf3f","#8a4bdb","#1fa866","#2f8cff","#ff8fd0"][i],r:150-i%3*38,v:.35+i%2*.12}));
const glowS=document.createElement("canvas");glowS.width=glowS.height=128;{const g=glowS.getContext("2d"),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,"rgba(255,214,120,.95)");q.addColorStop(.3,"rgba(255,190,90,.4)");q.addColorStop(1,"rgba(255,170,60,0)");g.fillStyle=q;g.fillRect(0,0,128,128)}
const glow=(x,y,r)=>X.drawImage(glowS,x-r,y-r,r*2,r*2);
function die(c,x,y,s,d){c.save();c.translate(x,y);if(d.spin)c.rotate(Math.sin(performance.now()/70)*.16);c.scale(s,s);rr(c,"rgba(20,30,70,.3)",-23,-19,48,48,11);rr(c,d.gold?lin(c,-24,-24,24,24,"#fff0b0","#f0ac12"):lin(c,-24,-24,24,24,"#fff","#d5def5"),-24,-24,48,48,11);c.fillStyle=d.gold?"#3b2500":"#0b1630";c.font=(d.breed?20:32)+'px "Archivo Black",sans-serif';c.textAlign="center";c.textBaseline="middle";c.fillText(d.spin?(d.gold?3:1)+(performance.now()/60|0)%6:d.v,0,2);c.restore()}
// vaste hutjes langs de route
const hut=(x,y,k,wat)=>({y,f(){el(X,"rgba(50,70,130,.25)",x+6,y,34,7);rr(X,"#a9744a",x-27,y-30,54,30,2);X.fillStyle="#6d3f21";X.fillRect(x-27,y-54,4,26);X.fillRect(x+23,y-54,4,26);wat(x,y);for(let i=0;i<6;i++){X.fillStyle=i%2?"#fff":k;X.beginPath();X.arc(x-25+i*10,y-54,5,0,Math.PI);X.fill();X.fillRect(x-30+i*10,y-68,10,14)}rr(X,"#fff",x-32,y-74,64,8,3)}});
const HUTJES=N.flatMap((n,i)=>n.t==="winkel"?[hut(n.x,n.y-26,"#0f8f8a",(x,y)=>["bal","kies","rotje"].forEach((s,j)=>{X.save();X.translate(x-16+j*16,y-38);X.scale(.45,.45);spul(X,s);X.restore()}))]:n.t==="meeuw"?[{y:n.y-24,f(){const x=n.x,y=n.y-24,b=still?0:Math.sin(performance.now()/500+i)*2;X.fillStyle="#6d3f21";X.fillRect(x-4,y-34,8,34);rr(X,"#8d5631",x-16,y-38,32,7,3);window.GULL?.(X,x,y-52+b,1.35)}}]:n.t==="pot"?[{y:n.y-26,f(){const x=n.x,y=n.y-26,h=Math.min(30,G.pot*1.3);el(X,"rgba(50,70,130,.25)",x+4,y,22,6);X.save();X.beginPath();X.roundRect(x-18,y-40,36,40,8);X.clip();X.fillStyle="rgba(225,240,255,.85)";X.fillRect(x-18,y-40,36,40);for(let j=0;j<Math.min(26,G.pot);j++)bol(X,x-12+j%4*8,y-5-(j/4|0)*7,5);X.restore();X.strokeStyle="#fff";X.lineWidth=3;X.beginPath();X.roundRect(x-18,y-40,36,40,8);X.stroke();rr(X,"#c0392b",x-16,y-47,32,8,3)}}]:[]);
// dorpelingen, een luchtballon, sneeuwballengevecht en overvliegende meeuwen
const LUI=[...Array(9)].map((_,i)=>({a:[310,330,980,520,860,560,1230,1330,250][i],b:[1270,800,1270,700,1000,700,1330,1420,430][i],y:[146,143,149,447,410,418,410,515,432][i],v:14+i*3,p:i*77,c:["#ff4d5e","#2f8cff","#ffcf3f","#1fa866","#8a4bdb","#ff8fd0","#0f8f8a","#ff8a1f","#fff"][i]}));
function mens(x,y,c,d,l,s=.8){X.save();X.translate(x,y);X.scale(s*d,s);el(X,"rgba(40,60,120,.25)",0,0,9,3);X.strokeStyle="#28345a";X.lineWidth=4;X.lineCap="round";X.beginPath();X.moveTo(-1,-11);X.lineTo(-l,0);X.moveTo(1,-11);X.lineTo(l,0);X.stroke();rr(X,c,-6,-27,12,18,5);el(X,"#f4c7a1",1,-32,5.500);blob(X,"#28345a",[-6,-33],[0,-42,7,-33]);X.restore()}
function dorpsleven(T){
  for(const l of LUI){const w=l.b-l.a,q=(T*l.v+l.p*9)%(2*w),x=l.a+(q<w?q:2*w-q);mens(x,l.y,l.c,q<w?1:-1,Math.sin(T*7+l.p)*4)}
  // kinderen gooien sneeuwballen
  const q=(T*.55)%2,[a,b]=[[475,690],[585,700]],r=q%1;mens(...a,"#ffcf3f",1,1.5,.75);mens(...b,"#ff4d5e",-1,1.5,.75);if(r<.6){const e=r/.6,[p,o]=q<1?[a,b]:[b,a];el(X,"#fff",p[0]+(o[0]-p[0])*e,p[1]-22+(o[1]-p[1])*e-Math.sin(e*Math.PI)*30,4)}
  for(const f of G.fx)if(f.onder&&f.a>0)f.f(f,Math.min(1,f.a/f.d));
  // luchtballon
  const bx=(T*9)%2000-200,by=300+Math.sin(T*.4)*22;X.save();X.globalAlpha=.96;el(X,"rgba(50,70,130,.14)",bx+60,by+190,34,9);blob(X,"#e5344a",[bx,by+52],[bx-52,by+8,bx-44,by-34],[bx-24,by-70,bx,by-70],[bx+24,by-70,bx+44,by-34],[bx+52,by+8,bx,by+52]);blob(X,"#fff",[bx,by+52],[bx-20,by,bx-17,by-34],[bx-10,by-70,bx,by-70],[bx+10,by-70,bx+17,by-34],[bx+20,by,bx,by+52]);X.fillStyle="#0b1630";X.font='17px "Archivo Black",sans-serif';X.textAlign="center";X.fillText("2027",bx,by-18);X.strokeStyle="#6d3f21";X.lineWidth=1.500;X.beginPath();X.moveTo(bx-7,by+46);X.lineTo(bx-7,by+62);X.moveTo(bx+7,by+46);X.lineTo(bx+7,by+62);X.stroke();rr(X,"#8d5631",bx-10,by+61,20,14,3);X.restore();
}
function frame(now){
  requestAnimationFrame(frame);if(!vw)return;const dt=Math.min(50,now-lt)/1000;lt=now;const T=still?0:now/1000;
  for(let i=tw.length-1;i>=0;i--){const w=tw[i],p=clamp((now-w.t0)/w.ms,0,1);w.f(p);if(p>=1){tw.splice(i,1);w.ok()}}
  // camera volgt wie loopt
  const a=G.active||G.kijk,z=a&&!G.arrows?1.85:a?1.45:1,e=still?1:1-Math.exp(-dt*4);
  cam.z+=(z-cam.z)*e;cam.x+=((a?a.x:800)-cam.x)*e;cam.y+=((a?a.y-20:450)-cam.y)*e;
  const hw=W/2/cam.z,hh=H/2/cam.z,cx=clamp(cam.x,hw,W-hw),cy=clamp(cam.y,hh,H-hh),k=vw/W*cam.z;
  G.schok=Math.max(0,(G.schok||0)-dt*1.6);const sx=still?0:Math.sin(now/18)*G.schok*14,sy=still?0:Math.cos(now/15)*G.schok*10;
  X.setTransform(k,0,0,k,vw/2-cx*k+sx*k,vh/2-cy*k+sy*k);X.drawImage(bg,0,0,W,H);
  night+=(G.night*.8-night)*Math.min(1,dt);
  dorpsleven(T,now);
  // schaatsers
  for(const s of skaters){const q=s.p+T*s.v,x=1105+Math.cos(q)*s.r,y=612+Math.sin(q)*s.r*.29,d=-Math.sign(Math.sin(q))||1;X.save();X.translate(x,y);el(X,"rgba(40,80,140,.25)",0,0,11,4);X.scale(d,1);X.rotate(.14);X.strokeStyle="#28345a";X.lineWidth=4;X.lineCap="round";const l=Math.sin(T*5+s.p)*6;X.beginPath();X.moveTo(0,-13);X.lineTo(-l-3,-1);X.moveTo(0,-13);X.lineTo(l,-1);X.stroke();rr(X,s.c,-6,-29,12,18,5);el(X,"#f4c7a1",1,-34,6);blob(X,s.c,[-6,-35],[0,-45,7,-35]);X.restore()}
  // molenwieken
  X.save();X.translate(MILL[0],MILL[1]-100);X.rotate(T*.7+.4);for(let i=0;i<4;i++){X.rotate(Math.PI/2);X.fillStyle="#5b3a22";X.fillRect(-2,0,4,64);X.fillStyle="#fff7ea";X.fillRect(2,14,13,48);X.strokeStyle="#c9a678";X.lineWidth=1.200;X.beginPath();for(let j=1;j<5;j++){X.moveTo(2,14+j*9.6);X.lineTo(15,14+j*9.6)}X.stroke()}el(X,"#5b3a22",0,0,6);X.restore();
  // torenklok loopt naar twaalf
  const kx=TOWER[0],ky=TOWER[1]-120,m=G.ph==="eind"?0:-Math.max(5,(1-G.night)*100)*Math.PI/30/1;el(X,"#ffcf3f",kx,ky,23);el(X,"#fffdf4",kx,ky,19);X.strokeStyle="#0b1630";X.lineCap="round";for(let i=0;i<12;i++){const q=i*TAU/12;X.lineWidth=i%3?1.200:2.400;X.beginPath();X.moveTo(kx+Math.sin(q)*14,ky-Math.cos(q)*14);X.lineTo(kx+Math.sin(q)*17,ky-Math.cos(q)*17);X.stroke()}
  for(const [q,l,w] of [[m/12,9,3.4],[m,14,2.4]]){X.lineWidth=w;X.beginPath();X.moveTo(kx,ky);X.lineTo(kx+Math.sin(q)*l,ky-Math.cos(q)*l);X.stroke()}
  // rook
  for(const [x,y] of smoke)for(let i=0;i<4;i++){const q=(T*.22+i/4+x)%1;el(X,`rgba(255,255,255,${.5*(1-q)})`,x+Math.sin(q*5+x)*7+q*12,y-q*44,4+q*11)}
  // nacht en licht
  if(night>.01){X.fillStyle=`rgba(10,18,66,${night})`;X.fillRect(0,0,W,H);X.globalCompositeOperation="lighter";X.globalAlpha=Math.min(1,night*1.3);for(const [x,y,r] of lamps)glow(x,y,r*1.5);glow(kx,ky,60);X.globalAlpha=1;X.globalCompositeOperation="source-over";
  }
  // lampjes in de grote kerstboom
  const LC=["#ff4d5e","#ffcf3f","#4cc9ff","#ff8fd0"];for(let i=0;i<22;i++){const f=i/22,w=46*(1-f)+4,x=XT[0]+Math.sin(i*2.4)*w*.8,y=XT[1]-24-f*92;X.globalAlpha=.55+.45*Math.sin(T*3+i*1.7);el(X,LC[i%4],x,y,3.6)}X.globalAlpha=1;star(X,XT[0],XT[1]-122,13,"#ffcf3f");
  // velden, zakken oliebollen en rotjes
  N.forEach((n,i)=>{if(n.x<cx-hw-40||n.x>cx+hw+40||n.y<cy-hh-40||n.y>cy+hh+40||G.stalls.includes(i))return;let h=G.hup[i]||0;if(h>0)G.hup[i]=h=Math.max(0,h-dt*2.6);const z=60*(1+Math.sin(h*Math.PI)*.3);X.drawImage(sprite(veld(i)),n.x-z/2,n.y-z*.478,z,z);
    if(G.los[i]){const y=n.y-20-Math.abs(Math.sin(T*2.5+i))*7;blob(X,"#8d5631",[n.x-13,y+14],[n.x-17,y-4,n.x-6,y-8],[n.x+6,y-8],[n.x+17,y-4,n.x+13,y+14]);bol(X,n.x-5,y-9,6);bol(X,n.x+5,y-9,6);bol(X,n.x,y-14,6)}
    if(G.vallen[i]){X.save();X.translate(n.x+17,n.y-17);X.scale(.85,.85);spul(X,"rotje");X.restore()}
    if(n.t==="pot"){X.font='17px "Archivo Black",sans-serif';X.textAlign="center";X.lineWidth=5;X.strokeStyle="#fff";X.lineJoin="round";X.fillStyle="#7a3d12";X.strokeText(G.pot,n.x+26,n.y-15);X.fillText(G.pot,n.x+26,n.y-15)}});
  // afgesloten stukken
  if(G.cur)for(const n of N)for(const e of n.to)if(dicht(e)){const m=N[e.n],x=(n.x+m.x)/2,y=(n.y+m.y)/2;for(let i=0;i<5;i++){X.fillStyle=i%2?"#fff":"#e5344a";X.fillRect(x-35+i*14,y-24,14,14)}X.fillStyle="#6d3f21";X.fillRect(x-31,y-10,5,18);X.fillRect(x+26,y-10,5,18)}
  // kramen
  for(const s of G.stalls){const n=N[s];X.globalCompositeOperation="lighter";X.globalAlpha=.5+.3*Math.sin(T*3);glow(n.x,n.y,64);X.globalAlpha=1;X.globalCompositeOperation="source-over";field(X,n.x,n.y,"kraam",28)}
  // pijlen bij een splitsing
  if(G.arrows&&a)for(const q of G.arrows){const n=N[q],r=Math.atan2(n.y-N[a.at].y,n.x-N[a.at].x),o=Math.sin(T*6)*6;X.save();X.translate(n.x,n.y);X.rotate(r);X.translate(o,0);const s=[[-24,-12],[4,-12],[4,-27],[33,0],[4,27],[4,12],[-24,12]];X.lineJoin="round";X.strokeStyle="#fff";X.lineWidth=9;blob(X,"#e5344a",...s);X.stroke();blob(X,"#e5344a",...s);X.restore()}
  // figuren en kraamhuisjes op diepte
  const L=[...HUTJES,...G.stalls.map(s=>({y:N[s].y-24,f(){const n=N[s],x=n.x,y=n.y-24;el(X,"rgba(50,70,130,.25)",x+6,y,34,7);rr(X,"#8d5631",x-28,y-26,56,26,2);X.fillStyle="#6d3f21";X.fillRect(x-28,y-26,4,-30);X.fillRect(x+24,y-26,4,-30);for(let i=0;i<4;i++)rocket(X,x-17+i*11.500,y-30,.62);for(let i=0;i<6;i++){X.fillStyle=i%2?"#fff":"#e5344a";X.beginPath();X.moveTo(x-28+i*9.300,y-70);X.lineTo(x-18.700+i*9.300,y-70);X.lineTo(x-22.500+i*11.300+(i-2.500)*.5,y-50);X.lineTo(x-34+i*11.300,y-50);X.fill()}rr(X,"#fff",x-31,y-75,62,7,3)}}))];
  for(const t of G.teams)L.push({y:t.y+(t===a?2:0),f(){const b=t===a?0:Math.abs(Math.sin(T*2.2+t.name.length))*2,s=.84;el(X,"rgba(40,30,60,.3)",t.x,t.y,Math.max(5,19-t.h*.07),Math.max(2,7-t.h*.02));if(t.slee){X.save();X.translate(t.x,t.y-t.h+2);X.scale(1.9,1.5);spul(X,"slee");X.restore()}X.save();X.translate(t.x,t.y-t.h-b-(t.slee?10:0));X.scale(s*(2-t.sq),s*t.sq);FIG[t.fig](X,((T*.7+t.name.length)%4)<.09);X.restore()}});
  L.sort((p,q)=>p.y-q.y).forEach(o=>o.f());
  if(G.dice&&G.active)die(X,a.x,a.y-a.h-(G.dice.small?86:102),G.dice.small?.6:1,G.dice);
  // losse animaties: Kerstman, meeuwen, sneeuwballen, munten
  for(const f of G.fx){f.a+=dt*(G.fast?2:1);if(f.a>0&&!f.onder)f.f(f,Math.min(1,f.a/f.d))}G.fx=G.fx.filter(f=>f.a<f.d);
  // tekstballonnen
  for(const b of G.bel){b.a+=dt;const q=Math.min(1,b.a*6),y=b.t.y-b.t.h-88-(b.t===G.active&&G.dice?48:0);X.save();X.translate(b.t.x+34,y);X.scale(q,q);X.font='19px "Archivo Black",sans-serif';const w=X.measureText(b.txt).width+24;blob(X,"#fff",[-14,8],[8,8],[-20,28]);rr(X,"#fff",-16,-18,w,34,14);X.fillStyle="#0b1630";X.textAlign="left";X.textBaseline="middle";X.fillText(b.txt,-4,0);X.restore()}G.bel=G.bel.filter(b=>b.a<1.9);X.textBaseline="alphabetic";
  // zwevende punten
  X.textAlign="center";X.lineJoin="round";for(const f of G.float){f.a+=dt/(G.fast?.9:1.5);X.globalAlpha=clamp(2-f.a*2,0,1);X.font='30px "Archivo Black",sans-serif';X.lineWidth=8;X.strokeStyle="#fff";X.fillStyle=f.c;const y=f.t.y-(f.t===G.active?120:80)-f.a*40;X.strokeText(f.txt,f.t.x,y);X.fillText(f.txt,f.t.x,y)}X.globalAlpha=1;G.float=G.float.filter(f=>f.a<1);
  // vuurwerk
  for(const f of G.fw){if(f.up){glow(f.x,f.y,30);rocket(X,f.x,f.y,1.200);continue}f.a+=dt/1.7;const q=1-(1-Math.min(1,f.a))**3;if(f.r>60){X.globalCompositeOperation='lighter';X.globalAlpha=clamp(.9-f.a*1.4,0,1);glow(f.x,f.y,f.r*1.5);X.globalCompositeOperation='source-over'}X.globalAlpha=clamp(1.5-f.a*1.5,0,1);f.n.forEach(([r,v],i)=>{const x=f.x+Math.cos(r)*f.r*q*v,y=f.y+Math.sin(r)*f.r*q*v+f.a*f.a*38;X.strokeStyle=i%4?f.c:"#fff";X.lineWidth=f.r>60?7:3;X.lineCap="round";X.beginPath();X.moveTo(x-Math.cos(r)*f.r*.13*(1-q),y-Math.sin(r)*f.r*.13*(1-q));X.lineTo(x,y);X.stroke()})}X.globalAlpha=1;G.fw=G.fw.filter(f=>!f.dead&&(f.up||f.a<1));
  // sneeuw
  X.setTransform(vw/W,0,0,vw/W,0,0);X.fillStyle="#fff";X.globalAlpha=.85;for(const f of flakes){if(!still){f.y+=f.s*dt*(G.storm?14:2);f.x+=G.storm?dt*.9:Math.sin(T+f.p)*dt*.012;if(f.x>1.02)f.x=-.02;if(f.y>1){f.y=-.02;f.x=R()}}X.beginPath();X.arc(f.x*W,f.y*H,f.r*1.300,0,TAU);X.fill()}X.globalAlpha=1;
}
if(VIEW==="tv")tv();else if(VIEW==="tel")tel();else regie();
}
