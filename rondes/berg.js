// berg.js: het spelbord. Een route van het dorp onderaan naar de top van de Oudejaarsberg, met twee kortere maar gevaarlijke paden.
window.BERG=(()=>{
const {T,TAU,R,clamp,mix,zacht,sr,herzaad,Bouw,bol,halve,cil,kegel,ring,pil,doos,blok,ster,MAT,P,figuur,beweeg,ramen,lampjes,boog,doek,bordje}=W3;
const V=(x,y,z)=>new T.Vector3(x,y,z),glad=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// zes stukken heen en weer: [diepte, hoogte, x van begin, x van eind]
const ST=[[26,1.1,-29,29],[17,6.6,27,-26],[8.5,12.2,-24,23],[.5,17.8,20,-19],[-7,23.2,-16,15],[-14,28.4,11,0]],TOP=V(0,31.2,-18.5);
const punten=[];ST.forEach(([z,y,a,b],k)=>{for(let i=0;i<5;i++){const t=i/4;punten.push(V(mix(a,b,t),y+t*2.1,z+Math.sin(t*Math.PI*2+k)*1.1-(k===5?t*2.5:0)))}});punten.push(TOP);
const lijn=new T.CatmullRomCurve3(punten,false,"centripetal"),NS=520,S=lijn.getSpacedPoints(NS),LEN=lijn.getLength();
const opStuk=(k,x)=>{let b=0,d=1e9;S.forEach((p,i)=>{const q=Math.abs(p.x-x)+Math.abs(p.z-ST[k][0])*1.5;if(q<d){d=q;b=i}});return b/NS};
const KORT=[{van:opStuk(0,13),naar:opStuk(1,12),s:"ijs",l:"Steil omhoog over het dunne ijs"},{van:opStuk(3,-7),naar:opStuk(4,-6),s:"brug",l:"De ladderbrug"},{van:opStuk(2,-14),naar:opStuk(3,-14.5),s:"grot",l:"De berggrot"}];

// ---------- landschap ----------
const ruis=(x,z)=>Math.sin(x*.31+z*.17)*.55+Math.sin(x*.13-z*.29+2)*.8+Math.sin(x*.71+z*.53)*.22;
function kaal(x,z){const t=(26-z)/44.5,w=mix(35,15,clamp(t,0,1)),ax=Math.abs(x);let y=t<0?mix(1,-.2,clamp(-t*6,0,1)):t<1?1+t*30.2:31.2-(t-1)*44.5*1.5;if(ax>w)y-=(ax-w)**1.25*(.55+t*.8);y+=ruis(x,z)*clamp(t*3+.1,0,1)*.9;return Math.max(y,-.25+ruis(x*.4,z*.4)*.12)}
const kortP=KORT.map(k=>{const a=lijn.getPointAt(k.van),b=lijn.getPointAt(k.naar);return Array.from({length:30},(_,i)=>{const t=i/29;return V(mix(a.x,b.x,t)+Math.sin(t*Math.PI)*1.4,mix(a.y,b.y,t),mix(a.z,b.z,t))})});
const PS=[...S.filter((_,i)=>i%2===0).map(p=>[p,3,7.2]),...kortP[0].slice(4,-4).map(p=>[p,1.7,3.6])];
// plekjes waar iets op staat: daar is de sneeuw vlak, maar nooit ten koste van een pad
let PLAT=[];
// een pad op dezelfde hoogte blijft altijd vrij liggen: daar mag de sneeuw wel zakken tot het pad, maar niet omhoog komen
const vlakBij=(x,z,y)=>{for(const p of PLAT){const d=Math.hypot(x-p.x,z-p.z);if(d>p.r+1.2)continue;let hoog=9,naast=9,pad=-1e9;for(const q of p.boven){const u=Math.hypot(q.x-x,q.z-z);if(q.y>p.y+2.4)hoog=Math.min(hoog,u);else if(u<naast){naast=u;pad=q.y-.06}}
  const k=glad(p.r+1.2,p.r,d)*glad(2.4,3.1,hoog),doel=naast<3.1?Math.max(p.y,pad):p.y;y=doel<y?mix(y,doel,k):mix(y,p.y,k*glad(2.4,3.1,naast))}return y};
const grond=(x,z)=>vlakBij(x,z,berggrond(x,z)),berggrond=(x,z)=>{let d=1e9,q=null;for(const s of PS){const e=(s[0].x-x)**2+(s[0].z-z)**2;if(e<d){d=e;q=s}}d=Math.sqrt(d);const b=kaal(x,z);return mix(q[0].y-.06,b,glad(q[1],q[2],d))};
// steile wanden krijgen gestapelde rotsblokken; maat = hoe klein de blokken zijn
function steenwand(mt,maat=.62,extra=""){mt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 wp;varying vec3 wn;").replace("#include <begin_vertex>","#include <begin_vertex>\nwp=position;wn=normal;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 wp;varying vec3 wn;vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}`).replace("#include <color_fragment>",`#include <color_fragment>
{vec3 q=normalize(wn);float st=smoothstep(.86,.62,q.y);if(st>.01){vec2 u=vec2(abs(q.z)>abs(q.x)?wp.x:wp.z,wp.y*1.35)*${maat.toFixed(3)},g=floor(u),f=fract(u);float a=9.,b=9.;vec2 id=g;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),r=o+h2(g+o)*.8+.1-f;float d=dot(r,r);if(d<a){b=a;a=d;id=g+o;}else if(d<b)b=d;}
 float kier=smoothstep(.02,.16,sqrt(b)-sqrt(a)),k=h2(id+7.).x;diffuseColor.rgb*=mix(1.,mix(.62,.88+k*.34,kier),st);diffuseColor.rgb+=st*kier*smoothstep(.55,.95,k)*vec3(.05,.03,.06);}
 else{float s2=h2(floor(wp.xz*5.)).x;diffuseColor.rgb*=.965+.05*step(.93,s2)+.02*sin(wp.x*.7+wp.z*1.3);}}`);if(extra)s.fragmentShader=s.fragmentShader.replace("#include <fog_fragment>",extra)}}
// de verre bergen: dezelfde paarse rots en besneeuwde richels als de speelberg, met nevel aan de voet
function verreBergen(){
  const v=[],c=[],ix=[],A=44,Q=22,wit=new T.Color("#f4f7ff"),blauw=new T.Color("#b9c8f6"),k=new T.Color(),RK=["#6f78ab","#8577ad","#7c86bd","#9a86b6"].map(x=>new T.Color(x));
  const top=(x,z,h,b,rots)=>{const s0=v.length/3,f=sr()*9,n1=3+(sr()*3|0),n2=7+(sr()*4|0),tr=4+(sr()*2|0),sx=(sr()-.5)*.35;
    const hoog=(q,a)=>{const rug=Math.sin(a*n1+f)*.5+Math.sin(a*n2+f*2)*.3+Math.sin(a*17+f+q*9)*.12,y=Math.max(0,1-q*(1+rug*.26*Math.min(1,q*3)))**1.25,t=y*tr+rug*.35*Math.min(1,q*4),m=Math.floor(t),e=t-m;return h*clamp(mix(y,(m+glad(.3,.78,e)-rug*.35*Math.min(1,q*4))/tr,.62*Math.min(1,q*5)),0,1)};
    for(let i=0;i<=Q;i++)for(let j=0;j<=A;j++){const q=(i/Q)**.9,a=j/A*TAU,y=hoog(q,a);v.push(x+Math.cos(a)*q*b+sx*y,y-3,z+Math.sin(a)*q*b);
      const e=.02,dy=(hoog(q+e,a)-hoog(Math.max(0,q-e),a))/(2*e*b),steil=Math.min(1,Math.abs(dy)/1.9),kap=y/h+Math.sin(a*11+f)*.05;k.copy(rots).lerp(wit,Math.max(glad(.52,.26,steil),glad(.66,.78,kap)));if(steil<.5)k.lerp(blauw,.35*glad(.1,.5,steil));c.push(k.r,k.g,k.b);
      if(i&&j){const p=s0+i*(A+1)+j,o=p-A-1;ix.push(o-1,o,p-1,o,p,p-1)}}};
  // achteraan een rij hoge toppen, ervoor lagere heuvels
  for(let i=0;i<13;i++){const a=Math.PI*(1.02+i/12*.96)+(sr()-.5)*.09,d=250+sr()*45,h=i%3===1?62+sr()*14:36+sr()*16;top(Math.cos(a)*d*1.15,Math.sin(a)*d,h,h*(.78+sr()*.2),RK[i%4])}
  for(let i=0;i<12;i++){const a=Math.PI*(1+i/11)+(sr()-.5)*.12,d=188+sr()*20,h=11+sr()*11;top(Math.cos(a)*d*1.15,Math.sin(a)*d,h,h*(1.5+sr()*.6),RK[(i+1)%4])}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  const mt=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.35,side:T.DoubleSide});
  steenwand(mt,.24,`#ifdef USE_FOG
 float nevel=smoothstep(fogNear,fogFar,vFogDepth)*mix(1.35,.62,smoothstep(-2.,34.,wp.y));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp(nevel,0.,1.));
#endif`);
  return new T.Mesh(g,mt)}
function terrein(){
  const nx=172,nz=150,g=new T.PlaneGeometry(150,120,nx,nz);g.rotateX(-Math.PI/2);g.translate(0,0,2);const p=g.attributes.position,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++)p.setY(i,grond(p.getX(i),p.getZ(i)));g.computeVertexNormals();
  const n=g.attributes.normal,wit=new T.Color("#e9f1ff"),blauw=new T.Color("#b7ccf5"),rots=new T.Color("#6f7fae"),warm=new T.Color("#93799c"),k=new T.Color();
  for(let i=0;i<p.count;i++){const h=n.getY(i),y=p.getY(i),q=ruis(p.getX(i)*1.7,p.getZ(i)*1.7);k.copy(wit).lerp(blauw,glad(.95,.78,h+q*.03)).lerp(k.r>2?k:rots.clone().lerp(warm,clamp(y/34,0,1)),glad(.74,.56,h+q*.05));c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
  g.setAttribute("color",new T.BufferAttribute(c,3));const mt=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.3});
  // steile wanden krijgen gestapelde rotsblokken met donkere kieren, vlakke stukken een beetje glinstering
  steenwand(mt);
  const m=new T.Mesh(g,mt);m.receiveShadow=true;m.castShadow=true;return m}
// in een scherpe bocht mag de binnenkant van het lint niet over zichzelf heen vallen: [breedte links, breedte rechts]
function bocht(p,i,b){const w=6,a=p[Math.max(0,i-w)],m=p[i],c=p[Math.min(p.length-1,i+w)],x1=m.x-a.x,z1=m.z-a.z,x2=c.x-m.x,z2=c.z-m.z,l1=Math.hypot(x1,z1),l2=Math.hypot(x2,z2);if(p.length<60||l1<.01||l2<.01)return [b,b];const h=Math.atan2(x1*z2-z1*x2,x1*x2+z1*z2),r=(l1+l2)/2/Math.max(.001,Math.abs(h));const n=Math.min(b,r*b/2.6);return h>0?[n,b]:[b,n]}
function lint(p,b,dy,mat,rek=.25){const n=p.length,v=[],u=[],ix=[];let l=0;for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],c=p[Math.min(n-1,i+1)],dx=c.x-a.x,dz=c.z-a.z,k=Math.hypot(dx,dz)||1,L=bocht(p,i,b),nl=-dz/k,nr=dx/k;if(i)l+=p[i].distanceTo(p[i-1]);v.push(p[i].x+nl*L[0],p[i].y+dy,p[i].z+nr*L[0],p[i].x-nl*L[1],p[i].y+dy,p[i].z-nr*L[1]);u.push(0,l*rek,1,l*rek);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("uv",new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(4)<0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix);g.computeVertexNormals()}const m=new T.Mesh(g,mat);m.receiveShadow=true;return m}

// ---------- slee met kerstman ----------
function sleeBouw(s=1){const b=new Bouw();b.add(blok(1.5,.55,2.6,.2),"#d42c3f",0,.75,0,{s});b.add(blok(1.6,.8,.35,.14),"#b01f33",0,1.15,-1.2,{s,rx:-.25});b.add(blok(1.5,.7,.3,.13),"#e5344a",0,1,1.3,{s,rx:.5});for(const k of [-1,1]){b.add(pil(.07,3),"#ffcf3f",k*.62,.2,.1,{s,rx:Math.PI/2});b.add(ring(.35,.07,Math.PI*1.1),"#ffcf3f",k*.62,.53,1.68,{s,ry:Math.PI/2,rz:-1.7});for(const z of [-.8,.7])b.add(cil(.05,.05,.4,6),"#ffcf3f",k*.62,.4,z,{s})}return b}
function kerstslee(){const g=new T.Group(),b=sleeBouw(1.3);b.add(bol(),"#d42c3f",0,1.9,-.2,{sx:.7,sy:.75,sz:.62});b.add(bol(),"#ffd9bd",0,2.75,-.1,{sx:.42,sy:.42,sz:.4});b.add(bol(),"#ffffff",0,2.5,.14,{sx:.42,sy:.42,sz:.3});b.add(bol(.09),"#ff9d8a",0,2.75,.32);for(const k of [-1,1])b.add(bol(.05),"#141a33",k*.15,2.86,.28);b.add(kegel(.42,.75,16),"#d42c3f",0,3.3,-.2,{rx:-.35});b.add(ring(.38,.1),"#ffffff",0,3,-.12,{rx:Math.PI/2});b.add(bol(.13),"#ffffff",0,3.62,-.36);for(const k of [-1,1])b.add(pil(.15,.7),"#d42c3f",k*.62,2,.35,{rx:-1.1});b.add(bol(),"#8d5631",0,1.9,-1.35,{sx:.85,sy:1,sz:.65});P.pakje(b,.35,2.6,-1.4,.55,"#2f8cff");P.pakje(b,-.35,2.5,-1.3,.5,"#1fa866");g.add(b.mesh());
  g.dieren=[0,1,2].map(i=>{const f=figuur("ren");f.position.set(i?0:0,0,4.6+i*2.5);f.doe="ren";g.add(f);return f});const t=new Bouw();for(const k of [-1,1])t.add(pil(.03,8),"#8b2f3c",k*.35,1.25,5.6,{rx:Math.PI/2});g.add(t.mesh());return g}

function mensje(k){const b=new Bouw();b.add(pil(.2,.35),k,0,.72,0);b.add(bol(.2),"#ffd3b0",0,1.22,0);b.add(halve(.22),["#e5344a","#ffcf3f","#2f8cff","#1fa866"][R()*4|0],0,1.27,0);for(const q of [-1,1]){b.add(pil(.07,.3),"#28345a",q*.1,.26,0);b.add(pil(.06,.28),k,q*.25,.75,0,{rz:q*.5})}return b.mesh()}

// een zijpad loopt van de rand van het ene pad naar de rand van het volgende, met een vlak stukje onder elk van de m velden
function zijpad(p,m,op){const kant=[-1.2,0,1.2],ver=(q,y)=>Math.min(...S.filter(s=>Math.abs(s.y-y)<1.8).map(s=>Math.hypot(s.x-q.x,s.z-q.z)));let a=0,e=29;while(a<12&&ver(p[a],p[0].y)<2.3)a++;while(e>14&&ver(p[e],p[29].y)<(op?2.3:3.1))e--;
  const A=p[a],E=p[e],y0=p[0].y+.12,y1=p[29].y+.12,l=[];for(let i=0;i<=60;i++){const u=i/60,k=a+(e-a)*u,h=Math.min(28,k|0),q=p[h].clone().lerp(p[h+1],k-h),x=u*(m+1),j=Math.round(x),f=x-j,v=j+(Math.abs(f)<.36?0:Math.sign(f)*(Math.abs(f)-.36)/.28);q.y=mix(y0,y1,v/(m+1))+(op||.4)*(.2+.8*glad(0,.12,u)*glad(1,.88,u));if(op)q.y=Math.max(q.y,...kant.map(x=>berggrond(q.x+x,q.z)+.14));l.push(q)}
  return {p:l,l:Math.hypot(E.x-A.x,E.z-A.z)}}
// ---------- het hele bord ----------
function maak({len=36,icoon,kort=true}){
  herzaad(11);const w=W3.wereld(38),sc=w.scene;sc.fog=new T.Fog("#c98fb0",100,400);
  const hemel=W3.lucht(sc),li=W3.licht(sc,{bereik:44,kracht:2.5,pos:[-26,36,40]}),sn=W3.sneeuw(sc,900,[110,60,90]),vonk=W3.deeltjes(sc,2600),pluis=W3.deeltjes(sc,500,T.NormalBlending);
  PLAT=[];
  // pad: witte rand, stenen, en ijstrap
  const steen=doek(256,256,(c,a,b)=>{c.fillStyle="#e9bf86";c.fillRect(0,0,a,b);for(let i=0;i<8;i++)for(let j=0;j<5;j++){c.fillStyle=["#f6d7a4","#f2cd95","#fbe0b3","#edc68c"][(i*3+j*5)%4];c.beginPath();c.roundRect(j*52+(i%2?-22:4),i*32+2,47,28,9);c.fill()}});steen.wrapS=steen.wrapT=T.RepeatWrapping;
  const padrand=lint(S,2.45,.03,new T.MeshStandardMaterial({color:"#ffffff",roughness:.9,envMapIntensity:.4,side:T.DoubleSide}));sc.add(padrand);const padsteen=lint(S,2.02,.16,new T.MeshStandardMaterial({map:steen,roughness:.85,envMapIntensity:.4,side:T.DoubleSide}));sc.add(padsteen);
  const b=new Bouw(),vl=[],lamp=[],gl=new Bouw();

  // ---------- velden ----------
  const N=[],trap=[]; // trap: hoe het ijspad en de ladderbrug echt lopen, van padrand tot padrand
  const op=f=>lijn.getPointAt(clamp(f,0,1));for(let i=0;i<=len;i++){const p=op(i/len);p.y+=.12;N.push({p,to:i<len?[{n:i+1,l:"Het gewone pad"}]:[],t:"ol",i})}
  const grot={i:-1};if(kort)KORT.forEach((k,q)=>{const a=Math.round(k.van*len),e=Math.round(k.naar*len);
    // de grot: één veld voor de ingang; wie erdoor mag, komt er een verdieping hoger weer uit
    if(k.s==="grot"){if(e-a<3||N[a].vast||N[a].to.length>1)return;const p=N[a].p,z=(i,d)=>{const q=N[i].p,l=N[Math.min(len,i+1)].p,o=N[Math.max(0,i-1)].p,x=l.x-o.x,y=l.z-o.z,h=Math.hypot(x,y)||1,s=x>0?1:-1;return V(q.x+y/h*s*d,q.y,q.z-Math.abs(x)/h*d)};
      const mond=i=>{let d=3.6;for(;d<5.4;d+=.1){const p=z(i,d);if(grond(p.x,p.z)-p.y>1.3)break}return z(i,i===a?4.6:4.2)}; // de ingang komt waar de rotswand begint
      Object.assign(grot,{i:N.length,van:a,naar:e,in:mond(a),uit:mond(e)});
      // de uitgang ligt in een bocht: iets opzij, zodat de rotsen niet over het veld ernaast hangen
      for(let k=0;k<13&&N.some(n=>[0,-.8,-1.6].some(u=>Math.abs(n.p.y-grot.uit.y)<4&&Math.hypot(n.p.x-grot.uit.x+2.9,n.p.z-grot.uit.z-u)<2.05));k++)grot.uit.x+=.1;
      const v=z(a,2.4);v.y+=.16;N.push({p:v,to:[{n:e,l:""}],t:"grot",s:"grot",van:a,vast:1});N[a].to.push({n:grot.i,l:k.l,s:"grot"});N[a].to[0].l="Het gewone pad om de berg heen";N[a].vast=N[e].vast=1;return}
    const m=clamp(Math.round((e-a)*.42)-1,1,4);if(e-a<m+2)return;let v=a;const tr=trap[q]=zijpad(kortP[q],m,q?0:.5);for(let j=1;j<=m;j++){const kl=clamp(tr.l/(m+1)/2.5,.62,.78),x=tr.p[Math.max(0,Math.round(((j+.34)/(m+1)-kl*1.5/tr.l)*60))];N.push({p:V(x.x,tr.p[Math.round(j/(m+1)*60)].y+.16,x.z),to:[],t:q?"leeg":"wak",s:k.s,van:a,klein:kl});N[v].to.push({n:N.length-1,l:k.l,s:j===1?k.s:0});v=N.length-1}N[v].to.push({n:e,l:""});N[a].to[0].l=q?"Het gewone pad, een stuk langer":"Het gewone pad, langer maar veilig";N[a].vast=N[e].vast=1});
  // iets naast het pad zetten, aan de bergkant
  const naast=(i,d)=>{const a=N[Math.max(0,i-1)].p,c=N[Math.min(len,i+1)].p,x=c.x-a.x,z=c.z-a.z,l=Math.hypot(x,z)||1;let nx=-z/l,nz=x/l;if(nz>0){nx=-nx;nz=-nz}const p=N[i].p;return V(p.x+nx*d,p.y,p.z+nz*d)};
  // staat iets op deze plek vrij van bochten in het pad, de zijpaden, de grot en de glijbanen?
  // DIEP: hoe ver achter het pad iets staat; BREED: de straal die het nodig heeft
  const dichtbij=(p,l,m,dy=4)=>l.some(q=>Math.abs(q.y-p.y)<dy&&Math.hypot(q.x-p.x,q.z-p.z)<m),banen=[],DIEP={kraam:3.6,winkel:3.6,iglo:4.3,lawine:4.2,pot:3.9,rad:3.2,carbid:3.3,meeuw:3,lift:3},BREED={kraam:1.85,winkel:1.85,iglo:1.5,lawine:1.65,pot:1.35,rad:1.3,carbid:.95,meeuw:.65,lift:.5};
  const plaats=i=>naast(i,DIEP[N[i].t]),dingen=()=>N.flatMap((n,i)=>i<=len&&DIEP[n.t]?[{p:plaats(i),r:BREED[n.t],i,t:n.t}]:[]);
  const goed=(i,t)=>{const d=DIEP[t];if(!d)return true;const p=naast(i,d),r=BREED[t],h=kaal(p.x,p.z)-p.y;return h>-.5&&h<4.5&&!S.some(q=>q.y>p.y+2&&Math.hypot(q.x-p.x,q.z-p.z)<3.9)&&!dichtbij(p,S,d-.3)&&!kortP.some((k,q)=>KORT[q].s!=="grot"&&dichtbij(p,k,r+1.9,5.5))&&!banen.some(l=>dichtbij(p,l,r+1.45,4.5))&&!(grot.i>=0&&(dichtbij(p,[grot.in,grot.uit],r+3.9)||dichtbij(p,[V(grot.in.x-3.55,grot.in.y,grot.in.z+1),V(grot.uit.x+3.55,grot.uit.y,grot.uit.z+1)],r+1.95)))&&!dingen().some(o=>o.i!==i&&dichtbij(p,[o.p],r+o.r+.3))};
  const vrij=i=>i>0&&i<len&&!N[i].vast,zet=(f,t,o={})=>{const i=Math.round(f*len);for(const streng of [1,0])for(const d of [0,1,-1,2,-2,3,-3,4,...(streng?Array.from({length:44},(_,n)=>n%2?-(n+7>>1):(n>>1)+5):[])])if(vrij(i+d)&&(!streng||goed(i+d,t))){Object.assign(N[i+d],{t,vast:1},o);{if(!streng&&DIEP[t])krap.push(t+(i+d));return i+d}}return -1},krap=[],hoger=[];
  // een glijbaan mag niet door een kraam, een zijpad of de grot heen lopen: zoek de vrijste plek
  // hij begint op de rand van het bovenste pad en eindigt op de rand van het onderste, zodat beide velden vrij blijven
  const glijPad=(i,e)=>{const a=naast(i,-2.15),c=naast(e,2.05),l=Array.from({length:26},(_,k)=>{const t=k/25;return V(mix(a.x,c.x,glad(0,1,t)),0,mix(a.z,c.z,1-(1-t)**1.15))}),laag=l.map((q,k)=>{const m=l[Math.min(25,k+1)],o=l[Math.max(0,k-1)],x=m.x-o.x,z=m.z-o.z,h=Math.hypot(x,z)||1;return Math.max(...[-1.05,0,1.05].map(u=>grond(q.x-z/h*u,q.z+x/h*u)))+.22});
    l.forEach((q,k)=>q.y=k<2?a.y+.14:k>23?c.y+.14:Math.max(mix(a.y,c.y,k/25),laag[k]));// strak van boven naar beneden, zonder knikken langs de rots
    for(let n=0;n<60;n++)for(let k=1;k<25;k++)l[k].y=Math.max(l[k].y,(l[k-1].y+l[k+1].y)/2);for(let n=0;n<7;n++)for(let k=1;k<25;k++)l[k].y=(l[k-1].y+l[k].y*2+l[k+1].y)/4;return l};
  const zetGlij=(f,lang)=>{let b=null;const m=Math.round(f*len);for(let i=Math.max(4,m-Math.ceil(len*.13));i<=Math.min(len-2,m+Math.ceil(len*.1));i++)for(let d=-3;d<=6;d++){const e=i-Math.max(3,lang+d);if(!vrij(i)||e<1||N[e].t==="glij")continue;const p=glijPad(i,e),mid=p.slice(2,-1);const dz=Math.abs(N[i].p.z-N[e].p.z),dx=Math.abs(N[i].p.x-N[e].p.x);let s=Math.abs(i-m)*.4+Math.abs(d)*.3+(dz<6||dz>11?40:0)+Math.max(0,dx-3.5)*2+(dx>11?20:0);
      for(const q of mid){if(dingen().some(o=>dichtbij(q,[o.p],o.r+1.5)))s+=6;if(kortP.some((k,z)=>KORT[z].s!=="grot"&&dichtbij(q,k,3.4)))s+=6;if(grot.i>=0&&dichtbij(q,[grot.in,grot.uit],5.2))s+=6;if(banen.some(l=>dichtbij(q,l,3)))s+=6}
      if(!b||s<b.s)b={s,i,e,p}}if(!b)return -1;Object.assign(N[b.i],{t:"glij",vast:1,doel:b.e});N[b.e].vast=1;banen.push(b.p);return b.i};
  N[0].t="start";N[len].t="top";const kr=[.13,.33,.52,.71,.88].map(f=>zet(f,"kraam")).filter(i=>i>0);
  const lift=zet(.24,"lift"),glij=zetGlij(.63,Math.round(len*.12)),glij2=len>30?zetGlij(.82,Math.round(len*.1)):-1;if(lift>0){const d=N[lift].doel=Math.min(len-1,lift+Math.max(3,Math.round(len*.13)));N[d].vast=1}
  zet(.07,"winkel");zet(.42,"winkel");zet(.77,"winkel");if(len>16)zet(.68,"lawine");if(len>20){zet(.1,"iglo");zet(.55,"iglo")}if(len>26){zet(.31,"iglo");zet(.73,"iglo")}if(len>18){zet(.16,"wed");zet(.65,"wed")}zet(.47,"pot");if(len>22)for(const f of [.18,.57,.85])zet(f,"rad");if(len>26)for(const f of [.38,.67])zet(f,"carbid");if(len>18)for(const f of [.2,.74])zet(f,"samen");
  const CYC=["ol","vraag","geluk","ol","kater","duel","ol","geluk","vraag","kater"];let ci=0;N.forEach((n,i)=>{if(!n.vast&&i&&i<len&&n.t==="ol")n.t=CYC[ci++%CYC.length]});
  // plekken waar meeuw Gerrit kan neerstrijken: gewone velden met ruimte voor zijn paal
  const gerritPlek=[];for(let i=4;i<len-1;i++)if(!N[i].vast&&goed(i,"meeuw")&&!(i-gerritPlek.at(-1)<3))gerritPlek.push(i);
  // nu alles een plek heeft: de sneeuw daar vlak maken en het landschap bouwen
  const DING=dingen();PLAT=[...DING,...gerritPlek.map(i=>({p:naast(i,DIEP.meeuw),r:.5})),...(grot.i<0?[]:[grot.in,grot.uit]).flatMap(q=>[-5,-3,-1.2,1.2,3,4.6].map(x=>({p:V(q.x+x,q.y+.1,q.z+.7),r:2.2})))].map(({p,r})=>({x:p.x,z:p.z,y:p.y-.16,r:r+.25,boven:S.filter(q=>q.y>p.y-1.5&&Math.hypot(q.x-p.x,q.z-p.z)<9)}));
  const land=terrein();
  // ijstrap met sneeuwranden, en de ladderbrug met een bordesje bij elk veld
  if(trap[0]){const p=trap[0].p;sc.add(lint(p,1.35,0,new T.MeshStandardMaterial({color:"#4fbdf0",roughness:.12,metalness:.1,envMapIntensity:.7,side:T.DoubleSide})));for(const k of [-1,1])b.add(new T.TubeGeometry(new T.CatmullRomCurve3(p.filter((_,i)=>i%4===0).map((q,j)=>{const n=j*4,m=p[Math.min(60,n+2)],o=p[Math.max(0,n-2)],x=m.x-o.x,z=m.z-o.z,l=Math.hypot(x,z)||1;return V(q.x-z/l*k*1.6,q.y-.06,q.z+x/l*k*1.6)})),50,.4,10),"#ffffff");for(const n of [0,60])for(const k of [-1,1])b.add(bol(.42,12,8),"#ffffff",p[n].x+k*1.6,p[n].y-.06,p[n].z)}
  if(trap[1]){const p=trap[1].p,L=[[],[]];for(let i=0;i<=60;i+=2){const m=p[Math.min(60,i+9)],o=p[Math.max(0,i-9)],r=Math.atan2(m.x-o.x,m.z-o.z);b.add(blok(2.9,.14,.32,.05),i%4?"#a9713f":"#c08850",p[i].x,p[i].y-.08,p[i].z,{ry:r});if(i%10===0)[-1,1].forEach((k,n)=>{const x=p[i].x+Math.cos(r)*k*1.45,z=p[i].z-Math.sin(r)*k*1.45;b.add(cil(.08,.08,1.5,8),"#7a4a26",x,p[i].y+.5,z);b.add(bol(.12,8,6),"#ffffff",x,p[i].y+1.27,z);L[n].push(V(x,p[i].y+1.12,z))})}
    for(const l of L)b.add(new T.TubeGeometry(new T.CatmullRomCurve3(l),40,.06,6),"#e8d2a8")}
  const zij=new T.MeshStandardMaterial({color:"#ffffff",roughness:.5,envMapIntensity:.5}),mats={},mat=t=>mats[t]??=new T.MeshStandardMaterial({map:doek(256,256,c=>icoon(c,t)),roughness:.38,envMapIntensity:.55}),schijf=new T.CylinderGeometry(1.42,1.55,.26,34);schijf.bewaar=1;
  N.forEach(n=>{n.m=new T.Mesh(schijf,[zij,mat(n.t),zij]);n.m.position.copy(n.p);n.m.position.y+=.06;n.m.rotation.y=Math.PI/2;if(n.i>0&&n.i<len){const a=op((n.i-.25)/len),c=op((n.i+.25)/len),d=c.sub(a).normalize(),z=V(-d.z,0,d.x).normalize(),op_=z.cross(d);if(op_.y<0)op_.negate();n.m.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(V(0,1,0),op_));if(op_.y<.995)n.m.position.addScaledVector(op_,.13)}n.m.receiveShadow=true;n.m.castShadow=true;n.maat=n.t==="top"?clamp((n.p.distanceTo(N[len-1].p)-1.6)/1.55,1,1.5):n.t==="kraam"?1.12:n.t==="grot"?.66:n.klein||1;n.m.scale.setScalar(n.maat);n.hup=0;sc.add(n.m)});
  // in een steile bocht loopt de binnenrand van het pad sneller omhoog dan het veld: dan ligt het veld iets hoger
  const linten=[padrand,padsteen].map(m=>m.geometry.attributes.position),om=V(0,0,0);for(let i=1;i<len;i++){const m=N[i].m,op_=V(0,1,0).applyQuaternion(m.quaternion);let h=0;for(const rp of linten)for(let k=0;k<rp.count-1;k++)for(let u=0;u<=1;u+=.1){om.fromBufferAttribute(rp,k).lerp(V(rp.getX(k+1),rp.getY(k+1),rp.getZ(k+1)),u).sub(m.position);if(Math.abs(om.y)<1.5&&Math.hypot(om.x,om.z)<1.45*N[i].maat)h=Math.max(h,om.dot(op_)-.09)}h=Math.min(h,.45);m.position.y+=h;N[i].p.y+=h;if(h>.01)hoger.push([i,+h.toFixed(2)])}
  N.forEach(n=>n.my=n.m.position.y);
  for(const i of kr){const p=plaats(i);P.kraam(b,p.x,p.y,p.z,0);for(let k=0;k<5;k++)P.vuurpijl(b,p.x-1.1+k*.55,p.y+1.05,p.z-.1,.5,["#e5344a","#2f8cff","#1fa866","#8a4bdb","#ff8a1f"][k]);lamp.push([p.x,p.y+3.3,p.z-.2])}
  N.forEach((n,i)=>{if(n.t==="winkel"){const p=plaats(i);P.kraam(b,p.x,p.y,p.z,0,"#0f9f98");b.add(blok(.5,.5,.5,.09),"#ffffff",p.x-.9,p.y+1.4,p.z);b.add(bol(.32),"#eaf4ff",p.x,p.y+1.4,p.z);b.add(blok(.45,.45,.45,.09),"#ffcf3f",p.x+.8,p.y+1.38,p.z,{ry:.5});lamp.push([p.x,p.y+3.3,p.z-.2])}
    if(n.t==="iglo"){const p=plaats(i);b.add(halve(1.35),"#f7fbff",p.x,p.y,p.z);for(let k=0;k<3;k++)b.add(ring([1.34,1.17,.8][k],.035),"#a9c6f2",p.x,p.y+[.25,.66,1.07][k],p.z,{rx:Math.PI/2});b.add(cil(.55,.55,1,18),"#f7fbff",p.x,p.y+.12,p.z+1.25,{rx:Math.PI/2});b.add(cil(.4,.4,1.06,18),"#22305f",p.x,p.y+.08,p.z+1.27,{rx:Math.PI/2});b.add(cil(.05,.05,1.5,6),"#7a4a26",p.x,p.y+1.9,p.z)}
    if(n.t==="lawine"){const p=plaats(i);b.add(bol(1.25,20,14),"#f4f9ff",p.x,p.y+1.1,p.z);for(let k=0;k<7;k++)b.add(bol(.42,10,8),k%2?"#dce9ff":"#ffffff",p.x+Math.cos(k*2.4)*.95,p.y+1.1+Math.sin(k*1.7)*.8,p.z+.55);b.add(blok(.3,1.1,.3,.06),"#a9713f",p.x+1.1,p.y+.45,p.z+.75,{rz:.5})}
    if(n.t==="carbid"){const p=plaats(i);b.add(cil(.5,.5,1.5,16),"#aab6cf",p.x,p.y+.75,p.z,{rx:-.7});b.add(cil(.36,.5,.4,16),"#8f9cba",p.x,p.y+1.32,p.z-.48,{rx:-.7})}});
  // start- en finishboog
  const poort=(p,ry,txt,k1,k2)=>{const g=new T.Group(),q=new Bouw();for(const s of [-1,1]){for(let i=0;i<9;i++)q.add(cil(.24,.24,.5,14),i%2?"#ffffff":k1,s*2.9,.25+i*.5,0);q.add(bol(.42),"#ffcf3f",s*2.9,4.75,0)}q.add(blok(6.3,1.35,.36,.16),k2,0,4.3,0);g.add(q.mesh());const m=new T.Mesh(new T.PlaneGeometry(5.6,1.1),new T.MeshBasicMaterial({map:doek(560,110,(c,a,d)=>{c.fillStyle="#fff";c.font='92px "Archivo Black",sans-serif';c.textAlign="center";c.textBaseline="middle";c.fillText(txt,a/2,d/2+5)}),transparent:true}));m.position.set(0,4.3,.2);g.add(m);g.position.copy(p);g.rotation.y=ry;sc.add(g)};
  poort(V(N[0].p.x-.2,N[0].p.y,N[0].p.z-2.75),.2,"START","#e5344a","#b01f33");poort(V(TOP.x,TOP.y,TOP.z-2.6),0,"DE TOP","#ffcf3f","#5b2fb0");
  // top: klokkentoren en reuzenvuurpijl
  const kt=V(-6.2,TOP.y-1.6,TOP.z-3.8);b.add(cil(3.2,4.4,3.4,20),"#dfe9ff",kt.x,kt.y-1.2,kt.z);b.add(blok(3.4,8,3.4,.12),"#b8604a",kt.x,kt.y+4,kt.z);for(const y of [.3,5,7.9])b.add(blok(3.9,.35,3.9,.1),"#f7ecd8",kt.x,kt.y+y,kt.z);b.add(kegel(2.7,3.6,4),"#2f6f80",kt.x,kt.y+9.9,kt.z,{ry:Math.PI/4});b.add(kegel(2.1,1.6,4),"#ffffff",kt.x,kt.y+10.95,kt.z,{ry:Math.PI/4});b.add(bol(.28),"#ffcf3f",kt.x,kt.y+11.9,kt.z);
  const klok=new T.Group();klok.position.set(kt.x,kt.y+6.45,kt.z+1.8);const wp=new T.Mesh(new T.CircleGeometry(1.35,40),new T.MeshBasicMaterial({map:doek(256,256,c=>{c.fillStyle="#ffcf3f";c.fillRect(0,0,256,256);c.fillStyle="#fffbea";c.beginPath();c.arc(128,128,108,0,TAU);c.fill();c.translate(128,128);c.fillStyle="#0b1630";for(let i=0;i<12;i++){c.rotate(TAU/12);c.fillRect(-5,-100,10,i%3===2?28:16)}})}));klok.add(wp);const wijzer=(l,d)=>{const m=new T.Mesh(new T.PlaneGeometry(d,l),new T.MeshBasicMaterial({color:"#0b1630"}));m.geometry.translate(0,l/2-.1,.02);klok.add(m);return m},uur=wijzer(.72,.17),min=wijzer(1.02,.11);sc.add(klok);
  const rk=V(6.4,TOP.y-1.2,TOP.z-4.4);b.add(cil(2.3,2.8,3,20),"#dfe9ff",rk.x,rk.y-1.2,rk.z);const pijl=new T.Group(),pb=new Bouw();pb.add(cil(.95,.95,5,26),"#e5344a",0,4,0);for(const y of [2.4,4.1,5.6])pb.add(cil(.98,.98,.5,26),"#ffffff",0,y,0);pb.add(kegel(1.35,2.2,26),"#ffcf3f",0,7.6,0);for(let i=0;i<3;i++)pb.add(blok(.2,1.8,1.3,.08),"#ffcf3f",Math.sin(i*TAU/3)*1.2,1.7,Math.cos(i*TAU/3)*1.2,{ry:i*TAU/3});pijl.add(pb.mesh(MAT.glans));pijl.position.copy(rk);sc.add(pijl);

  // lift: masten, kabel en stoeltjes
  const stoel=[];let kabel=null;if(lift>0){const h=5,a=naast(lift,1.1),c=naast(N[lift].doel,1.1);for(const i of [lift,N[lift].doel]){const p=naast(i,DIEP.lift),q=naast(i,1.1);b.add(cil(.14,.2,h+.5,8),"#3a4a7a",p.x,p.y+h/2-.25,p.z);b.add(blok(.26,.22,2.3,.06),"#ffcf3f",(p.x+q.x)/2,p.y+h+.06,(p.z+q.z)/2,{ry:Math.atan2(q.x-p.x,q.z-p.z)})}kabel=[V(a.x,a.y+h,a.z),V(c.x,c.y+h,c.z)];b.add(new T.TubeGeometry(new T.LineCurve3(...kabel),2,.05,5),"#2b3763");for(let i=0;i<4;i++){const q=new Bouw();q.add(cil(.05,.05,1.4,6),"#2b3763",0,-.7,0);q.add(blok(1.5,.14,.7,.05),["#e5344a","#ffcf3f","#2f8cff","#1fa866"][i],0,-1.5,0);q.add(blok(1.5,.7,.12,.05),["#e5344a","#ffcf3f","#2f8cff","#1fa866"][i],0,-1.15,-.3);const m=q.mesh();sc.add(m);stoel.push(m)}}
  // glijbanen
  const gbaan={};for(const i of [glij,glij2])if(i>0){const p=glijPad(i,N[i].doel);gbaan[i]=p;const ijs=new T.MeshStandardMaterial({color:"#54c8f5",roughness:.06,metalness:.1,envMapIntensity:1.3,side:T.DoubleSide});sc.add(lint(p,.95,.05,ijs));for(const k of [-1,1]){const cu=new T.CatmullRomCurve3(p.map((q,j)=>{const m=p[Math.min(25,j+1)],o=p[Math.max(0,j-1)],dx=m.x-o.x,dz=m.z-o.z,l=Math.hypot(dx,dz)||1;return V(q.x-dz/l*k,q.y+.18,q.z+dx/l*k)}));b.add(new T.TubeGeometry(cu,40,.17,8),"#ffffff")}}

  // ---------- begroeiing, dorp, meer ----------
  const vrijPlek=(x,z,m)=>{for(const s of PS)if((s[0].x-x)**2+(s[0].z-z)**2<m*m)return false;for(const i of Object.keys(gbaan))for(const q of gbaan[i])if((q.x-x)**2+(q.z-z)**2<9)return false;for(const o of DING)if(Math.hypot(o.p.x-x,o.p.z-z)<o.r+m-2.2)return false;for(const i of gerritPlek)if(Math.hypot(naast(i,3).x-x,naast(i,3).z-z)<m-1.4)return false;for(const q of grot.i<0?[]:[grot.in,grot.uit])if(Math.hypot(q.x-x,q.z-z)<m+2)return false;for(const k of trap)if(k)for(const q of k.p)if(Math.hypot(q.x-x,q.z-z)<m-.6)return false;for(const q of groen)if(Math.hypot(q[0]-x,q[1]-z)<2.5)return false;return true},groen=[];
  for(const k of [-1,1])groen.push([N[0].p.x+k*2.9,N[0].p.z-2.75,N[0].p.y]);
  for(let i=0,n=0;i<900&&n<78;i++){const x=(sr()-.5)*96,z=-30+sr()*74;if(z>30&&Math.abs(x)<27||!vrijPlek(x,z,4.1)||Math.hypot(x-kt.x,z-kt.z)<5||Math.hypot(x-rk.x,z-rk.z)<5)continue;const y=grond(x,z);if(y>27||Math.abs(grond(x+1,z)-y)>1.5)continue;P.den(b,x,y-.25,z,.62+sr()*.5,n);groen.push([x,z,y]);n++}
  for(let i=0,n=0;i<300&&n<26;i++){const x=(sr()-.5)*80,z=-24+sr()*52;if(!vrijPlek(x,z,4)||Math.abs(grond(x+1,z)-grond(x-1,z))+Math.abs(grond(x,z+1)-grond(x,z-1))>.9)continue;P.rots(b,x,grond(x,z),z,.5+sr()*.9,n%2?"#8292b8":"#9a86ac");groen.push([x,z,grond(x,z)]);n++}
  const HK=["#c9654a","#4c6f9e","#e0a84e","#7f3b52","#5a8a7b","#d98a4b"];[[-44,31,.75,1],[-49,24,.9,0],[-40,37.5,.5,0],[43,33,-.65,1],[48.5,26,-.9,0],[38.5,39,-.45,0],[-34.5,42,.35,1],[33,44,-.35,0]].forEach(([x,z,r,k],i)=>P.huis(b,vl,x,grond(x,z)-.1,z,r,HK[i%6],3.6,3.4,k));
  for(const [x,z] of [[-36,32],[36,32],[-31,37.5],[31,37.5]])P.lantaarn(b,lamp,x,grond(x,z),z,1.1);
  for(const [x,z,s] of [[-34,28.5,1.2],[33.5,28,1.2]])P.stok(b,x,grond(x,z),z,s);
  // rotswand: kantige zuilen met sneeuw, ijspegels, kristallen en verlichte holletjes
  {const RK=["#7d86b4","#8d93c0","#6e78a8","#9a8fb5","#a597b8"],buis=[...kortP[0],...kortP[1],...banen.flat()],deur=grot.i<0?[]:[grot.in,grot.uit];
  for(let k=1;k<6;k++){const [z,,a,e]=ST[k],x0=Math.min(a,e)-(k===5?1:3),x1=Math.max(a,e)+3,ond=ST[k-1][1];for(let x=x0;x<x1;){const br=.8+sr()*.5;x+=br*.96;let bi=0,bd=1e9;for(const q of S)if(Math.abs(q.z-z)<4.5){const d=Math.abs(q.x-x);if(d<bd){bd=d;bi=q}}if(!bi||bd>1.5){x+=br*.6;continue}
    if(deur.some(q=>Math.abs(q.x-x)<br+4&&q.z>z&&q.z<z+9)){x+=br*.96;continue}
    if(buis.some(q=>Math.abs(q.x-x)<br+1.9&&q.z>z-1&&q.z<z+9&&q.y>ond-1&&q.y<bi.y+1)){x+=br*.96;continue}
    // en niet waar een voorwerp of boom staat
    if(DING.some(o=>Math.abs(o.p.x-x)<br+o.r+.35&&o.p.z>z&&o.p.z<z+9)||gerritPlek.some(i=>{const q=naast(i,3);return Math.abs(q.x-x)<br+1&&q.z>z&&q.z<z+9})||groen.some(q=>Math.abs(q[0]-x)<br+1.4&&q[1]>z&&q[1]<z+8.5)){x+=br*.96;continue}
    const h=bi.y-ond+.6,zz=bi.z+2.5+br*1.08+sr()*.15,kl=RK[sr()*5|0];
    // nooit op of door het pad, ook niet in de bochten
    if(S.some(q=>q.y>ond-.8&&q.y<bi.y+1.5&&Math.hypot(q.x-x,q.z-zz)<br*1.04+2.3)){x+=br*.96;continue}
    // alleen een zuil die echt vrij voor de wand staat, niet een die er half in steekt
    if([[0,.9],[-.8,.4],[.8,.4]].some(([u,v])=>grond(x+u*br,zz+v*br)>ond+(bi.y-ond)*.45)){x+=br*.96;continue}
    b.add(cil(br*.92,br*1.16,h,6),kl,x,bi.y-.45-h/2,zz,{ry:sr()*2,rx:-.06});b.add(bol(),"#f4f8ff",x,bi.y-.42,zz,{sx:br*.97,sy:.36,sz:br*.97});
    const g=sr();if(g<.34)for(let j=0;j<3;j++){const l=.5+sr()*.9;b.add(kegel(.13,l,6),"#c9f1ff",x+(j-1)*.42,bi.y-.72-l/2,zz+br*.86,{rx:Math.PI})}else if(g<.44&&h>4)for(let j=0;j<4;j++)b.add(kegel(.2+sr()*.14,.9+sr()*.9,5),["#7fe6ff","#b89bff","#6fc6ff"][j%3],x+(j-1.5)*.35,ond+1+sr()*.3,zz+br*1.25,{rz:(1.5-j)*.3,rx:.25});else if(g<.6&&h>4){const hy=ond+h*.56;b.add(cil(.62,.62,.2,18),"#5b3a22",x,hy,zz+br*.93,{rx:Math.PI/2-.06});b.add(cil(.46,.46,.1,18),"#ffe08a",x,hy,zz+br*.93+.08,{rx:Math.PI/2-.06});lamp.push([x,hy,zz+br*.93])}
    x+=br*.96}}}
  // de berggrot: een echte gang de berg in, met een ronde steen ervoor die opzij rolt, en een slaperige beer
  let beer=null;const deuren=[],eisT=W3.doek(256,256,()=>{});if(grot.i>=0){const RK=["#7b7fa8","#8a83a8","#6f77a3"],r=1.9,GL=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
    for(const q of [grot.in,grot.uit]){const uit_=q===grot.uit;
      // het landschap op de plek van de gang weghalen
      {const g=land.geometry,A=["position","normal","color"].map(k=>Array.from(g.attributes[k].array)),P=A[0],ix=g.index.array,uit=[],Y=q.y+3.4,snij=(a,c)=>{const t=(Y-P[a*3+1])/(P[c*3+1]-P[a*3+1]);for(const l of A)for(let n=0;n<3;n++)l.push(mix(l[a*3+n],l[c*3+n],t));return P.length/3-1};
        for(let k=0;k<ix.length;k+=3){const d=[ix[k],ix[k+1],ix[k+2]],x=d.map(n=>P[n*3]-q.x),y=d.map(n=>P[n*3+1]),z=d.map(n=>P[n*3+2]-q.z);if(Math.min(...x)>2.1||Math.max(...x)<-2.1||Math.min(...z)>1.5||Math.max(...z)<-7||Math.min(...y)>Y||Math.max(...y)<q.y+.12||!d.some((_,n)=>Math.hypot(x[n],Math.max(0,y[n]-q.y-1.15))<r+.4)&&Math.hypot((x[0]+x[1]+x[2])/3,Math.max(0,(y[0]+y[1]+y[2])/3-q.y-1.15))>r+.4){uit.push(...d);continue}
          const l=[];for(let n=0;n<3;n++){const a=d[n],c=d[(n+1)%3],ha=P[a*3+1]>=Y,hc=P[c*3+1]>=Y;if(ha)l.push(a);if(ha!==hc)l.push(snij(a,c))}for(let n=2;n<l.length;n++)uit.push(l[0],l[n-1],l[n])}
        ["position","normal","color"].forEach((k,n)=>g.setAttribute(k,new T.Float32BufferAttribute(A[n],3)));g.setIndex(uit)}
      // de gang zelf: bobbelige wanden die naar achteren donkerder worden en een bocht maken
      const vorm=[[-r,0],[-r*1.04,.6],[-r,1.2]];for(let k=1;k<12;k++){const a=Math.PI*(1-k/12);vorm.push([Math.cos(a)*r,1.2+Math.sin(a)*r])}vorm.push([r,1.2],[r*1.04,.6],[r,0],[0,.03]);const nv=vorm.length,LZ=15,v=[],kl=[],ix=[],kA=new T.Color("#7d78c4"),kB=new T.Color("#0c0a26"),kk=new T.Color();
      for(let m=0;m<=LZ;m++){const d=m/LZ,z=.75-d*7.2,bx=d*d*1.9;vorm.forEach(([x,y],k)=>{const b=m&&k<nv-1?(Math.sin(k*2.7+m*1.9)+Math.sin(k*1.3-m*2.6))*.075:0;v.push(q.x+bx+x*(1-d*.12+b*.6),q.y+.06+y*(1-d*.1+b*.5),q.z+z);kk.copy(kA).lerp(kB,Math.min(1,d*1.5)**.7).multiplyScalar(k===nv-1?1.25:.85+((k*7+m*5)%5)*.07);kl.push(kk.r,kk.g,kk.b)});if(m)for(let k=0;k<nv;k++){const a=(m-1)*nv+k,c=(m-1)*nv+(k+1)%nv;ix.push(a,c,a+nv,c,c+nv,a+nv)}}
      const gg=new T.BufferGeometry();gg.setAttribute("position",new T.Float32BufferAttribute(v,3));gg.setAttribute("color",new T.Float32BufferAttribute(kl,3));for(let k=2;k<nv;k++)ix.push(LZ*nv,LZ*nv+k-1,LZ*nv+k);gg.setIndex(ix);sc.add(new T.Mesh(gg,GL));
      // de mond: een ruwe rotsboog uit dezelfde steen als de bergwand, die naar binnen toe de gang in krult
      {const boog=[];for(let k=0;k<=4;k++)boog.push([1,k/4*1.15,1,0]);for(let k=1;k<18;k++){const a=k/18*Math.PI;boog.push([Math.cos(a),1.15+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}for(let k=4;k>=0;k--)boog.push([-1,k/4*1.15,-1,0]);
        const voor=uit_?0:.4,RING=[[-.1,-1.7,0],[-.06,.1,.08],[.1,.62+voor,.2],[.5,.8+voor,.3],[.95,.5+voor,.3],[1.3,voor-.2,.25],[1.5,-2.2,.1]],nb=boog.length,ruw=(a,b)=>{const v=Math.sin(a*12.99+b*78.23+q.x)*43758.5;return v-Math.floor(v)-.5},pt=(m,k)=>{const [x,y,nx,ny]=boog[k],[d0,z,g]=RING[m],d=d0+(uit_&&m===6&&k<nb/2?.9:0),voet=ny===0?1-y/1.15:0,dd=d+ruw(m,k)*g*1.5+(m>2?voet*.2:0);return V(q.x+(Math.abs(x)===1?x*r:x*r)+nx*dd,q.y+(k===0||k===nb-1?-.35:y)+ny*dd*1.05,q.z+z+ruw(m+9,k)*g*1.3)},v=[],n=[],kl=[],kk=new T.Color(),A=new T.Color("#6f7fae").lerp(new T.Color("#93799c"),clamp(q.y/34,0,1)),wit=new T.Color("#eef4ff"),donker=new T.Color("#2a2752"),ab=V(0,0,0),ac=V(0,0,0);
        const vlak=(a,c,d,m,k)=>{ab.subVectors(c,a);ac.subVectors(d,a);const u=ab.clone().cross(ac).normalize();kk.copy(A).multiplyScalar(.92+ruw(m*3,k)*.3);if(m<2)kk.lerp(donker,m?.35:.8);else if(m>1&&k%40>5&&k%40<21&&u.y>.72)kk.copy(wit);for(const e of [a,c,d]){v.push(e.x,e.y,e.z);n.push(u.x,u.y,u.z);kl.push(kk.r,kk.g,kk.b)}};
        for(let m=0;m<RING.length-1;m++)for(let k=0;k<nb-1;k++){const a=pt(m,k),c=pt(m,k+1),d=pt(m+1,k),e=pt(m+1,k+1);if((m+k)%2){vlak(a,d,c,m,k);vlak(c,d,e,m,k+40)}else{vlak(a,d,e,m,k);vlak(a,e,c,m,k+40)}}
        // een ruwe plaat erachter, zodat er langs de rand nooit een kier in de berg te zien is
        for(let k=0;k<nb-1;k++){const P2=(k,d)=>{const [x,y,nx,ny]=boog[k];return V(q.x+x*r+nx*d,q.y+(k===0||k===nb-1?-.35:y)+ny*d,q.z-.45)},g=uit_?1.2:2.4;vlak(P2(k,.3),P2(k,g),P2(k+1,g),3,65);vlak(P2(k,.3),P2(k+1,g),P2(k+1,.3),3,65)}
        const gb=new T.BufferGeometry();gb.setAttribute("position",new T.Float32BufferAttribute(v,3));gb.setAttribute("normal",new T.Float32BufferAttribute(n,3));gb.setAttribute("color",new T.Float32BufferAttribute(kl,3));const mb=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.3,side:T.DoubleSide}),bm=new T.Mesh(gb,mb);bm.castShadow=bm.receiveShadow=true;sc.add(bm);
        b.add(blok(6,.5,3,.2),"#e9f1ff",q.x,q.y-(uit_?.24:.2),q.z+(uit_?.25:.4))}
      const licht=new Bouw();for(const [x,y,z,h,c,rz] of [[-1.35,.1,-1.1,.8,"#7fe6ff",-.35],[-1.2,.1,-1.45,.5,"#b89bff",-.6],[1.4,.1,-2.2,.95,"#ff9be0",.35],[1.2,.1,-2.6,.55,"#7fe6ff",.6],[-1,.1,-3.4,.8,"#b89bff",-.3],[.4,2.62,-1.6,.5,"#7fe6ff",3.1],[-.5,2.5,-2.8,.6,"#ff9be0",3.2]])licht.add(kegel(.17,h,5),c,q.x+x,q.y+y+(rz>3?-.1:h/2),q.z+z,{rz});sc.add(licht.mesh(GL,false));
      // losse brokken aan de voet en ijspegels aan de rand, maar nooit boven een veld dat ernaast ligt
      const raakt=(x,y,z,r)=>N.some(n=>n.t!=="grot"&&Math.abs(n.p.x-x)<4&&y+r>n.p.y&&y-r<n.p.y+2&&Math.hypot(n.p.x-x,n.p.z-z)<1.45+r);
      [[-2.55,.3,.75,.5],[-3.15,.35,.15,.62],[-2.2,.12,1.15,.27],[2.6,.32,.55,.52],[3.2,.35,-.1,.65],[-3.5,.15,.75,.28]].forEach(([x,y,z,g],k)=>raakt(q.x+x,q.y+y,q.z+z,g)||b.add(new T.DodecahedronGeometry(g),RK[k%3],q.x+x,q.y+y,q.z+z,{rx:k*1.3,ry:k*2,sy:.85}));
      for(let k=0;k<9;k++){const a=Math.PI*(.14+k/8*.72),l=[.45,.8,.55,1,.5,.9,.6,.75,.4][k]*(uit_?1:.8);b.add(kegel(.13,l,6),"#c9f1ff",q.x+Math.cos(a)*(r-.02),q.y+1.2+Math.sin(a)*(r+.02)-l/2,q.z+(uit_?.5:.9),{rx:Math.PI})}
      // de steen: een ruwe kei die in de opening klem ligt, met het getal erin uitgehakt (o.zetEis). De uitgang is altijd open
      let steen=null;if(!uit_){const g=new T.IcosahedronGeometry(1,3),P=g.attributes.position,u=V(0,0,0);for(let k=0;k<P.count;k++){u.fromBufferAttribute(P,k);const h=1.42+Math.sin(u.x*5+1)*.09+Math.sin(u.y*6+u.z*4)*.1+Math.sin(u.x*9-u.y*7)*.05;P.setXYZ(k,u.x*h,u.y*h,Math.min(u.z*.95,.5+Math.max(0,.95-Math.hypot(u.x,u.y))*.02))}g.computeVertexNormals();
        const st=new Bouw();st.add(g,"#b2b6d3",0,0,0);steen=st.mesh();steen.position.set(q.x,q.y+1.4,q.z+.6);sc.add(steen);const bordje=new T.Mesh(new T.PlaneGeometry(2.5,2.5),new T.MeshStandardMaterial({map:eisT,transparent:true,roughness:1,envMapIntensity:.3}));bordje.position.z=.54;steen.add(bordje)}
      const schijn=new T.Mesh(new T.PlaneGeometry(4.4,4.6),new T.MeshBasicMaterial({map:W3.gloed,color:"#ffcf7a",transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false}));schijn.rotation.x=-Math.PI/2;schijn.position.set(q.x,q.y+.42,q.z+1.7);sc.add(schijn);
      const diep=new T.Sprite(new T.SpriteMaterial({map:W3.gloed,color:"#ffb45e",transparent:true,opacity:.0,depthWrite:false,blending:T.AdditiveBlending,fog:false}));diep.scale.setScalar(4.4);diep.position.set(q.x+.9,q.y+1.3,q.z-4.2);sc.add(diep);
      deuren.push({q,steen,schijn,diep,doel:0,open:0,x0:q.x});}
    beer=new T.Group();const q=new Bouw(),V1="#8a5a38",V2="#c99a6b";q.add(bol(1,24,18),V1,0,.95,0,{sx:1.05,sy:1,sz:.9});q.add(bol(1,20,14),V2,0,.85,.42,{sx:.68,sy:.7,sz:.55});for(const s of [-1,1]){q.add(bol(.36),V1,s*.72,.22,.6,{sz:1.4});q.add(bol(.2),V2,s*.72,.22,1.06,{sz:.4});q.add(pil(.24,.55),V1,s*.95,.95,.35,{rz:s*.5,rx:-.5})}beer.add(q.mesh());
    const h=new Bouw();h.add(bol(1,24,18),V1,0,0,0,{sx:.78,sy:.7,sz:.68});h.add(bol(),V2,0,-.16,.52,{sx:.38,sy:.28,sz:.34});h.add(bol(.13),"#2b1a14",0,-.02,.84);for(const s of [-1,1]){h.add(bol(.24),V1,s*.56,.5,0);h.add(bol(.14),V2,s*.56,.5,.15)}h.add(kegel(.58,1.1,18),"#e5344a",.12,.86,-.05,{rz:-.3});h.add(ring(.52,.12),"#ffffff",0,.46,0,{rx:Math.PI/2});h.add(bol(.17),"#ffffff",.32,1.4,-.05);const kop=new T.Group();kop.add(h.mesh());kop.position.y=2.15;
    const og=k=>{const g=new Bouw();for(const s of [-1,1])k?g.add(bol(.1),"#141a33",s*.28,.12,.62,{sy:1.35}):g.add(blok(.24,.05,.05,.02),"#2b1a14",s*.28,.1,.64,{rz:s*.15});const m=g.mesh();kop.add(m);return m};beer.dicht=og(0);beer.open=og(1);beer.open.visible=false;beer.kop=kop;beer.add(kop);beer.thuis=V(grot.in.x+2.75,grot.in.y+.1,grot.in.z+1.45);beer.position.copy(beer.thuis);beer.scale.setScalar(.88);beer.opzij=0;beer.wakker=0;beer.diep=0;beer.zz=[0,1,2].map(i=>{const z=bordje("Z","#ffffff",{h:.8});z.visible=false;beer.add(z);return z});sc.add(beer)}
  // bevroren meer met schaatsers
  const meer=new T.Mesh(new T.CircleGeometry(1,60),new T.MeshStandardMaterial({color:"#8fdcff",roughness:.05,metalness:.2,envMapIntensity:1.5}));meer.rotation.x=-Math.PI/2;meer.scale.set(21,7.5,1);meer.position.set(0,.16,39.5);meer.receiveShadow=true;sc.add(meer);const rand=new T.Mesh(new T.TorusGeometry(1,.035,8,70),new T.MeshStandardMaterial({color:"#ffffff"}));rand.rotation.x=-Math.PI/2;rand.scale.set(21,7.5,8);rand.position.copy(meer.position);sc.add(rand);
  const schaats=Array.from({length:8},(_,i)=>{const m=mensje(["#ff4d5e","#ffcf3f","#8a4bdb","#1fa866","#2f8cff","#ff8fd0","#ff8a1f","#0f9f98"][i]);m.scale.setScalar(1.25);m.q=i*.785;m.v=(.16+i%3*.05)*(i%2?1:-1);m.r=.35+i%4*.17;sc.add(m);return m});
  // molen
  const mo=V(-52,grond(-52,12),12);b.add(cil(1.7,2.7,7,14),"#f3e6cf",mo.x,mo.y+3.4,mo.z);b.add(halve(1.9),"#7c4a2c",mo.x,mo.y+6.8,mo.z);b.add(halve(1.6),"#ffffff",mo.x,mo.y+7.4,mo.z,{sy:.8});const wiek=new T.Group(),wb=new Bouw();for(let i=0;i<4;i++){const a=i*TAU/4;wb.add(blok(.2,5.4,.16,.05),"#5b3a22",Math.sin(a)*2.7,Math.cos(a)*2.7,0,{rz:-a});wb.add(blok(1,3.9,.08,.03),"#fffaf0",Math.sin(a)*3.3+Math.cos(a)*.55,Math.cos(a)*3.3-Math.sin(a)*.55,0,{rz:-a})}wiek.add(wb.mesh());wiek.position.set(mo.x+1.2,mo.y+6.6,mo.z+2);wiek.rotation.y=.5;sc.add(wiek);
  // verre bergen, maan en luchtballon
  const vb=new Bouw();sc.add(verreBergen());const vlakte=new T.Mesh(new T.CircleGeometry(330,48),new T.MeshStandardMaterial({color:"#dfe8ff",roughness:1,envMapIntensity:.3}));vlakte.rotation.x=-Math.PI/2;vlakte.position.y=-.55;sc.add(vlakte);for(let i=0;i<150;i++){const a=sr()*Math.PI*2,d=80+sr()*95,z=Math.sin(a)*d;if(z<50)P.den(vb,Math.cos(a)*d,-.6,z,1+sr()*.9,i)}const vm=vb.mesh(MAT.stof,false);vm.receiveShadow=false;sc.add(vm);
  const maan=new T.Mesh(bol(9,28,20),new T.MeshBasicMaterial({color:"#fff6d8",fog:false}));maan.position.set(88,104,-190);sc.add(maan);const mg=new T.Sprite(new T.SpriteMaterial({map:W3.gloed,color:"#ffe9b0",transparent:true,opacity:.5,fog:false,depthWrite:false,blending:T.AdditiveBlending}));mg.scale.setScalar(64);mg.position.copy(maan.position);sc.add(mg);
  const ballon=new T.Group();{const q=new Bouw();for(let i=0;i<8;i++)q.add(new T.SphereGeometry(3,5,14,i*TAU/8,TAU/8,0,Math.PI*.82),i%2?"#ffffff":"#e5344a",0,3.4,0,{sy:1.12});q.add(cil(.55,.55,.3,12),"#ffcf3f",0,.45,0);q.add(blok(1.1,.8,1.1,.1),"#8d5631",0,-1.3,0);for(const x of [-.45,.45])for(const z of [-.45,.45])q.add(cil(.03,.03,1.6,5),"#5b3a22",x,-.3,z);ballon.add(q.mesh());sc.add(ballon)}
  // potje met oliebollen
  const poti=N.findIndex(n=>n.t==="pot"),potG=new T.Group();if(poti>0){potG.position.copy(naast(poti,DIEP.pot));const g=new T.Mesh(cil(1,.9,1.9,26),new T.MeshStandardMaterial({color:"#dff3ff",roughness:.05,transparent:true,opacity:.35,envMapIntensity:1.4,depthWrite:false}));g.position.y=1;potG.add(g);const q=new Bouw();q.add(cil(1.12,1.12,.28,26),"#e5344a",0,2.05,0);q.add(cil(1.2,1.3,.7,20),"#dfe9ff",0,-.3,0);potG.add(q.mesh());sc.add(potG)}
  const kluit=new Bouw();P.oliebol(kluit,0,0,0,.56);const kg=kluit.geo();kg.bewaar=1;const inPot=[];
  const meeuwG=()=>{const g=new T.Group(),q=new Bouw();q.add(bol(),"#ffffff",0,.5,0,{sx:.42,sy:.42,sz:.62});q.add(bol(.3),"#ffffff",0,1,.42);q.add(kegel(.1,.36,10),"#ff9a1f",0,.95,.83,{rx:Math.PI/2});for(const k of [-1,1])q.add(bol(.055),"#141a33",k*.16,1.08,.64);g.add(q.mesh());g.vl=[-1,1].map(k=>{const m=new Bouw().add(bol(),"#9aa9c8",k*.62,0,0,{sx:.66,sy:.08,sz:.32}).mesh();m.position.set(k*.3,.62,0);g.add(m);m.k=k;return m});g.scale.setScalar(1.25);return g};
  // meeuw Gerrit op zijn paal; na elk bezoek verhuist hij
  const gerrit={g:meeuwG(),plek:gerritPlek,paal:new Bouw().add(cil(.2,.26,2,10),"#7a4a26",0,.9,0).add(cil(.28,.28,.14,10),"#ffffff",0,1.95,0).mesh(),top:i=>{const p=naast(i,DIEP.meeuw);p.y+=2;return p},zet(i){const p=gerrit.top(i);gerrit.g.position.copy(p);gerrit.paal.position.set(p.x,p.y-2,p.z);gerrit.g.visible=gerrit.paal.visible=true;gerrit.vliegt=0;gerrit.y=p.y}};gerrit.g.visible=gerrit.paal.visible=false;sc.add(gerrit.g,gerrit.paal);
  // draaiend rad naast elk radveld
  const raden=[];N.forEach((n,i)=>{if(n.t!=="rad")return;const p=plaats(i);b.add(cil(.16,.22,2,8),"#5b2433",p.x,p.y+1,p.z-.15);const m=new T.Mesh(cil(1.25,1.25,.18,32),[MAT.stof,0,0].map((_,k)=>new T.MeshStandardMaterial(k?{map:doek(128,128,c=>{for(let j=0;j<8;j++){c.fillStyle=["#e5344a","#ffcf3f","#2f8cff","#1fa866"][j%4];c.beginPath();c.moveTo(64,64);c.arc(64,64,64,j*TAU/8,(j+1)*TAU/8);c.fill()}c.fillStyle="#fff";c.beginPath();c.arc(64,64,14,0,TAU);c.fill()}),roughness:.4}:{color:"#ffffff"})));m.rotation.x=Math.PI/2;const g=new T.Group();g.add(m);g.position.set(p.x,p.y+2.3,p.z+.05);sc.add(g);raden.push(g)});
  const glow=new T.InstancedMesh(bol(.3,8,6),new T.MeshBasicMaterial({color:"#ffe49a"}),lamp.length);lamp.forEach((p,i)=>glow.setMatrixAt(i,new T.Matrix4().makeTranslation(...p)));sc.add(glow);
  const halo=new T.BufferGeometry();halo.setAttribute("position",new T.Float32BufferAttribute([...lamp,...vl.map(v=>v.slice(0,3))].flat(),3));const hm=new T.PointsMaterial({size:5.5,map:W3.gloed,color:"#ffb84d",transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending});sc.add(new T.Points(halo,hm));
  // lichtsnoeren langs het pad, met palen die in de vakken na de minigame even weg zijn omdat ze daar voor de poppetjes staan
  const paalB=new Bouw(),ls=[];ST.forEach(([z,y,x0,x1],k)=>{if(k===5)return;let vorig=null;for(let i=0;i<=10;i++){const f=opStuk(k,mix(x0,x1,.06+i*.088)),p=op(f),q=V(p.x,p.y+1.15,p.z+2.62),weg=[...kortP.filter((_,j)=>KORT[j].s!=="grot"),...Object.values(gbaan)];
    // geen paal of snoer waar een zijpad of glijbaan over de rand komt, of waar de grond wegloopt
    const over=r=>weg.some(l=>l.some(s=>Math.abs(s.y-p.y)<2.6&&Math.hypot(s.x-r.x,s.z-r.z)<2.3));if(over(q)||p.y-grond(q.x,q.z)>.5){vorig=null;continue}if(vorig&&over(vorig.clone().lerp(q,.5)))vorig=null;paalB.add(cil(.13,.15,1.5,8),"#e5344a",q.x,q.y-.6,q.z);paalB.add(bol(.2),"#ffffff",q.x,q.y+.2,q.z);if(vorig)ls.push(...boog(vorig.toArray(),q.toArray(),8,.28).slice(0,-1));vorig=q}});const snoer=lampjes(ls,.1),palen=paalB.mesh();sc.add(snoer,palen);
  sc.add(W3.knip(b.mesh()),W3.knip(land),ramen(vl)); // in stukken, zodat alleen getekend wordt wat in beeld is

  // ---------- beweging ----------
  const los=new Map(),val=new Map(),cam={p:V(0,46,84),k:V(0,14,0)},o={w,N,len,top:len,naast,lift,kabel,gbaan,vonk,pluis,sn,poti,grond,op,meeuwG,gerrit,pijl,doel:null,ver:0,nacht:0,schok:0,kerst:null,vast:null,kr,grot,beer,deuren,dingen:DING,krap,hoger,trap};
  o.zetVeld=(i,t)=>{if(N[i].tt!==t){N[i].tt=t;N[i].m.material=[zij,mat(t),zij]}};
  o.stoel=()=>{const s=stoel[0];s.bezet=1;return s};
  o.hup=i=>{N[i].hup=1};
  o.zetLos=(i,aan)=>{if(aan&&!los.has(i)){const q=new Bouw();q.add(bol(),"#8d5631",0,.5,0,{sx:.62,sy:.62,sz:.55});q.add(ring(.34,.09),"#ffcf3f",0,.98,0,{rx:Math.PI/2});for(const [x,z] of [[-.2,0],[.2,.05],[0,-.18],[0,.2]])P.oliebol(q,x,1.12,z,.5);const m=q.mesh();m.val=14;m.position.copy(N[i].p);m.y0=N[i].p.y;sc.add(m);los.set(i,m)}if(!aan&&los.has(i)){const m=los.get(i);sc.remove(m);m.geometry.dispose();los.delete(i)}};
  o.zetVal=(i,aan)=>{if(aan&&!val.has(i)){const q=new Bouw();q.add(cil(.2,.2,.75,12),"#e5344a",0,.42,0,{rz:.25});q.add(cil(.21,.21,.14,12),"#ffcf3f",0,.42,0,{rz:.25});q.add(cil(.03,.03,.3,5),"#efe2c4",-.13,.9,0,{rz:.25});const m=q.mesh();m.position.copy(N[i].p).add(V(1,.2,.7));sc.add(m);val.set(i,m)}if(!aan&&val.has(i)){sc.remove(val.get(i));val.delete(i)}};
  // het getal op de steen voor de berggrot; geeft true als het veranderd is
  let eis=0;o.zetEis=n=>{if(n===eis)return false;eis=n;eisT.teken((c,w,h)=>{c.clearRect(0,0,w,h);c.font='400 208px "Archivo Black",sans-serif';c.textAlign="center";c.textBaseline="middle";const x=w/2,y=h/2+12,zet=(k,a,b)=>{c.fillStyle=k;c.fillText(n,x+a,y+b)};
    // uitgehakt: licht op de onderrand, diepe schaduw langs de bovenrand
    zet("rgba(255,255,255,.95)",5,6);zet("#0a1130",0,0);c.globalCompositeOperation="source-atop";zet("#26356e",6,8);c.globalCompositeOperation="source-over";
    // barstjes die vanuit het hakwerk door de steen lopen
    c.lineCap="round";for(const [a,b,e,f,i,j] of [[72,84,58,72,54,58],[186,88,200,80,204,66],[184,180,198,188,202,200],[74,176,60,184,58,198]]){for(const [k,o,l] of [["rgba(255,255,255,.5)",2,3],["#4a4f7c",0,3]]){c.strokeStyle=k;c.lineWidth=l;c.beginPath();c.moveTo(a+o,b+o);c.lineTo(e+o,f+o);c.lineTo(i+o,j+o);c.stroke()}}});return true};
  o.zetPot=n=>{n=Math.min(26,n);while(inPot.length<n){const i=inPot.length,m=new T.Mesh(kg,MAT.stof),r=i%6===5?0:.55,a=i*1.26+(i/6|0);m.position.set(Math.cos(a)*r,.38+(i/6|0)*.38,Math.sin(a)*r);m.rotation.y=i;potG.add(m);inPot.push(m)}while(inPot.length>n)potG.remove(inPot.pop())};
  // vlag op een iglo in de kleur van de eigenaar
  const vlag=new Map();o.zetIglo=(i,kl)=>{const oud=vlag.get(i);if(oud){sc.remove(oud);oud.geometry.dispose();vlag.delete(i)}if(!kl)return;const p=naast(i,DIEP.iglo),q=new Bouw();q.add(blok(1.15,.7,.08,.03),kl,.6,2.35,0);q.add(bol(.12),"#ffcf3f",0,2.72,0);const m=q.mesh(MAT.glans);m.position.copy(p);sc.add(m);vlag.set(i,m)};
  // de grote sneeuwbal
  o.sneeuwbal=()=>{
    // een bobbelige bol van opgerolde lagen sneeuw, met wat er onderweg in is blijven plakken
    const g=new T.Group(),v=new T.SphereGeometry(1,56,40),p=v.attributes.position,c=new Float32Array(p.count*3),n=new T.Vector3(),k=new T.Color(),W=new T.Color("#ffffff"),B=new T.Color("#a9c4f2");
    for(let i=0;i<p.count;i++){n.fromBufferAttribute(p,i);const h=Math.atan2(n.z,n.y),laag=((h/TAU*3+n.x*1.1)%1+1)%1,bult=Math.sin(n.x*7+n.y*4)*Math.sin(n.y*6-n.z*5)*Math.sin(n.z*7+n.x*3),kl=Math.sin(n.x*19+n.y*13)*Math.sin(n.z*17-n.y*11),rand=laag<.12?laag/.12:1-(laag-.12)*.25;n.multiplyScalar(.95+bult*.07+kl*.018+rand*.035);p.setXYZ(i,n.x,n.y,n.z);k.copy(B).lerp(W,clamp(.35+rand*.42+bult*.5+kl*.25,0,1));c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
    v.setAttribute("color",new T.BufferAttribute(c,3));v.computeVertexNormals();const m=new T.Mesh(v,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,envMapIntensity:.55}));m.castShadow=m.receiveShadow=true;
    const q=new Bouw(),plak=(x,y,z,f)=>{n.set(x,y,z).normalize();f(n.x*.97,n.y*.97,n.z*.97)};
    for(let i=0;i<20;i++){const a=Math.acos(1-2*(i+.5)/20),h=i*2.4;plak(Math.sin(a)*Math.cos(h),Math.cos(a),Math.sin(a)*Math.sin(h),(x,y,z)=>q.add(bol(1,10,8),i%3?"#ffffff":"#dbe8ff",x,y,z,{s:.09+i%4*.035}))}
    plak(.5,.6,.6,(x,y,z)=>{q.add(pil(.035,.75),"#6d4527",x*1.12,y*1.12,z*1.12,{rz:-.7,rx:.5});q.add(pil(.025,.3),"#6d4527",x*1.25+.1,y*1.25,z*1.25,{rz:.4,rx:.5})});plak(-.7,-.3,.6,(x,y,z)=>{q.add(pil(.035,.6),"#7a4a26",x*1.1,y*1.1,z*1.1,{rz:.9})});
    plak(-.5,.7,-.4,(x,y,z)=>{q.add(kegel(.2,.42,10),"#1d8a55",x*1.08,y*1.08,z*1.08,{rz:.6,rx:-.5});q.add(kegel(.13,.3,10),"#4fd58f",x*1.22,y*1.22,z*1.22,{rz:.6,rx:-.5})});
    plak(.75,-.35,-.5,(x,y,z)=>{q.add(bol(),"#e5344a",x*1.03,y*1.03,z*1.03,{sx:.17,sy:.22,sz:.12,rz:.6});q.add(bol(),"#ffffff",x*1.02-.1,y*1.02-.14,z*1.02,{sx:.13,sy:.07,sz:.12,rz:.6})});plak(.1,-.8,.6,(x,y,z)=>q.add(kegel(.09,.5,10),"#ff8a1f",x*1.12,y*1.12,z*1.12,{rx:2.3}));for(const [x,y,z] of [[.9,.2,.3],[-.2,.1,1],[-.9,.2,-.2],[.2,-.5,-.9]])plak(x,y,z,(a,b,d)=>q.add(new T.DodecahedronGeometry(.09),"#77809f",a,b,d));
    const rol=new T.Group();rol.add(m,q.mesh());g.add(rol);g.rol=rol;sc.add(g);
    // het spoor dat hij in de sneeuw trekt
    const sm=new T.MeshStandardMaterial({color:"#f2f7ff",roughness:1}),sg=new T.SphereGeometry(1,14,8),sp=new T.InstancedMesh(sg,sm,260),mt=new T.Matrix4(),nul=new T.Matrix4().makeScale(0,0,0);let j=0;for(let i=0;i<260;i++)sp.setMatrixAt(i,nul);sp.receiveShadow=true;sp.frustumCulled=false;sc.add(sp);
    g.spoor=(x,y,z,r)=>{for(const s of [-1,1]){const q=.14+R()*.13;mt.makeScale(r*q*1.3,r*q*.6,r*q).setPosition(x+(R()-.5)*.25,y,z+s*r*(.62+R()*.16));sp.setMatrixAt(j++%260,mt)}sp.instanceMatrix.needsUpdate=true};g.weg=()=>{sc.remove(g,sp);g.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material!==MAT.stof)o.material.dispose()}});sg.dispose();sm.dispose();sp.dispose()};return g};
  // hekjes op gesloten paden
  const hek={};KORT.forEach((k,q)=>{const p=k.s==="grot"&&grot.i>=0?N[grot.i].p:trap[q]?.p[6]||kortP[q][5],m=new Bouw();for(const s of [-1,1])m.add(cil(.12,.12,1.6,8),"#7a4a26",s*1.3,.8,0);for(let i=0;i<6;i++)m.add(blok(.48,.5,.16,.04),i%2?"#ffffff":"#e5344a",-1.2+i*.48,1.2,0);const g=m.mesh();g.position.copy(p);g.visible=false;sc.add(g);hek[k.s]=g});o.dicht=(s,aan)=>{hek[s].visible=aan};
  o.nieuweKerst=()=>{const g=kerstslee();g.scale.setScalar(1.15);sc.add(g);o.kerst=g;return g};
  o.actor=(fig,kl,naam)=>{const f=figuur(fig),n=bordje(naam,kl,{h:.46});n.position.y=3.3;const r=new T.Mesh(new T.RingGeometry(.86,1.12,36),new T.MeshBasicMaterial({color:kl,transparent:true,opacity:.95}));r.rotation.x=-Math.PI/2;r.position.y=.24;const g=new T.Group();g.add(f,n,r);Object.assign(g,{f,naam:n,kring:r});sc.add(g);return g};
  const k0=new T.Color(),kleur=(d,a,b2,t)=>d.copy(k0.set(a)).lerp(new T.Color(b2),t);let nacht=-1;
  const zetNacht=n=>{if(Math.abs(n-nacht)<.004)return;nacht=n;const u=hemel.u;kleur(u.a.value,"#2d57b8","#060a2c",n);kleur(u.b.value,"#8f7fd8","#16205e",n);kleur(u.c.value,"#ffb58a","#4b3f8f",n);u.nacht.value=n;kleur(sc.fog.color,"#e2a7b8","#3a3a86",n);kleur(li.d.color,"#ffdfb0","#a9c0ff",n);li.d.intensity=mix(2.7,1.75,n);kleur(li.h.color,"#c9dbff","#7f93e8",n);kleur(li.h.groundColor,"#a98fb8","#3d3a80",n);li.h.intensity=mix(1,.95,n);hm.opacity=mix(.14,.85,n);maan.material.opacity=1;mg.material.opacity=mix(.12,.55,n)};
  w.stap=(dt,t)=>{
    hemel.u.t.value=t;zetNacht(clamp(nacht<0?o.nacht:nacht+(o.nacht-nacht)*zacht(.8,dt),0,1));sn.stap(dt,t);vonk.stap(dt);pluis.stap(dt);snoer.stap(t);
    for(const n of N){if(n.hup>0){n.hup=Math.max(0,n.hup-dt*2.4);n.m.position.y=n.my-Math.sin(n.hup*Math.PI)*.16;const s=n.maat*(1+Math.sin(n.hup*Math.PI)*.16);n.m.scale.set(s,s,s)}}
    for(const m of los.values()){m.val=Math.max(0,(m.val||0)-dt*16);m.position.y=m.y0+.2+m.val+Math.abs(Math.sin(t*2.6))*.25;m.rotation.y=t}
    wiek.rotation.z=t*.7;for(const g of raden)g.rotation.z=t*.5;const m=o.eind?0:-Math.max(5,(1-o.nacht)*100)/60*TAU;min.rotation.z=-m;uur.rotation.z=-m/12;
    schaats.forEach((s,i)=>{s.q+=s.v*dt*2.4;s.position.set(Math.cos(s.q)*21*s.r,.2,39.5+Math.sin(s.q)*7.5*s.r);const vx=-Math.sin(s.q)*21*s.v,vz=Math.cos(s.q)*7.5*s.v;s.rotation.set(0,Math.atan2(vx,vz),Math.sin(t*3+i)*.13)});
    stoel.forEach((s,i)=>{if(s.bezet)return;const q=(t*.07+i/4)%1;s.position.lerpVectors(...kabel,q)});if(gerrit.g.visible&&!gerrit.vliegt){const g=gerrit.g;g.rotation.y=Math.sin(t*.6)*.7;g.position.y=gerrit.y+Math.sin(t*3)*.03;g.vl.forEach(v=>v.rotation.z=v.k*(-.9+Math.max(0,Math.sin(t*.8))*Math.sin(t*16)*.5))}
    if(beer){beer.wakker=mix(beer.wakker,beer.boos?1:0,zacht(6,dt));beer.dicht.visible=!beer.boos;beer.open.visible=!!beer.boos;beer.kop.rotation.set(mix(.35,-.05,beer.wakker)+Math.sin(t*1.6)*.04,0,mix(.16,Math.sin(t*9)*.05,beer.wakker));beer.position.x=mix(beer.position.x,beer.thuis.x+beer.opzij*1.1,zacht(4,dt));beer.position.y=beer.thuis.y+(beer.brul?Math.abs(Math.sin(t*16))*.25:0);beer.scale.y=.88+(beer.diep?Math.sin(t*3.7)*.07:Math.sin(t*1.6)*.02);beer.zz.forEach((z,i)=>{const p=(t*.4+i/3)%1;z.visible=!!beer.diep;z.position.set(.7+p*1.1+Math.sin(p*7)*.15,2.9+p*2.1,.6);z.material.opacity=Math.min(1,p*5,(1-p)*3)})}
    // de steen voor de grot rolt opzij en laat warm licht naar buiten
    for(const d of deuren){if(d.open===d.doel)continue;d.open=d.doel>d.open?Math.min(1,d.open+dt/1.5):Math.max(0,d.open-dt/1.1);const e=d.open*d.open*(3-2*d.open);if(d.steen){d.steen.position.x=d.x0-e*3.7;d.steen.position.z=d.q.z+.6+glad(0,.3,e)*1.1;d.steen.rotation.z=e*3.7/1.42}d.schijn.material.opacity=e*.42;d.diep.material.opacity=e*.8}
    {// de ballon vaart van buiten beeld naar buiten beeld, wacht daar even en komt dan van die kant terug
      const L=115,q=(t*2.3)%(4*L+80),h=q<2*L?q-L:q<2*L+40?L:q<4*L+40?3*L+40-q:-L;ballon.position.set(h,35+Math.sin(t*.4)*1.6,-42)}ballon.rotation.y=t*.15;
    if(o.kerst)for(const f of o.kerst.dieren)beweeg(f,dt,t,1.2);
    // camera: overzicht, of achter wie loopt
    const a=o.doel,wijd=clamp(1.9/w.cam.aspect,1,1.7);let cp,ck;if(o.vast)[cp,ck]=o.vast;else if(a){const z=1+o.ver;cp=V(a.x*.93,a.y+7.4*z,a.z+14.5*z);ck=V(a.x,a.y+2.5,a.z-1)}else{const zj=o.zij?-19*wijd:0;cp=V(Math.sin(t*.09)*5+zj,34,91*wijd);ck=V(zj,11.6,2)}
    const e=zacht(o.vast?2:a?3.4:1.9,dt);cam.p.lerp(cp,e);cam.k.lerp(ck,e);o.schok=Math.max(0,o.schok-dt*1.5);w.cam.position.copy(cam.p);if(o.schok)w.cam.position.add(V((R()-.5)*o.schok,(R()-.5)*o.schok,0));w.cam.lookAt(cam.k);
    // elk team een eigen vak: de camera staat recht voor het poppetje, met de voeten net boven de stand onder in beeld
    snoer.visible=palen.visible=!w.vakken;if(w.vakken)w.vakken.forEach((k,i)=>{const f=k.volg(),tg=Math.tan(k.cam.fov*Math.PI/360),d=Math.max(7.4,3.5/k.cam.aspect)/2/tg,h=d*2*tg,q=V(f.x+Math.sin(t*.22+i*1.7)*.35,f.y+2.3,f.z+d),l=V(f.x,f.y+h*.2,f.z);k.cam.position.copy(q);k.cam.lookAt(l)});
    // schaduw scherp houden rond wat je ziet
    const f=!w.vakken&&a||V(0,12,4);li.d.target.position.copy(f);li.d.position.copy(f).add(li.van);const c=li.d.shadow.camera,br=a&&!w.vakken?22:46;if(c.right!==br){c.left=c.bottom=-br;c.right=c.top=br;c.updateProjectionMatrix()}
    o.stap?.(dt,t)};
  o.spring=(p,k)=>{cam.p.copy(p);cam.k.copy(k)};return o}
return {maak,sleeBouw,kerstslee,mensje};
})();
