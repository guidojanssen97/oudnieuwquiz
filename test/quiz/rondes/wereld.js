// wereld.js: 3D-gereedschap voor het spelbord en de minigames (alleen op de tv).
// Bouwt alles uit eenvoudige vormen: figuren, bomen, huizen, lucht, sneeuw en vuurwerk. Geen plaatjes van anderen.
window.W3=(()=>{
const T=THREE,TAU=Math.PI*2,R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,zacht=(k,dt)=>1-Math.exp(-k*dt);
let zaad=11;const sr=()=>(zaad=(zaad*16807)%2147483647)/2147483647; // vaste toevalsreeks, zodat het decor elke keer gelijk is
const herzaad=n=>{zaad=n};

// ---------- vormen samenvoegen tot één geheel met kleuren per punt ----------
const M4=new T.Matrix4(),Q4=new T.Quaternion(),E3=new T.Euler(),V1=new T.Vector3(),V2=new T.Vector3(),C1=new T.Color();
class Bouw{
  constructor(){this.d=[]}
  add(g,kleur,x=0,y=0,z=0,o={}){const s=o.s??1;E3.set(o.rx||0,o.ry||0,o.rz||0);M4.compose(V1.set(x,y,z),Q4.setFromEuler(E3),V2.set((o.sx??1)*s,(o.sy??1)*s,(o.sz??1)*s));
    const h=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(M4);C1.set(kleur);this.d.push([h,C1.r,C1.g,C1.b,o.top?new T.Color(o.top):null,this.deel]);return this}
  geo(){let n=0;for(const [g] of this.d)n+=g.attributes.position.count;const p=new Float32Array(n*3),m=new Float32Array(n*3),c=new Float32Array(n*3);let i=0;
    for(const [g,r,gg,b,top] of this.d){const a=g.attributes.position,k=a.count;p.set(a.array,i*3);m.set(g.attributes.normal.array,i*3);let lo=1e9,hi=-1e9;if(top)for(let j=0;j<k;j++){lo=Math.min(lo,a.getY(j));hi=Math.max(hi,a.getY(j))}
      for(let j=0;j<k;j++){const t=top?(a.getY(j)-lo)/(hi-lo||1):0;c[(i+j)*3]=top?mix(r,top.r,t):r;c[(i+j)*3+1]=top?mix(gg,top.g,t):gg;c[(i+j)*3+2]=top?mix(b,top.b,t):b}i+=k}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("normal",new T.BufferAttribute(m,3));g.setAttribute("color",new T.BufferAttribute(c,3));this.d=[];return g}
  mesh(mat=MAT.stof,schaduw=true){const m=new T.Mesh(this.geo(),mat);m.castShadow=schaduw;m.receiveShadow=true;return m}
}
// vormen die meer werelden delen, blijven altijd in het videogeheugen staan (bewaar): opruimen slaat ze over
const bewaar=g=>{for(const q of g.isBufferGeometry?[g]:Object.values(g))q.bewaar=true;return g},memo=f=>{const c={};return (...a)=>c[a.join()]??=bewaar(f(...a))};
const bol=memo((r=1,a=18,b=12)=>new T.SphereGeometry(r,a,b)),halve=memo((r=1)=>new T.SphereGeometry(r,20,8,0,TAU,0,Math.PI/2)),cil=memo((a,b,h,s=16)=>new T.CylinderGeometry(a,b,h,s)),kegel=memo((r,h,s=16)=>new T.ConeGeometry(r,h,s)),ring=memo((r,d,a=TAU)=>new T.TorusGeometry(r,d,10,26,a)),pil=memo((r,h)=>new T.CapsuleGeometry(r,h,5,12)),doos=memo((a,b,c)=>new T.BoxGeometry(a,b,c));
const blok=memo((w,h,d,r=.12,s=5)=>{const g=new T.BoxGeometry(1,1,1,s,s,s).toNonIndexed(),p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),b=[w/2-r,h/2-r,d/2-r];for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const q=[Math.sign(v.x),Math.sign(v.y),Math.sign(v.z)];v.normalize();p.setXYZ(i,b[0]*q[0]+v.x*r,b[1]*q[1]+v.y*r,b[2]*q[2]+v.z*r);n.setXYZ(i,v.x,v.y,v.z)}return g});
const ster=memo((r,d=.2)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;s[i?"lineTo":"moveTo"](Math.cos(a)*q,Math.sin(a)*q)}s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:r*.09,bevelThickness:r*.09,bevelSegments:2});g.translate(0,0,-d/2);return g});
const punt=memo((w,h,d)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g});
const MAT={stof:new T.MeshStandardMaterial({vertexColors:true,roughness:.72}),glans:new T.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.05}),goud:new T.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.75}),licht:new T.MeshBasicMaterial({vertexColors:true}),ijs:new T.MeshStandardMaterial({color:"#a8e4ff",roughness:.08,metalness:.1,transparent:true,opacity:.86})};

// figuren vangen iets meer omgevingslicht, zodat ze los komen van de achtergrond
MAT.fig=MAT.stof.clone();MAT.figglans=MAT.glans.clone();
for(const m of Object.values(MAT))m.envMapIntensity=m===MAT.glans?.75:m===MAT.figglans?.95:m===MAT.fig?.62:m===MAT.goud||m===MAT.ijs?1:.38;

// ---------- figuren: kijken naar +z, voeten op 0, ongeveer 2,2 hoog ----------
function ogen(b,y,z,d,s=.17,w=true){for(const k of [-1,1]){if(w)b.add(bol(),"#ffffff",k*d,y,z,{sx:s*1.05,sy:s*1.4,sz:s*.55});b.add(bol(),"#141a33",k*d*.94,y-.01,z+s*.3,{sx:s*.62,sy:s*.95,sz:s*.42});b.add(bol(1,8,6),"#ffffff",k*d*.94+s*.22,y+s*.36,z+s*.66,{s:s*.24})}}
const mond=(b,y,z,r=.16,k="#7a1f2e")=>b.add(new T.TorusGeometry(r,.032,6,14,Math.PI*.8),k,0,y,z,{rz:Math.PI*1.1});
const arm=(mouw,hand,l=.42)=>()=>new Bouw().add(pil(.12,l),mouw,0,-l*.45,0).add(bol(.2),hand,0,-l-.08,.02).add(bol(.08),hand,.13,-l+.02,.1);
const been=(broek,schoen,h=.3)=>()=>new Bouw().add(cil(.12,.13,h,10),broek,0,-h/2,0).add(bol(),schoen,0,-h+.02,.09,{sx:.21,sy:.15,sz:.31});
const lijven={
 pip(b){b.add(bol(1,24,16),"#22407f",0,.98,0,{sx:.72,sy:.84,sz:.64});b.add(bol(1,32,24),"#ffffff",0,.92,.24,{sx:.54,sy:.68,sz:.5});b.deel="kop";b.add(bol(1,24,16),"#22407f",0,1.78,0,{sx:.6,sy:.54,sz:.55});
  for(const k of [-1,1])b.add(bol(),"#ffffff",k*.2,1.76,.27,{sx:.27,sy:.31,sz:.3});ogen(b,1.81,.51,.2,.145,false);b.add(kegel(.17,.34,14),"#ff9a1f",0,1.63,.64,{rx:Math.PI/2,sx:1.25,sz:.75});b.deel="";
  b.add(ring(.56,.13),"#38bdf8",0,1.36,.04,{rx:Math.PI/2,sy:.95});b.add(blok(.24,.55,.13,.05),"#38bdf8",.28,1.1,.55,{rz:-.12,rx:-.1});b.add(blok(.25,.09,.14,.04),"#ffffff",.3,.95,.565,{rz:-.12});
  b.deel="kop";b.add(halve(.57),"#38bdf8",0,1.93,-.02,{sy:.86});b.add(ring(.55,.1),"#ffffff",0,1.96,-.02,{rx:Math.PI/2,sy:.95});b.add(bol(.17),"#ffffff",0,2.47,-.02)},
 sne(b){b.add(bol(1,24,16),"#ffffff",0,.86,0,{sx:.76,sy:.72,sz:.72});for(const y of [.7,.98])b.add(bol(.075),"#1c2440",0,y,.71);b.deel="kop";b.add(bol(1,24,16),"#ffffff",0,1.72,0,{sx:.59,sy:.54,sz:.56});ogen(b,1.84,.48,.2,.12);b.add(kegel(.1,.56,12),"#ff8a1f",0,1.68,.78,{rx:Math.PI/2});mond(b,1.62,.52,.2,"#1c2440");b.deel="";
  b.add(ring(.5,.13),"#e5344a",0,1.32,0,{rx:Math.PI/2,sy:.95});b.add(blok(.25,.6,.14,.05),"#e5344a",-.28,1.04,.6,{rz:.14,rx:-.12});b.add(blok(.26,.1,.15,.04),"#ffffff",-.31,.86,.63,{rz:.14});
  b.deel="kop";b.add(cil(.62,.62,.07,26),"#27304f",0,2.13,-.02,{rx:-.08});b.add(cil(.44,.4,.55,24),"#27304f",0,2.42,-.05,{rx:-.08});b.add(cil(.425,.415,.13,24),"#e5344a",0,2.23,-.03,{rx:-.08})},
 kur(b){b.add(cil(.52,.55,.8,24),"#c9955c",0,.74,0,{top:"#e8bf87"});b.add(cil(.55,.5,.09,24),"#b57f47",0,.38,0);for(const [x,y,z] of [[-.3,.6,.43],[.34,.9,.4],[.1,.52,.53],[-.42,1,.3]])b.add(bol(.05),"#9c6a37",x,y,z);
  b.deel="kop";b.add(cil(.58,.58,.12,24),"#c98f1a",0,1.18,0);b.add(bol(1,26,18),"#ffc933",0,1.68,0,{sx:.76,sy:.62,sz:.7});ogen(b,1.76,.6,.23,.15);mond(b,1.6,.67,.2);for(const k of [-1,1])b.add(bol(),"#ff9d5c",k*.46,1.56,.5,{sx:.12,sy:.08,sz:.06});
  for(let i=0;i<4;i++)b.add(ring(.7,.022,Math.PI),"#eef2ff",0,1.7,0,{ry:i*Math.PI/4+.39,sy:.94});b.add(cil(.24,.24,.06,18),"#e5344a",0,2.31,0)},
 den(b){b.add(cil(.22,.26,.4,12),"#7a4a26",0,.45,0);[[.98,.95,.86],[.8,.9,1.34],[.58,.85,1.84]].forEach(([r,h,y],i)=>{b.deel="laag"+i;b.add(kegel(r,h,22),"#1d8a55",0,y,0,{top:"#4fd58f"});b.add(new T.ConeGeometry(r*.5,h*.5,22,1),"#f4fbff",0,y+h*.262,0,{s:1})});
  b.deel="laag1";ogen(b,1.36,.56,.2,.15);mond(b,1.2,.63,.17);const k=["#ff4d5e","#ffcf3f","#4cc9ff","#ff8fd0"];for(let i=0;i<8;i++){const a=i*TAU/8+.4;b.deel="laag0";b.add(bol(.1),k[i%4],Math.sin(a)*.86,.52,Math.cos(a)*.86)}for(let i=0;i<5;i++){const a=i*TAU/5+.65;b.deel="laag1";b.add(bol(.085),k[(i+1)%4],Math.sin(a)*.68,1.02,Math.cos(a)*.68)}
  b.deel="laag2";b.add(ster(.3,.12),"#ffd23f",0,2.48,0)},
 ren(b){b.add(bol(1,24,16),"#9a6238",0,.92,0,{sx:.64,sy:.72,sz:.6});b.add(bol(1,32,24),"#e0bb8e",0,.84,.22,{sx:.42,sy:.53,sz:.45});b.deel="kop";b.add(bol(1,24,16),"#a86d40",0,1.72,0,{sx:.56,sy:.55,sz:.52});b.add(bol(),"#e6c49a",0,1.55,.4,{sx:.36,sy:.27,sz:.3});b.add(bol(.15),"#ff3344",0,1.64,.73);ogen(b,1.86,.45,.2,.14);
  for(const k of [-1,1]){b.add(bol(),"#a86d40",k*.6,1.92,-.05,{sx:.28,sy:.13,sz:.1,rz:k*.45});b.add(pil(.06,.55),"#6d4527",k*.3,2.42,-.05,{rz:-k*.4});b.add(pil(.05,.28),"#6d4527",k*.56,2.55,-.05,{rz:-k*1.1});b.add(pil(.05,.2),"#6d4527",k*.24,2.62,-.05,{rz:k*.5})}
  b.deel="";b.add(ring(.45,.12),"#1fa866",0,1.31,0,{rx:Math.PI/2});b.add(bol(.12),"#ffcf3f",0,1.16,.52)},
 bal(b){b.add(bol(1,30,22),"#8f4fe0",0,1.18,0,{sx:.86,sy:.84,sz:.82});for(const [y,r] of [[1.55,.74],[.72,.68]])b.add(ring(r,.05),"#ffcf3f",0,y,0,{rx:Math.PI/2,sy:.95});ogen(b,1.32,.74,.25,.17);mond(b,1.08,.82,.2);b.add(cil(.24,.28,.2,18),"#ffcf3f",0,2.07,0);b.add(ring(.16,.045),"#ffcf3f",0,2.28,0);for(const k of [-1,1])b.add(bol(),"#ff8fd0",k*.5,1.08,.64,{sx:.12,sy:.08,sz:.06})}};
const LEDEN={pip:[.66,1.18,"#22407f","#22407f","#ff9a1f","#ff9a1f",-.5],sne:[.7,1.12,"#7a4b2a","#e5344a","#27304f","#27304f"],kur:[.55,1.02,"#c9955c","#ffffff","#9c6a37","#e5344a"],den:[.72,.98,"#1d8a55","#e5344a","#7a4a26","#7a4a26"],ren:[.56,1.16,"#9a6238","#6d4527","#6d4527","#3f2716"],bal:[.82,1.12,"#8f4fe0","#ffffff","#5a2f9e","#ffcf3f"]};
const vorm=memo(id=>{const b=new Bouw();lijven[id](b);const L=LEDEN[id];return {lijf:b.geo(),arm:arm(L[2],L[3])().geo(),been:been(L[4],L[5])().geo()}});
// een los deel van een figuur, met het draaipunt op hoogte y; "" is de romp
const deelVan=memo((id,deel,y=0)=>{const b=new Bouw();lijven[id](b);b.d=b.d.filter(d=>(d[5]||"")===deel);return b.geo().translate(0,-y,0)});
function figuur(id,{glans=id==="bal"||id==="kur"}={}){
  const v=vorm(id),L=LEDEN[id],g=new T.Group(),alles=new T.Group(),mat=glans?MAT.figglans:MAT.fig,me=(q,x,y,o=alles)=>{const m=new T.Mesh(q,mat);m.castShadow=true;m.receiveShadow=true;m.position.set(x,y,0);o.add(m);return m};
  const lijf=me(v.lijf,0,0),aL=me(v.arm,-L[0],L[1]),aR=me(v.arm,L[0],L[1]),bL=me(v.been,-.25,.34),bR=me(v.been,.25,.34);g.add(alles);
  return Object.assign(g,{fig:id,delen:{alles,lijf,aL,aR,bL,bR},doe:"rust",fase:R()*9,plat:1})}
// houding per beeld: rust, ren, sprong, juich, sip, duw, val, zit, draag, trek
function beweeg(f,dt,t,tempo=1){
  const {alles,lijf,aL,aR,bL,bR}=f.delen;f.fase+=dt*(f.doe==="ren"?11*tempo:f.doe==="juich"?9:f.doe==="trek"?7:2.6);const s=Math.sin(f.fase),c=Math.cos(f.fase),k=zacht(16,dt);let lz=-.22,rz=.22,lx=0,rx=0,bx=0,by=0,ry=0,h=0,kx=0,kz=0,sy=1;
  if(f.doe==="rust"){h=0;sy=1+s*.018;lx=s*.1;rx=-s*.1}
  if(f.doe==="ren"){lx=s*1.05;rx=-s*1.05;bx=-s*.95;by=s*.95;h=Math.abs(c)*.16;kx=.14;kz=s*.05;lz=-.35;rz=.35}
  if(f.doe==="sprong"){lz=-2.5;rz=2.5;bx=-.5;by=.4;sy=1.07}
  if(f.doe==="juich"){lz=-2.6+s*.25;rz=2.6+s*.25;h=Math.abs(s)*.55;sy=1+Math.abs(s)*.06;bx=s*.2;by=-s*.2}
  if(f.doe==="sip"){kx=.34;lz=-.08;rz=.08;lx=-.3;rx=-.3;sy=.95+s*.01}
  if(f.doe==="duw"){lx=rx=-1.45;lz=-.05;rz=.05;kx=.25;bx=-s*.5;by=s*.5}
  if(f.doe==="trek"){lx=-1.3+s*.2;rx=-1.3+s*.2;kx=-.35+s*.12;bx=-.4;by=.3}
  if(f.doe==="val"){lz=-2+s*.6;rz=2-s*.6;ry=1;kz=s*.4}
  if(f.doe==="zit"){bx=by=-1.45;lx=rx=-.75;h=-.12;kz=s*.02}
  if(f.doe==="draag"){lz=-2.95;rz=2.95;bx=-s*.7;by=s*.7;h=Math.abs(c)*.1}
  // een worp met de rechterarm, bovenop de gewone houding: f.gooi telt af van 1 naar 0
  if(f.gooi>0){const q=1-(f.gooi=Math.max(0,f.gooi-dt*1.9));if(q<.45){rx=-3.5;rz=.5;kx=-.24;sy=.94}else if(q<.8){rx=-.9;rz=.05;kx=.3;sy=1.05}}
  const na=(o,a,v)=>{o.rotation[a]+=(v-o.rotation[a])*k};na(aL,"x",lx);na(aL,"z",lz);na(aR,"x",rx);na(aR,"z",rz);na(bL,"x",bx);na(bR,"x",by);na(alles,"x",kx);na(alles,"z",kz);if(ry)alles.rotation.y+=dt*9;else alles.rotation.y+=(0-(((alles.rotation.y+Math.PI)%TAU+TAU)%TAU-Math.PI))*k;
  alles.position.y+=(h-alles.position.y)*(f.doe==="ren"||f.doe==="juich"?1:k);const p=sy*f.plat;alles.scale.y+=(p-alles.scale.y)*zacht(20,dt);alles.scale.x=alles.scale.z=1/Math.sqrt(Math.max(.3,alles.scale.y));f.na?.(dt)}

// ---------- decorstukken (geven een Bouw terug of vullen er een) ----------
const P={
 den(b,x,y,z,s=1,k=0){const g=["#17795c","#1f8a5f","#136a57"][k%3];b.add(cil(.22,.3,.9,8),"#6b4327",x,y+.35*s,z,{s});[[1.5,1.7,1.45],[1.2,1.55,2.45],[.85,1.4,3.4]].forEach(([r,h,q])=>{b.add(kegel(r,h,9),g,x,y+q*s,z,{s,ry:k});b.add(kegel(r*.72,h*.6,9),"#ffffff",x,y+(q+h*.235)*s,z,{s,ry:k})})},
 rots(b,x,y,z,s=1,kl="#8292b8"){b.add(new T.DodecahedronGeometry(1),kl,x,y,z,{s,sy:.75,rx:sr()*3,ry:sr()*3});b.add(bol(.8,10,6),"#ffffff",x,y+.42*s,z,{s,sy:.42})},
 huis(b,l,x,y,z,ry,kl,w=3,h=3.2,soort=0){const v=(g,c,a,q,d,o={})=>{const co=Math.cos(ry),si=Math.sin(ry);b.add(g,c,x+a*co+d*si,y+q,z-a*si+d*co,{...o,ry:(o.ry||0)+ry})};
   v(blok(w,h,2.6,.08),kl,0,h/2,0);
   if(soort===1){const s=w/5;for(let i=0;i<3;i++)v(blok(w-i*s*1.6,s*.95,.7,.05),kl,0,h+s*.4+i*s*.9,.93);for(let i=0;i<3;i++)v(blok(w-i*s*1.6+.16,.13,.85,.05),"#ffffff",0,h+s*.9+i*s*.9,.93)}
   for(const k of [-1,1])v(blok(w*.68,.26,3.1,.1),"#ffffff",k*w*.27,h+w*.24,0,{rz:-k*.78});v(punt(w*.98,w*.5,2.5),kl,0,h-.04,0);
   v(blok(.75,1.35,.14,.05),"#5b2433",0,.68,1.32);v(ring(.24,.07),"#1f8a5f",0,.95,1.42);
   const ra=(a,q)=>{const co=Math.cos(ry),si=Math.sin(ry);l.push([x+a*co+1.33*si,y+q,z-a*si+1.33*co,ry]);v(blok(.78,.94,.08,.04),"#ffffff",a,q,1.29);v(blok(.9,.1,.22,.04),"#ffffff",a,q-.5,1.36)};
   for(const a of w>2.8?[-w*.3,w*.3]:[0]){if(a)ra(a,.95);ra(a,2.3)}v(blok(.45,1,.45,.05),"#8a4a3c",w*.28,h+w*.42,-.5);v(blok(.55,.14,.55,.05),"#ffffff",w*.28,h+w*.42+.55,-.5)},
 lantaarn(b,l,x,y,z,s=1){b.add(cil(.08,.12,2.2,8),"#2b3763",x,y+1.1*s,z,{s});b.add(cil(.22,.15,.42,6),"#fff0b8",x,y+2.4*s,z,{s});b.add(kegel(.32,.28,6),"#2b3763",x,y+2.75*s,z,{s});b.add(bol(.16,8,6),"#ffffff",x,y+2.9*s,z,{s,sy:.5});l?.push([x,y+2.4*s,z])},
 stok(b,x,y,z,s=1,ry=0){for(let i=0;i<9;i++)b.add(cil(.16,.16,.27,12),i%2?"#ffffff":"#e5344a",x,y+(.13+i*.27)*s,z,{s});for(let i=0;i<6;i++){const a=Math.PI-i*Math.PI/5;b.add(bol(.165,10,8),i%2?"#e5344a":"#ffffff",x+(Math.cos(a)*.42+.42)*s*Math.cos(ry),y+(2.4+Math.sin(a)*.42)*s,z-(Math.cos(a)*.42+.42)*s*Math.sin(ry),{s})}},
 pakje(b,x,y,z,s,k,l="#ffcf3f",ry=0){b.add(blok(1,.86,1,.07),k,x,y+.43*s,z,{s,ry});b.add(blok(1.08,.2,1.08,.05),k,x,y+.86*s,z,{s,ry});for(const q of [0,Math.PI/2])b.add(blok(.22,1.02,1.1,.03),l,x,y+.47*s,z,{s,ry:ry+q});for(const k2 of [-1,1])b.add(bol(1,10,8),l,x+Math.cos(ry)*k2*.2*s,y+1.1*s,z-Math.sin(ry)*k2*.2*s,{sx:.24*s,sy:.14*s,sz:.13*s,rz:k2*.5,ry})},
 kraam(b,x,y,z,ry,k1="#e5344a",s=1){const co=Math.cos(ry),si=Math.sin(ry),v=(g,c,a,q,d,o={})=>b.add(g,c,x+(a*co+d*si)*s,y+q*s,z+(-a*si+d*co)*s,{...o,s:(o.s||1)*s,ry:(o.ry||0)+ry});
   v(blok(3,1,1.1,.08),"#a2663a",0,.5,0);v(blok(3.2,.16,1.35,.06),"#d99a5b",0,1.05,0);for(const a of [-1.45,1.45])for(const d of [-.5,.5])v(cil(.07,.07,2.7,8),"#f7ecd8",a,1.35,d);
   for(let i=0;i<8;i++){v(blok(.42,.1,1.9,.04),i%2?"#ffffff":k1,-1.47+i*.42,2.78,0,{rx:.22});v(cil(.21,.21,.06,14),i%2?"#ffffff":k1,-1.47+i*.42,2.53,.95,{rx:Math.PI/2})}v(blok(3.6,.16,1.1,.08),"#ffffff",0,2.98,-.35,{rx:.22})},
 vuurpijl(b,x,y,z,s=1,k="#e5344a",o={}){b.add(cil(.045,.045,1.5,6),"#d9b98a",x,y+.35*s,z,{s,...o});b.add(cil(.2,.2,.8,14),k,x,y+1.2*s,z,{s,...o});b.add(cil(.21,.21,.16,14),"#ffffff",x,y+1.2*s,z,{s,...o});b.add(kegel(.29,.42,14),"#ffcf3f",x,y+1.8*s,z,{s,...o})},
 oliebol(b,x,y,z,s=1){b.add(bol(.5,14,10),"#b46a26",x,y,z,{s,sy:.88});b.add(bol(.46,14,8),"#d18a3c",x,y+.08*s,z,{s,sy:.84});b.add(bol(.36,12,8),"#ffffff",x-.04*s,y+.27*s,z,{s,sy:.5});for(const [q,w] of [[.35,.3],[-.3,.38],[.05,.46]])b.add(bol(.07,6,5),"#5a2c10",x+q*s,y+.05*s,z+w*s,{s})}
};
const RAAM=new T.MeshBasicMaterial({color:"#ffd36b"});
function ramen(l){const m=new T.InstancedMesh(new T.PlaneGeometry(.62,.78),RAAM,l.length);l.forEach(([x,y,z,ry],i)=>{Q4.setFromEuler(E3.set(0,ry,0));m.setMatrixAt(i,M4.compose(V1.set(x+Math.sin(ry)*.015,y,z+Math.cos(ry)*.015),Q4,V2.set(1,1,1)))});return m}
// lichtsnoer tussen twee punten: lampjes die om en om knipperen
const LK=["#ff4d5e","#ffcf3f","#4cc9ff","#7dff9b","#ff8fd0"].map(c=>new T.Color(c));
function lampjes(punten,maat=.16){const m=new T.InstancedMesh(bol(maat,8,6),new T.MeshBasicMaterial(),punten.length);punten.forEach((p,i)=>{m.setMatrixAt(i,M4.makeTranslation(...p));m.setColorAt(i,LK[i%5])});m.stap=t=>{for(let i=0;i<punten.length;i++)m.setColorAt(i,C1.copy(LK[i%5]).multiplyScalar(.55+.75*(Math.sin(t*3.2+i*2.1)*.5+.5)));m.instanceColor.needsUpdate=true};return m}
const boog=(a,b,n,zak=.8)=>Array.from({length:n},(_,i)=>{const t=i/(n-1);return [mix(a[0],b[0],t),mix(a[1],b[1],t)-Math.sin(t*Math.PI)*zak,mix(a[2],b[2],t)]});

// ---------- tekst en plaatjes op doek ----------
function doek(w,h,f,{k=1}={}){const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.teken=g=>{g(c.getContext("2d"),w,h);t.needsUpdate=true};return t}
function bordje(txt,kl="#ffffff",{h=.62,rand="#0b1630",px=64}={}){const c=document.createElement("canvas"),x=c.getContext("2d"),f=`${px}px "Archivo Black",sans-serif`;x.font=f;const w=Math.ceil(x.measureText(txt).width)+px*.7;c.width=w;c.height=px*1.5;x.font=f;x.textAlign="center";x.textBaseline="middle";x.lineJoin="round";x.lineWidth=px*.28;x.strokeStyle=rand;x.strokeText(txt,w/2,c.height/2);x.fillStyle=kl;x.fillText(txt,w/2,c.height/2);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(h*w/c.height*1.5,h*1.5,1);s.renderOrder=20;return s}

// ---------- licht, lucht en deeltjes ----------
function lucht(scene,kl=["#1b2a6b","#7a5fc0","#ffb27a"]){
  const u={a:{value:new T.Color(kl[0])},b:{value:new T.Color(kl[1])},c:{value:new T.Color(kl[2])},nacht:{value:0},t:{value:0}};
  const m=new T.Mesh(new T.SphereGeometry(400,32,20),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,fog:false,vertexShader:"varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`varying vec3 p;uniform vec3 a,b,c;uniform float nacht,t;float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
    void main(){float y=clamp(p.y*1.35+.08,0.,1.);vec3 k=mix(c,b,smoothstep(0.,.32,y));k=mix(k,a,smoothstep(.25,.85,y));vec2 g=vec2(atan(p.x,p.z)*60.,p.y*90.);vec2 i=floor(g);float s=step(.985,h(i))*smoothstep(.42,.05,length(fract(g)-.5))*(.6+.4*sin(t*2.+h(i.yx)*40.));k+=s*smoothstep(.12,.4,p.y)*(.35+.65*nacht);
    float w=p.x*3.+sin(p.x*5.+t*.12)*.4;float au=smoothstep(.13,0.,abs(p.y-.42-.06*sin(w*2.+t*.2)))*(.5+.5*sin(p.x*40.+sin(t*.3+p.x*9.)*2.));k+=vec3(.1,.85,.6)*au*nacht*.42;gl_FragColor=vec4(k,1.);#include <colorspace_fragment>
    }`.replace("#include","\n#include")}));m.frustumCulled=false;m.renderOrder=-10;scene.add(m);m.u=u;return m}
function licht(scene,{zon="#ffe3b8",kracht=2.6,hemel="#bcd4ff",grond="#8a7fb0",bereik=30,pos=[-22,38,24]}={}){
  const h=new T.HemisphereLight(hemel,grond,.95),d=new T.DirectionalLight(zon,kracht);d.position.set(...pos);d.castShadow=true;d.shadow.mapSize.set(2048,2048);const c=d.shadow.camera;c.left=c.bottom=-bereik;c.right=c.top=bereik;c.near=1;c.far=160;d.shadow.bias=-.0006;d.shadow.normalBias=.045;d.shadow.radius=3.5;scene.add(h,d,d.target);return {h,d,van:new T.Vector3(...pos)}}
function sneeuw(scene,n=700,b=[70,40,60]){const p=new Float32Array(n*3),v=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=(R()-.5)*b[0];p[i*3+1]=R()*b[1];p[i*3+2]=(R()-.5)*b[2];v[i]=1.2+R()*2}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));const m=new T.Points(g,new T.PointsMaterial({size:.34,map:vlok,transparent:true,depthWrite:false,opacity:.9}));m.frustumCulled=false;m.wind=0;scene.add(m);
  m.stap=(dt,t)=>{const w=m.wind;for(let i=0;i<n;i++){p[i*3+1]-=v[i]*dt*(1+w*3);p[i*3]+=(Math.sin(t+i)*.4+w*22)*dt;if(p[i*3+1]<0)p[i*3+1]=b[1];if(p[i*3]>b[0]/2)p[i*3]-=b[0]}g.attributes.position.needsUpdate=true};return m}
const rond=(kern=.2)=>doek(64,64,c=>{const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"#fff");g.addColorStop(kern,"rgba(255,255,255,.9)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.fillRect(0,0,64,64)});
const vlok=rond(.45),gloed=rond(.08);
// deeltjes: één vaste voorraad per scène, voor vonken, sneeuwwolkjes en confetti
function deeltjes(scene,n=1400,opt=T.AdditiveBlending){
  const p=new Float32Array(n*3).fill(-999),c=new Float32Array(n*3),v=new Float32Array(n*3),a=new Float32Array(n),d=new Float32Array(n).fill(1),z=new Float32Array(n),kl=new Float32Array(n*3),g=new T.BufferGeometry();
  g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("color",new T.BufferAttribute(c,3));
  const m=new T.Points(g,new T.PointsMaterial({size:opt===T.AdditiveBlending?.75:.5,map:opt===T.AdditiveBlending?gloed:vlok,vertexColors:true,transparent:true,depthWrite:false,blending:opt}));m.frustumCulled=false;scene.add(m);let i=0;
  m.een=(x,y,q,vx,vy,vz,k,duur=1,zw=6)=>{p[i*3]=x;p[i*3+1]=y;p[i*3+2]=q;v[i*3]=vx;v[i*3+1]=vy;v[i*3+2]=vz;C1.set(k);c[i*3]=kl[i*3]=C1.r;c[i*3+1]=kl[i*3+1]=C1.g;c[i*3+2]=kl[i*3+2]=C1.b;a[i]=0;d[i]=duur;z[i]=zw;i=(i+1)%n};
  m.knal=(x,y,q,k,aantal=40,kracht=7,duur=1,zw=6)=>{for(let j=0;j<aantal;j++){const h=R()*TAU,w=Math.acos(2*R()-1),s=kracht*(.55+R()*.45);m.een(x,y,q,Math.sin(w)*Math.cos(h)*s,Math.cos(w)*s,Math.sin(w)*Math.sin(h)*s,Array.isArray(k)?k[j%k.length]:k,duur*(.7+R()*.5),zw)}};
  m.stap=dt=>{for(let j=0;j<n;j++){if(p[j*3+1]<-900)continue;a[j]+=dt;const q=a[j]/d[j];if(q>=1){p[j*3+1]=-999;continue}const w=Math.exp(-1.6*dt);v[j*3]*=w;v[j*3+1]=v[j*3+1]*w-z[j]*dt;v[j*3+2]*=w;p[j*3]+=v[j*3]*dt;p[j*3+1]+=v[j*3+1]*dt;p[j*3+2]+=v[j*3+2]*dt;const f=opt===T.AdditiveBlending?(1-q)**1.5*1.6:1;c[j*3]=kl[j*3]*f;c[j*3+1]=kl[j*3+1]*f;c[j*3+2]=kl[j*3+2]*f}g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true};return m}

// ---------- één tekenlus voor het bord en de spellen ----------
let pauze=false,rd=null,nu=null,vw=1,vh=1,env=null;const elke=new Set();
function begin(canvas){
  // eerst mooi proberen, anders eenvoudiger; lukt niets, dan meldt het bord dat zelf
  for(const o of [{antialias:true,powerPreference:"high-performance"},{antialias:false},{antialias:false,powerPreference:"low-power",precision:"mediump"}]){try{rd=new T.WebGLRenderer({canvas,...o});break}catch{rd=null}}if(!rd)return false;
  rd.outputColorSpace=T.SRGBColorSpace;rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=1.0;rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;
  // zachte studiospiegeling, zodat glanzende dingen glimmen
  const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(20,16,12),new T.MeshBasicMaterial({color:"#8fa6dc",side:T.BackSide})));for(const [x,y,z,w,k] of [[0,14,0,12,"#ffffff"],[-14,4,6,7,"#ffe0b8"],[12,3,-8,6,"#9fc4ff"]]){const m=new T.Mesh(new T.PlaneGeometry(w,w),new T.MeshBasicMaterial({color:new T.Color(k).multiplyScalar(4),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)}
  env=new T.PMREMGenerator(rd).fromScene(s,.04).texture;
  let dpr=Math.min(2,devicePixelRatio||1),traag=0,snel=0;const maat=()=>{const r=canvas.parentElement.getBoundingClientRect();vw=Math.max(1,r.width);vh=Math.max(1,r.height);rd.setPixelRatio(dpr);rd.setSize(vw,vh,false);if(nu){nu.cam.aspect=vw/vh;nu.cam.updateProjectionMatrix()}};new ResizeObserver(maat).observe(canvas.parentElement);maat();
  let l=performance.now(),zuinig=false,tel=0,som=0,aantal=0,vorig=0;const lus=n=>{requestAnimationFrame(lus);const ruw=(n-l)/1000,dt=Math.min(.12,ruw);l=n;
    // te trage computer: iets minder scherp tekenen
    // elke halve seconde kijken of het beeld vloeiend loopt; helpt minder scherp tekenen niet, dan weer terug
    if(ruw<.25&&!pauze){som+=ruw;if(++aantal>=30){const g=som/aantal;som=aantal=0;if(g>1/48){if(++traag>1){traag=0;if(dpr>.65&&!(vorig&&g>vorig*.93)){vorig=g;dpr=Math.max(.65,dpr*.78);maat()}else if(!zuinig)zuinig=true}}else traag=0}}
    // blijft het traag, dan de schaduwen maar om de drie beelden bijwerken
    if(zuinig){rd.shadowMap.autoUpdate=false;if(++tel%2===0)rd.shadowMap.needsUpdate=true}
    for(const f of elke)f(dt,n);if(nu){nu.stap?.(dt,n/1000);if(nu.vakken)inVakken(nu);else if(pauze||!nu.figuren)rd.render(nu.scene,nu.cam);else waak(nu)}};requestAnimationFrame(lus);return true}
// Het scherm in staande vakken, elk met een eigen camera. De schaduw wordt één keer per beeld gemaakt en geldt voor alle vakken.
// Grote vaste onderdelen zijn in stukken geknipt (zie knip), zodat elk vak alleen tekent wat er in dat vak te zien is.
// k.voor() bepaalt wat er in dat vak te zien is; de schaduwen komen van iedereen (die eerste keer ziet de camera zelf niets).
const blind=new T.PerspectiveCamera(1,1,.01,.02);let beurtje=0;
function knip(m,maat=20){const g=m.geometry,p=g.attributes.position,ix=g.index?.array,n=ix?ix.length:p.count,vak=new Map(),uit=new T.Group(),v=new T.Vector3();m.updateMatrix();
  for(let i=0;i<n;i+=3){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,c=ix?ix[i+2]:i+2,k=Math.floor((p.getX(a)+p.getX(b)+p.getX(c))/3/maat)+","+Math.floor((p.getY(a)+p.getY(b)+p.getY(c))/3/maat)+","+Math.floor((p.getZ(a)+p.getZ(b)+p.getZ(c))/3/maat);let l=vak.get(k);if(!l)vak.set(k,l=[]);l.push(a,b,c)}
  for(const l of vak.values()){const q=new T.BufferGeometry(),box=new T.Box3();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(new T.BufferAttribute(new Uint32Array(l),1));for(const i of l)box.expandByPoint(v.fromBufferAttribute(p,i));q.boundingBox=box;q.boundingSphere=box.getBoundingSphere(new T.Sphere());const s=new T.Mesh(q,m.material);s.castShadow=m.castShadow;s.receiveShadow=m.receiveShadow;s.customDepthMaterial=m.customDepthMaterial;uit.add(s)}
  m.matrix.decompose(uit.position,uit.quaternion,uit.scale);return uit}
function inVakken(w){const h=rd.shadowMap,auto=h.autoUpdate,s=w.scene;rd.setScissorTest(true);rd.setScissor(0,0,1,1);h.autoUpdate=++beurtje%2===0;rd.render(s,blind);h.autoUpdate=false;s.matrixWorldAutoUpdate=false;
  w.vakken.forEach((k,i)=>{const x=Math.round(k.x*vw),b=Math.round((k.x+k.b)*vw)-x;k.px=x;k.pb=b;const as=b/vh;if(k.cam.aspect!==as){k.cam.aspect=as;k.cam.updateProjectionMatrix()}rd.setViewport(x,0,b,vh);rd.setScissor(x,0,b,vh);k.voor?.();k.cam.updateMatrixWorld();rd.render(s,k.cam)});w.vakken.na?.();
  h.autoUpdate=auto;s.matrixWorldAutoUpdate=true;rd.setScissorTest(false);rd.setViewport(0,0,vw,vh)}
// waakhond: vraagt de videokaart steeds van één speler of zijn poppetje echt getekend is. Zijn er vijf achter elkaar
// niets, dan krijgen alle poppetjes van dit spel verse vormen en kleuren, en helpt dat niet, dan een eenvoudiger soort.
let vraag=null,beeldje=0;
function waak(w){const gl=rd.getContext(),teken=()=>rd.render(w.scene,w.cam);if(!gl.createQuery||(w.hersteld||0)>1)return teken();
  if(vraag){if(vraag.w!==w){gl.deleteQuery(vraag.q);vraag=null}else if(gl.getQueryParameter(vraag.q,gl.QUERY_RESULT_AVAILABLE)){oordeel(w,gl.getQueryParameter(vraag.q,gl.QUERY_RESULT)>0);gl.deleteQuery(vraag.q);vraag=null}}
  if(vraag||++beeldje%6)return teken();
  const l=w.figuren().filter(f=>{f.getWorldPosition(V1);V1.y+=1;V1.project(w.cam);return Math.abs(V1.x)<.9&&Math.abs(V1.y)<.9&&V1.z<1});if(!l.length)return teken();
  const m=l[(w.beurt=(w.beurt||0)+1)%l.length].delen.lijf,q=gl.createQuery();let aan=false;m.onBeforeRender=()=>{if(!aan){aan=true;gl.beginQuery(gl.ANY_SAMPLES_PASSED,q)}};m.onAfterRender=()=>{if(aan&&!vraag){gl.endQuery(gl.ANY_SAMPLES_PASSED);vraag={q,w}}};
  teken();delete m.onBeforeRender;delete m.onAfterRender;if(!aan){gl.deleteQuery(q);oordeel(w,false)}}
function oordeel(w,goed){w.mis=goed?0:(w.mis||0)+1;if(w.mis<5)return;w.mis=0;w.hersteld=(w.hersteld||0)+1;console.warn("poppetjes niet getekend, herstel "+w.hersteld);const g=new Map(),m=new Map(),weer=(k,o,f)=>{if(!k.has(o))k.set(o,f(o));return k.get(o)};
  for(const f of w.figuren(true))f.traverse(o=>{if(!o.isMesh)return;o.geometry=weer(g,o.geometry,x=>x.clone());o.material=weer(m,o.material,x=>w.hersteld>1?new T.MeshLambertMaterial({vertexColors:true}):x.clone())});for(const o of g.keys())o.dispose()}
// materialen vooraf klaarmaken zonder de pagina vast te zetten (op Windows kan dat even duren)
const warm=async w=>{pauze=true;try{await Promise.race([rd.compileAsync(w.scene,w.cam),new Promise(ok=>setTimeout(ok,25000))])}catch{}
  pauze=false};
const wereld=(fov=40)=>{const scene=new T.Scene(),cam=new T.PerspectiveCamera(fov,vw/vh,.5,900);scene.environment=env;return {scene,cam}};
const toon=w=>{nu=w;if(w){w.cam.aspect=vw/vh;w.cam.updateProjectionMatrix()}};
// Pas opruimen als de wereld uit beeld is. Eerder ging dat mis: het oefenspel werd opgeruimd terwijl het nog getekend werd,
// waardoor niets vrijkwam en de poppetjes, die beide spellen delen, op sommige computers uit het echte spel verdwenen.
const opruimen=w=>{if(w===nu||pauze)return void setTimeout(()=>opruimen(w),300);w.scene.traverse(o=>{if(o.isInstancedMesh||o.isLight)o.dispose?.();if(o.geometry&&!o.isSprite&&!o.geometry.bewaar)o.geometry.dispose();for(const m of [o.material].flat())if(m&&!Object.values(MAT).includes(m)&&m!==RAAM){if(m.map&&m.map!==vlok&&m.map!==gloed&&!m.map.bewaar)m.map.dispose();m.dispose()}})};
const scherm=(v,cam,k)=>{const p=v.clone().project(cam);return [k?(p.x*.5+.5)*k.pb+k.px:(p.x*.5+.5)*vw,(-p.y*.5+.5)*vh,p.z<1]};
return {knip,T,TAU,R,clamp,mix,zacht,sr,herzaad,Bouw,bol,halve,cil,kegel,ring,pil,doos,blok,ster,MAT,P,figuur,deelVan,LEDEN,beweeg,ramen,lampjes,boog,doek,bordje,lucht,licht,sneeuw,deeltjes,vlok,gloed,RAAM,begin,warm,wereld,toon,opruimen,scherm,elke,get actief(){return nu},get rd(){return rd}};
})();
