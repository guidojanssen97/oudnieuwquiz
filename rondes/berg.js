// berg.js: het spelbord. Een route van het dorp onderaan naar de top van de Oudejaarsberg, met twee kortere maar gevaarlijke paden.
window.BERG=(()=>{
const {T,TAU,R,clamp,mix,zacht,sr,herzaad,Bouw,bol,halve,cil,kegel,ring,pil,doos,blok,ster,MAT,P,figuur,beweeg,ramen,lampjes,boog,doek,bordje}=W3;
const V=(x,y,z)=>new T.Vector3(x,y,z),glad=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// zes stukken heen en weer: [diepte, hoogte, x van begin, x van eind]
const ST=[[26,1.1,-29,29],[17,6.6,27,-26],[8.5,12.2,-24,23],[.5,17.8,20,-19],[-7,23.2,-16,15],[-14,28.4,11,0]],TOP=V(0,31.2,-18.5);
const punten=[];ST.forEach(([z,y,a,b],k)=>{for(let i=0;i<5;i++){const t=i/4;punten.push(V(mix(a,b,t),y+t*2.1,z+Math.sin(t*Math.PI*2+k)*1.1-(k===5?t*2.5:0)))}});punten.push(TOP);
const lijn=new T.CatmullRomCurve3(punten,false,"centripetal"),NS=520,S=lijn.getSpacedPoints(NS),LEN=lijn.getLength();
const opStuk=(k,x)=>{let b=0,d=1e9;S.forEach((p,i)=>{const q=Math.abs(p.x-x)+Math.abs(p.z-ST[k][0])*1.5;if(q<d){d=q;b=i}});return b/NS};
const KORT=[{van:opStuk(0,13),naar:opStuk(1,12),s:"ijs",l:"Steil omhoog over het dunne ijs"},{van:opStuk(3,-7),naar:opStuk(4,-6),s:"brug",l:"De ladderbrug, tol 3 oliebollen"}];

// ---------- landschap ----------
const ruis=(x,z)=>Math.sin(x*.31+z*.17)*.55+Math.sin(x*.13-z*.29+2)*.8+Math.sin(x*.71+z*.53)*.22;
function kaal(x,z){const t=(26-z)/44.5,w=mix(35,15,clamp(t,0,1)),ax=Math.abs(x);let y=t<0?mix(1,-.2,clamp(-t*6,0,1)):t<1?1+t*30.2:31.2-(t-1)*44.5*1.5;if(ax>w)y-=(ax-w)**1.25*(.55+t*.8);y+=ruis(x,z)*clamp(t*3+.1,0,1)*.9;return Math.max(y,-.25+ruis(x*.4,z*.4)*.12)}
const kortP=KORT.map(k=>{const a=lijn.getPointAt(k.van),b=lijn.getPointAt(k.naar);return Array.from({length:30},(_,i)=>{const t=i/29;return V(mix(a.x,b.x,t)+Math.sin(t*Math.PI)*1.4,mix(a.y,b.y,t),mix(a.z,b.z,t))})});
const PS=[...S.filter((_,i)=>i%2===0).map(p=>[p,3,7.2]),...kortP[0].map(p=>[p,1.7,3.6])];
const grond=(x,z)=>{let d=1e9,q=null;for(const s of PS){const e=(s[0].x-x)**2+(s[0].z-z)**2;if(e<d){d=e;q=s}}d=Math.sqrt(d);const b=kaal(x,z);return mix(q[0].y-.06,b,glad(q[1],q[2],d))};
function terrein(){
  const nx=172,nz=150,g=new T.PlaneGeometry(150,120,nx,nz);g.rotateX(-Math.PI/2);g.translate(0,0,2);const p=g.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++)p.setY(i,grond(p.getX(i),p.getZ(i)));g.computeVertexNormals();
  const n=g.attributes.normal,wit=new T.Color("#e9f1ff"),blauw=new T.Color("#b7ccf5"),rots=new T.Color("#6f7fae"),warm=new T.Color("#93799c"),k=new T.Color();
  for(let i=0;i<p.count;i++){const h=n.getY(i),y=p.getY(i),q=ruis(p.getX(i)*1.7,p.getZ(i)*1.7);k.copy(wit).lerp(blauw,glad(.95,.78,h+q*.03)).lerp(k.r>2?k:rots.clone().lerp(warm,clamp(y/34,0,1)),glad(.74,.56,h+q*.05));c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.3}));m.receiveShadow=true;m.castShadow=true;return m}
function lint(p,b,dy,mat,rek=.25){const n=p.length,v=[],u=[],ix=[];let l=0;for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],c=p[Math.min(n-1,i+1)],dx=c.x-a.x,dz=c.z-a.z,k=Math.hypot(dx,dz)||1,nx=-dz/k*b,nz=dx/k*b;if(i)l+=p[i].distanceTo(p[i-1]);v.push(p[i].x+nx,p[i].y+dy,p[i].z+nz,p[i].x-nx,p[i].y+dy,p[i].z-nz);u.push(0,l*rek,1,l*rek);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("uv",new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(4)<0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix);g.computeVertexNormals()}const m=new T.Mesh(g,mat);m.receiveShadow=true;return m}

// ---------- slee met kerstman ----------
function sleeBouw(s=1){const b=new Bouw();b.add(blok(1.5,.55,2.6,.2),"#d42c3f",0,.75,0,{s});b.add(blok(1.6,.8,.35,.14),"#b01f33",0,1.15,-1.2,{s,rx:-.25});b.add(blok(1.5,.7,.3,.13),"#e5344a",0,1,1.3,{s,rx:.5});for(const k of [-1,1]){b.add(pil(.07,3),"#ffcf3f",k*.62,.2,.1,{s,rx:Math.PI/2});b.add(ring(.35,.07,Math.PI*1.1),"#ffcf3f",k*.62,.53,1.68,{s,ry:Math.PI/2,rz:-1.7});for(const z of [-.8,.7])b.add(cil(.05,.05,.4,6),"#ffcf3f",k*.62,.4,z,{s})}return b}
function kerstslee(){const g=new T.Group(),b=sleeBouw(1.3);b.add(bol(),"#d42c3f",0,1.9,-.2,{sx:.7,sy:.75,sz:.62});b.add(bol(),"#ffd9bd",0,2.75,-.1,{sx:.42,sy:.42,sz:.4});b.add(bol(),"#ffffff",0,2.5,.14,{sx:.42,sy:.42,sz:.3});b.add(bol(.09),"#ff9d8a",0,2.75,.32);for(const k of [-1,1])b.add(bol(.05),"#141a33",k*.15,2.86,.28);b.add(kegel(.42,.75,16),"#d42c3f",0,3.3,-.2,{rx:-.35});b.add(ring(.38,.1),"#ffffff",0,3,-.12,{rx:Math.PI/2});b.add(bol(.13),"#ffffff",0,3.62,-.36);for(const k of [-1,1])b.add(pil(.15,.7),"#d42c3f",k*.62,2,.35,{rx:-1.1});b.add(bol(),"#8d5631",0,1.9,-1.35,{sx:.85,sy:1,sz:.65});P.pakje(b,.35,2.6,-1.4,.55,"#2f8cff");P.pakje(b,-.35,2.5,-1.3,.5,"#1fa866");g.add(b.mesh());
  g.dieren=[0,1,2].map(i=>{const f=figuur("ren");f.position.set(i?0:0,0,4.6+i*2.5);f.doe="ren";g.add(f);return f});const t=new Bouw();for(const k of [-1,1])t.add(pil(.03,8),"#8b2f3c",k*.35,1.25,5.6,{rx:Math.PI/2});g.add(t.mesh());return g}

function mensje(k){const b=new Bouw();b.add(pil(.2,.35),k,0,.72,0);b.add(bol(.2),"#ffd3b0",0,1.22,0);b.add(halve(.22),["#e5344a","#ffcf3f","#2f8cff","#1fa866"][R()*4|0],0,1.27,0);for(const q of [-1,1]){b.add(pil(.07,.3),"#28345a",q*.1,.26,0);b.add(pil(.06,.28),k,q*.25,.75,0,{rz:q*.5})}return b.mesh()}

// ---------- het hele bord ----------
function maak({len=36,icoon,kort=true}){
  herzaad(11);const w=W3.wereld(38),sc=w.scene;sc.fog=new T.Fog("#c98fb0",100,400);
  const hemel=W3.lucht(sc),li=W3.licht(sc,{bereik:44,kracht:2.5,pos:[-26,36,40]}),sn=W3.sneeuw(sc,900,[110,60,90]),vonk=W3.deeltjes(sc,2600),pluis=W3.deeltjes(sc,500,T.NormalBlending);
  sc.add(terrein());
  // pad: witte rand, stenen, en ijstrap
  const steen=doek(256,256,(c,a,b)=>{c.fillStyle="#e9bf86";c.fillRect(0,0,a,b);for(let i=0;i<8;i++)for(let j=0;j<5;j++){c.fillStyle=["#f6d7a4","#f2cd95","#fbe0b3","#edc68c"][(i*3+j*5)%4];c.beginPath();c.roundRect(j*52+(i%2?-22:4),i*32+2,47,28,9);c.fill()}});steen.wrapS=steen.wrapT=T.RepeatWrapping;
  sc.add(lint(S,2.45,.05,new T.MeshStandardMaterial({color:"#ffffff",roughness:.9,envMapIntensity:.4,side:T.DoubleSide})),lint(S,2.02,.11,new T.MeshStandardMaterial({map:steen,roughness:.85,envMapIntensity:.4,side:T.DoubleSide})));
  sc.add(lint(kortP[0],1.5,.12,new T.MeshStandardMaterial({color:"#4fbdf0",roughness:.12,metalness:.1,envMapIntensity:.7,side:T.DoubleSide})));
  const b=new Bouw(),vl=[],lamp=[],gl=new Bouw();
  // ladderbrug
  {const p=kortP[1];for(let i=0;i<30;i++){const q=p[i],m=p[Math.min(29,i+1)],r=Math.atan2(m.x-q.x,m.z-q.z);b.add(blok(2.5,.16,.3,.05),i%2?"#a9713f":"#c08850",q.x,q.y+.5,q.z,{ry:r});for(const k of [-1,1])if(i%4===0){b.add(cil(.07,.07,1.5,6),"#7a4a26",q.x+Math.cos(r)*k*1.25,q.y+1.1,q.z-Math.sin(r)*k*1.25)}}
   for(const k of [-1,1]){const c=new T.CatmullRomCurve3(p.filter((_,i)=>i%3===0||i===29).map(q=>V(q.x+k*1.2,q.y+1.75,q.z)));b.add(new T.TubeGeometry(c,30,.07,6),"#e8d2a8")}}

  // ---------- velden ----------
  const N=[];const op=f=>lijn.getPointAt(clamp(f,0,1));for(let i=0;i<=len;i++){const p=op(i/len);p.y+=.12;N.push({p,to:i<len?[{n:i+1,l:"Het gewone pad"}]:[],t:"ol",i})}
  if(kort)KORT.forEach((k,q)=>{const a=Math.round(k.van*len),e=Math.round(k.naar*len),m=clamp(Math.round((e-a)*.42)-1,1,4);if(e-a<m+2)return;let v=a;for(let j=1;j<=m;j++){const t=j/(m+1),x=kortP[q][Math.round(t*29)];N.push({p:V(x.x,x.y+(q?.6:.14),x.z),to:[],t:q?"ol":"wak",s:k.s});N[v].to.push({n:N.length-1,l:k.l,s:j===1?k.s:0});v=N.length-1}N[v].to.push({n:e,l:""});N[a].to[0].l=q?"Het gewone pad, een stuk langer":"Het gewone pad, langer maar veilig";N[a].vast=N[e].vast=1});
  const vrij=i=>i>0&&i<len&&!N[i].vast,zet=(f,t,o={})=>{let i=Math.round(f*len);for(const d of [0,1,-1,2,-2,3,-3,4])if(vrij(i+d)){i+=d;Object.assign(N[i],{t,vast:1},o);return i}return -1};
  N[0].t="start";N[len].t="top";const kr=[.13,.33,.52,.71,.88].map(f=>zet(f,"kraam")).filter(i=>i>0);
  const lift=zet(.24,"lift"),glij=zet(.63,"glij"),glij2=len>30?zet(.82,"glij"):-1;if(lift>0)N[lift].doel=Math.min(len-1,lift+Math.max(3,Math.round(len*.13)));if(glij>0)N[glij].doel=glij-Math.max(3,Math.round(len*.12));if(glij2>0)N[glij2].doel=glij2-Math.max(3,Math.round(len*.1));
  zet(.07,"winkel");zet(.42,"winkel");zet(.77,"winkel");zet(.28,"meeuw");zet(.6,"meeuw");zet(.47,"pot");if(len>22)for(const f of [.18,.57,.85])zet(f,"rad");if(len>26)for(const f of [.38,.67])zet(f,"carbid");if(len>18)for(const f of [.2,.74])zet(f,"samen");
  const CYC=["ol","vraag","geluk","ol","kater","duel","ol","geluk","vraag","kater"];let ci=0;N.forEach((n,i)=>{if(!n.vast&&i&&i<len&&n.t==="ol")n.t=CYC[ci++%CYC.length]});
  const zij=new T.MeshStandardMaterial({color:"#ffffff",roughness:.5,envMapIntensity:.5}),mats={},mat=t=>mats[t]??=new T.MeshStandardMaterial({map:doek(256,256,c=>icoon(c,t)),roughness:.38,envMapIntensity:.55}),schijf=new T.CylinderGeometry(1.42,1.55,.26,34);schijf.bewaar=1;
  N.forEach(n=>{n.m=new T.Mesh(schijf,[zij,mat(n.t),zij]);n.m.position.copy(n.p);n.m.position.y+=.06;n.m.rotation.y=Math.PI/2;n.m.receiveShadow=true;n.m.castShadow=true;n.m.scale.setScalar(n.t==="top"?1.5:n.t==="kraam"?1.12:1);n.hup=0;sc.add(n.m)});
  // iets naast het pad zetten, aan de bergkant
  const naast=(i,d)=>{const a=N[Math.max(0,i-1)].p,c=N[Math.min(len,i+1)].p,x=c.x-a.x,z=c.z-a.z,l=Math.hypot(x,z)||1;let nx=-z/l,nz=x/l;if(nz>0){nx=-nx;nz=-nz}const p=N[i].p;return V(p.x+nx*d,p.y,p.z+nz*d)};
  const vlak=(p,r=0)=>{b.add(cil(1.9,2.3,1.6,18),"#dfe9ff",p.x,p.y-.85,p.z)};
  for(const i of kr){const p=naast(i,3.1);vlak(p);P.kraam(b,p.x,p.y,p.z,0);for(let k=0;k<5;k++)P.vuurpijl(b,p.x-1.1+k*.55,p.y+1.05,p.z-.1,.5,["#e5344a","#2f8cff","#1fa866","#8a4bdb","#ff8a1f"][k]);lamp.push([p.x,p.y+2.95,p.z+1.35])}
  N.forEach((n,i)=>{if(n.t==="winkel"){const p=naast(i,3.1);vlak(p);P.kraam(b,p.x,p.y,p.z,0,"#0f9f98");b.add(blok(.5,.5,.5,.09),"#ffffff",p.x-.9,p.y+1.4,p.z);b.add(bol(.32),"#eaf4ff",p.x,p.y+1.4,p.z);b.add(blok(.45,.45,.45,.09),"#ffcf3f",p.x+.8,p.y+1.38,p.z,{ry:.5});lamp.push([p.x,p.y+2.95,p.z+1.35])}
    if(n.t==="carbid"){const p=naast(i,2.6);b.add(cil(.5,.5,1.5,16),"#aab6cf",p.x,p.y+.75,p.z,{rx:-.7});b.add(cil(.36,.5,.4,16),"#8f9cba",p.x,p.y+1.32,p.z-.48,{rx:-.7})}});
  // start- en finishboog
  const poort=(p,ry,txt,k1,k2)=>{const g=new T.Group(),q=new Bouw();for(const s of [-1,1]){for(let i=0;i<9;i++)q.add(cil(.24,.24,.5,14),i%2?"#ffffff":k1,s*2.9,.25+i*.5,0);q.add(bol(.42),"#ffcf3f",s*2.9,4.75,0)}q.add(blok(6.3,1.35,.36,.16),k2,0,4.3,0);g.add(q.mesh());const m=new T.Mesh(new T.PlaneGeometry(5.6,1.1),new T.MeshBasicMaterial({map:doek(560,110,(c,a,d)=>{c.fillStyle="#fff";c.font='92px "Archivo Black",sans-serif';c.textAlign="center";c.textBaseline="middle";c.fillText(txt,a/2,d/2+5)}),transparent:true}));m.position.set(0,4.3,.2);g.add(m);g.position.copy(p);g.rotation.y=ry;sc.add(g)};
  poort(V(N[0].p.x-.2,N[0].p.y,N[0].p.z-1.9),.35,"START","#e5344a","#b01f33");poort(V(TOP.x,TOP.y,TOP.z-2.6),0,"DE TOP","#ffcf3f","#5b2fb0");
  // top: klokkentoren en reuzenvuurpijl
  const kt=V(-6.2,TOP.y-1.6,TOP.z-3.8);b.add(cil(3.2,4.4,3.4,20),"#dfe9ff",kt.x,kt.y-1.2,kt.z);b.add(blok(3.4,8,3.4,.12),"#b8604a",kt.x,kt.y+4,kt.z);for(const y of [.3,5,7.9])b.add(blok(3.9,.35,3.9,.1),"#f7ecd8",kt.x,kt.y+y,kt.z);b.add(kegel(2.7,3.6,4),"#2f6f80",kt.x,kt.y+9.9,kt.z,{ry:Math.PI/4});b.add(kegel(2.1,1.6,4),"#ffffff",kt.x,kt.y+10.95,kt.z,{ry:Math.PI/4});b.add(bol(.28),"#ffcf3f",kt.x,kt.y+11.9,kt.z);
  const klok=new T.Group();klok.position.set(kt.x,kt.y+6.45,kt.z+1.8);const wp=new T.Mesh(new T.CircleGeometry(1.35,40),new T.MeshBasicMaterial({map:doek(256,256,c=>{c.fillStyle="#ffcf3f";c.fillRect(0,0,256,256);c.fillStyle="#fffbea";c.beginPath();c.arc(128,128,108,0,TAU);c.fill();c.translate(128,128);c.fillStyle="#0b1630";for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillRect(-5,-100,10,i%3===2?28:16)}})}));klok.add(wp);const wijzer=(l,d)=>{const m=new T.Mesh(new T.PlaneGeometry(d,l),new T.MeshBasicMaterial({color:"#0b1630"}));m.geometry.translate(0,l/2-.1,.02);klok.add(m);return m},uur=wijzer(.72,.17),min=wijzer(1.02,.11);sc.add(klok);
  const rk=V(6,TOP.y-1.2,TOP.z-3.6);b.add(cil(2.8,3.6,3,20),"#dfe9ff",rk.x,rk.y-1.2,rk.z);const pijl=new T.Group(),pb=new Bouw();pb.add(cil(.95,.95,5,26),"#e5344a",0,4,0);for(const y of [2.4,4.1,5.6])pb.add(cil(.98,.98,.5,26),"#ffffff",0,y,0);pb.add(kegel(1.35,2.2,26),"#ffcf3f",0,7.6,0);for(let i=0;i<3;i++)pb.add(blok(.2,1.8,1.3,.08),"#ffcf3f",Math.sin(i*TAU/3)*1.2,1.7,Math.cos(i*TAU/3)*1.2,{ry:i*TAU/3});pijl.add(pb.mesh(MAT.glans));pijl.position.copy(rk);sc.add(pijl);

  // lift: masten, kabel en stoeltjes
  const stoel=[];let kabel=null;if(lift>0){const a=naast(lift,2.6),c=naast(N[lift].doel,2.6),h=3.7;for(const p of [a,c]){b.add(cil(.14,.2,h,8),"#3a4a7a",p.x,p.y+h/2,p.z);b.add(blok(1.6,.2,.3,.06),"#ffcf3f",p.x,p.y+h,p.z)}kabel=[V(a.x,a.y+h,a.z),V(c.x,c.y+h,c.z)];b.add(new T.TubeGeometry(new T.LineCurve3(...kabel),2,.05,5),"#2b3763");for(let i=0;i<4;i++){const q=new Bouw();q.add(cil(.05,.05,1.4,6),"#2b3763",0,-.7,0);q.add(blok(1.5,.14,.7,.05),["#e5344a","#ffcf3f","#2f8cff","#1fa866"][i],0,-1.5,0);q.add(blok(1.5,.7,.12,.05),["#e5344a","#ffcf3f","#2f8cff","#1fa866"][i],0,-1.15,-.3);const m=q.mesh();sc.add(m);stoel.push(m)}}
  // glijbanen
  const gbaan={};for(const i of [glij,glij2])if(i>0){const a=N[i].p,c=N[N[i].doel].p,p=Array.from({length:26},(_,k)=>{const t=k/25,x=mix(a.x,c.x,t)+Math.sin(t*Math.PI)*(a.x>c.x?-2:2),z=mix(a.z,c.z,t);return V(x,Math.max(mix(a.y,c.y,t)+.25,grond(x,z)+.35),z)});gbaan[i]=p;const ijs=new T.MeshStandardMaterial({color:"#54c8f5",roughness:.06,metalness:.1,envMapIntensity:1.3,side:T.DoubleSide});sc.add(lint(p,.95,.05,ijs));for(const k of [-1,1]){const cu=new T.CatmullRomCurve3(p.map((q,j)=>{const m=p[Math.min(25,j+1)],o=p[Math.max(0,j-1)],dx=m.x-o.x,dz=m.z-o.z,l=Math.hypot(dx,dz)||1;return V(q.x-dz/l*k,q.y+.18,q.z+dx/l*k)}));b.add(new T.TubeGeometry(cu,40,.17,8),"#ffffff")}}

  // ---------- begroeiing, dorp, meer ----------
  const vrijPlek=(x,z,m)=>{for(const s of PS)if((s[0].x-x)**2+(s[0].z-z)**2<m*m)return false;for(const i of Object.keys(gbaan))for(const q of gbaan[i])if((q.x-x)**2+(q.z-z)**2<3)return false;return true};
  for(let i=0,n=0;i<900&&n<78;i++){const x=(sr()-.5)*96,z=-30+sr()*74;if(z>30&&Math.abs(x)<27||!vrijPlek(x,z,4.1)||Math.hypot(x-kt.x,z-kt.z)<5||Math.hypot(x-rk.x,z-rk.z)<5)continue;const y=grond(x,z);if(y>27||Math.abs(grond(x+1,z)-y)>1.5)continue;P.den(b,x,y-.25,z,.62+sr()*.5,n);n++}
  for(let i=0,n=0;i<300&&n<26;i++){const x=(sr()-.5)*80,z=-24+sr()*52;if(!vrijPlek(x,z,3.4))continue;P.rots(b,x,grond(x,z),z,.5+sr()*.9,n%2?"#8292b8":"#9a86ac");n++}
  const HK=["#c9654a","#4c6f9e","#e0a84e","#7f3b52","#5a8a7b","#d98a4b"];[[-44,31,.75,1],[-49,24,.9,0],[-40,37.5,.5,0],[43,33,-.65,1],[48.5,26,-.9,0],[38.5,39,-.45,0],[-34.5,42,.35,1],[33,44,-.35,0]].forEach(([x,z,r,k],i)=>P.huis(b,vl,x,grond(x,z)-.1,z,r,HK[i%6],3.6,3.4,k));
  for(const [x,z] of [[-36,32],[36,32],[-31,37.5],[31,37.5]])P.lantaarn(b,lamp,x,grond(x,z),z,1.1);
  for(const [x,z,s] of [[-34,28.5,1.2],[33.5,28,1.2]])P.stok(b,x,grond(x,z),z,s);
  // rotswand: kantige zuilen met sneeuw, ijspegels, kristallen en verlichte holletjes
  {const RK=["#7d86b4","#8d93c0","#6e78a8","#9a8fb5","#a597b8"],buis=[...kortP[0],...kortP[1]],plek=N.flatMap((n,i)=>"kraam,winkel,meeuw,pot,rad,carbid,lift".includes(n.t)&&n.t!=="ol"?[naast(i,2.9)]:[]);
  for(let k=1;k<6;k++){const [z,,a,e]=ST[k],x0=Math.min(a,e)-(k===5?1:3),x1=Math.max(a,e)+3,ond=ST[k-1][1];for(let x=x0;x<x1;){const br=.95+sr()*.75;x+=br*.85;let bi=0,bd=1e9;for(const q of S)if(Math.abs(q.z-z)<4.5){const d=Math.abs(q.x-x);if(d<bd){bd=d;bi=q}}if(!bi||bd>1.5){x+=br*.6;continue}
    if(buis.some(q=>Math.abs(q.x-x)<2.5&&Math.abs(q.y-(ond+bi.y)/2)<2.4)){x+=br*.85;continue}
    const h=bi.y-ond+.6,bij=plek.some(q=>Math.abs(q.x-x)<br+1.7&&q.z>z&&q.z<z+9),zz=bi.z+(bij?Math.min(3.2,ST[k-1][0]-z-5.4):3.35)+sr()*.35,kl=RK[sr()*5|0];b.add(cil(br*.92,br*1.16,h,6),kl,x,bi.y-.45-h/2,zz,{ry:sr()*2,rx:-.06});if(!bij&&sr()<.55)b.add(cil(br*.7,br*.95,h*.55,6),RK[sr()*5|0],x+br*.5,ond+h*.2,zz+.65,{ry:sr()*2,rx:-.08});b.add(bol(),"#f4f8ff",x,bi.y-.42,zz,{sx:br*1.12,sy:.42,sz:br*1.05});
    const g=sr();if(g<.34)for(let j=0;j<3;j++){const l=.5+sr()*.9;b.add(kegel(.13,l,6),"#c9f1ff",x+(j-1)*.42,bi.y-.72-l/2,zz+br*.86,{rx:Math.PI})}else if(g<.44&&h>4)for(let j=0;j<4;j++)b.add(kegel(.2+sr()*.14,.9+sr()*.9,5),["#7fe6ff","#b89bff","#6fc6ff"][j%3],x+(j-1.5)*.35,ond+1+sr()*.3,zz+br*1.25,{rz:(1.5-j)*.3,rx:.25});else if(g<.6&&h>4){const hy=ond+h*.56;b.add(cil(.62,.62,.2,18),"#5b3a22",x,hy,zz+br*.93,{rx:Math.PI/2-.06});b.add(cil(.46,.46,.1,18),"#ffe08a",x,hy,zz+br*.93+.08,{rx:Math.PI/2-.06});lamp.push([x,hy,zz+br*.93])}
    x+=br*.85}}}
  // bevroren meer met schaatsers
  const meer=new T.Mesh(new T.CircleGeometry(1,60),new T.MeshStandardMaterial({color:"#8fdcff",roughness:.05,metalness:.2,envMapIntensity:1.5}));meer.rotation.x=-Math.PI/2;meer.scale.set(21,7.5,1);meer.position.set(0,.16,39.5);meer.receiveShadow=true;sc.add(meer);const rand=new T.Mesh(new T.TorusGeometry(1,.035,8,70),new T.MeshStandardMaterial({color:"#ffffff"}));rand.rotation.x=-Math.PI/2;rand.scale.set(21,7.5,8);rand.position.copy(meer.position);sc.add(rand);
  const schaats=Array.from({length:8},(_,i)=>{const m=mensje(["#ff4d5e","#ffcf3f","#8a4bdb","#1fa866","#2f8cff","#ff8fd0","#ff8a1f","#0f9f98"][i]);m.scale.setScalar(1.25);m.q=i*.785;m.v=(.16+i%3*.05)*(i%2?1:-1);m.r=.35+i%4*.17;sc.add(m);return m});
  // molen
  const mo=V(-52,grond(-52,12),12);b.add(cil(1.7,2.7,7,14),"#f3e6cf",mo.x,mo.y+3.4,mo.z);b.add(halve(1.9),"#7c4a2c",mo.x,mo.y+6.8,mo.z);b.add(halve(1.6),"#ffffff",mo.x,mo.y+7.4,mo.z,{sy:.8});const wiek=new T.Group(),wb=new Bouw();for(let i=0;i<4;i++){const a=i*TAU/4;wb.add(blok(.2,5.4,.16,.05),"#5b3a22",Math.sin(a)*2.7,Math.cos(a)*2.7,0,{rz:-a});wb.add(blok(1,3.9,.08,.03),"#fffaf0",Math.sin(a)*3.3+Math.cos(a)*.55,Math.cos(a)*3.3-Math.sin(a)*.55,0,{rz:-a})}wiek.add(wb.mesh());wiek.position.set(mo.x+1.2,mo.y+6.6,mo.z+2);wiek.rotation.y=.5;sc.add(wiek);
  // verre bergen, maan en luchtballon
  const vb=new Bouw();for(let i=0;i<17;i++){const a=Math.PI*1.02+i/16*Math.PI*.96,d=215+sr()*70,h=34+sr()*44,x=Math.cos(a)*d*1.15,z=Math.sin(a)*d;vb.add(kegel(h*.95,h,7),"#7b78b8",x,h/2-9,z,{ry:sr()*3,top:"#f2f2ff"})}const vlakte=new T.Mesh(new T.CircleGeometry(330,48),new T.MeshStandardMaterial({color:"#dfe8ff",roughness:1,envMapIntensity:.3}));vlakte.rotation.x=-Math.PI/2;vlakte.position.y=-.55;sc.add(vlakte);for(let i=0;i<150;i++){const a=sr()*Math.PI*2,d=80+sr()*95,z=Math.sin(a)*d;if(z<50)P.den(vb,Math.cos(a)*d,-.6,z,1+sr()*.9,i)}const vm=vb.mesh(MAT.stof,false);vm.receiveShadow=false;sc.add(vm);
  const maan=new T.Mesh(bol(9,28,20),new T.MeshBasicMaterial({color:"#fff6d8",fog:false}));maan.position.set(88,104,-190);sc.add(maan);const mg=new T.Sprite(new T.SpriteMaterial({map:W3.gloed,color:"#ffe9b0",transparent:true,opacity:.5,fog:false,depthWrite:false,blending:T.AdditiveBlending}));mg.scale.setScalar(64);mg.position.copy(maan.position);sc.add(mg);
  const ballon=new T.Group();{const q=new Bouw();for(let i=0;i<8;i++)q.add(new T.SphereGeometry(3,5,14,i*TAU/8,TAU/8,0,Math.PI*.82),i%2?"#ffffff":"#e5344a",0,3.4,0,{sy:1.12});q.add(cil(.55,.55,.3,12),"#ffcf3f",0,.45,0);q.add(blok(1.1,.8,1.1,.1),"#8d5631",0,-1.3,0);for(const x of [-.45,.45])for(const z of [-.45,.45])q.add(cil(.03,.03,1.6,5),"#5b3a22",x,-.3,z);ballon.add(q.mesh());sc.add(ballon)}
  // potje met oliebollen
  const poti=N.findIndex(n=>n.t==="pot"),potG=new T.Group();if(poti>0){potG.position.copy(naast(poti,2.7));const g=new T.Mesh(cil(1,.9,1.9,26),new T.MeshStandardMaterial({color:"#dff3ff",roughness:.05,transparent:true,opacity:.35,envMapIntensity:1.4,depthWrite:false}));g.position.y=1;potG.add(g);const q=new Bouw();q.add(cil(1.12,1.12,.28,26),"#e5344a",0,2.05,0);q.add(cil(1.2,1.3,.7,20),"#dfe9ff",0,-.3,0);potG.add(q.mesh());sc.add(potG)}
  const kluit=new Bouw();P.oliebol(kluit,0,0,0,.56);const kg=kluit.geo();kg.bewaar=1;const inPot=[];
  // meeuwen op een paal
  const meeuwen=[];const meeuwG=()=>{const g=new T.Group(),q=new Bouw();q.add(bol(),"#ffffff",0,.5,0,{sx:.42,sy:.42,sz:.62});q.add(bol(.3),"#ffffff",0,1,.42);q.add(kegel(.1,.36,10),"#ff9a1f",0,.95,.83,{rx:Math.PI/2});for(const k of [-1,1])q.add(bol(.055),"#141a33",k*.16,1.08,.64);g.add(q.mesh());g.vl=[-1,1].map(k=>{const m=new Bouw().add(bol(),"#9aa9c8",k*.62,0,0,{sx:.66,sy:.08,sz:.32}).mesh();m.position.set(k*.3,.62,0);g.add(m);m.k=k;return m});g.scale.setScalar(1.25);return g};
  N.forEach((n,i)=>{if(n.t!=="meeuw")return;const p=naast(i,2.3);b.add(cil(.2,.26,2,10),"#7a4a26",p.x,p.y+.9,p.z);b.add(cil(.28,.28,.14,10),"#ffffff",p.x,p.y+1.95,p.z);const g=meeuwG();g.position.set(p.x,p.y+2,p.z);sc.add(g);meeuwen.push(g)});
  // draaiend rad naast elk radveld
  const raden=[];N.forEach((n,i)=>{if(n.t!=="rad")return;const p=naast(i,2.9);b.add(cil(.16,.22,2,8),"#5b2433",p.x,p.y+1,p.z-.15);const m=new T.Mesh(cil(1.25,1.25,.18,32),[MAT.stof,0,0].map((_,k)=>new T.MeshStandardMaterial(k?{map:doek(128,128,c=>{for(let j=0;j<8;j++){c.fillStyle=["#e5344a","#ffcf3f","#2f8cff","#1fa866"][j%4];c.beginPath();c.moveTo(64,64);c.arc(64,64,64,j*TAU/8,(j+1)*TAU/8);c.fill()}c.fillStyle="#fff";c.beginPath();c.arc(64,64,14,0,TAU);c.fill()}),roughness:.4}:{color:"#ffffff"})));m.rotation.x=Math.PI/2;const g=new T.Group();g.add(m);g.position.set(p.x,p.y+2.3,p.z+.05);sc.add(g);raden.push(g)});
  const glow=new T.InstancedMesh(bol(.3,8,6),new T.MeshBasicMaterial({color:"#ffe49a"}),lamp.length);lamp.forEach((p,i)=>glow.setMatrixAt(i,new T.Matrix4().makeTranslation(...p)));sc.add(glow);
  const halo=new T.BufferGeometry();halo.setAttribute("position",new T.Float32BufferAttribute([...lamp,...vl.map(v=>v.slice(0,3))].flat(),3));const hm=new T.PointsMaterial({size:5.5,map:W3.gloed,color:"#ffb84d",transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending});sc.add(new T.Points(halo,hm));
  // lichtsnoeren langs het pad
  const ls=[];ST.forEach(([z,y,x0,x1],k)=>{if(k===5)return;let vorig=null;for(let i=0;i<=5;i++){const f=opStuk(k,mix(x0,x1,.06+i*.176)),p=op(f),q=V(p.x,p.y+1.15,p.z+2.75);b.add(cil(.13,.15,1.5,8),"#e5344a",q.x,q.y-.6,q.z);b.add(bol(.2),"#ffffff",q.x,q.y+.2,q.z);if(vorig)ls.push(...boog(vorig.toArray(),q.toArray(),14,.45).slice(0,-1));vorig=q}});const snoer=lampjes(ls,.1);sc.add(snoer);
  sc.add(b.mesh(),ramen(vl));

  // ---------- beweging ----------
  const los=new Map(),val=new Map(),cam={p:V(0,46,84),k:V(0,14,0)},o={w,N,len,top:len,naast,lift,kabel,gbaan,vonk,pluis,sn,poti,grond,op,meeuwG,pijl,doel:null,ver:0,nacht:0,schok:0,kerst:null,vast:null,kr};
  o.zetVeld=(i,t)=>{if(N[i].tt!==t){N[i].tt=t;N[i].m.material=[zij,mat(t),zij]}};
  o.stoel=()=>{const s=stoel[0];s.bezet=1;return s};
  o.hup=i=>{N[i].hup=1};
  o.zetLos=(i,aan)=>{if(aan&&!los.has(i)){const q=new Bouw();q.add(bol(),"#8d5631",0,.5,0,{sx:.62,sy:.62,sz:.55});q.add(ring(.34,.09),"#ffcf3f",0,.98,0,{rx:Math.PI/2});for(const [x,z] of [[-.2,0],[.2,.05],[0,-.18],[0,.2]])P.oliebol(q,x,1.12,z,.5);const m=q.mesh();m.val=14;m.position.copy(N[i].p);sc.add(m);los.set(i,m)}if(!aan&&los.has(i)){const m=los.get(i);sc.remove(m);m.geometry.dispose();los.delete(i)}};
  o.zetVal=(i,aan)=>{if(aan&&!val.has(i)){const q=new Bouw();q.add(cil(.2,.2,.75,12),"#e5344a",0,.42,0,{rz:.25});q.add(cil(.21,.21,.14,12),"#ffcf3f",0,.42,0,{rz:.25});q.add(cil(.03,.03,.3,5),"#efe2c4",-.13,.9,0,{rz:.25});const m=q.mesh();m.position.copy(N[i].p).add(V(1,.2,.7));sc.add(m);val.set(i,m)}if(!aan&&val.has(i)){sc.remove(val.get(i));val.delete(i)}};
  o.zetPot=n=>{n=Math.min(26,n);while(inPot.length<n){const i=inPot.length,m=new T.Mesh(kg,MAT.stof),r=i%6===5?0:.55,a=i*1.26+(i/6|0);m.position.set(Math.cos(a)*r,.38+(i/6|0)*.38,Math.sin(a)*r);m.rotation.y=i;potG.add(m);inPot.push(m)}while(inPot.length>n)potG.remove(inPot.pop())};
  // hekjes op gesloten paden
  const hek={};KORT.forEach((k,q)=>{const p=kortP[q][5],m=new Bouw();for(const s of [-1,1])m.add(cil(.12,.12,1.6,8),"#7a4a26",s*1.3,.8,0);for(let i=0;i<6;i++)m.add(blok(.48,.5,.16,.04),i%2?"#ffffff":"#e5344a",-1.2+i*.48,1.2,0);const g=m.mesh();g.position.copy(p);g.visible=false;sc.add(g);hek[k.s]=g});o.dicht=(s,aan)=>{hek[s].visible=aan};
  o.nieuweKerst=()=>{const g=kerstslee();g.scale.setScalar(1.15);sc.add(g);o.kerst=g;return g};
  o.actor=(fig,kl,naam)=>{const f=figuur(fig),n=bordje(naam,kl,{h:.46});n.position.y=3.3;const r=new T.Mesh(new T.RingGeometry(.86,1.12,36),new T.MeshBasicMaterial({color:kl,transparent:true,opacity:.95}));r.rotation.x=-Math.PI/2;r.position.y=.24;const g=new T.Group();g.add(f,n,r);Object.assign(g,{f,naam:n,kring:r});sc.add(g);return g};
  const k0=new T.Color(),kleur=(d,a,b2,t)=>d.copy(k0.set(a)).lerp(new T.Color(b2),t);let nacht=-1;
  const zetNacht=n=>{if(Math.abs(n-nacht)<.004)return;nacht=n;const u=hemel.u;kleur(u.a.value,"#2d57b8","#060a2c",n);kleur(u.b.value,"#8f7fd8","#16205e",n);kleur(u.c.value,"#ffb58a","#4b3f8f",n);u.nacht.value=n;kleur(sc.fog.color,"#e2a7b8","#3a3a86",n);kleur(li.d.color,"#ffdfb0","#a9c0ff",n);li.d.intensity=mix(2.7,1.75,n);kleur(li.h.color,"#c9dbff","#7f93e8",n);kleur(li.h.groundColor,"#a98fb8","#3d3a80",n);li.h.intensity=mix(1,.95,n);hm.opacity=mix(.14,.85,n);maan.material.opacity=1;mg.material.opacity=mix(.12,.55,n)};
  w.stap=(dt,t)=>{
    hemel.u.t.value=t;zetNacht(clamp(nacht<0?o.nacht:nacht+(o.nacht-nacht)*zacht(.8,dt),0,1));sn.stap(dt,t);vonk.stap(dt);pluis.stap(dt);snoer.stap(t);
    for(const n of N){if(n.hup>0){n.hup=Math.max(0,n.hup-dt*2.4);n.m.position.y=n.p.y+.06-Math.sin(n.hup*Math.PI)*.16;const s=(n.t==="top"?1.5:n.t==="kraam"?1.12:1)*(1+Math.sin(n.hup*Math.PI)*.16);n.m.scale.set(s,s,s)}}
    for(const m of los.values()){m.val=Math.max(0,(m.val||0)-dt*16);m.position.y=N[[...los.keys()][[...los.values()].indexOf(m)]].p.y+.2+m.val+Math.abs(Math.sin(t*2.6))*.25;m.rotation.y=t}
    wiek.rotation.z=t*.7;for(const g of raden)g.rotation.z=t*.5;const m=o.eind?0:-Math.max(5,(1-o.nacht)*100)/60*TAU;min.rotation.z=-m;uur.rotation.z=-m/12;
    schaats.forEach((s,i)=>{s.q+=s.v*dt*2.4;s.position.set(Math.cos(s.q)*21*s.r,.2,39.5+Math.sin(s.q)*7.5*s.r);const vx=-Math.sin(s.q)*21*s.v,vz=Math.cos(s.q)*7.5*s.v;s.rotation.set(0,Math.atan2(vx,vz),Math.sin(t*3+i)*.13)});
    stoel.forEach((s,i)=>{if(s.bezet)return;const q=(t*.07+i/4)%1;s.position.lerpVectors(...kabel,q)});meeuwen.forEach((g,i)=>{g.rotation.y=Math.sin(t*.6+i)*.7;g.position.y+=Math.sin(t*3+i)*dt*.04;g.vl.forEach(v=>v.rotation.z=v.k*(-.9+Math.max(0,Math.sin(t*.8+i*2))*Math.sin(t*16)*.5))});
    ballon.position.set(-52+((t*1.6)%130),35+Math.sin(t*.4)*1.6,-42);ballon.rotation.y=t*.15;
    if(o.kerst)for(const f of o.kerst.dieren)beweeg(f,dt,t,1.2);
    // camera: overzicht, of achter wie loopt
    const a=o.doel,wijd=clamp(1.9/w.cam.aspect,1,1.7);let cp,ck;if(o.vast)[cp,ck]=o.vast;else if(a){const z=1+o.ver;cp=V(a.x*.93,a.y+7.4*z,a.z+14.5*z);ck=V(a.x,a.y+2.5,a.z-1)}else{const zj=o.zij?-19*wijd:0;cp=V(Math.sin(t*.09)*5+zj,34,91*wijd);ck=V(zj,11.6,2)}
    const e=zacht(o.vast?2:a?3.4:1.9,dt);cam.p.lerp(cp,e);cam.k.lerp(ck,e);o.schok=Math.max(0,o.schok-dt*1.5);w.cam.position.copy(cam.p);if(o.schok)w.cam.position.add(V((R()-.5)*o.schok,(R()-.5)*o.schok,0));w.cam.lookAt(cam.k);
    // schaduw scherp houden rond wat je ziet
    const f=a||V(0,12,4);li.d.target.position.copy(f);li.d.position.copy(f).add(li.van);const c=li.d.shadow.camera,br=a?22:46;if(c.right!==br){c.left=c.bottom=-br;c.right=c.top=br;c.updateProjectionMatrix()}
    o.stap?.(dt,t)};
  o.spring=(p,k)=>{cam.p.copy(p);cam.k.copy(k)};return o}
return {maak,sleeBouw,kerstslee,mensje};
})();
