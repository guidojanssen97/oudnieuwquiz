// Minigames voor het spelbord. Elke telefoon speelt zelf (dus trage wifi maakt niet uit) en stuurt één uitslag.
// MG[id] = { n:naam, u:uitleg, hoog:meer is beter?, t:uitslag als tekst, auto:uitslag voor een team zonder telefoon, duel:geschikt voor een duel, speel(el, rnd, meld, klaar) }
// speel tekent in el, meldt voortgang (0 tot 1) met meld en roept één keer klaar(uitslag) aan. Geeft een stopfunctie terug.
{
const {el,rr,lin,blob,bol,FIG,star,pine,rocket,dial}=window.BORD;
const TAU=Math.PI*2,R=Math.random,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sec=v=>v.toLocaleString("nl-NL",{minimumFractionDigits:1,maximumFractionDigits:1})+" s",num=v=>v.toLocaleString("nl-NL",{maximumFractionDigits:1});
const uur=n=>`${n} ${n===1?"stuk":"stuks"}`;
// canvas van 320 bij h met een tekenlus
function doek(host,h,teken){
  const c=document.createElement("canvas"),k=Math.min(3,devicePixelRatio||1);c.width=320*k;c.height=h*k;c.className="doek";c.style.aspectRatio=`320/${h}`;host.append(c);
  const x=c.getContext("2d");let af=false,l=performance.now();
  const t=n=>{if(af)return;const dt=Math.min(.05,(n-l)/1000);l=n;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,320,h);teken(x,dt,n/1000);requestAnimationFrame(t)};requestAnimationFrame(t);
  return {c,stop(){af=true},pos(e){const r=c.getBoundingClientRect();return [(e.clientX-r.left)/r.width*320,(e.clientY-r.top)/r.height*h]}};
}
const lucht=(x,h,a="#22407d",b="#88a9e8")=>{x.fillStyle=lin(x,0,0,0,h,a,b);x.fillRect(0,0,320,h)};
const tekst=(x,t,a,b,g=18,f="#fff",u="center")=>{x.fillStyle=f;x.font=`${g}px "Archivo Black",sans-serif`;x.textAlign=u;x.textBaseline="middle";x.fillText(t,a,b)};
const schud=(a,rnd)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fig=(x,id,a,b,s)=>{x.save();x.translate(a,b);x.scale(s,s);FIG[id](x,false);x.restore()};
const tegels=(host,n,kol)=>{const d=document.createElement("div");d.className="tegels";d.style.gridTemplateColumns=`repeat(${kol},minmax(0,1fr))`;d.innerHTML=Array.from({length:n},(_,i)=>`<button type="button" data-i="${i}"></button>`).join("");host.append(d);return d};
const tik=(d,f)=>d.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-i]");if(b){e.preventDefault();f(+b.dataset.i,b)}});
const regel=(host,t="")=>{const p=document.createElement("p");p.className="regel";p.textContent=t;host.append(p);return p};

const MG={};
MG.klok={n:"Klokslag twaalf",u:"Stop de wijzer precies op twaalf uur.",duel:1,t:v=>v<1?"precies!":Math.round(v)+"° ernaast",auto:()=>8+R()*30,
  speel(h,rnd,meld,klaar){h.insertAdjacentHTML("beforeend",dial("mg")+`<button class="pri mid">Stop!</button>`);const w=h.querySelector("[data-h]"),t0=performance.now(),s=170+rnd()*70;let af=false,a=0;
    (function f(){if(af)return;a=((performance.now()-t0)*s/1000+150)%360;w.setAttribute("transform",`rotate(${a})`);requestAnimationFrame(f)})();
    h.querySelector("button").onpointerdown=()=>{if(af)return;af=true;a=((performance.now()-t0)*s/1000+150)%360;w.setAttribute("transform",`rotate(${a})`);klaar(Math.min(a,360-a))};return()=>{af=true}}};

MG.kurk={n:"Kurk knallen",u:"Schud de fles: tik om en om links en rechts tot de kurk eraf vliegt.",duel:1,t:sec,auto:()=>9+R()*5,
  speel(h,rnd,meld,klaar){let n=0,kant=0,t0=0,af=0;const D=doek(h,330,(x,dt,t)=>{lucht(x,330);const p=n/50,w=af?0:Math.sin(n*2.2)*.16*(p+.2);x.save();x.translate(160,310);x.rotate(w);
      rr(x,lin(x,-48,0,48,0,"#2f8a57","#14532f"),-46,-170,92,170,16);blob(x,"#1d6b41",[-46,-160],[-40,-200,-17,-215],[-17,-245],[17,-245],[17,-215],[40,-200,46,-160]);
      x.save();x.beginPath();x.roundRect(-40,-164,80,158,12);x.clip();x.fillStyle="#ffe08a";x.fillRect(-40,-6-158*p,80,158*p);for(let i=0;i<16;i++)el(x,"rgba(255,255,255,.7)",Math.sin(i*9)*34,-6-((t*70*(1+p)+i*37)%(158*p+1)),2+i%3);x.restore();
      rr(x,"#fff7ea",-34,-116,68,48,6);tekst(x,"2027",0,-92,20,"#a3162a");if(!af)rr(x,"#c98b4f",-13,-262,26,24,5);x.restore();
      if(af){const q=(performance.now()-af)/600;rr(x,"#c98b4f",147+q*60,40-q*160,26,24,5);for(let i=0;i<30;i++)el(x,"rgba(255,240,190,.9)",160+Math.sin(i*7)*q*120,66-Math.abs(Math.cos(i*3))*q*120+q*q*60,3+i%4)}});
    const d=tegels(h,2,2);d.classList.add("groot");d.children[0].textContent="Links";d.children[1].textContent="Rechts";d.children[0].classList.add("aan");
    tik(d,i=>{if(af||i!==kant)return;t0=t0||performance.now();n++;kant=1-kant;d.children[kant].classList.add("aan");d.children[1-kant].classList.remove("aan");meld(n/50);if(n>=50){af=performance.now();klaar((af-t0)/1000)}});return D.stop}};

MG.vang={n:"Oliebollen vangen",u:"Schuif de schaal heen en weer. Vang de goudbruine oliebollen en laat de zwarte vallen.",hoog:1,t:uur,auto:()=>8+R()*12|0,
  speel(h,rnd,meld,klaar){const L=Array.from({length:30},(_,i)=>({x:28+rnd()*264,t:.6+i*.62-i*i*.004,z:rnd()<.24,s:150+i*5}));let T=0,px=160,doel=160,n=0,af=false,m="",mt=0;
    const D=doek(h,420,(x,dt)=>{lucht(x,420);if(!af)T+=dt;px+=(doel-px)*Math.min(1,dt*18);for(let i=0;i<20;i++)el(x,"rgba(255,255,255,.6)",(i*53)%320,(i*71+T*40)%420,1.5);el(x,"#e9f1ff",160,430,230,40);
      let klaarN=0;for(const o of L){const y=(T-o.t)*o.s-20;if(o.d||y>440){klaarN++;continue}if(y<-20)continue;if(y>352&&y<384&&Math.abs(o.x-px)<44){o.d=1;if(o.z){n=Math.max(0,n-2);m="−2"}else{n++;m="+1"}mt=.5;continue}
        if(o.z){el(x,"#241812",o.x,y,15);el(x,"#4a382e",o.x-4,y-5,4,3)}else bol(x,o.x,y,15)}
      meld(klaarN/L.length);blob(x,"#ff4d5e",[px-46,370],[px-34,398],[px+34,398],[px+46,370]);el(x,"#ffd9de",px,370,46,8);for(let i=0;i<Math.min(7,n);i++)bol(x,px-27+i%5*13.500,366-(i/5|0)*9,8);
      if(mt>0){mt-=dt;tekst(x,m,px,330,24,m==="+1"?"#ffcf3f":"#ff8f9b")}tekst(x,n+"",290,28,28,"#ffcf3f");if(klaarN===L.length&&!af){af=true;klaar(n)}});
    D.c.onpointermove=D.c.onpointerdown=e=>{doel=clamp(D.pos(e)[0],40,280)};return D.stop}};

MG.mik={n:"Hoed eraf",u:"Trek de sneeuwbal naar achteren en laat los. Raak de hoed van de sneeuwpop. Je hebt drie ballen.",hoog:1,duel:1,t:v=>num(v)+" punten",auto:()=>8+R()*14|0,
  speel(h,rnd,meld,klaar){const doelen=[0,1,2].map(()=>[205+rnd()*80,140+rnd()*150]);let b=0,p=0,tr=null,vl=null,na=0,m="",hoed=0,af=false;const O=[56,320];
    const D=doek(h,400,(x,dt)=>{lucht(x,400);el(x,"#e9f1ff",160,420,260,70);const [dx,dy]=doelen[Math.min(b,2)];
      rr(x,"#b9cdf0",dx-34,dy+66,68,400,10);x.save();x.translate(dx,dy+68);FIG.sne(x,false);x.restore();if(hoed>0)hoed+=dt;
      const v=tr?[(O[0]-tr[0])*4.600,(O[1]-tr[1])*4.600]:null;if(v)for(let i=1;i<9;i++){const t=i*.07;el(x,"rgba(255,255,255,.8)",O[0]+v[0]*t,O[1]+v[1]*t+210*t*t,4-i*.3)}
      if(vl){vl.t+=dt;const X=O[0]+vl.v[0]*vl.t,Y=O[1]+vl.v[1]*vl.t+210*vl.t*vl.t;vl.d=Math.min(vl.d,Math.hypot(X-dx,Y-(dy+2)));el(x,"#fff",X,Y,11);if(X>345||Y>420||X<-30||vl.d<13){const s=vl.d<16?10:Math.max(0,Math.round(10-(vl.d-10)/7));p+=s;m=s===10?"Vol raak! +10":s?`Dichtbij +${s}`:"Mis";vl=null;na=1.1}}
      else if(na>0){na-=dt;tekst(x,m,160,60,26,"#ffcf3f");if(na<=0){b++;meld(b/3);if(b===3){af=true;klaar(p)}}}
      else if(!af)el(x,"#fff",...(tr||O),14);
      tekst(x,`Bal ${Math.min(3,b+1)} van 3`,14,24,15,"#fff","left");tekst(x,p+"",300,26,26,"#ffcf3f","right")});
    D.c.onpointerdown=e=>{if(!vl&&na<=0&&!af){tr=D.pos(e);D.c.setPointerCapture(e.pointerId)}};D.c.onpointermove=e=>{if(tr)tr=D.pos(e)};D.c.onpointerup=()=>{if(tr&&Math.hypot(tr[0]-O[0],tr[1]-O[1])>14)vl={t:0,v:[(O[0]-tr[0])*4.600,(O[1]-tr[1])*4.600],d:999};tr=null};return D.stop}};

MG.onthoud={n:"Siervuurwerk",u:"Kijk welke kleuren afgaan en tik ze in dezelfde volgorde na. Elke keer komt er één bij.",hoog:1,t:v=>`${v} op een rij`,auto:()=>3+R()*5|0,
  speel(h,rnd,meld,klaar){const p=regel(h,"Kijk goed"),d=tegels(h,4,2);d.classList.add("kleur","groot");const rij=[];let i=0,invoer=false,af=false;const w=ms=>new Promise(r=>setTimeout(r,ms));
    const flits=async(k,ms)=>{const b=d.children[k];b.classList.add("flits");await w(ms);b.classList.remove("flits")};
    async function toon(){invoer=false;p.textContent="Kijk goed";rij.push(rnd()*4|0);await w(650);const t=Math.max(210,430-rij.length*22);for(const k of rij){if(af)return;await flits(k,t);await w(130)}i=0;invoer=true;p.textContent=`Nu jij: ${rij.length} ${rij.length===1?"kleur":"kleuren"}`}
    tik(d,k=>{if(!invoer||af)return;flits(k,140);if(k!==rij[i]){af=true;p.textContent="Mis!";klaar(rij.length-1);return}i++;if(i===rij.length){meld(rij.length/12);if(rij.length>=12){af=true;klaar(12)}else toon()}});toon();return()=>{af=true}}};

MG.toren={n:"Champagnetoren",u:"Tik om het blad glazen te laten vallen. Wat uitsteekt breekt af. Hoe hoog kom je?",hoog:1,duel:1,t:v=>`${v} hoog`,auto:()=>4+R()*9|0,
  speel(h,rnd,meld,klaar){const S=[{x:95,w:130}];let x0=0,r=1,af=false,cam=0,val=[];const v=()=>95+S.length*11;
    const D=doek(h,420,(x,dt)=>{lucht(x,420,"#3a1d4d","#b0617e");const n=S.length,top=S[n-1];cam+=(Math.max(0,n-7)*30-cam)*Math.min(1,dt*6);x.save();x.translate(0,cam);el(x,"#4a2030",160,402,130,14);
      const laag=(a,b,y)=>{rr(x,"#ffcf3f",a,y+22,b,5,2);for(let g=a+3;g<a+b-9;g+=14){blob(x,"rgba(255,244,205,.95)",[g,y],[g+11,y],[g+9,y+12],[g+2,y+12]);x.fillStyle="#fff";x.fillRect(g+4.500,y+12,2,9)}};
      S.forEach((s,i)=>laag(s.x,s.w,372-i*30));for(const o of val){o.y+=o.v*dt;o.v+=600*dt;laag(o.x,o.w,o.y)}
      if(!af){x0+=r*v()*dt;if(x0>320-top.w){x0=320-top.w;r=-1}if(x0<0){x0=0;r=1}laag(x0,top.w,372-n*30)}x.restore();tekst(x,(n-1)+"",290,28,28,"#ffcf3f")});
    D.c.onpointerdown=()=>{if(af)return;const n=S.length,t=S[n-1],a=Math.max(x0,t.x),b=Math.min(x0+t.w,t.x+t.w),y=372-n*30;if(b-a<10){af=true;val.push({x:x0,w:t.w,y,v:0});klaar(n-1);return}
      let g=b-a;if(t.w-g<5)g=t.w;else val.push(x0<t.x?{x:x0,w:t.x-x0,y,v:0}:{x:b,w:x0+t.w-b,y,v:0});S.push({x:g===t.w?t.x:a,w:g});meld(n/20);x0=R()<.5?0:320-g;if(n>=20){af=true;klaar(20)}};return D.stop}};

MG.slee={n:"Van de helling",u:"Tik links of rechts om te sturen. Ontwijk de bomen en kom zo ver mogelijk.",hoog:1,t:v=>`${v} meter`,auto:()=>120+R()*300|0,
  speel(h,rnd,meld,klaar){let b=1,px=160,a=0,af=0,volg=260;const O=[];
    const D=doek(h,430,(x,dt)=>{const v=190+a*.55;if(!af)a+=v*dt/10*1.0;x.fillStyle=lin(x,0,0,0,430,"#d8e6ff","#f6faff");x.fillRect(0,0,320,430);x.strokeStyle="rgba(120,150,210,.35)";x.lineWidth=3;for(let i=0;i<9;i++){const y=430-(a*10+i*60)%540;x.beginPath();x.moveTo(20+i*37%290,y);x.lineTo(20+i*37%290,y+26);x.stroke()}
      while(volg<a*10+700){const l=rnd()*3|0;O.push([l,volg]);if(rnd()<.32+a/1500)O.push([(l+1+(rnd()*2|0))%3,volg]);volg+=Math.max(120,190-a*.12)}
      px+=(60+b*100-px)*Math.min(1,dt*13);
      for(const o of O){const y=80+o[1]-a*10;if(y>-60&&y<480)pine(x,60+o[0]*100,y+24,.95);if(!af&&Math.abs(y-80)<22&&Math.abs(60+o[0]*100-px)<44){af=1;klaar(Math.round(a))}}
      while(O.length&&O[0][1]<a*10-200)O.shift();x.save();x.translate(px,92);x.rotate(af?1.2:0);rr(x,"#c0392b",-20,-10,40,14,6);x.strokeStyle="#6b3a1c";x.lineWidth=4;x.beginPath();x.moveTo(-22,9);x.lineTo(22,9);x.stroke();fig(x,"pip",0,-6,.55);x.restore();
      tekst(x,Math.round(a)+" m",306,24,20,"#0b1630","right");meld(Math.min(1,a/600));if(!af&&a>=600){af=1;klaar(600)}});
    D.c.onpointerdown=e=>{b=clamp(b+(D.pos(e)[0]<px?-1:1),0,2)};return D.stop}};

MG.gourmet={n:"Gourmetten",u:"Tik elk pannetje aan als het vlees goudbruin is. Te vroeg is rauw, te laat is houtskool.",hoog:1,t:v=>`${v} van 60`,auto:()=>20+R()*30|0,
  speel(h,rnd,meld,klaar){const P=Array.from({length:6},(_,i)=>({t:-.5-rnd()*3.5,s:.10+rnd()*.13,g:null}));let n=0;const plek=i=>[75+i%2*170,85+(i/2|0)*125];
    const D=doek(h,400,(x,dt,t)=>{x.fillStyle="#3b2430";x.fillRect(0,0,320,400);rr(x,"#20141b",10,10,300,380,26);
      P.forEach((p,i)=>{const [a,b]=plek(i);if(p.g==null)p.t+=dt;const q=clamp(p.t*p.s,0,1.300);el(x,"rgba(255,90,50,.35)",a,b,60+Math.sin(t*5+i)*3,46);el(x,"#4b4f5e",a,b,54,42);el(x,"#2c2f3b",a,b-3,47,35);
        const k=q<.62?[242-q*70,150+q*40,140-q*90]:q<.82?[200-(q-.62)*150,142-(q-.62)*180,66]:[Math.max(28,170-(q-.82)*600),Math.max(22,106-(q-.82)*400),Math.max(20,60-(q-.82)*200)];
        if(p.t>0){el(x,`rgb(${k.map(v=>v|0)})`,a,b-5,30,21);el(x,"rgba(255,255,255,.18)",a-8,b-12,10,5);if(q>.95)el(x,"rgba(90,90,90,.5)",a+Math.sin(t*3)*6,b-40-(t*30)%20,13)}
        if(p.g!=null){el(x,"rgba(8,17,38,.72)",a,b-3,47,35);tekst(x,"+"+p.g,a,b-2,24,p.g>7?"#6ee7a8":p.g?"#ffcf3f":"#ff8f9b")}
        else if(q>=1.300){p.g=0;stap()}})});
    function stap(){n=P.filter(p=>p.g!=null).length;meld(n/6);if(n===6)klaar(P.reduce((s,p)=>s+p.g,0))}
    D.c.onpointerdown=e=>{const [a,b]=D.pos(e),i=P.findIndex((p,i)=>{const [u,v]=plek(i);return Math.hypot(a-u,b-v)<56});const p=P[i];if(!p||p.g!=null||p.t<=0)return;p.g=clamp(Math.round(13-Math.abs(p.t*p.s-.72)*45),0,10);stap()};return D.stop}};

MG.zoek={n:"Zoek de verstekeling",u:"Eén figuur is anders dan de rest. Tik hem zo snel mogelijk aan, vijf keer. Mis kost twee seconden.",duel:1,t:sec,auto:()=>9+R()*8,
  speel(h,rnd,meld,klaar){const ids=Object.keys(FIG),t0=performance.now();let b=0,straf=0,raak=0,af=false;const p=regel(h),d=tegels(h,30,5);d.classList.add("figs");
    function bord(){p.textContent=`${b+1} van 5`;const [a,c]=schud(ids,rnd);raak=rnd()*30|0;[...d.children].forEach((e,i)=>{e.innerHTML=`<canvas width="120" height="120"></canvas>`;const x=e.firstChild.getContext("2d");x.setTransform(1.25,0,0,1.25,60,110);x.rotate((rnd()-.5)*.5);FIG[i===raak?c:a](x,false)})}
    tik(d,(i,e)=>{if(af)return;if(i!==raak){straf+=2;e.classList.remove("mis");void e.offsetWidth;e.classList.add("mis");return}b++;meld(b/5);if(b===5){af=true;klaar((performance.now()-t0)/1000+straf)}else bord()});bord();return()=>{af=true}}};

MG.som={n:"Precies 2027",u:"Kies drie getallen die samen precies 2027 zijn. Wie het snelst rekent, wint.",t:sec,auto:()=>25+R()*35,
  speel(h,rnd,meld,klaar){const a=300+(rnd()*500|0),b=300+(rnd()*500|0),c=2027-a-b,g=new Set([a,b,c]);while(g.size<7)g.add(clamp([a,b,c][rnd()*3|0]+[-110,-100,-10,10,100,90,-90,20][rnd()*8|0],100,1500));
    const L=schud([...g],rnd),p=regel(h,"0"),d=tegels(h,L.length,2),aan=new Set(),t0=performance.now();let af=false;d.classList.add("getal");[...d.children].forEach((e,i)=>e.textContent=L[i]);
    tik(d,(i,e)=>{if(af)return;aan.has(i)?aan.delete(i):aan.size<3&&aan.add(i);e.classList.toggle("aan",aan.has(i));const s=[...aan].reduce((q,k)=>q+L[k],0);p.textContent=s+(aan.size===3&&s!==2027?(s>2027?", te veel":", te weinig"):"");meld(aan.size/3*.9);if(aan.size===3&&s===2027){af=true;klaar((performance.now()-t0)/1000)}});return()=>{af=true}}};

MG.start={n:"Lontje aan",u:"Wacht tot het vuurwerk groen licht krijgt en tik dan meteen. Drie keer. Te vroeg kost een seconde.",duel:1,t:v=>`gemiddeld ${Math.round(v*1000)} ms`,auto:()=>.28+R()*.3,
  speel(h,rnd,meld,klaar){h.insertAdjacentHTML("beforeend",`<button class="licht" type="button"></button>`);const b=h.querySelector(".licht"),t=[];let aan=0,to=0,af=false,rust=false;
    const zet=()=>{rust=false;aan=0;b.className="licht";b.textContent="Wacht…";to=setTimeout(()=>{aan=performance.now();b.className="licht go";b.textContent="Tik!"},1300+rnd()*2800)};
    b.onpointerdown=e=>{e.preventDefault();if(af||rust)return;clearTimeout(to);const v=aan?(performance.now()-aan)/1000:1;t.push(v);b.className="licht";b.textContent=aan?Math.round(v*1000)+" ms":"Te vroeg!";rust=true;meld(t.length/3);if(t.length===3){af=true;klaar(t.reduce((a,c)=>a+c)/3)}else to=setTimeout(zet,900)};zet();return()=>{af=true;clearTimeout(to)}}};

MG.lampjes={n:"Lampjes aan",u:"Een tik zet een lampje en zijn buren om. Krijg ze allemaal aan.",t:sec,auto:()=>14+R()*25,
  speel(h,rnd,meld,klaar){const s=Array(9).fill(true),om=i=>{for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const x=i%3+a,y=(i/3|0)+b;if(x>=0&&x<3&&y>=0&&y<3)s[y*3+x]=!s[y*3+x]}};for(const i of schud([0,1,2,3,4,5,6,7,8],rnd).slice(0,4))om(i);
    const d=tegels(h,9,3),t0=performance.now();let af=false;d.classList.add("lamp");const teken=()=>{[...d.children].forEach((e,i)=>e.classList.toggle("aan",s[i]));const n=s.filter(Boolean).length;meld(n/9);if(n===9&&!af){af=true;klaar((performance.now()-t0)/1000)}};tik(d,i=>{if(!af){om(i);teken()}});teken();return()=>{af=true}}};

MG.meeuw={n:"Meeuwen wegjagen",u:"Meeuwen pikken je oliebollen. Tik ze weg, maar blijf van de oliebollen af.",hoog:1,t:v=>`${v} punten`,auto:()=>8+R()*12|0,
  speel(h,rnd,meld,klaar){const L=Array.from({length:32},(_,i)=>({p:rnd()*12|0,t:.5+i*.58-i*i*.005,m:rnd()<.72,d:Math.max(.75,1.35-i*.02)}));let T=0,n=0,af=false;const pl=i=>[60+i%3*100,60+(i/3|0)*96];
    const D=doek(h,400,(x,dt)=>{if(!af)T+=dt;x.fillStyle=lin(x,0,0,0,400,"#bcd2f7","#e9f1ff");x.fillRect(0,0,320,400);for(let i=0;i<12;i++){const [a,b]=pl(i);el(x,"#7e9fd6",a,b+24,38,13);el(x,"#5d7fbd",a,b+26,32,9)}
      for(const o of L){const q=(T-o.t)/o.d;if(q<0||q>1||o.k>.3)continue;const [a,b]=pl(o.p),y=b+24-Math.sin(Math.min(1,q)*Math.PI)**.5*34;if(o.k!=null){o.k+=dt;tekst(x,o.m?"+1":"−2",a,b-20,24,o.m?"#1f8a55":"#e5344a");continue}x.save();x.beginPath();x.rect(a-45,b-60,90,86);x.clip();o.m?gull(x,a,y,1.05):bol(x,a,y-8,19);x.restore()}
      tekst(x,n+"",300,20,22,"#0b1630");meld(Math.min(1,T/L.at(-1).t));if(!af&&T>L.at(-1).t+1.5){af=true;klaar(Math.max(0,n))}});
    D.c.onpointerdown=e=>{const [a,b]=D.pos(e);for(const o of L){const q=(T-o.t)/o.d;if(q<0||q>1||o.k!=null)continue;const [u,v]=pl(o.p);if(Math.hypot(a-u,b-v)<50){o.k=0;n+=o.m?1:-2;return}}};return D.stop}};
function gull(x,a,b,s=1){x.save();x.translate(a,b);x.scale(s,s);el(x,"#fff",0,0,19,15);el(x,"#9aa6bd",7,1,14,9,.3);el(x,"#fff",-9,-14,11,10);el(x,"#17203c",-12,-16,2);blob(x,"#ff9d2e",[-19,-15],[-32,-10],[-18,-9]);x.restore()}

MG.tellen={n:"Hoeveel oliebollen?",u:"Je ziet heel even een berg oliebollen. Schat daarna hoeveel het er waren.",duel:1,t:v=>v===0?"precies goed!":`${num(v)} ernaast`,auto:()=>R()*22|0,
  speel(h,rnd,meld,klaar){const n=28+(rnd()*60|0),L=Array.from({length:n},()=>{const a=rnd()*TAU,r=Math.sqrt(rnd());return [160+Math.cos(a)*r*140,150+Math.sin(a)*r*125]}).sort((a,b)=>a[1]-b[1]);let t=0,af=false;
    const D=doek(h,300,(x,dt)=>{lucht(x,300);el(x,"#fff7ea",160,155,156,142);t+=dt;if(t<2.6)L.forEach(p=>bol(x,...p,10));else tekst(x,af?`Het waren er ${n}`:"Hoeveel waren het?",160,150,20,"#0b1630")});
    const to=setTimeout(()=>{meld(.5);h.insertAdjacentHTML("beforeend",`<p class="regel" id="mgv">50</p><input type="range" min="10" max="110" value="50" aria-label="Jouw schatting"><button class="pri mid">Vastzetten</button>`);const i=h.querySelector("input");i.oninput=()=>h.querySelector("#mgv").textContent=i.value;h.querySelector("button").onclick=e=>{if(af)return;af=true;e.target.disabled=i.disabled=true;klaar(Math.abs(+i.value-n))}},2700);
    return()=>{clearTimeout(to);D.stop()}}};

MG.beker={n:"Balletje balletje",u:"Volg de oliebol onder de mutsen. Elke keer gaat het sneller.",hoog:1,duel:1,t:v=>`${v} keer goed`,auto:()=>2+R()*5|0,
  speel(h,rnd,meld,klaar){let b=1,af=false,kies=false,n=0,op=1,wis=null;const plek=[0,1,2],P=[0,1,2].map(i=>({x:60+i*100,y:0}));const p=regel(h,"Kijk goed");const w=ms=>new Promise(r=>setTimeout(r,ms));
    const D=doek(h,260,(x,dt)=>{lucht(x,260,"#5b2433","#a3435a");if(wis){wis.p=Math.min(1,wis.p+dt/wis.d);const e=wis.p*wis.p*(3-2*wis.p),[i,j]=wis.k;P[i].x=wis.a+(wis.b-wis.a)*e;P[j].x=wis.b+(wis.a-wis.b)*e;P[i].y=-Math.sin(e*Math.PI)*34;P[j].y=Math.sin(e*Math.PI)*34;if(wis.p===1){P[i].y=P[j].y=0;const ok=wis.ok;wis=null;ok()}}
      [0,1,2].sort((a,c)=>P[a].y-P[c].y).forEach(i=>{const {x:a,y:c}=P[i],o=op*(i===b||kies==="toon"?60:0);el(x,"rgba(0,0,0,.3)",a,c+190,42,12);if(i===b&&op>0)bol(x,a,c+172,18);blob(x,"#e5344a",[a-38,c+184-o],[a-36,c+110-o,a+4,c+96-o],[a+36,c+110-o,a+38,c+184-o]);rr(x,"#fff",a-42,c+176-o,84,17,8);el(x,"#fff",a+3,c+98-o,11)})});
    const wissel=(i,j,d)=>new Promise(ok=>{wis={k:[i,j],a:P[i].x,b:P[j].x,p:0,d,ok}});const licht=async(naar)=>{const t0=performance.now(),v=op;while(performance.now()-t0<260&&!af){op=v+(naar-v)*(performance.now()-t0)/260;await w(16)}op=naar};
    async function ronde(){p.textContent="Kijk goed";await w(700);await licht(0);const d=Math.max(.16,.5-n*.05);for(let i=0;i<4+n;i++){if(af)return;const [a,c]=schud([0,1,2],rnd);await wissel(a,c,d);await w(40)}kies=true;p.textContent="Onder welke muts?"}
    D.c.onpointerdown=async e=>{if(kies!==true)return;kies=false;const x=D.pos(e)[0],i=[0,1,2].sort((a,c)=>Math.abs(P[a].x-x)-Math.abs(P[c].x-x))[0];await licht(1);if(i===b){n++;meld(n/8);p.textContent="Goed!";if(n>=8)klaar(8);else ronde()}else{p.textContent="Mis!";klaar(n)}};ronde();return()=>{af=true;D.stop()}}};

MG.aftellen={n:"Aftellen",u:"Tik de getallen van 12 naar 1 aan, zo snel als je kunt.",duel:1,t:sec,auto:()=>9+R()*6,
  speel(h,rnd,meld,klaar){const L=schud([1,2,3,4,5,6,7,8,9,10,11,12],rnd),p=regel(h,"Begin bij 12"),d=tegels(h,12,3),t0=performance.now();let n=12;d.classList.add("getal");[...d.children].forEach((e,i)=>e.textContent=L[i]);
    tik(d,(i,e)=>{if(L[i]!==n||n<1){e.classList.remove("mis");void e.offsetWidth;e.classList.add("mis");return}e.classList.add("aan");n--;meld((12-n)/12);p.textContent=n?`Nu ${n}`:"Gelukkig nieuwjaar!";if(!n)klaar((performance.now()-t0)/1000)});return()=>{n=-1}}};

// deze spelen teams samen op de tv; bord.js leidt ze
MG.touw={n:"Touwtrekken",u:"Tik zo snel mogelijk om te trekken. Het touw beweegt op de tv.",duel:1,live:1,
  speel(h,rnd,meld){let n=0;const p=regel(h,"0 keer getrokken"),d=tegels(h,1,1);d.classList.add("groot","trek");d.firstChild.textContent="Trek!";tik(d,(i,e)=>{n++;p.textContent=n+" keer getrokken";e.classList.toggle("aan",n%2);meld(n)});return()=>{}}};
MG.samen={n:"Stil aftellen",u:"Iedereen krijgt een geheim getal. Tel samen af van hoog naar laag, zonder te praten of te gebaren.",live:1};
MG.ijs={n:"Dun ijs",u:"Vind de veilige route over het ijs. Onthoud waar anderen erdoorheen zakten.",live:1};
MG.veiling={n:"Blinde veiling",u:"Bied in het geheim oliebollen op een vuurpijl. Alleen de hoogste bieder betaalt. Bij gelijk bod krijgt niemand hem.",live:1};
window.MG=MG;window.GULL=gull;
}
