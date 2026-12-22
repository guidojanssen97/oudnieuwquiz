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
 ["A","B",[[740,755],[980,772],[1230,738],[1410,690],[1478,560],[1455,430]]],
 ["B","T",[[1455,430],[1430,290],[1290,205],[1080,215],[870,200]]],
 ["T","L",[[870,200],[640,178],[400,172],[205,245],[140,440]]],
 ["L","S",[[140,440],[112,580],[170,715]]],
 ["A","M",[[740,755],[795,650],[765,540],[785,450]]],
 ["B","M",[[1455,430],[1270,468],[1030,430],[785,450]]],
 ["M","L",[[785,450],[560,482],[340,452],[140,440]]],
 ["M","T",[[785,450],[868,330],[870,200]]]];
const LABEL={"A>B":"Rechtdoor, langs het meer","A>M":"De brug over, naar het plein","B>T":"Omhoog, langs de grachtenpanden","B>M":"Linksaf, langs de molen","M>L":"Linksaf, langs de klokkentoren","M>T":"Omhoog, naar de panden"};
const N=[],key={},curves=[];
function spline(p){const o=[];for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],d=p[i+2]||c;for(let k=0;k<30;k++){const t=k/30,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}o.push(p[p.length-1]);return o}
const node=(x,y,k)=>{if(k&&key[k]!=null)return key[k];N.push({x,y,to:[],t:"ol",k});if(k)key[k]=N.length-1;return N.length-1};
for(const [a,b,p] of SEG){
  const c=spline(p);curves.push(c);let L=0;const d=[0];for(let i=1;i<c.length;i++)d.push(L+=Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1]));
  const n=Math.round(L/77);let prev=node(...p[0],a);
  for(let i=1;i<=n;i++){let q;if(i===n)q=node(...p[p.length-1],b);else{const w=L*i/n,j=d.findIndex(v=>v>=w);q=node(...c[j])}
    N[prev].to.push({n:q,l:LABEL[a+">"+b],d:i===1});prev=q}
}
const CYC=["ol","vraag","geluk","ol","kater","ol","duel","vraag","ol","geluk"];
let ci=0;N.forEach((n,i)=>{n.t=n.k==="S"?"start":n.k?"ol":CYC[ci++%CYC.length]});
const plain=N.map((n,i)=>i).filter(i=>!N[i].k);
const TYPES={
 ol:{c:"#2f8cff",n:"Oliebollenveld",d:"Je krijgt 3 oliebollen."},
 kater:{c:"#e5344a",n:"Katerveld",d:"Je verliest 3 oliebollen."},
 vraag:{c:"#8a4bdb",n:"Vraagveld",d:"Een quizvraag voor jouw team alleen, goed is 5 oliebollen."},
 duel:{c:"#ff8a1f",n:"Duelveld",d:"Daag een ander team uit in een minigame om 5 oliebollen."},
 geluk:{c:"#1fa866",n:"Pakjesveld",d:"Verrassing: van plek ruilen, extra oliebollen of nog eens gooien."},
 kraam:{c:"#ffcf3f",n:"Vuurpijlkraam",d:"Kom je erlangs, dan koop je voor 10 oliebollen een vuurpijl. Daarna verhuist de kraam."},
 start:{c:"#ffffff",n:"Start"}};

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
  for(const p of curves)strokeC(c,p.map(q=>[q[0],q[1]+9]),70,"#9a6a3c");
  for(const p of curves)strokeC(c,p,70,"#fffdf7");
  for(const p of curves)strokeC(c,p,59,"#f6d9a4");
  c.save();for(const p of curves)for(let i=0;i<p.length;i+=2)el(c,"rgba(190,140,80,.28)",p[i][0]+(sr()-.5)*46,p[i][1]+(sr()-.5)*42,2+sr()*4,1.5+sr()*2);c.restore();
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
  const T=[[60,330],[40,420],[52,240],[110,180],[190,130],[60,130],[250,95],[30,520],[45,750],[60,820],[1545,300],[1500,220],[1560,410],[1420,170],[1500,120],[1350,110],[1570,200],[1540,730],[1500,790],[1575,790],[1560,500],[1350,380],[1310,330],[1075,340],[905,325],[930,400],[720,330],[560,300],[280,300],[330,320],[760,285],[250,555],[320,540],[440,548],[640,545],[560,556],[300,690],[380,685],[620,690],[470,682],[680,672],[880,540],[930,515],[1330,530],[1380,560],[870,700],[1190,705],[1300,690],[1100,708],[180,840],[420,838],[900,845],[1150,842],[1330,815]].sort((a,b)=>a[1]-b[1]);
  for(const [a,b] of T)pine(c,a,b,.75+sr()*.45);
  // lantaarns
  for(const [a,b] of [[240,690],[610,530],[900,560],[1010,520],[1200,520],[1330,650],[960,300],[400,250],[1400,480]]){c.strokeStyle="#28345a";c.lineWidth=4;c.beginPath();c.moveTo(a,b);c.lineTo(a,b-40);c.stroke();rr(c,"#ffe49a",a-6,b-54,12,15,3);blob(c,"#28345a",[a-9,b-53],[a,b-62],[a+9,b-53]);lamps.push([a,b-46,46])}
  N.forEach((n,i)=>field(c,n.x,n.y,n.t));
}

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
const FIGS=[["pip","Pinguïns","#4cc9ff"],["sne","Sneeuwpoppen","#ff6b78"],["kur","Kurken","#ffcf3f"],["den","Dennetjes","#4fe08f"],["ren","Rendieren","#ff9f1c"],["bal","Kerstballen","#c792ff"]];
const face=(f,px=150)=>`<canvas data-f="${f}" width="${px}" height="${px}"></canvas>`;
function faces(root){root.querySelectorAll("canvas[data-f]").forEach(e=>{const c=e.getContext("2d"),k=e.width/92;c.setTransform(k,0,0,k,46*k,84*k);c.clearRect(-60,-90,120,120);FIG[e.dataset.f]?.(c,false)})}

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
const PRICE=10,LOON=[10,8,6,4,3,2];

// ---------- gedeelde gegevens ----------
const db=QDB.db(""),B=p=>db.doc("bord/"+p);
let S={},setup={},players={},scores={},manual={},rteams={},st=null,prompt=null;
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

// ---------- tv: het spel ----------
let G={teams:[],stalls:[],night:0,ph:"",active:null,dice:null,arrows:null,fw:[],float:[],fast:false},chk=null;
const D=ms=>ms/(G.fast?2:1),wait=ms=>new Promise(ok=>setTimeout(ok,D(ms)));
const tw=[],tween=(ms,f)=>new Promise(ok=>tw.push({t0:performance.now(),ms:D(ms),f,ok}));
const T_=id=>G.teams.find(t=>t.id===id);
function slot(t){const m=G.teams.filter(o=>o.at===t.at),i=m.indexOf(t),r=i/3|0,n=Math.min(3,m.length-r*3);return [N[t.at].x+(i%3-(n-1)/2)*(m.length>1?27:0),N[t.at].y+6+(m.length>3?(r?14:-14):0)+(n>2&&i%2?6:0)]}
function place(now){for(const t of G.teams){const [x,y]=slot(t);if(now){t.x=x;t.y=y}else if(Math.abs(t.x-x)>1||Math.abs(t.y-y)>1){const a=t.x,b=t.y;tween(250,p=>{t.x=a+(x-a)*p;t.y=b+(y-b)*p})}}}
const kaal=t=>({id:t.id,fig:t.fig,name:t.name,c:t.c,members:t.members,at:t.at,ol:t.ol,vp:t.vp,gold:t.gold});
function bewaar(){chk={teams:G.teams.map(kaal),stalls:[...G.stalls],done:G.done,cur:G.cur,qi:G.qi,fast:G.fast,beurt:G.beurt};return B("game/state").set(chk).catch(()=>{})}
const stand=()=>Object.fromEntries(G.teams.map(t=>[t.id,[t.ol,t.vp]]));

// vraagt iets aan teams (of aan de regie) en wacht op het eerste antwoord per team
let open=null,teller=0;
function stel(p){prompt={...p,r:S.r,id:Date.now().toString(36)+(teller++),st:stand()};B("game/prompt").set(prompt).catch(()=>{});return prompt.id}
const kijk=(txt,sub="",team=null)=>stel({kind:"kijk",txt,sub,team});
function vraag(p,wie,auto,opAntw){
  const id=stel({...p,teams:wie});
  return new Promise(ok=>{
    const got={};open={id,neem(w,v){if(!wie.includes(w)||w in got)return;got[w]=v==="auto"?auto(w):v;opAntw?.(w,got[w]);
      if(Object.keys(got).length===wie.length){open=null;ok(got)}}};
    // een team zonder telefoon speelt vanzelf
    const o=open;for(const w of wie)if(w!=="regie"&&!leden(T_(w)).length)setTimeout(()=>o.neem(w,"auto"),D(1500));
  });
}
const een=async(t,p,auto)=>(await vraag({...p,team:t.id},[t.id],auto))[t.id];

// overlay
function hud(){
  $("turn").innerHTML=G.beurt?`Beurt <b>${G.beurt}</b>`:"Het spelbord";
  const h=$("hud"),sig=G.teams.map(t=>t.id+t.name).join();
  if(h.dataset.sig!==sig){h.dataset.sig=sig;h.style.setProperty("--n",G.teams.length);h.classList.toggle("veel",G.teams.length>4);h.innerHTML=G.teams.map(t=>`<div class="tm" id="h-${t.id}">${face(t.fig)}<div><span class="nm" style="color:${t.c}">${esc(t.name)}</span><span class="sc"></span></div><i class="gd" hidden>+</i></div>`).join("");faces(h)}
  for(const t of G.teams){const e=$("h-"+t.id);e.classList.toggle("on",G.active===t);e.querySelector(".sc").innerHTML=`<span>${OB}${t.ol}</span><span>${VP}${t.vp}</span>`;e.querySelector(".gd").hidden=!t.gold}
}
function say(a,b){const s=$("say");s.hidden=!a;if(a)s.innerHTML=esc(a)+(b?`<small>${esc(b)}</small>`:"")}
function card(h){const c=$("card");c.hidden=!h;c.innerHTML=h||"";if(h)faces(c)}
function gain(t,n){const o=t.ol;t.ol=Math.max(0,t.ol+n);const d=t.ol-o;if(d)G.float.push({t,txt:(d>0?"+":"−")+Math.abs(d),c:d<0?"#e5344a":"#0b1630",a:0});hud()}

// teams: tot zes spelers ieder een eigen figuur, anders vaste teams, eerlijk verdeeld op de stand
function maakTeams(n){
  const ps=QUIZ.playerList(players);if(!ps.length)return [];
  n=clamp(n||(ps.length<=6?ps.length:clamp(Math.ceil(ps.length/3),4,6)),1,Math.min(6,ps.length));
  const tot=QUIZ.totalsMap(QUIZ.standings(players,setup,scores,manual,rteams)),g=Array.from({length:n},()=>[]),som=Array(n).fill(0);
  for(const p of [...ps].sort(()=>R()-.5).sort((a,b)=>(tot[b.id]||0)-(tot[a.id]||0))){const k=Math.min(...g.map(x=>x.length)),i=g.map((x,i)=>i).filter(i=>g[i].length===k).sort((a,b)=>som[a]-som[b])[0];g[i].push(p.id);som[i]+=tot[p.id]||0}
  return g.map((m,i)=>nieuw(i,m,ps.length===n));
}
function nieuw(i,m,solo){const f=FIGS[i];return {id:f[0],fig:f[0],c:f[2],name:solo?players[m[0]].name:f[1],members:m,at:key.S,ol:5,vp:0,gold:false}}
function laatkomers(){
  const inT=new Set(G.teams.flatMap(t=>t.members)),solo=G.teams.every(t=>t.members.length===1);
  for(const p of QUIZ.playerList(players)){if(inT.has(p.id))continue;
    if(solo&&G.teams.length<6){const i=FIGS.findIndex(f=>!T_(f[0]));G.teams.push({...nieuw(i,[p.id],true),x:0,y:0,h:0,sq:1})}
    else{const t=[...G.teams].sort((a,b)=>leden(a).length-leden(b).length)[0];t.members.push(p.id);if(t.name!==FIGS.find(f=>f[0]===t.fig)[1])t.name=FIGS.find(f=>f[0]===t.fig)[1]}}
}
// wat levert de zojuist gespeelde ronde op? gemiddelde per bordteam, gelijk is gelijk
function loon(){
  const per=Object.fromEntries(QUIZ.standings(players,setup,scores,manual,rteams).map(p=>[p.id,(p.parts.find(([id])=>id===S.r)||[,0])[1]]));
  const r=G.teams.map(t=>{const l=leden(t);return {t,g:l.length?l.reduce((s,m)=>s+(per[m]||0),0)/l.length:0}}).sort((a,b)=>b.g-a.g);
  const vlak=r.every(x=>x.g===r[0].g);
  return r.map(x=>{const pl=r.findIndex(y=>y.g===x.g);return {...x,ol:vlak?5:LOON[pl],gold:!vlak&&pl<Math.ceil(r.length/2)}});
}
const num=v=>v.toLocaleString("nl-NL",{maximumFractionDigits:1});
const loonKaart=()=>card(`<h2>Dit levert ${esc(QUIZ.ROUNDS[S.r]?.name||"de ronde")} op</h2><div class="rk gelijk ${G.teams.length>4?"veel":""}">${loon().map(x=>`<div>${face(x.t.fig)}<span>${esc(x.t.name)}</span><small>${leden(x.t).length>1?"gemiddeld ":""}${num(x.g)} ${x.g===1?"punt":"punten"}</small>${x.gold?`<small class="goud">gouden dobbelsteen</small>`:""}<b>+${x.ol} ${OB}</b></div>`).join("")}</div>`);

// "Anna gooit", maar "de Pinguïns gooien"
const ww=(t,een,meer)=>`${t.name} ${FIGS.some(f=>f[1]===t.name)?meer:een}`;

// lopen
async function hop(t,to){const a=[t.x,t.y],b=[N[to].x,N[to].y+6];await tween(300,p=>{t.x=a[0]+(b[0]-a[0])*p;t.y=a[1]+(b[1]-a[1])*p;t.h=Math.sin(p*Math.PI)*34;t.sq=p>.85?.88:1.06});t.h=0;t.sq=1;t.at=to}
async function kraam(t){
  if(t.ol<PRICE){say("De vuurpijlkraam!",`Een vuurpijl kost ${PRICE} oliebollen. ${ww(t,"komt","komen")} er nog ${PRICE-t.ol} tekort.`);await wait(1900);say();return}
  say("De vuurpijlkraam!",`${t.name}: een vuurpijl voor ${PRICE} oliebollen?`);
  const v=await een(t,{kind:"kies",q:"Vuurpijl kopen?",sub:`Dat kost ${PRICE} oliebollen. De meeste vuurpijlen winnen om middernacht.`,opts:["Kopen","Doorlopen"]},()=>0);
  if(+v===0){gain(t,-PRICE);t.vp++;hud();burst(N[t.at].x,N[t.at].y-90,t.c,46);kijk("Vuurpijl gekocht!","",t.id);say(`Een vuurpijl voor ${t.name}!`,"De kraam verhuist naar een andere plek.");await wait(1800);
    const i=G.stalls.indexOf(t.at),bezet=[...G.stalls,...G.teams.map(o=>o.at)];G.stalls[i]=pick(plain.filter(n=>!bezet.includes(n)&&Math.hypot(N[n].x-N[t.at].x,N[n].y-N[t.at].y)>420))}
  say();
}
async function loop(t,n){
  for(;n>0;n--){
    G.dice={v:n,small:true};const o=N[t.at].to;let w=o[0];
    if(o.length>1){G.arrows=o.map(e=>e.n);say("Welke kant op?",`${ww(t,"kiest","kiezen")} op de telefoon.`);
      w=o[+await een(t,{kind:"kies",q:"Welke kant op?",sub:`Nog ${n} ${n===1?"stap":"stappen"}.`,opts:o.map(e=>e.l)},()=>R()*o.length|0)]||o[0];G.arrows=null;say();kijk("Daar gaan we","Kijk naar de tv.",t.id)}
    await hop(t,w.n);if(G.stalls.includes(t.at)){G.dice=null;await kraam(t)}
  }
  G.dice=null;
}
async function gooi(t){
  const [a,b]=t.gold?[3,8]:[1,6];G.dice={spin:true,gold:t.gold};say(`${ww(t,"is","zijn")} aan de beurt`,"Gooien doe je op je telefoon.");
  await een(t,{kind:"gooi",q:"Jullie zijn aan de beurt",sub:t.gold?"Gouden dobbelsteen: 3 tot en met 8.":"Gewone dobbelsteen: 1 tot en met 6.",opts:["Gooien"]},()=>0);
  const v=a+(R()*(b-a+1)|0);G.dice={v,gold:t.gold};say();kijk(`${ww(t,"gooit","gooien")} ${v}`,"Kijk naar de tv.",t.id);await wait(850);return v;
}
async function vraagveld(t){
  const [q,o,g]=Q[G.qi++%Q.length],teken=(k)=>card(`<p class="k">Vraag voor ${esc(t.name)}</p><h2>${esc(q)}</h2><div class="opts">${o.map((x,i)=>`<div class="opt ${k!=null?(i===g?"good":"bad"):""}"><span>${esc(x)}</span>${k===i?face(t.fig):""}</div>`).join("")}</div>`);
  teken();const v=+await een(t,{kind:"kies",q,opts:o,goed:g},()=>R()*4|0);kijk("Antwoord binnen","Kijk naar de tv.",t.id);await wait(600);teken(v);await wait(2400);card();
  if(v===g)gain(t,5);say(v===g?"Goed!":"Helaas, fout",v===g?`5 oliebollen voor ${t.name}.`:"Geen oliebollen deze keer.");
}
// Klokslag twaalf: elke telefoon meet zelf, dus vertraging op het netwerk maakt niet uit
const dial=id=>`<svg viewBox="-60 -60 120 120"><circle r="56" fill="#fff7ea" stroke="#ffcf3f" stroke-width="6"/>${[...Array(12)].map((_,i)=>`<path d="M0-49V${i%3?-44:-39}" stroke="#0b1630" stroke-width="${i?3:6}" transform="rotate(${i*30})"/>`).join("")}<text y="-22" text-anchor="middle" font-family="Archivo Black" font-size="15" fill="#e5344a">12</text><path data-h="${id}" d="M0 8V-46" stroke="#e5344a" stroke-width="5" stroke-linecap="round"/><circle r="6" fill="#0b1630"/></svg>`;
const fout=a=>Math.min(a,360-a),foutTxt=a=>fout(a)<1?"Precies!":Math.round(fout(a))+"° ernaast";
let clocks=null;
async function duel(t){
  const o=G.teams.filter(x=>x!==t);if(!o.length){gain(t,3);return}
  say("Duel!",`${ww(t,"kiest","kiezen")} een tegenstander.`);
  const v=o[+await een(t,{kind:"kies",q:"Wie daag je uit?",sub:"Inzet: 5 oliebollen.",opts:o.map(x=>`${x.name} (${x.ol} oliebollen)`)},()=>R()*o.length|0)]||o[0],d=[t,v];
  say();clocks={t0:performance.now(),st:{}};
  card(`<p class="k">Duel: ${esc(t.name)} tegen ${esc(v.name)}</p><h2>Klokslag twaalf</h2><p>Stop de wijzer op je telefoon precies op twaalf uur.</p><div class="cls" style="--n:2">${d.map(x=>`<div class="cl">${dial(x.id)}<span style="color:${x.c}">${esc(x.name)}</span><br><span id="e-${x.id}">&nbsp;</span></div>`).join("")}</div>`);
  const a=await vraag({kind:"klok",q:"Klokslag twaalf",sub:"Tik als de wijzer op twaalf staat. De eerste tik van je team telt."},d.map(x=>x.id),()=>(((R()+R()+R()-1.5)*42)+360)%360,(w,g)=>{clocks.st[w]=+g;$("e-"+w).textContent=foutTxt(+g)});
  kijk("Het duel is klaar","Kijk naar de tv.");await wait(2200);clocks=null;card();
  const gelijk=Math.abs(fout(+a[t.id])-fout(+a[v.id]))<.05,[w,l]=fout(+a[t.id])<=fout(+a[v.id])?[t,v]:[v,t],n=Math.min(5,l.ol);
  if(gelijk)say("Gelijkspel","Iedereen houdt zijn oliebollen.");else{gain(l,-n);gain(w,n);say(`${ww(w,"wint","winnen")} het duel`,`${n} oliebollen van ${l.name}.`)}
}
async function land(t){
  const y=N[t.at].t,o=G.teams.filter(x=>x!==t);
  if(y==="ol"||y==="start"){gain(t,3);say("Oliebollenveld",`3 oliebollen voor ${t.name}.`)}
  if(y==="kater"){gain(t,-3);say("Katerveld",`${ww(t,"raakt","raken")} 3 oliebollen kwijt.`)}
  if(y==="vraag"){say("Vraagveld",`Alleen voor ${t.name}`);await wait(1200);say();await vraagveld(t)}
  if(y==="duel")await duel(t);
  if(y==="geluk"){
    say("Pakjesveld","Wat zit erin?");await wait(1300);const k=o.length?R()*4|0:0;
    if(k===0){gain(t,7);say("Een volle schaal!",`7 oliebollen voor ${t.name}.`)}
    if(k===1){for(const x of o){const n=Math.min(2,x.ol);gain(x,-n);t.ol+=n}hud();say("Trakteren!",`Elk ander team geeft 2 oliebollen aan ${t.name}.`)}
    if(k===2){const v=pick(o);say("Windvlaag!",`${t.name} en ${v.name} ruilen van plek.`);await wait(900);const a=[t.x,t.y],b=[v.x,v.y];await tween(1100,p=>{const e=p*p*(3-2*p);t.x=a[0]+(b[0]-a[0])*e;t.y=a[1]+(b[1]-a[1])*e;v.x=b[0]+(a[0]-b[0])*e;v.y=b[1]+(a[1]-b[1])*e;t.h=v.h=Math.sin(p*Math.PI)*120});t.h=v.h=0;[t.at,v.at]=[v.at,t.at]}
    if(k===3){say("Nog een keer gooien!");await wait(1100);await loop(t,await gooi(t));gain(t,3);say("Extra worp",`En nog 3 oliebollen voor ${t.name}.`)}
  }
  await wait(1700);say();
}
const actief=()=>QUIZ.active(setup),isLaatste=()=>actief().at(-1)===S.r;
function nacht(){G.night=clamp(Object.keys(G.done).length/Math.max(1,actief().length),0,.95)}
async function beurt(){
  if(!G.cur||G.cur.r!==S.r){
    G.ph="loon";for(const t of G.teams)t.gold=false;hud();loonKaart();veranderd.add(loonKaart);
    await vraag({kind:"gate",txt:"De opbrengst van de ronde staat op de tv",knop:"Laat de teams lopen"},["regie"],()=>0);
    veranderd.delete(loonKaart);const l=loon();card();l.forEach(x=>{x.t.gold=x.gold;gain(x.t,x.ol)});
    G.beurt++;const k=G.beurt%G.teams.length;G.cur={r:S.r,ord:G.teams.map((_,i)=>G.teams[(i+k)%G.teams.length].id),i:0};hud();
    kijk("Kijk naar de tv","De oliebollen zijn verdeeld.");await wait(1500);
  }
  G.ph="lopen";
  while(G.cur.i<G.cur.ord.length){
    bewaar();const t=T_(G.cur.ord[G.cur.i]);if(t){G.active=t;hud();await wait(500);await loop(t,await gooi(t));await land(t);G.active=null;hud();place()}
    G.cur={...G.cur,i:G.cur.i+1};
  }
  G.done={...G.done,[S.r]:1};G.cur=null;bewaar();
}
async function finale(){
  const n=G.night;G.active=null;G.ph="eind";G.night=1;hud();card();say("Middernacht!","Elk team steekt zijn vuurpijlen af.");kijk("Middernacht!","Kijk naar de tv.");await wait(2200);
  const r=[...G.teams].sort((a,b)=>a.vp-b.vp||a.ol-b.ol);
  for(const t of r){say(t.name,t.vp?`${t.vp} ${t.vp===1?"vuurpijl":"vuurpijlen"}`:"Geen vuurpijl, wel een sterretje");for(let i=0;i<Math.max(1,t.vp);i++){fire(250+R()*1100,t.c,t.vp?190:28);await wait(t.vp>6?380:750)}await wait(700)}
  say();r.reverse();const w=r.filter(t=>t.vp===r[0].vp&&t.ol===r[0].ol);for(let i=0;i<8;i++){fire(200+R()*1200,w[i%w.length].c,200);await wait(230)}await wait(1200);
  card(`<h2>${w.length>1?"Gedeelde winst: ":"Winnaar van het bord: "}${w.map(t=>esc(t.name)).join(" en ")}</h2><div class="rk ${r.length>4?"veel":""}">${r.map(t=>`<div>${face(t.fig)}<span>${esc(t.name)}${t.members.length>1?` <small>${esc(namen(t))}</small>`:""}</span><b>${VP}${t.vp}</b><b>${OB}${t.ol}</b></div>`).join("")}</div>`);
}
// opdrachten van de regie: correcties, tempo, nieuwe teams
let laatsteCmd="";
function opdracht(c){
  if(!c||c.id===laatsteCmd)return;laatsteCmd=c.id;B("game/cmd").delete().catch(()=>{});
  if(c.t==="tel"){const t=T_(c.team),k=c.wat==="vp"?"vp":"ol";if(!t)return;t[k]=Math.max(0,t[k]+c.n);if(chk){const u=chk.teams.find(x=>x.id===c.team);if(u)u[k]=Math.max(0,u[k]+c.n);chk={...chk};B("game/state").set(chk).catch(()=>{})}hud();if(prompt){prompt={...prompt,st:stand()};B("game/prompt").set(prompt).catch(()=>{})}}
  if(c.t==="tempo"){G.fast=!!c.v;if(chk){chk={...chk,fast:G.fast};B("game/state").set(chk).catch(()=>{})}}
  if(c.t==="teams"){G.teams=maakTeams(c.n);G.stalls=[plain[3],plain[16],plain[33]];G.done={};G.cur=null;G.beurt=0;bewaar().then(()=>location.reload())}
}
async function tv(){
  document.body.className="tv";paintBg();document.fonts?.load('20px "Archivo Black"').then(()=>{smoke.length=0;paintBg()}).catch(()=>{});
  requestAnimationFrame(frame);volgAlles();await QDB.ready();
  // maar één scherm mag het spel leiden
  let mij=null;try{mij=sessionStorage.getItem("bord-tv");if(!mij)sessionStorage.setItem("bord-tv",mij=R().toString(36).slice(2))}catch{mij=R().toString(36).slice(2)}
  let h=null,gezien=0;B("game/host").onSnapshot(s=>{h=s.exists?s.data():null;gezien=performance.now()});
  await new Promise(ok=>setTimeout(ok,50));
  while(h&&h.id!==mij&&performance.now()-gezien<6000){say("Het bord draait al op een ander scherm","Sluit dat scherm, dan gaat het hier verder.");await new Promise(ok=>setTimeout(ok,700))}
  say();const klop=()=>B("game/host").set({id:mij,n:Date.now()}).catch(()=>{});klop();setInterval(klop,3000);
  const s=await B("game/state").get(),d=s.exists?s.data():null;
  Object.assign(G,{done:{},cur:null,qi:0,beurt:0,stalls:[plain[3],plain[16],plain[33]]},d||{});
  if(!d?.teams?.length){while(!Object.keys(players).length){say("Nog geen spelers","Scan eerst de QR-code op het welkomstscherm.");await wait(500)}say();G.teams=maakTeams();G.qi=R()*Q.length|0}
  G.teams.forEach(t=>Object.assign(t,{x:0,y:0,h:0,sq:1}));laatkomers();place(true);nacht();await bewaar();hud();
  db.collection("bord/ans").onSnapshot(s=>{for(const a of s.docs){const v=a.data();if(open&&v?.p===open.id)open.neem(a.id,v.v)}});
  B("game/cmd").onSnapshot(s=>s.exists&&opdracht(s.data()));
  if(!G.beurt&&!G.cur){
    card(`<h2>Dit zijn de figuren op het bord</h2><p>Zo blijven ze de hele avond. Koop onderweg vuurpijlen: wie er om middernacht de meeste heeft, wint het bord.</p><div class="kies">${G.teams.map(t=>`<div>${face(t.fig)}<b style="color:${t.c}">${esc(t.name)}</b><small>${t.members.length>1?esc(namen(t)):""}</small></div>`).join("")}</div>`);
    await vraag({kind:"gate",txt:"De tv toont wie bij welk figuur hoort",knop:"Toon de opbrengst van de ronde"},["regie"],()=>0);card();
  }
  if(!G.done[S.r])await beurt();
  nacht();G.ph="over";hud();
  for(;;){
    if(G.ph!=="eind")say(isLaatste()?"Het is bijna twaalf uur":"Einde van deze beurt");
    const {regie:v}=await vraag({kind:"klaar",laatste:isLaatste(),na:G.ph==="eind",txt:G.ph==="eind"?"De uitslag van het bord staat op de tv":"Alle teams hebben gelopen"},["regie"],()=>0);
    say();if(v==="finale")await finale();
  }
}

// ---------- telefoon ----------
function tel(){
  document.body.className="tel";const ik=()=>{try{return JSON.parse(localStorage.getItem(QDB.key("me")))}catch{return null}};
  let sig="",klaar="",t0=0,stop=null;
  const stuur=(t,v)=>{klaar=prompt.id;B("ans/"+t.id).set({p:prompt.id,v}).catch(()=>{klaar="";teken(true)});teken()};
  function teken(force){
    const t=st?.teams?.find(t=>t.members.includes(ik())),p=prompt,s=JSON.stringify([t?.id,t?.name,p,klaar===p?.id]);if(s===sig&&!force)return;sig=s;
    const el=$("tel"),aan=t&&p?.teams?.includes(t.id)&&klaar!==p.id,wie=st?.teams?.find(x=>x.id===p?.team),sc=p?.st?.[t?.id]||[t?.ol??0,t?.vp??0];
    const kop=t?`<div class="me">${face(t.fig,84)}<span>${esc(t.name)}</span><span class="r"><span>${OB} ${sc[0]}</span><span>${VP} ${sc[1]}</span></span></div>`:"";
    if(!t)el.innerHTML=`<div class="grow"><h2>Het spelbord</h2><p class="mute">Je krijgt zo een figuur. Kijk naar de tv.</p></div>`;
    else if(aan&&p.kind==="klok"){t0=performance.now();stop=null;el.innerHTML=kop+`<h2>${esc(p.q)}</h2>${dial("ik")}<button class="pri mid">Stop!</button><p class="mute">${esc(p.sub)}</p>`;
      el.querySelector("button").onpointerdown=()=>{if(stop!=null)return;stop=((performance.now()-t0)*.19+150)%360;stuur(t,stop)}}
    else if(aan){const g=p.kind==="gooi";el.innerHTML=kop+(g?`<div class="grow">${face(t.fig)}<h2>${t.members.length>1?esc(p.q):"Jij bent aan de beurt"}</h2><p class="mute">${esc(p.sub)}</p></div>`:`<h2>${esc(p.q)}</h2>${p.sub?`<p>${esc(p.sub)}</p>`:""}`)+p.opts.map((o,i)=>`<button data-v="${i}" class="${g?"pri mid":""}">${esc(o)}</button>`).join("");
      el.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{navigator.vibrate?.(20);stuur(t,+b.dataset.v)})}
    else{const [a,b]=klaar&&klaar===p?.id?(p.kind==="klok"?[foutTxt(stop??0),"Kijk naar de tv."]:["Verstuurd","Kijk naar de tv."]):p?.kind==="kijk"?[p.txt,p.sub]:p?.kind==="klaar"?["Einde van deze beurt","De quizmaster gaat zo verder."]:p?.kind==="klok"?["Er is een duel bezig","Kijk naar de tv."]:wie?[`${ww(wie,"is","zijn")} aan de beurt`,"Kijk naar de tv."]:["Kijk naar de tv",""];
      el.innerHTML=kop+`<div class="grow">${face((wie||t).fig)}<h2>${esc(a)}</h2><p class="mute">${esc(b)}</p></div>`}
    faces(el);
  }
  (function draai(){requestAnimationFrame(draai);const h=document.querySelector("[data-h=ik]");if(h)h.setAttribute("transform",`rotate(${stop??((performance.now()-t0)*.19+150)%360})`)})();
  veranderd.add(teken);volgBord();
}
// een vraag die nog van de vorige ronde is, telt niet meer
function volgBord(){let ruw=null;const kies=()=>{prompt=ruw&&ruw.r===S.r?ruw:null;sein()};db.doc("quiz/state").onSnapshot(s=>{S=s.exists?s.data():{};kies()});B("game/state").onSnapshot(s=>{st=s.exists?s.data():null;sein()});B("game/prompt").onSnapshot(s=>{ruw=s.exists?s.data():null;kies()})}

// ---------- regie ----------
function regie(){
  document.body.className="regie";let sig="";
  const ans=(w,v)=>B("ans/"+w).set({p:prompt.id,v}),cmd=c=>B("game/cmd").set({...c,id:R().toString(36).slice(2)});
  function teken(){
    const p=prompt,s=JSON.stringify([p,st,Object.keys(players)]);if(s===sig)return;sig=s;const el=$("regie"),T=st?.teams||[],nm=w=>T.find(t=>t.id===w)?.name||w;
    if(!p||!st){el.innerHTML=`<p class="mute">Het bord start zodra de tv het laat zien.</p>`;return}
    let h="";
    if(p.kind==="gate")h=`<p>${esc(p.txt)}.</p><button class="pri" data-g="1">${esc(p.knop)}</button>`;
    else if(p.kind==="klaar")h=`<p>${esc(p.txt)}. ${p.laatste&&!p.na?"Dit was de laatste ronde: tijd voor de vuurpijlen.":"Klik links op de rode knop voor de tussenstand."}</p><button class="${p.laatste&&!p.na?"pri":""}" data-g="finale">${p.na?"Vuurpijlen nog een keer":"Middernacht: vuurpijlen afsteken"}</button>`;
    else if(p.teams)h=p.teams.map(w=>`<div class="wacht"><p>Wacht op <b>${esc(nm(w))}</b>${p.q?`: ${esc(p.q)}`:""}</p>${p.goed!=null?`<p class="mute">Goed antwoord: ${esc(p.opts[p.goed])}</p>`:""}<div class="rij">${(p.opts||[]).map((o,i)=>`<button data-w="${w}" data-v="${i}">${esc(o)}</button>`).join("")}${p.kind==="klok"?`<button data-w="${w}" data-v="auto">Laat de computer stoppen</button>`:""}</div></div>`).join("")+`<p class="mute">Doet een telefoon het niet? Dan kies je hier voor dat team.</p>`;
    else h=`<p>${esc(p.txt)}</p><p class="mute">Het bord speelt.</p>`;
    const n=Object.keys(players).length;
    el.innerHTML=`<h2>Spelbord</h2><section>${h}</section><section><h3>Stand op het bord</h3>${T.map(t=>{const [o,v]=p.st?.[t.id]||[t.ol,t.vp];return `<div class="ts">${face(t.fig,84)}<span><b>${esc(t.name)}</b><small>${esc(namen(t))}</small></span>${[["ol",OB,o,"oliebollen"],["vp",VP,v,"vuurpijlen"]].map(([k,i,x,l])=>`<span class="pm"><button data-k="${k}" data-t="${t.id}" data-n="-1" aria-label="Minder ${l}">−</button><span>${i} ${x}</span><button data-k="${k}" data-t="${t.id}" data-n="1" aria-label="Meer ${l}">+</button></span>`).join("")}</div>`}).join("")}</section>
      <section class="rij"><button data-tempo aria-pressed="${!!st.fast}">Dubbel tempo</button><label>Aantal figuren <select id="aantal">${[2,3,4,5,6].filter(i=>i<=n).map(i=>`<option ${i===T.length?"selected":""}>${i}</option>`).join("")}</select></label><button data-nieuw>Bord opnieuw beginnen</button></section>`;
    faces(el);
  }
  $("regie").onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
    if(d.g){b.disabled=true;ans("regie",d.g)}else if(d.w){b.disabled=true;ans(d.w,d.v==="auto"?"auto":+d.v)}else if(d.k)cmd({t:"tel",team:d.t,wat:d.k,n:+d.n});
    else if("tempo" in d){cmd({t:"tempo",v:!st.fast})}
    else if("nieuw" in d){if(!d.zeker){d.zeker=1;b.textContent="Zeker? Alles op het bord vervalt";setTimeout(()=>{if(b.isConnected){delete d.zeker;b.textContent="Bord opnieuw beginnen"}},4000)}else cmd({t:"teams",n:+$("aantal")?.value||0})}};
  veranderd.add(teken);volgBord();
}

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
function die(c,x,y,s,d){c.save();c.translate(x,y);if(d.spin)c.rotate(Math.sin(performance.now()/70)*.16);c.scale(s,s);rr(c,"rgba(20,30,70,.3)",-23,-19,48,48,11);rr(c,d.gold?lin(c,-24,-24,24,24,"#fff0b0","#f0ac12"):lin(c,-24,-24,24,24,"#fff","#d5def5"),-24,-24,48,48,11);c.fillStyle=d.gold?"#3b2500":"#0b1630";c.font='32px "Archivo Black",sans-serif';c.textAlign="center";c.textBaseline="middle";c.fillText(d.spin?(d.gold?3:1)+(performance.now()/60|0)%6:d.v,0,2);c.restore()}
function frame(now){
  requestAnimationFrame(frame);if(!vw)return;const dt=Math.min(50,now-lt)/1000;lt=now;const T=still?0:now/1000;
  for(let i=tw.length-1;i>=0;i--){const w=tw[i],p=clamp((now-w.t0)/w.ms,0,1);w.f(p);if(p>=1){tw.splice(i,1);w.ok()}}
  if(clocks)document.querySelectorAll("[data-h]").forEach(h=>{const id=h.dataset.h,a=clocks.st[id]??((performance.now()-clocks.t0)*.19+150)%360;h.setAttribute("transform",`rotate(${a})`)});
  // camera volgt wie loopt
  const a=G.active,z=a&&!G.arrows?1.85:a?1.45:1,e=still?1:1-Math.exp(-dt*4);
  cam.z+=(z-cam.z)*e;cam.x+=((a?a.x:800)-cam.x)*e;cam.y+=((a?a.y-20:450)-cam.y)*e;
  const hw=W/2/cam.z,hh=H/2/cam.z,cx=clamp(cam.x,hw,W-hw),cy=clamp(cam.y,hh,H-hh),k=vw/W*cam.z;
  X.setTransform(k,0,0,k,vw/2-cx*k,vh/2-cy*k);X.drawImage(bg,0,0,W,H);
  night+=(G.night*.8-night)*Math.min(1,dt);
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
    X.globalAlpha=Math.min(.75,night);N.forEach(n=>{if(n.x>cx-hw-40&&n.x<cx+hw+40&&n.y>cy-hh-40&&n.y<cy+hh+40)field(X,n.x,n.y,n.t)});X.globalAlpha=1}
  // lampjes in de grote kerstboom
  const LC=["#ff4d5e","#ffcf3f","#4cc9ff","#ff8fd0"];for(let i=0;i<22;i++){const f=i/22,w=46*(1-f)+4,x=XT[0]+Math.sin(i*2.4)*w*.8,y=XT[1]-24-f*92;X.globalAlpha=.55+.45*Math.sin(T*3+i*1.7);el(X,LC[i%4],x,y,3.6)}X.globalAlpha=1;star(X,XT[0],XT[1]-122,13,"#ffcf3f");
  // kramen
  for(const s of G.stalls){const n=N[s];X.globalCompositeOperation="lighter";X.globalAlpha=.5+.3*Math.sin(T*3);glow(n.x,n.y,64);X.globalAlpha=1;X.globalCompositeOperation="source-over";field(X,n.x,n.y,"kraam",28)}
  // pijlen bij een splitsing
  if(G.arrows&&a)for(const q of G.arrows){const n=N[q],r=Math.atan2(n.y-N[a.at].y,n.x-N[a.at].x),o=Math.sin(T*6)*6;X.save();X.translate(n.x,n.y);X.rotate(r);X.translate(o,0);const s=[[-24,-12],[4,-12],[4,-27],[33,0],[4,27],[4,12],[-24,12]];X.lineJoin="round";X.strokeStyle="#fff";X.lineWidth=9;blob(X,"#e5344a",...s);X.stroke();blob(X,"#e5344a",...s);X.restore()}
  // figuren en kraamhuisjes op diepte
  const L=G.stalls.map(s=>({y:N[s].y-24,f(){const n=N[s],x=n.x,y=n.y-24;el(X,"rgba(50,70,130,.25)",x+6,y,34,7);rr(X,"#8d5631",x-28,y-26,56,26,2);X.fillStyle="#6d3f21";X.fillRect(x-28,y-26,4,-30);X.fillRect(x+24,y-26,4,-30);for(let i=0;i<4;i++)rocket(X,x-17+i*11.500,y-30,.62);for(let i=0;i<6;i++){X.fillStyle=i%2?"#fff":"#e5344a";X.beginPath();X.moveTo(x-28+i*9.300,y-70);X.lineTo(x-18.700+i*9.300,y-70);X.lineTo(x-22.500+i*11.300+(i-2.500)*.5,y-50);X.lineTo(x-34+i*11.300,y-50);X.fill()}rr(X,"#fff",x-31,y-75,62,7,3)}}));
  for(const t of G.teams)L.push({y:t.y+(t===a?2:0),f(){const b=t===a?0:Math.abs(Math.sin(T*2.2+t.name.length))*2,s=.84;el(X,"rgba(40,30,60,.3)",t.x,t.y,19-t.h*.07,7-t.h*.02);X.save();X.translate(t.x,t.y-t.h-b);X.scale(s*(2-t.sq),s*t.sq);FIG[t.fig](X,((T*.7+t.name.length)%4)<.09);X.restore()}});
  L.sort((p,q)=>p.y-q.y).forEach(o=>o.f());
  if(G.dice&&a)die(X,a.x,a.y-a.h-(G.dice.small?86:102),G.dice.small?.6:1,G.dice);
  // zwevende punten
  X.textAlign="center";X.lineJoin="round";for(const f of G.float){f.a+=dt/(G.fast?.9:1.5);X.globalAlpha=clamp(2-f.a*2,0,1);X.font='30px "Archivo Black",sans-serif';X.lineWidth=8;X.strokeStyle="#fff";X.fillStyle=f.c;const y=f.t.y-80-f.a*40;X.strokeText(f.txt,f.t.x,y);X.fillText(f.txt,f.t.x,y)}X.globalAlpha=1;G.float=G.float.filter(f=>f.a<1);
  // vuurwerk
  for(const f of G.fw){if(f.up){glow(f.x,f.y,30);rocket(X,f.x,f.y,1.200);continue}f.a+=dt/1.7;const q=1-(1-Math.min(1,f.a))**3;if(f.r>60){X.globalCompositeOperation='lighter';X.globalAlpha=clamp(.9-f.a*1.4,0,1);glow(f.x,f.y,f.r*1.5);X.globalCompositeOperation='source-over'}X.globalAlpha=clamp(1.5-f.a*1.5,0,1);f.n.forEach(([r,v],i)=>{const x=f.x+Math.cos(r)*f.r*q*v,y=f.y+Math.sin(r)*f.r*q*v+f.a*f.a*38;X.strokeStyle=i%4?f.c:"#fff";X.lineWidth=f.r>60?7:3;X.lineCap="round";X.beginPath();X.moveTo(x-Math.cos(r)*f.r*.13*(1-q),y-Math.sin(r)*f.r*.13*(1-q));X.lineTo(x,y);X.stroke()})}X.globalAlpha=1;G.fw=G.fw.filter(f=>!f.dead&&(f.up||f.a<1));
  // sneeuw
  X.setTransform(vw/W,0,0,vw/W,0,0);X.fillStyle="#fff";X.globalAlpha=.85;for(const f of flakes){if(!still){f.y+=f.s*dt*2;f.x+=Math.sin(T+f.p)*dt*.012;if(f.y>1){f.y=-.02;f.x=R()}}X.beginPath();X.arc(f.x*W,f.y*H,f.r*1.300,0,TAU);X.fill()}X.globalAlpha=1;
}
if(VIEW==="tv")tv();else if(VIEW==="tel")tel();else regie();
}
