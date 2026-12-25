// kunst.js: wat de poppetjes voor de lol doen terwijl ze wachten. Elk poppetje heeft een eigen kunstje en een eigen dans,
// en iedereen kan een sterretje aansteken. Het ligt bovenop de gewone houding uit wereld.js en raakt het spel niet.
window.KUNST=(()=>{
const {T,TAU,R,clamp,mix,zacht,Bouw,bol,cil,blok,MAT,deelVan,LEDEN,gloed}=W3,PI=Math.PI,sin=Math.sin,cos=Math.cos;
const glad=(a,b,t)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)},tussen=(a,b,t)=>clamp((t-a)/(b-a),0,1);
// een lijn door punten [tijd, waarde], met een zachte overgang per stuk
const lijn=(t,...p)=>{if(t<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(t<p[i][0])return mix(p[i-1][1],p[i][1],glad(p[i-1][0],p[i][0],t));return p.at(-1)[1]};
// een sprong: van tijd a tot b, h hoog; en het natrillen na een landing
const boog=(a,b,h,t)=>{const p=tussen(a,b,t);return 4*h*p*(1-p)},veer=(a,t,k=.28)=>t<a?0:-k*glad(0,.07,t-a)*Math.exp(-(t-a)*7)*cos((t-a)*17);

// ---------- losse delen: hoofd of takken bewegen apart van de romp ----------
const NEK={pip:1.36,sne:1.36,kur:1.16,ren:1.32};
function splits(f){if(f.los)return f.los;const {lijf}=f.delen,id=f.fig,l={heel:lijf.geometry};
  const deel=(naam,y)=>{const m=new T.Mesh(deelVan(id,naam,y),lijf.material);m.castShadow=m.receiveShadow=true;m.position.y=m.rust=y;f.delen.alles.add(m);return m};
  if(NEK[id]){l.kop=deel("kop",NEK[id]);l.delen=[l.kop]}
  else if(id==="den")l.delen=l.lagen=[deel("laag0",.4),deel("laag1",.95),deel("laag2",1.45)];
  else l.delen=[];
  if(l.delen.length){lijf.geometry=deelVan(id,"");
    // sneeuw die op het hoofd plakt, gaat met het hoofd mee
    if(l.kop)for(const q of [...lijf.children])if(q.position.y>l.kop.rust){q.position.y-=l.kop.rust;l.kop.add(q);q.vanKop=1}}
  return f.los=l}
function heel(f){const l=f.los;if(!l)return;f.los=null;if(l.kop)for(const q of [...l.kop.children]){q.position.y+=l.kop.rust;f.delen.lijf.add(q)}for(const m of l.delen)m.removeFromParent();f.delen.lijf.geometry=l.heel}

// ---------- spullen: sterretje, lampjes, spiegels en lichtvlekken ----------
const bewaar=g=>{g.bewaar=true;return g},spul={},eens=(k,f)=>spul[k]??=f();
const gloeiMat=(kl,op=1)=>new T.SpriteMaterial({map:gloed,color:kl,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending});
const gloei=(kl,s)=>{const m=new T.Sprite(gloeiMat(kl));m.scale.setScalar(s);return m};
const LK=["#ff4d5e","#ffcf3f","#4cc9ff","#7dff9b","#ff8fd0"].map(c=>new T.Color(c));
// een draad lampjes in een spiraal om de boom, vlak op de takken
function lampjes(){
  const straal=y=>Math.max(...[[.98,.95,.86],[.8,.9,1.34],[.58,.85,1.84]].map(([r,h,m])=>{const b=m-h/2;return y<b||y>b+h?0:r*(1-(y-b)/h)})),l=[];
  for(let i=0;i<64;i++){const p=i/63,y=mix(.46,2.16,p),a=p*TAU*4.4+1,r=straal(y)+.035,x=sin(a)*r,z=cos(a)*r;if(z>.2&&Math.abs(x)<.5&&y>1.02&&y<1.68)continue;l.push([x,y,z,p])}
  const m=new T.InstancedMesh(eens("lamp",()=>bewaar(new T.SphereGeometry(1,8,6))),new T.MeshBasicMaterial(),l.length);m.l=l;m.frustumCulled=false;const M=new T.Matrix4(),C=new T.Color();
  m.zet=(aan,t,k)=>{l.forEach(([x,y,z,p],i)=>{const q=clamp((aan-p)*9,0,1),s=q*(.062+.03*sin(q*PI)+.012*Math.max(0,sin(t*9-i*.7)));m.setMatrixAt(i,M.makeScale(s,s,s).setPosition(x,y,z));m.setColorAt(i,C.copy(LK[(i+(k|0))%5]).multiplyScalar(1+1.3*Math.max(0,sin(t*9-i*.7))))});m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true};m.zet(0,0,0);return m}
// spiegeltjes om de kerstbal, met een opening voor het gezicht
function spiegels(){return eens("spiegels",()=>{const b=new Bouw(),k=["#f4ecff","#d9b8ff","#ffe08a","#b98cf5","#ffffff","#ffc4ec"];let n=0;
  for(let j=0;j<11;j++){const v=PI*(j+.5)/11,s=sin(v),m=Math.max(4,Math.round(s*22));for(let i=0;i<m;i++){const h=i/m*TAU+(j%2)*.14,x=s*sin(h),y=cos(v),z=s*cos(h);n+=7;if(z>.55&&Math.abs(x)<.56&&y>-.36&&y<.52)continue;
    // eerst kantelen, dan om de as draaien: zo ligt elk spiegeltje plat op de bol
    const g=blok(.215,.215,.035,.01,1).clone();g.rotateX(-(PI/2-v));g.rotateY(h);b.add(g,k[(n*5+j)%6],x*.865,y*.845,z*.825)}}
  return bewaar(b.geo())})}
// gekleurde lichtvlekken van de discobal, die over de sneeuw draaien
const VLEK=["#ff5fc8","#5fc8ff","#ffd23f","#a06bff","#5fe0a0"].map(c=>new T.Color(c));
function vlekken(env,p){const n=30,m=new T.InstancedMesh(eens("schijf",()=>bewaar(new T.CircleGeometry(1,14).rotateX(-PI/2))),new T.MeshBasicMaterial({transparent:true,opacity:.72,depthWrite:false}),n);m.frustumCulled=false;
  const RI=[1.45,2,2.6,3.2],H=RI.map(r=>Array.from({length:40},(_,i)=>{const a=i/40*TAU,g=env.grond(p.x+sin(a)*r,p.z+cos(a)*r);return g>p.y-.55&&g<p.y+.4?Math.max(g+.07,p.y+.03):null})),M=new T.Matrix4();for(let i=0;i<n;i++)m.setColorAt(i,VLEK[i%5]);
  m.zet=(k,a)=>{for(let i=0;i<n;i++){const r=i%4,h=((i*2.399+a*(r%2?-1:1)*(1-r*.12))%TAU+TAU)%TAU,q=h/TAU*40,y0=H[r][(q|0)%40],y1=H[r][((q|0)+1)%40],s=y0==null||y1==null?0:k*(.19+.07*sin(i*3.1+a*2));M.makeScale(s*1.25,1,s).setPosition(sin(h)*RI[r],mix(y0??0,y1??0,q%1)-p.y+i*.0006,cos(h)*RI[r]);m.setMatrixAt(i,M)}m.instanceMatrix.needsUpdate=true};m.zet(0,0);return m}
// het sterretje: een draadje met een grijze staaf die opbrandt
function sterretje(){const g=new T.Group(),b=new T.Mesh(eens("draad",()=>{const b=new Bouw();b.add(cil(.018,.018,.3,6),"#aeb6c8",0,-.06,0);return bewaar(b.geo())}),MAT.stof),s=new T.Mesh(eens("staaf",()=>{const b=new Bouw();b.add(cil(.04,.04,1,8),"#4b4f63",0,.5,0);return bewaar(b.geo())}),MAT.stof),k=new T.Mesh(eens("kool",()=>bewaar(new T.SphereGeometry(1,10,8))),new T.MeshBasicMaterial({color:new T.Color(4,3.6,2.6)})),a=gloei("#ffc65a",1),c=gloei("#ffffff",.5);b.castShadow=s.castShadow=true;g.add(b,s,k,a,c);Object.assign(g,{staaf:s,kool:k,gl:a,wit:c});return g}

const V=new T.Vector3(),wereld=(o,x,y,z)=>o.localToWorld(V.set(x,y,z));
// om de zoveel tijd iets doen, hoe snel de computer ook tekent
const keer=(k,dt,per,f)=>{k.rest=(k.rest||0)+dt*per;let n=Math.min(12,k.rest|0);k.rest-=k.rest|0;while(n-->0)f()};
const ringSneeuw=(f,env,n=18,kr=3)=>{const p=wereld(f,0,.1,0).clone();for(let i=0;i<n;i++){const h=i/n*TAU+R()*.3,q=kr*(.7+R()*.5);env.wolk.een(p.x+sin(h)*.5,p.y,p.z+cos(h)*.5,sin(h)*q,1+R()*1.2,cos(h)*q,"#ffffff",.5+R()*.3,6)}};
const een=(k,a,t,f)=>{if(t>=a&&!k["d"+a]){k["d"+a]=1;f()}};

// ---------- de kunstjes: P is de houding (zie leeg), a de tijd in seconden, k het geheugen van dit kunstje ----------
const KUNSTJES={
 // pinguïn: probeert te vliegen, het lukt bijna
 pip:{roep:"Ik kan vliegen!",d:4.9,f(P,a,k,f,env,dt){
   const h=lijn(a,[1.1,0],[1.45,.35],[1.7,.25],[2.6,1.75],[3.05,1.85])*(a<3.2?1:Math.max(0,1-((a-3.2)/.36)**2)),fl=glad(.5,1.2,a)*(1-glad(2.95,3.1,a)),w=sin(a*31);
   const op=glad(.2,.9,h);P.h=h+fl*Math.abs(w)*.05;P.lz=-mix(mix(.3,.85,glad(0,.6,a)),1.6,op)-w*mix(.3,.75,op)*fl;P.rz=-P.lz;
   P.bx=sin(a*19)*.8*op*fl;P.by=-P.bx;P.kz=sin(a*4.3)*.13*op*fl;P.kx=mix(0,.16,op)*fl-.12*glad(0,.4,a)*(1-glad(.9,1.2,a));
   P.kop.rx=lijn(a,[0,0],[.45,-.38],[1.2,-.3],[2.7,-.22],[3,.1],[3.15,.32],[3.5,0]);P.sy=1+lijn(a,[.8,0],[1.05,-.16],[1.25,.1],[1.6,0])+(a>3.56?veer(3.56,a,.34):0);
   if(a>2.8){const w=glad(2.8,3,a),z=lijn(a,[2.9,1.6],[3.15,1.55],[3.38,2.75],[3.56,2.6],[3.74,.6],[3.95,.22]);P.lz=mix(P.lz,-z,w);P.rz=-P.lz;P.bx=mix(P.bx,lijn(a,[3.1,-.35],[3.35,-.6],[3.56,-.3],[3.7,0]),w);P.by=mix(P.by,lijn(a,[3.1,-.35],[3.35,.4],[3.56,-.3],[3.7,0]),w)}
   // geschrokken, even schudden en dan de schouders ophalen
   if(a>3.56){const s=glad(3.65,3.8,a)*(1-glad(4.05,4.2,a));P.kop.ry=sin(a*24)*.3*s;P.kz=sin(a*24+1)*.05*s;const o=glad(4.1,4.3,a)*(1-glad(4.65,4.9,a));P.lz-=.72*o;P.rz+=.72*o;P.lx=P.rx=-.55*o;P.kop.rz=.2*o;P.h=.03*o}
   if(fl>.5)keer(k,dt,h>.6?16:26,()=>{const p=wereld(f,(R()-.5)*1.6,.1,(R()-.5)*.8);env.wolk.een(p.x,p.y,p.z,(R()-.5)*3,h>.6?-1:.8,(R()-.5)*3,"#ffffff",.5,4)});
   een(k,.55,a,()=>env.geluid.fladder());een(k,3.02,a,()=>env.geluid.oei());een(k,3.56,a,()=>{ringSneeuw(f,env,26,3.6);env.geluid.plof()})}},
 // sneeuwpop: gooit zijn eigen hoofd op en vangt het verkeerd om
 sne:{roep:"Hoofd omhoog!",d:5.2,f(P,a,k,f,env){
   const lucht=a>.85&&a<2.05,vang=glad(0,.4,a)*(1-glad(2.45,2.7,a)),u=lijn(a,[0,0],[.4,2.62],[.66,2.5],[.84,3.0],[1.25,2.75],[1.8,2.75],[2.05,2.62],[2.45,2.55]);
   P.lz=-mix(.22,Math.max(u,.22),vang);P.rz=-P.lz;P.sy=1+lijn(a,[.4,0],[.68,-.15],[.85,.08],[1.1,0])+(a>2.05?veer(2.05,a,.2):0);
   if(lucht){const p=(a-.85)/1.2,s=sin(a*21);P.bx=s*.5;P.by=-s*.5;P.x=sin(p*TAU)*.13;P.kz=-sin(p*TAU)*.08;P.kop.y=4*2.15*p*(1-p)+.1*sin(p*PI);P.kop.rx=-TAU*glad(.04,.94,p);P.kop.ry=PI*glad(0,1,p);P.kop.x=-P.x*.8*(p<.9?1:(1-p)*10)}
   // hij zit achterstevoren: voelen, schrikken, en met een zwaai weer goed draaien
   if(a>=2.05){P.kop.ry=PI+lijn(a,[2.6,0],[2.75,.3],[2.95,-.3],[3.1,0],[3.35,-.35],[3.75,PI+.25],[3.95,PI]);P.kop.y=Math.max(0,veer(2.05,a,-.07));
     const v=glad(2.62,2.8,a)*(1-glad(3.75,4,a));if(v>0){P.lz=-mix(.22,2.5,v)-sin(a*19)*.06*v;P.rz=-P.lz;P.h=.05*Math.abs(sin(a*9))*v}
     const b=glad(4.1,4.35,a)*(1-glad(4.85,5.15,a));P.rz=mix(P.rz,2.55,b);P.kop.rx=.2*b;P.kop.rz=-.12*b;P.kx=.13*b}
   een(k,.85,a,()=>env.geluid.fuutje());een(k,2.05,a,()=>{env.geluid.plof();const p=wereld(f,0,1.45,0).clone();for(let i=0;i<14;i++){const h=i/14*TAU;env.wolk.een(p.x+sin(h)*.45,p.y,p.z+cos(h)*.45,sin(h)*2.2,1.2,cos(h)*2.2,"#ffffff",.5,7)}});een(k,3.75,a,()=>env.geluid.tik())}},
 // kurk: schudden, en dan met een plop de lucht in op een straal schuim
 kur:{roep:"Pas op, onder druk!",d:4.1,f(P,a,k,f,env,dt){
   const s=glad(.1,1.25,a)*(a<1.35?1:0),A=1.35,B=2.65,p=tussen(A,B,a);P.kz=sin(a*47)*.055*s;P.zw=sin(a*39)*.12*s;P.sy=1-.2*s;P.lz=-mix(.22,.06,s);P.rz=-P.lz;P.lx=P.rx=-.35*s;P.kop.y=.025*s*Math.abs(sin(a*30));
   if(a>=A&&a<B){P.h=boog(A,B,4.1,a);P.ky=TAU*2*glad(0,.94,p);P.lx=P.rx=-.35*(1-glad(0,.2,p));P.zw=0;P.kz=sin(p*PI)*.22*cos(p*TAU*2);P.kx=sin(p*PI)*.22*sin(p*TAU*2);P.sy=1-.2*(1-glad(0,.05,p))+.24*glad(0,.05,p)*(1-glad(.05,.45,p))+.08*glad(.75,1,p);P.lz=-lijn(p,[0,.06],[.25,.5],[.55,2.4],[1,2.7]);P.rz=-P.lz;P.bx=sin(a*13)*.35*sin(p*PI);P.by=-P.bx;P.kop.y=.16*(1-glad(0,.3,p))}
   if(a>=B){P.sy=1+.08*(1-glad(B,B+.05,a))+veer(B,a,.36);P.h=boog(B+.12,B+.5,.38,a);P.ky=0;const b=1-glad(3.75,4.05,a);P.lz=-mix(.22,lijn(a,[B,2.7],[3,.75],[3.3,2.5]),b);P.rz=-P.lz}
   if(s>.35)keer(k,dt,34*s,()=>{const h=R()*TAU,p=wereld(f,sin(h)*.5,.3+R()*.3,cos(h)*.5);env.wolk.een(p.x,p.y,p.z,sin(h)*.7,.8+R(),cos(h)*.7,R()<.4?"#fff0c2":"#ffffff",.5,3)});
   if(a>=A&&a<A+.62)keer(k,dt,420,()=>{const h=R()*TAU,q=R()**.5,p=wereld(f,sin(h)*.18,.25,cos(h)*.18);env.wolk.een(p.x,p.y,p.z,sin(h)*q*2.2,(8.5+R()*4)*(1-(a-A)),cos(h)*q*2.2,R()<.35?"#ffe9a8":"#ffffff",.7+R()*.5,11)});
   if(a>=A&&a<B-.25)keer(k.t??={},dt,42,()=>{const p=wereld(f.delen.alles,(R()-.5)*.6,.3,(R()-.5)*.6);env.wolk.een(p.x,p.y,p.z,(R()-.5),-1,(R()-.5),"#fff4d0",.45,3)});
   een(k,.1,a,()=>env.geluid.bruis());een(k,A,a,()=>env.geluid.plop());een(k,B,a,()=>{ringSneeuw(f,env,20,3);env.geluid.plof()})}},
 // dennetje: steekt zijn eigen lampjes aan, van onder naar boven, en dan de ster
 den:{roep:"En nu… lichtjes!",d:5.6,op(f,k){k.l=lampjes();k.g=gloei("#ffd76a",.01);k.g.position.set(0,2.48,.1);f.delen.alles.add(k.l,k.g)},af(f,k){k.l.removeFromParent();k.l.dispose();k.l.material.dispose();k.g.removeFromParent();k.g.material.dispose()},f(P,a,k,f,env,dt){
   const aan=lijn(a,[.35,0],[2,1.15]),uit=glad(4.75,5.4,a);k.l.zet(aan*(1-uit*1.05),a,a>2?(a-2)*5:0);const st=glad(1.95,2.12,a)*(1-glad(4.7,5.2,a));k.g.scale.setScalar(.01+st*(1.7+.2*sin(a*11)+1.5*Math.exp(-Math.max(0,a-2.05)*4)));k.g.material.opacity=(.38+.4*Math.exp(-Math.max(0,a-2.05)*4))*st;
   P.sy=1+lijn(a,[0,0],[.35,-.1],[1.9,.07],[2.15,-.06],[2.4,0])+(a>4.45?veer(4.45,a,.08):0);P.zw=lijn(a,[.3,0],[.8,.3],[1.3,-.3],[1.8,0]);
   P.lz=-lijn(a,[0,.22],[.35,.1],[1.9,1],[2.1,2.55],[4.2,2.45],[4.7,.22]);P.rz=-P.lz;P.ky=TAU*2*glad(2.35,4.35,a);P.h=(a>1.95?boog(1.95,2.3,.45,a):0)+.07*Math.abs(sin(a*9))*glad(2.4,2.6,a)*(1-glad(4.1,4.3,a));
   if(st>.5)keer(k,dt,60,()=>{const h=R()*TAU,p=wereld(f.delen.alles,0,2.48,0);env.fijn.een(p.x,p.y,p.z,sin(h)*1.8,1+R()*1.5,cos(h)*1.8,R()<.5?"#ffcf3f":"#ffffff",.8,3)});
   een(k,.35,a,()=>env.geluid.lampjes());een(k,2.05,a,()=>{const p=wereld(f.delen.alles,0,2.48,0);env.vonk.knal(p.x,p.y,p.z,["#ffcf3f","#ffffff"],34,4,.8);env.geluid.belletje()})}},
 // rendier: de rode neus gaat aan, en dan een achterwaartse salto met een spoor van sterrenstof
 ren:{roep:"Neus aan!",d:4.7,op(f,k){k.g=gloei("#ff1830",.01);k.w=gloei("#ff8a80",.01);k.n=new T.Mesh(eens("neus",()=>bewaar(new T.SphereGeometry(.156,14,10))),new T.MeshBasicMaterial({color:"#ff3b4c",transparent:true,opacity:0}));for(const o of [k.g,k.w,k.n])k.los.kop.add(o);k.n.position.set(0,1.64-NEK.ren,.73);k.g.position.set(0,1.64-NEK.ren,.93);k.w.position.set(0,1.66-NEK.ren,.95)},af(f,k){for(const o of [k.g,k.w,k.n]){o.removeFromParent();o.material.dispose()}},f(P,a,k,f,env,dt){
   const A=1.75,B=3.05,p=tussen(A,B,a),pols=a<1.5?.55+.45*sin(a*TAU*2-PI/2):1,g=glad(.1,.4,a)*(1-glad(4.2,4.6,a))*(a>B+.3?.6+.4*sin(a*TAU*2):pols);k.n.material.opacity=g*.95;k.g.scale.setScalar(.01+g*1.35);k.g.material.opacity=.62*g;k.w.scale.setScalar(.01+g*.34);
   P.kop.rz=sin(a*17)*.09*glad(.2,.5,a)*(1-glad(1.2,1.45,a));const s=glad(.3,.6,a)*(1-glad(1.3,1.5,a));P.by=-Math.max(0,sin(a*13))*.75*s;P.kx=.1*s;P.lx=P.rx=-.5*s;
   P.sy=1+lijn(a,[1.45,0],[1.7,-.2],[1.8,.12],[2.1,0])+(a>B?veer(B,a,.3):0);if(a>1.4&&a<A){const q=glad(1.4,1.7,a);P.lx=P.rx=.9*q;P.kx=.22*q}
   if(a>=A&&a<B){P.h=boog(A,B,3.7,a);P.salto=-TAU*glad(.2,.8,p);const q=sin(PI*tussen(.12,.88,p));P.bx=P.by=-1.15*q;P.lx=P.rx=.9*(1-glad(0,.1,p))-1.35*q;P.kx=.22*(1-glad(0,.12,p));P.lz=-lijn(p,[0,.22],[.14,2.5],[.36,.15],[.66,.15],[.9,2.5]);P.rz=-P.lz;P.kop.rx=.18*q;
     keer(k,dt,95,()=>{const v=wereld(f.delen.alles,(R()-.5)*.7,R()*.6,(R()-.5)*.5);(R()<.6?env.fijn:env.vonk).een(v.x,v.y,v.z,(R()-.5)*1.2,-.4,(R()-.5)*1.2,["#ffcf3f","#ffffff","#ff9a5a"][R()*3|0],.95,1.4)})}
   if(a>=B){const q=1-glad(4.3,4.65,a);P.lz=-mix(.22,lijn(a,[B,2.5],[B+.18,.6],[B+.5,2.5]),q)-sin(a*9)*.1*q*glad(B+.3,B+.6,a);P.rz=-P.lz;P.kop.rx=-.16*q;P.kx=-.07*q}
   een(k,.12,a,()=>env.geluid.neus());een(k,A,a,()=>{env.geluid.fuutje();ringSneeuw(f,env,16,2.6)});een(k,B,a,()=>{ringSneeuw(f,env,24,3.4);env.geluid.plof()})}},
 // kerstbal: verandert in een discobal, met lichtvlekken over de sneeuw
 bal:{roep:"Disco!",d:6.4,op(f,k,env){k.s=new T.Mesh(spiegels(),MAT.goud);k.s.position.y=1.18;k.s.castShadow=true;k.s.scale.setScalar(.9);k.v=vlekken(env,f.parent.position);k.g=gloei("#e7c8ff",.01);k.g.position.set(0,1.25,-.2);f.delen.alles.add(k.s,k.g);f.add(k.v)},af(f,k){k.s.removeFromParent();for(const o of [k.v,k.g]){o.removeFromParent();o.material.dispose()}k.v.dispose()},f(P,a,k,f,env,dt){
   const in_=glad(.35,1.05,a),uit=glad(5,5.6,a),q=in_*(1-uit);k.s.visible=q>.02;k.s.scale.setScalar(mix(.93,1.012,glad(0,.7,q)));k.v.zet(glad(.9,1.5,a)*(1-glad(4.6,5.2,a)),(a-.9)*1.25);k.g.scale.setScalar(.01+q*(3.7+.25*sin(a*8)));k.g.material.opacity=.34*q;
   P.h=lijn(a,[.55,0],[1.45,1.05],[4.6,1.05],[5.45,0])+.07*sin(a*3.4)*q;P.ky=TAU*4*glad(.7,5.5,a);P.sy=1+lijn(a,[.1,0],[.5,-.14],[.8,.06],[1.1,0])+(a>5.45?veer(5.45,a,.2):0);
   P.lz=-mix(.22,.5,q)-.1*sin(a*6.28)*q;P.rz=-P.lz;P.bx=-.35*q+sin(a*6.28)*.18*q;P.by=-.35*q-sin(a*6.28)*.18*q;
   if(a>5.5){const b=glad(5.55,5.75,a)*(1-glad(6.1,6.35,a));P.rz=mix(.22,2.5,b);P.kz=.09*b}
   if(q>.6)keer(k,dt,60,()=>{const h=R()*TAU,y=R()*2-1,s=Math.sqrt(1-y*y),p=wereld(k.s,s*sin(h)*.95,y*.95,s*cos(h)*.95);env.fijn.een(p.x,p.y,p.z,sin(h)*s*1.1,y+.4,cos(h)*s*1.1,["#ffffff","#ffd23f","#ff8fd0","#8fd4ff"][R()*4|0],.55,.6)});
   een(k,.4,a,()=>env.geluid.disco());een(k,5.45,a,()=>ringSneeuw(f,env,14,2.2))}}
};

// ---------- de dansen: b telt de tellen, gelijk voor iedereen, zodat buren samen dansen ----------
const klap=x=>{const i=Math.floor(x),t=x-i,s=glad(0,.42,t);return (i%2?1-s:s)*2-1}; // gaat op elke tel met een tikje naar de andere kant
const DANS={
 pip(P,b){const s=sin(b*PI);P.kz=.2*s;P.x=.1*s;P.bx=-Math.max(0,s)*.55;P.by=-Math.max(0,-s)*.55;P.h=.1*Math.abs(cos(b*PI));const w=.62+.34*sin(b*TAU);P.lz=-w;P.rz=w;P.lx=P.rx=.35;P.kop.rz=-.2*s;P.kop.rx=.07*cos(b*TAU);P.zw=.35*sin(b*PI/4)},
 sne(P,b){const k=klap(b),l=klap(b/2);P.kop.x=.13*k;P.kop.ry=.16*k;P.kop.y=.03*Math.abs(sin(b*PI));P.x=-.06*k;P.sy=1-.05*Math.abs(sin(b*PI));const u=(l+1)/2;P.lz=-mix(.35,2.5,u);P.rz=mix(2.5,.35,u);P.lx=-.5*(1-u);P.rx=-.5*u;P.bx=-.3*Math.max(0,k);P.by=-.3*Math.max(0,-k)},
 kur(P,b){const s=sin(b*PI),d=.5-.5*cos(b*PI/4);P.zw=.62*s;P.kop.ry=-.72*s;P.sy=1-.16*d+.03*cos(b*TAU);P.kz=.07*s;P.lx=-.75+.7*s;P.rx=-.75-.7*s;P.lz=-.3;P.rz=.3;P.bx=.25*s;P.by=-.25*s},
 den(P,b,f){const s=sin(b*PI);f.los.lagen?.forEach((m,i)=>{const q=sin(b*PI-i*.85);P.lagen[i].x=.075*i*q+.03*q;P.lagen[i].rz=-.07*q;P.lagen[i].ry=.3*sin(b*PI/2-i*.7);P.lagen[i].y=.03*Math.max(0,sin(b*TAU-i*.8))});P.h=.09*Math.abs(cos(b*PI));P.lz=-.5-.3*s;P.rz=.5-.3*s;P.lx=P.rx=-.35;P.bx=.25*s;P.by=-.25*s;P.zw=.3*sin(b*PI/4)},
 ren(P,b){const i=Math.floor(b),t=b-i,q=sin(PI*tussen(0,.8,t));P.h=.2*sin(PI*tussen(0,.7,t));if(i%2)P.by=-1.45*q;else P.bx=-1.45*q;P.kx=-.1*q;P.lz=-.75;P.rz=.75;P.lx=P.rx=.45;P.kop.rx=.14*cos(b*TAU);P.kop.rz=.1*klap(b);P.kz=(i%2?.05:-.05)*q;P.sy=1-.05*(1-q)},
 bal(P,b){const k=klap(b),u=(k+1)/2,q=b/4,n=Math.floor(q),w=glad(.86,1,q-n),h=n%2?1-w:w,op=mix(.35,2.55,u),r=1-2*h;P.kz=-.11*k*r;P.x=.09*k*r;P.sy=1+.06*cos(b*TAU);P.h=.05*Math.abs(sin(b*PI));P.rz=mix(op,.55,h);P.rx=mix(-.7*(1-u),.3,h);P.lz=-mix(.55,op,h);P.lx=mix(.3,-.7*(1-u),h);P.bx=-.2*u;P.zw=-.22*k*r}
};
const TEL=2.05; // tellen per seconde
const DUUR=6.4,ster={roep:"Sterretje!",d:8.2,op(f,k){k.s=sterretje();const l=.42;k.s.position.set(0,-l-.12,.06);k.s.rotation.x=PI;k.s.scale.setScalar(.01);f.delen.aR.add(k.s)},af(f,k){k.s.removeFromParent();for(const o of [k.s.kool,k.s.gl,k.s.wit])o.material.dispose()},
 f(P,a,k,f,env,dt){
   const A=.95,B=7.1,aan=a>A&&a<B?1:0,brand=tussen(A,B,a),s=k.s,v0=k.nauw.v,z=glad(.05+.4*v0,.35+.35*v0,a)*(1-glad(7.75-.6*v0,8.05-.65*v0,a));s.scale.setScalar(Math.max(.01,z));
   const top=mix(.86,.08,brand);s.staaf.scale.set(1,top,1);s.staaf.position.y=.06;const y=.06+top;
   const zw=glad(1.5,2,a)*(1-glad(6.6,7.1,a)),w=a*3.6;
   // eerst voorzichtig aansteken, dan rondjes en achten schrijven
   P.rx=lijn(a,[0,0],[.5,-1.25],[1.2,-1.35],[1.7,-2.15],[7,-2.1],[7.7,-.3],[8.1,0])+zw*.42*sin(w);P.rz=lijn(a,[0,.22],[.5,.1],[1.2,.1],[1.7,.3],[7,.3],[7.8,.22])+zw*.38*mix(sin(w+PI/2),sin(w*.5),glad(3.9,4.7,a));
   const nr=k.nauw.r,nv=k.nauw.v;P.rz=mix(P.rz,P.rz*.5-.12,nr);P.rx=mix(P.rx,Math.min(P.rx,-2.95*glad(.05,.5,a)*(1-glad(7.2,8,a))+P.rx*.02),nv);
   P.lz=-lijn(a,[0,.22],[1.6,.22],[1.9,.75],[6.8,.75],[7.4,.22]);P.kz=zw*.07*sin(w*.5);P.kop.rx=lijn(a,[.3,0],[.7,.16],[1.2,.12],[1.6,-.14],[6.8,-.14],[7.3,.12],[7.9,0]);P.kop.ry=zw*.14*sin(w)+.2*glad(.3,.6,a)*(1-glad(7,7.6,a));P.h=zw*.06*Math.abs(sin(w));
   const fl=.8+R()*.4;s.kool.visible=s.gl.visible=s.wit.visible=!!aan;s.kool.position.set(0,y,0);s.gl.position.set(0,y,0);s.wit.position.set(0,y,0);s.kool.scale.setScalar(.07*fl);s.gl.scale.setScalar(1.25*fl);s.gl.material.opacity=.5;s.wit.scale.setScalar(.5*fl);
   if(aan){const p=wereld(s,0,y,0).clone(),v=k.p||p;keer(k,dt,210,()=>{const h=R()*TAU,c=R()*2-1,q=Math.sqrt(1-c*c),kr=2.6+R()*2.6,u=R();env.fijn.een(mix(v.x,p.x,u),mix(v.y,p.y,u),mix(v.z,p.z,u),q*cos(h)*kr,c*kr+.6,q*sin(h)*kr,R()<.6?"#ffd36b":"#fff3cf",.22+R()*.28,3)});
     // het licht blijft even hangen, zodat je ziet wat hij schrijft
     keer(k.t??={},dt,110,()=>{const u=R();env.fijn.een(mix(v.x,p.x,u),mix(v.y,p.y,u),mix(v.z,p.z,u),0,0,0,"#ffb43d",.7,.12)});k.p=p}
   if(a>=B&&a<B+.7)keer(k,dt,14,()=>{const p=wereld(s,0,y,0);env.wolk.een(p.x,p.y,p.z,(R()-.5)*.4,.9,(R()-.5)*.4,"#b9bfd3",.8,-.4)});
   een(k,A,a,()=>env.geluid.sis());een(k,B,a,()=>env.geluid.uit())}};

// ---------- juichen: drie sprongen met de armen omhoog, de tweede met een draai, en confetti ----------
const FEEST=["#ff4d5e","#ffcf3f","#4cc9ff","#7dff9b","#ff8fd0","#ffffff"];
const juich={roep:"Hup hup!",d:3.4,f(P,a,k,f,env){
  const S=[[.38,.92,.62],[1.12,1.84,1.05],[2.02,2.54,.6]];let lucht=0;P.h=0;
  for(const [b,e,h] of S){P.h+=boog(b,e,h,a);lucht+=glad(b-.06,b+.1,a)*(1-glad(e-.08,e+.06,a))}
  // door de knieën, afzetten, en na elke landing even inveren
  P.sy=1+lijn(a,[0,0],[.3,-.2],[.42,.12],[.8,0],[.96,-.16],[1.02,-.18],[1.16,.14],[1.6,0],[1.88,-.17],[1.94,-.17],[2.06,.1],[2.4,0],[2.58,-.14],[2.8,.04],[3,0]);
  const w=sin(a*17),op=lijn(a,[0,.22],[.3,.5],[.45,2.62],[2.7,2.55],[3.3,.22]);P.lz=-op-w*.16*glad(.4,.6,a)*(1-glad(2.7,3,a));P.rz=op-w*.16*glad(.4,.6,a)*(1-glad(2.7,3,a));P.lx=P.rx=lijn(a,[0,0],[.28,.5],[.45,-.1],[2.7,-.1],[3.2,0]);
  P.bx=-.45*lucht;P.by=.45*lucht;if(a>1.05&&a<1.9){P.bx=P.by=.5*lucht}
  const dr=glad(1.12,1.84,a);P.ky=dr>=1?0:dr*TAU;P.kop.rx=-.2*glad(.35,.5,a)*(1-glad(2.7,3.1,a));P.kop.rz=.12*sin(a*8.5)*glad(.4,.7,a)*(1-glad(2.6,3,a));P.kz=.06*sin(a*8.5)*(1-glad(2.5,2.9,a));
  een(k,.02,a,()=>env.geluid.hoera());
  S.forEach(([b,e],i)=>{een(k,(b+e)/2,a,()=>{const p=wereld(f,0,2.5,.1).clone();for(let j=0;j<(i===1?110:60);j++){const h=R()*TAU,q=.8+R()*(i===1?3.4:2.4);env.wolk.een(p.x+sin(h)*(.5+R()*.5),p.y+(R()-.5)*1.1,p.z+cos(h)*.4,sin(h)*q,1.6+R()*3.6,cos(h)*q*.7,FEEST[R()*6|0],1.1+R()*.7,5.2)}});een(k,e,a,()=>ringSneeuw(f,env,12,2))})}};

// ---------- boe roepen: handen aan de mond, drie keer roepen met geluidsgolven, dan boos stampen ----------
const GOLF=()=>eens("golf",()=>bewaar(new T.TorusGeometry(1,.085,8,30)));
// een boos gezicht: schuine wenkbrauwen en een open mond over de glimlach. [ogen y, z, afstand, grootte, mond y, z, breed]
const BOOS={pip:[1.81,.51,.2,.145,1.47,.6,.13],sne:[1.84,.48,.2,.12,1.5,.5,.2],kur:[1.76,.6,.23,.15,1.47,.655,.2],den:[1.36,.56,.2,.15,1.08,.66,.17],ren:[1.86,.45,.2,.14,1.44,.645,.15],bal:[1.32,.74,.25,.17,.97,.8,.2]};
function gezicht(f){const [y,z,d,s,my,mz,b]=BOOS[f.fig],o=f.los.kop||f.los.lagen?.[1]||f.delen.lijf,y0=o.rust||0,g=new T.Group(),w=eens("wenk"+f.fig,()=>{const q=new Bouw();for(const k of [-1,1])q.add(blok(s*2.3,s*.62,s*.8,s*.25),"#141a33",k*d*1.05,y+s*1.2,z+s*.42,{rz:k*.42});return bewaar(q.geo())}),m=eens("roep"+f.fig,()=>{const q=new Bouw();q.add(bol(1,18,14),"#4a0f1f",0,0,0,{sx:b,sy:.17,sz:.1});q.add(bol(1,14,10),"#ff6b7a",0,-.075,.045,{sx:b*.62,sy:.07,sz:.07});return bewaar(q.geo())});
  g.position.y=-y0;g.w=new T.Mesh(w,MAT.stof);g.m=new T.Mesh(m,MAT.stof);g.m.position.set(0,my,mz);g.add(g.w,g.m);o.add(g);return g}
const boe={roep:"Boeoe!",d:4,op(f,k){k.b=gezicht(f);k.g=Array.from({length:6},()=>{const m=new T.Mesh(GOLF(),new T.MeshBasicMaterial({color:"#b79bff",transparent:true,opacity:0,depthWrite:false}));m.visible=false;f.delen.alles.add(m);return m})},af(f,k){k.b.removeFromParent();for(const m of k.g){m.removeFromParent();m.material.dispose()}},
 f(P,a,k,f,env){
  const B=[.42,1.04,1.66],roep=B.map((b,i)=>glad(b-.04,b+.1,a)*(1-glad(b+(i<2?.34:.6),b+(i<2?.52:.85),a))),r=Math.max(...roep),haal=Math.max(...B.map(b=>glad(b-.3,b-.1,a)*(1-glad(b-.08,b+.04,a))));
  // de handen vormen een toeter bij de mond
  const mond=glad(.05,.32,a)*(1-glad(2.45,2.72,a)),st=glad(2.62,2.8,a)*(1-glad(3.65,3.95,a));
  P.lx=P.rx=-1.95*mond-.15*st;P.lz=-mix(.22,-.42,mond)-.5*st;P.rz=-P.lz;P.kx=.15*r-.12*haal;P.sy=1+.05*haal-.03*r;P.kop.rx=-.06*r-.16*haal;const vis=glad(.04,.2,a)*(1-glad(3.72,3.92,a));k.b.visible=vis>.02;k.b.w.position.y=(1-vis)*.1;k.b.w.scale.setScalar(Math.max(.01,mix(.85,1,vis)));k.b.m.scale.set(vis*mix(1,.92,r)+.01,vis*mix(.5,1.15,Math.max(r,.55*st))+.01,1);P.kop.rz=.07*sin(a*26)*r;P.kz=.03*sin(a*26)*r;
  // stampen: links, rechts, links, met een nee schuddend hoofd
  [2.95,3.25,3.55].forEach((s,i)=>{const o=glad(s-.24,s-.08,a)*(1-glad(s-.05,s,a)),m=i%2?1:-1;P[i%2?"by":"bx"]-=1.05*o;P.kz+=.13*m*o*-1;P.h+=.1*o;P.sy+=a>s?-.09*Math.exp(-(a-s)*14):0;een(k,s,a,()=>{env.geluid.stamp();const p=wereld(f,m*.35,.08,.25).clone();for(let j=0;j<14;j++){const h=R()*TAU,q=1+R()*2;env.wolk.een(p.x,p.y,p.z,sin(h)*q,.8+R()*1.4,cos(h)*q,"#ffffff",.4+R()*.3,6)}})});
  P.kop.ry=.42*sin((a-2.7)*13)*st;P.zw=.1*sin((a-2.7)*13)*st;
  een(k,B[0]-.02,a,()=>env.geluid.boe());
  // de golven komen uit de mond en worden groter
  const y={den:1.25,bal:1.2}[f.fig]||1.62;k.g.forEach((g,i)=>{const p=tussen(0,.75,a-B[i>>1]-(i%2)*.17);g.visible=p>0&&p<1;if(!g.visible)return;g.position.set(0,y+.1*p,1.05+p*1.35);g.scale.set(mix(.16,.78,p),mix(.16,.78,p),1);g.material.opacity=.9*(1-p)*glad(0,.12,p)})}};

// ---------- beginnen, bijwerken en netjes ophouden ----------
const leeg=()=>({lx:0,rx:0,lz:-.22,rz:.22,bx:0,by:0,kx:0,kz:0,ky:0,zw:0,salto:0,x:0,h:0,sy:1,kop:{x:0,y:0,rx:0,ry:0,rz:0},lagen:[0,1,2].map(()=>({x:0,y:0,ry:0,rz:0}))});
const keuze=(wat,f)=>wat==="ster"?ster:wat==="juich"?juich:wat==="boe"?boe:wat==="dans"?{d:DUUR,roep:"Dansen!",f(P,a,k,f,env){DANS[f.fig](P,env.t*TEL,f)}}:KUNSTJES[f.fig];
function begin(f,wat,env,{d}={}){stop(f);const s=keuze(wat,f);if(!s)return false;const k=f.kunst={wat,def:s,a:0,d:d||s.d};k.los=splits(f);s.op?.(f,k,env);return s}
// ophouden kan altijd, ook halverwege: de spullen verdwijnen en alles veert zacht terug
function stop(f){const k=f.kunst;if(!k)return;f.kunst=null;f.hoog=0;k.def.af?.(f,k);const r=f.delen.alles.rotation;r.x-=Math.round(r.x/TAU)*TAU;r.y-=Math.round(r.y/TAU)*TAU;f.na_=.5;f.van={p:f.delen.alles.position.clone(),r:[r.x,r.y,r.z]}}
const zetDeel=(m,q)=>{m.position.set(q.x,m.rust+q.y,0);m.rotation.set(q.rx||0,q.ry,q.rz)};
function beeld(f,dt,env){
  const k=f.kunst,{alles,aL,aR,bL,bR}=f.delen;
  if(!k){if(!f.na_)return;f.na_=Math.max(0,f.na_-dt);const q=zacht(13,dt),n=o=>{for(const a of ["x","y","z"]){o.rotation[a]-=Math.round(o.rotation[a]/TAU)*TAU;o.rotation[a]*=1-q}};const g=1-glad(0,.42,.5-f.na_);alles.position.set(f.van.p.x*g,f.van.p.y*g,f.van.p.z*g);alles.rotation.set(...f.van.r.map(x=>x*g));aL.rotation.y*=1-q;aR.rotation.y*=1-q;
    for(const m of f.los?.delen||[]){n(m);m.position.x*=1-q;m.position.y+=(m.rust-m.position.y)*q}if(!f.na_){alles.position.x=alles.position.z=aL.rotation.y=aR.rotation.y=0;heel(f)}return}
  k.a+=dt;if(k.a>=k.d)return stop(f);
  const P=leeg(),a=k.a;
  // staat er iemand vlak naast of voor, dan blijven de armen en het sterretje aan de eigen kant
  const b=env.buur?.(f)||{l:0,r:0,v:0},n=k.nauw||={...b},z=zacht(6,dt);for(const i in n)n[i]+=(b[i]-n[i])*z;k.def.f(P,a,k,f,env,dt);const vrij=1-glad(.9,1.5,P.h),L=LEDEN[f.fig][0];
  const e=glad(0,.22,a)*(1-glad(k.d-.26,k.d,a)),m=(v,r=0)=>r+(v-r)*e;P.lz=m(P.lz,-.22);P.rz=m(P.rz,.22);const zij=Math.max(n.l,n.r);P.x*=1-.75*zij;P.kz*=1-.5*zij;
  const draai=(rz,w)=>{const u=.62*Math.abs(sin(rz));return Math.acos(clamp((Math.max(.97,L+.34)-L-.2)/Math.max(u,.14),0,1))*w*vrij*.94};aL.rotation.y=draai(P.lz,n.l);aR.rotation.y=-draai(P.rz,k.wat==="ster"?0:n.r);
  aL.rotation.x=m(P.lx);if(!(f.gooi>0))aR.rotation.x=m(P.rx);aL.rotation.z=P.lz;if(!(f.gooi>0))aR.rotation.z=P.rz;bL.rotation.x=m(P.bx);bR.rotation.x=m(P.by);
  const s=P.salto,c=1.2,h=m(P.h+(P.h<.5?.36*Math.abs(sin(P.kz)):0));alles.rotation.set(m(P.kx)+s,P.ky+m(P.zw),m(P.kz));alles.position.set(m(P.x),h+(s?c*(1-cos(s)):0),s?-c*sin(s):0);f.hoog=h+(k.los.kop?Math.max(0,m(P.kop.y)-.12):0);
  const y=m(P.sy,1);alles.scale.set(1/Math.sqrt(y),y,1/Math.sqrt(y));
  const l=k.los,d=q=>({x:m(q.x),y:m(q.y),rx:m(q.rx||0),ry:q.ry>PI*.9?q.ry:m(q.ry),rz:m(q.rz)});if(l.kop)zetDeel(l.kop,d(P.kop));l.lagen?.forEach((o,i)=>zetDeel(o,d(P.lagen[i])))}
// alles één keer aanmaken voordat het bord in beeld komt, zodat het eerste kunstje niet hapert
// eigen deeltjes: fijne vonken en wolkjes van sneeuw of schuim, los van die van het spelbord
const vonkjes=scene=>{const fijn=W3.deeltjes(scene,1800),wolk=W3.deeltjes(scene,900,T.NormalBlending);fijn.material.size=.2;wolk.material.size=.44;return {fijn,wolk,stap(dt){fijn.stap(dt);wolk.stap(dt)}}};
function klaar(scene){const g=new T.Group();g.visible=false;const f=W3.figuur("bal"),env={grond:()=>0};f.position.set(0,0,0);const o=new T.Group();o.add(f);const k=begin(f,"kunst",env);const d=W3.figuur("den");begin(d,"kunst",env);const r=W3.figuur("ren");begin(r,"ster",env);const q=W3.figuur("bal");begin(q,"boe",env);for(const m of q.kunst.g)m.visible=true;g.add(o,d,r,q);scene.add(g);for(const id of Object.keys(LEDEN)){const q=W3.figuur(id);splits(q);heel(q)}return ()=>{for(const m of [f,d,r,q])stop(m);g.removeFromParent()}}
return {begin,stop,beeld,klaar,vonkjes,TEL,KUNSTJES};
})();
