// podium.js: het einde van een quizronde in 3D. De poppetjes staan op zuilen (meer punten is hoger) en doen wat de teams op hun
// telefoon indrukken. De tv-pagina (index.html) laadt dit in een frame, geeft de uitslag door met zet() en de knoppen met kreet().
{
const $=id=>document.getElementById(id),{T,TAU,R,clamp,mix,zacht,Bouw,P,MAT}=W3,esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const vec=(x,y,z)=>new T.Vector3(x,y,z),pick=l=>l[R()*l.length|0],glad=p=>p*p*(3-2*p);
let stil=false,w=null,A=[],D=null,tijd=0,begin=0,feest=false;
const {geluid}=KLANKEN(()=>stil),STAP=3.5,BREED=2.8,laag=2.35,HOOG=2;

function bouw(){
  w=W3.wereld(28);const s=w.scene;W3.herzaad?.(7);w.lucht=W3.lucht(s,["#142057","#5a49a8","#e58a86"]);w.lucht.u.nacht.value=.8;s.fog=new T.Fog("#8f7fc4",45,150);
  W3.licht(s,{zon:"#ffe9c8",kracht:2.5,hemel:"#c4d2ff",grond:"#8a7fb0",bereik:18,pos:[-12,22,20]});
  const b=new Bouw();b.add(W3.cil(70,70,1,48),"#f4f8ff",0,-.5,-20);
  for(const [x,z,h,r] of [[-50,-84,17,19],[-30,-92,23,21],[-9,-86,15,17],[12,-94,21,22],[33,-86,16,17],[52,-92,24,22],[72,-86,17,19],[-71,-90,21,21]]){b.add(W3.kegel(r,h,7),"#7f78b8",x,h/2-1,z,{ry:x});b.add(W3.kegel(r*.42,h*.42,7),"#ffffff",x,h*.79-.9,z,{ry:x})}
  for(let i=0;i<26;i++){const k=i%2?1:-1,x=k*(13+(i*7.3)%19),z=-5-(i*5.7)%26;P.den(b,x,0,z,.8+(i*.37)%.7,i)}
  for(let i=0;i<9;i++)P.den(b,-14+i*3.5+(i%3)*.6,0,-14-(i*3.1)%7,.8+(i*.29)%.5,i);
  const m=b.mesh(MAT.stof);m.receiveShadow=true;m.castShadow=true;s.add(m);
  w.vlok=W3.sneeuw(s,420,[46,24,30]);w.vonk=W3.deeltjes(s,1500);w.kd=KUNST.vonkjes(s);
  w.stap=stap}

// ---------- de zuilen ----------
const boven=t=>t.top; // de bovenkant van de zuil
function zet(d){
  const eerst=!D,zelfde=D&&D.lijst.map(x=>x.id+x.fig).join()===d.lijst.map(x=>x.id+x.fig).join();D=d;stil=!!d.stil;
  $("nr").textContent=d.nr;$("titel").textContent=d.titel;$("sub").textContent=d.tekst||"";$("tip").hidden=!d.knoppen;
  if(!w)return;const m=Math.max(1,...d.lijst.map(x=>x.v)),n=d.lijst.length;
  if(!zelfde||eerst||A.length!==n){for(const t of A){KUNST.stop(t.f);w.scene.remove(t.g,t.zuil,t.kap);t.zuil.geometry.dispose();t.kap.geometry.dispose();t.e.remove();t.bel?.e.remove()}
    A=d.lijst.map((x,i)=>{const f=W3.figuur(x.fig),g=new T.Group();g.add(f);const b=new Bouw(),k=new Bouw();b.add(W3.blok(BREED,1,2.6,.04),x.c,0,-.5,0);k.add(W3.blok(BREED+.2,.26,2.8,.1),"#ffffff",0,-.1,0);
      const zuil=b.mesh(MAT.stof),kap=k.mesh(MAT.stof),e=document.createElement("div");e.className="zl";$("zuil").append(e);for(const q of [zuil,kap]){q.castShadow=q.receiveShadow=true}
      const t={id:x.id,f,g,zuil,kap,e,x:(i-(n-1)/2)*STAP,top:.1,h:0,ry:0,doe:null,klaar:eerst?.5+(n-1-i)*.42:0};w.scene.add(g,zuil,kap);return t});if(eerst)begin=tijd;feest=!eerst}
  A.forEach((t,i)=>{const x=d.lijst[i];Object.assign(t,{lid:x.members,naam:x.naam,c:x.c,v:x.v,doel:laag+(d.punten?Math.max(0,x.v)/m:0)*HOOG});
    t.e.innerHTML=`${d.punten?`<b class="${t.top<t.doel-.1?"leeg":""}">${x.v>0?"+":""}${x.v}</b>`:""}<span style="font-size:calc(var(--g)*${(.46*Math.min(1,10.5/x.naam.length)).toFixed(3)})">${esc(x.naam)}</span>${x.leden?`<small>${esc(x.leden)}</small>`:""}`});
  kader()}
// de camera zo zetten dat alle zuilen passen, onder de titel en boven de tip
function kader(){if(!w||!A.length)return;const c=w.cam,as=innerWidth/innerHeight,W=A.length*STAP+2.2,H=Math.max(12.6,W/as),d=H/2/Math.tan(c.fov*Math.PI/360),mid=H/2-H*.115;c.aspect=as;c.position.set(0,mid+2.2,d+1.3);c.lookAt(0,mid,1.3);c.updateProjectionMatrix();c.updateMatrixWorld()}
addEventListener("resize",kader);

// ---------- wat de teams op hun telefoon doen ----------
const env={t:0,geluid,get vonk(){return w.vonk},get fijn(){return w.kd.fijn},get wolk(){return w.kd.wolk},
  grond(x,z){const t=A.find(t=>Math.abs(x-t.x)<BREED/2+.1&&Math.abs(z)<1.4);return t?t.top:0},
  buur(f){const i=A.findIndex(t=>t.f===f),k=o=>o&&Math.abs(o.top-A[i].top)<2?.55:0;return {l:k(A[i-1]),r:k(A[i+1]),v:0}}};
const vrij=t=>!t.doe&&!t.om&&!t.f.kunst&&tijd-begin>t.klaar+1;
function roep(t,x){t.bel?.e.remove();const e=document.createElement("b");e.className="bel";e.innerHTML=`<i>${esc(x)}</i>`;$("zw").append(e);t.bel={e,over:1.9}}
function kunstje(t,wat,mee,d){const s=KUNST.begin(t.f,wat,env,{d});if(!s)return;t.mee=!!mee;t.ry=0;if(!mee)roep(t,s.roep);
  // de buren dansen mee tot dezelfde tel
  if(wat==="dans"&&!mee){const i=A.indexOf(t);[A[i-1],A[i+1]].forEach((o,j)=>o&&setTimeout(()=>{const k=t.f.kunst;if(k?.wat==="dans"&&vrij(o)&&!o.straks&&k.d-k.a>1.5)kunstje(o,"dans",1,k.d-k.a)},350+j*220))}}
let lucht=0;const ballen=[];
function worp(t){const l=A.filter(o=>o!==t);if(!l.length||lucht>11)return;const o=pick(l),k=Math.sign(o.x-t.x);lucht++;t.ry=k*1.25;t.f.gooi=1;setTimeout(()=>{geluid.gooi();const b=new Bouw();b.add(W3.bol(.36,12,9),"#ffffff");const m=b.mesh(MAT.stof);m.castShadow=true;w.scene.add(m);ballen.push({m,o,k,p:0,van:vec(t.x+k*.6,t.top+2.1,.7),d:clamp(.35+Math.abs(o.x-t.x)*.05,.4,1.1)})},250);setTimeout(()=>{t.ry=0},1200)}
function kreet(id,wat){const t=A.find(t=>t.lid?.includes(id));if(!t)return;
  if(wat==="bal"){if(tijd-begin>t.klaar+1&&!t.om)worp(t);return}
  // wie meedanst, mag meteen iets anders; anders wacht de knop tot het vorige klaar is
  if(t.f.kunst&&t.mee){KUNST.stop(t.f)}
  // drukken twee mensen van een team tegelijk hetzelfde, dan telt het één keer
  const k=t.f.kunst;if(k?.wat===wat&&k.a<1)return;
  if(vrij(t))kunstje(t,wat);else t.straks=t.f.kunst?.wat==="dans"&&wat==="dans"?null:wat}

// ---------- elk beeld ----------
const noten=[],titelBreed=()=>$("titel").getBoundingClientRect().width+12; // een tekstballon mag de titel niet bedekken
const plek=(e,v,k="-50%,-100%")=>{const [x,y]=W3.scherm(v,w.cam);e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(${k})`};
function stap(dt,t){
  tijd+=dt;env.t=t;w.lucht.u.t.value=t;w.vlok.stap(dt,t);w.vonk.stap(dt);w.kd.stap(dt);const px=innerHeight/(2*Math.tan(w.cam.fov*Math.PI/360)*(w.cam.position.z-1.3));
  for(const m of A){const q=clamp((tijd-begin-m.klaar)/.95,0,1);
    if(q>=1)m.top+=(m.doel-m.top)*zacht(5,dt);else m.top=.1+(m.doel-.1)*(1-(1-q)**3)*(1+Math.sin(q*Math.PI)*.07);
    if(q>=.75)m.e.querySelector("b.leeg")?.classList.remove("leeg");if(q>0&&!m.hop){m.hop=1;geluid.hop()}
    m.zuil.scale.y=Math.max(.05,m.top-.1);m.zuil.position.set(m.x,m.top-.1,0);m.kap.position.set(m.x,m.top,0);
    // geraakt door een sneeuwbal: wankelen
    if(m.stoot){m.stoot.a+=dt;const k=.4*Math.exp(-m.stoot.a*4.2)*Math.cos(m.stoot.a*13);m.f.rotation.order="ZXY";m.f.rotation.z=-m.stoot.k*k;if(m.stoot.a>1.3){m.stoot=null;m.f.rotation.z=0}}
    if(m.doe&&(m.over-=dt)<=0)m.doe=null;
    m.g.position.set(m.x,m.top+.04,0);m.f.rotation.y+=(((m.ry-m.f.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI)*zacht(11,dt);m.f.doe=q>0&&q<.9?"sprong":m.doe||"rust";W3.beweeg(m.f,dt,t,1);
    if(m.straks&&vrij(m)&&!m.f.na_){const k=m.straks;m.straks=null;kunstje(m,k)}
    const k=m.f.kunst;if(k?.wat==="dans"){const b=Math.floor(t*KUNST.TEL/2);if(b!==m.noot){m.noot=b;if((b+A.indexOf(m))%2){const e=document.createElement("b");e.className="noot";e.style.color=m.c;e.textContent=R()<.5?"♪":"♫";$("zw").append(e);noten.push({e,a:0,p:vec(m.x+(b%4>1?1:-1)*(.8+R()*.3),m.top+2.6,.6)})}}}
    KUNST.beeld(m.f,dt,env);
    const g=Math.min(px*.68,innerWidth*.05);m.e.style.setProperty("--g",g.toFixed(1)+"px");m.e.style.width=(px*(BREED-.2)).toFixed(0)+"px";plek(m.e,vec(m.x,m.top-.38,1.32),"-50%,0");m.e.style.opacity=clamp((m.top-1.75)*4,0,1);
    if(m.bel){if((m.bel.over-=dt)<=0){m.bel.e.remove();m.bel=null}else{const [x,y]=W3.scherm(vec(m.x,m.top+3+(m.f.hoog||0),0),w.cam),b=m.bel.e,k=$("sub").getBoundingClientRect().bottom+b.offsetHeight+8,r=Math.max($("titel").offsetLeft,0)+titelBreed();b.style.transform=`translate(${x.toFixed(1)}px,${(x-b.offsetWidth/2<r?Math.max(y,Math.min(k,y+innerHeight*.045)):y).toFixed(1)}px) translate(-50%,-100%)`}}}
  for(const n of [...noten]){n.a+=dt;if(n.a>1.5){n.e.remove();noten.splice(noten.indexOf(n),1);continue}n.p.y+=dt*.9;plek(n.e,n.p)}
  for(const b of [...ballen]){b.p=Math.min(1,b.p+dt/b.d);const e=vec(b.o.x-b.k*.75,b.o.top+1.4,.35);b.m.position.lerpVectors(b.van,e,b.p);b.m.position.y+=4*b.p*(1-b.p)*(1+Math.abs(b.o.x-b.van.x)*.14);b.m.rotation.x+=dt*9;
    if(b.p>=1){geluid.plof();w.scene.remove(b.m);b.m.geometry.dispose();ballen.splice(ballen.indexOf(b),1);lucht--;for(let i=0;i<26;i++){const h=R()*TAU,q=1.5+R()*3;w.kd.wolk.een(e.x,e.y,e.z,-b.k*q*.8+Math.cos(h)*q*.7,1+R()*3.2,Math.sin(h)*q*.7,i%3?"#ffffff":"#dce9ff",.45+R()*.4,9)}
      if(!b.o.f.kunst)b.o.stoot={a:0,k:b.k};if(!b.o.bel)roep(b.o,pick(["Brrr!","Hé!","Koud!","Wie was dat?","Bibber!"]))}}
  // iedereen staat: de winnaar juicht en er knalt confetti
  if(!feest&&A.length&&tijd-begin>Math.max(...A.map(m=>m.klaar))+1.05){feest=true;if(D.punten){const h=Math.max(...A.map(m=>m.v));if(h>0){geluid.winst();for(const m of A)if(m.v===h){if(!m.f.kunst){m.doe="juich";m.over=2.8}for(const k of [-1,1])w.vonk.knal(m.x+k*1.2,m.top+3,.5,[m.c,"#ffcf3f","#ffffff"],60,7,1.2)}}}}
}

window.PODIUM={zet(d){zet(d)},kreet,get teams(){return A}};
// bouwen, materialen klaarmaken, en dan pas melden dat het podium in beeld mag; lukt 3D niet, dan houdt de tv het platte podium
(async()=>{try{
  if(!W3.begin($("cv")))throw Error("geen WebGL");bouw();await Promise.race([document.fonts?.load('20px "Archivo Black"'),new Promise(ok=>setTimeout(ok,1500))]).catch(()=>{});
  const d=parent.PODIUM_DATA?.();if(!d)return;D=null;zet(d);const na=KUNST.klaar(w.scene);await W3.warm(w);na();begin=tijd;W3.toon(w);kader();parent.PODIUM_KLAAR?.(window)
}catch(e){console.warn("podium",e);parent.PODIUM_KLAAR?.(null)}})();
}
