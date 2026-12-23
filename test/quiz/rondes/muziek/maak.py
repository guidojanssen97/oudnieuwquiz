# Maakt de achtergrondmuziek van het spelbord: vrije, oude liedjes, gespeeld met opgenomen instrumenten.
# Nodig: apt install fluidsynth musescore-general-soundfont ffmpeg ; pip install mido
# python3 maak.py <doelmap>
import mido,random,subprocess,sys,os
SF='/usr/share/sounds/sf3/MuseScore_General_Full.sf3';UIT=sys.argv[1];os.makedirs(UIT,exist_ok=True);TPB=480
def noten(s):return [(None if x.split(',')[0]=='r' else int(x.split(',')[0]),float(x.split(',')[1])) for x in s.replace('|',' ').split()]
NT=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def akk(s):  # "C:4 G7:2 Am:2"
    l=[]
    for x in s.replace('|',' ').split():
        n,d=x.split(':');r=NT[n[0]];q=n[1:]
        if q[:1]=='b':r-=1;q=q[1:]
        l.append((r%12,{'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10]}[q],float(d)))
    return l
# melodie, akkoorden, maatsoort, opmaat
L=dict(
 deck=("67,1.5 65,.5 64,1 62,1 60,1 62,1 64,1 60,1 62,.5 64,.5 65,.5 62,.5 64,1.5 62,.5 60,1 59,1 60,2 "*2+"62,1.5 64,.5 65,1 62,1 64,1.5 65,.5 67,1 62,1 64,.5 66,.5 67,1 69,.5 71,.5 72,1 71,1 69,1 67,2 67,1.5 65,.5 64,1 62,1 60,1 62,1 64,1 60,1 69,.5 69,.5 69,.5 69,.5 67,1.5 65,.5 64,1 62,1 60,2",
  "C:4 C:4 G7:2 C:2 G7:2 C:2 "*2+"G7:4 C:2 G:2 C:2 D7:2 G:1 D7:1 G:2 C:4 C:4 F:2 C:2 C:1 G7:1 C:2",4,0),
 wens=("67,1 72,1 72,.5 74,.5 72,.5 71,.5 69,1 69,1 69,1 74,1 74,.5 76,.5 74,.5 72,.5 71,1 67,1 67,1 76,1 76,.5 77,.5 76,.5 74,.5 72,1 69,1 67,.5 67,.5 69,1 74,1 71,1 72,2 67,1 72,1 72,1 72,1 71,2 71,1 72,1 71,1 69,1 67,2 74,1 76,1 74,1 72,1 79,1 67,1 67,.5 67,.5 69,1 74,1 71,1 72,2",
  "C:3 F:3 D7:3 G:3 E7:3 Am:3 F:1 G7:2 C:3 C:3 G:3 D7:3 G:3 C:3 C:3 F:1 G7:2 C:3",3,1),
 boom=("60,1 65,.75 65,.25 65,1 67,1 69,.75 69,.25 69,1.5 69,.5 67,.5 69,.5 70,1 64,1 67,1 65,1 "*2+"r,.5 72,.5 72,.5 69,.5 74,1.5 72,.5 72,.5 70,.5 70,1.5 70,.5 70,.5 67,.5 72,1.5 70,.5 70,.5 69,.5 69,1 60,1 65,.75 65,.25 65,1 67,1 69,.75 69,.25 69,1.5 69,.5 67,.5 69,.5 70,1 64,1 67,1 65,1",
  "F:3 F:3 C7:3 F:3 F:3 F:3 C7:3 F:3 F:3 Gm:3 C7:3 F:3 F:3 F:3 C7:3 F:3",3,1),
 koning=("67,1 67,1 67,1 69,1 67,1 67,1 62,2 64,1 62,1 64,1 66,1 67,2 67,2 "*2+"74,1 72,1 71,1 69,1 71,1 69,1 67,2 64,1 62,1 64,1 66,1 67,2 67,2 62,1 62,1 64,1 66,1 67,1 67,1 69,2 74,1 72,1 71,1 69,1 67,2 72,2 67,4",
  "G:4 G:2 D:2 C:2 D7:2 G:4 "*2+"G:2 D7:2 G:1 D7:1 G:2 C:2 D7:2 G:4 G:2 C:1 D:1 G:2 D:2 G:2 D7:2 G:2 C:2 G:4",4,0),
 bel=("64,1 64,1 64,2 64,1 64,1 64,2 64,1 67,1 60,1.5 62,.5 64,4 65,1 65,1 65,1.5 65,.5 65,1 64,1 64,1 64,.5 64,.5 64,1 62,1 62,1 64,1 62,2 67,2 64,1 64,1 64,2 64,1 64,1 64,2 64,1 67,1 60,1.5 62,.5 64,4 65,1 65,1 65,1.5 65,.5 65,1 64,1 64,1 64,.5 64,.5 67,1 67,1 65,1 62,1 60,4",
  "C:4 C:4 C:4 C:4 F:4 C:4 D7:4 G7:4 C:4 C:4 C:4 C:4 F:4 C:4 G7:4 C:4",4,0),
 slee=("67,1 76,1 74,1 72,1 67,3 67,.5 67,.5 67,1 76,1 74,1 72,1 69,4 69,1 77,1 76,1 74,1 71,4 79,1 79,1 77,1 74,1 76,4 67,1 76,1 74,1 72,1 67,4 67,1 76,1 74,1 72,1 69,3 69,1 69,1 77,1 76,1 74,1 79,1 79,1 79,1 79,1 81,1 79,1 77,1 74,1 72,2 79,2",
  "C:4 C:4 C:4 F:4 F:4 G7:4 G7:4 C:4 C:4 C:4 C:4 F:4 F:4 G7:4 G7:4 C:4",4,0),
 oud=("60,1 65,1.5 65,.5 65,1 69,1 67,1.5 65,.5 67,1 69,1 65,1.5 65,.5 69,1 72,1 74,3 74,1 72,1.5 69,.5 69,1 65,1 67,1.5 65,.5 67,1 69,1 65,1.5 62,.5 62,1 60,1 65,3",
  "F:4 C7:4 F:4 Bb:4 F:4 C7:4 Bb:2 C7:2 F:4",4,1),
 oud2=("74,1 72,1.5 69,.5 69,1 65,1 67,1.5 65,.5 67,1 74,1 72,1.5 69,.5 69,1 72,1 74,3 74,1 72,1.5 69,.5 69,1 65,1 67,1.5 65,.5 67,1 69,1 65,1.5 62,.5 62,1 60,1 65,3",
  "F:4 C7:4 F:4 Bb:4 F:4 C7:4 Bb:2 C7:2 F:4",4,1))
# klanken: kanaal, programma, volume, plaats links/rechts, galm
KL=dict(viool=(0,48,84,48,70),pizz=(1,45,96,40,55),klar=(2,71,86,54,50),fluit=(3,73,88,74,60),klok=(4,9,62,84,70),harp=(5,46,84,92,60),bas=(6,32,86,62,25),hoorn=(7,60,80,34,75),gitaar=(8,24,86,28,35),
 trom=(10,56,78,76,55),piano=(11,0,84,46,35),koor=(12,52,72,64,85),cello=(13,42,84,80,55),tuba=(14,58,88,58,35),hobo=(15,68,76,60,55))
class Stuk:
    def __init__(s,bpm):s.t=0.;s.ev=[];s.bpm=[(0,bpm)];s.r=random.Random(7)
    def noot(s,k,m,t,d,v,slip=.012):
        c=9 if k=='slag' else KL[k][0];t=max(0,t+s.r.gauss(0,slip)*2);v=max(12,min(120,int(v+s.r.gauss(0,4))))
        s.ev.append((t,1,c,m,v));s.ev.append((t+d,0,c,m,0))
    def lied(s,naam,toon=0,lead=(),tweede=None,pad=None,stijl='hoempa',tik=None,bas='bas',slag=(),v=78,rit=False,tegen=None):
        mel,ak,maat,op=L[naam];mel=noten(mel);ak=akk(ak);assert abs(sum(d for _,d in mel)-sum(a[2] for a in ak))<.01 or op,(naam,sum(d for _,d in mel),sum(a[2] for a in ak));t0=s.t+op;eind=t0+sum(a[2] for a in ak)
        # akkoord op een moment
        def ch(t):
            q=t0
            for a in ak:
                if t<q+a[2]-1e-6:return a
                q+=a[2]
            return ak[-1]
        t=s.t;N=len(mel)
        for i,(m,d) in enumerate(mel):
            if m is not None:
                pos=(t-t0)%maat;acc=9 if pos<.01 else 3 if abs(pos-maat/2)<.01 else -3
                boog=6*__import__('math').sin((t-s.t)/(4*maat)*3.14159%3.14159)
                for k,oc,dv in lead:s.noot(k,m+toon+oc,t,d*(.97 if k in('viool','hoorn','koor','klar','hobo','fluit') else .85),v+acc+boog+dv)
                if tweede and d>=.5:  # tweede stem: dichtstbijzijnde akkoordtoon eronder
                    r,iv,_=ch(max(t,t0));x=m-3
                    while (x-r)%12 not in iv:x-=1
                    k,oc,dv=tweede;s.noot(k,x+toon+oc,t,d*.95,v-10+acc+dv)
            t+=d
        q=t0
        for a in ak:
            r,iv,d=a;g=36+(r+toon)%12;g+=0 if g>=40 else 12
            stem=sorted(55+((r+toon+x-55)%12) for x in iv)
            if pad:
                for p in (pad if isinstance(pad,list) else [pad]):
                    for x in stem[:3]:s.noot(p,x+(0 if p!='cello' else -12),q,d*1.02,v-26,.02)
            n=int(round(d))
            for b in range(n):
                pos=int(round(q-t0+b))%maat;tt=q+b
                sterk=pos==0 or(maat==4 and pos==2)
                if sterk or b==0:
                    gb=g+(7 if pos==2 and maat==4 and iv[2]==7 and b else 0);gb-=12 if gb>50 else 0
                    s.noot(bas,gb,tt,.9 if stijl!='lang' else 1.9,v+(6 if pos==0 else 0))
                if stijl in('hoempa','swing') and (not sterk):
                    for w in tik or ['pizz']:
                        for x in stem:s.noot(w,x,tt+(.006 if w!='gitaar' else .015*(x%4)),.4,v-14)
                if stijl=='harp':
                    rij=[g+12]+[x for x in stem]+[stem[0]+12];
                    for h in range(2):s.noot('harp',rij[(int(round(q-t0+b))%maat*2+h)%len(rij)],tt+h*.5,.9,v-14)
                if stijl=='lang' and b%2==0:
                    for j,x in enumerate(stem):s.noot('harp',x,tt+j*.06,1.6,v-18)
            q+=d
        # slagwerk
        T=t0
        while T<eind-.01:
            p=int(round(T-t0))%maat
            if 'bel' in slag:
                s.noot('slag',83,T,.3,36 if p in(0,2) else 24)
            if 'brush' in slag:
                s.noot('slag',38 if p%2 else 36,T,.3,52 if p%2 else 58)
                s.noot('slag',42,T,.2,44);s.noot('slag',42,T+.5+.04,.2,32)
            if 'tri' in slag and p==0:s.noot('slag',81,T,1,46)
            if 'pauk' in slag and p==0:s.noot('slag',36,T,.5,60)
            if 'bekken' in slag and T==t0:s.noot('slag',49,T,3,62)
            T+=1
        # de opmaat van het volgende couplet valt in de laatste maat
        s.t=eind-op
        s.slot=eind
        if rit:s.bpm+=[(eind-maat*1.5,s.bpm[-1][1]*.86),(eind-maat*.6,s.bpm[-1][1]*.7)]
    def tempo(s,b):s.bpm.append((s.t,b))
    def pauze(s,n):s.t=s.slot+n
    def slotakk(s,r,toon=0,ks=('viool','harp','hoorn','klok')):
        for k in ks:
            for i,x in enumerate((0,4,7,12)):s.noot(k,(72 if k=='klok' else 60)+(r+toon)%12+x-(12 if k=='hoorn' else 0),s.slot-.02+(i*.09 if k in('harp','klok') else 0),2.6,72)
    def schrijf(s,naam,dbv,staart=2.6):
        mf=mido.MidiFile(ticks_per_beat=TPB);tr=mido.MidiTrack();mf.tracks.append(tr);ev=[]
        for t,b in s.bpm:ev.append((int(t*TPB),0,mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(b))))
        for k,(c,p,vol,pan,ga) in KL.items():
            ev.append((0,1,mido.Message('program_change',channel=c,program=p)))
            for cc,w in((7,vol),(10,pan),(91,ga),(93,0)):ev.append((0,2,mido.Message('control_change',channel=c,control=cc,value=w)))
        ev.append((0,1,mido.Message('program_change',channel=9,program=40)));ev.append((0,2,mido.Message('control_change',channel=9,control=7,value=84)));ev.append((0,2,mido.Message('control_change',channel=9,control=91,value=45)))
        for t,on,c,m,v in s.ev:ev.append((int(t*TPB),4 if on else 3,mido.Message('note_on' if on else 'note_off',channel=c,note=int(m),velocity=v if on else 0)))
        ev.sort(key=lambda e:(e[0],e[1]));o=0
        for t,_,m in ev:tr.append(m.copy(time=t-o));o=t
        mid=f'/tmp/{naam}.mid';wav=f'/tmp/{naam}.wav';mf.save(mid)
        subprocess.run(['fluidsynth','-ni','-q','-g','0.55','-r','44100','-o','synth.reverb.room-size=0.62','-o','synth.reverb.damp=0.35','-o','synth.reverb.width=0.8','-o','synth.reverb.level=0.55','-o','synth.chorus.active=0','-o','synth.polyphony=512','-F',wav,SF,mid],check=True)
        dur=mf.length+staart
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',wav,'-t',f'{dur:.2f}','-af',f'highpass=f=35,loudnorm=I={dbv}:TP=-2:LRA=9,afade=t=out:st={dur-1.6:.2f}:d=1.6','-ar','44100','-c:a','libmp3lame','-b:a','112k',f'{UIT}/{naam}.mp3'],check=True)
        print(naam,round(dur,1),'s',os.path.getsize(f'{UIT}/{naam}.mp3')//1024,'kB')
print({k:(sum(d for _,d in noten(v[0])),sum(a[2] for a in akk(v[1])),v[3]) for k,v in L.items()})
# 1. op de berg: vier liedjes achter elkaar, telkens in een andere bezetting
s=Stuk(126)
s.lied('deck',5,lead=[('klar',0,2)],stijl='hoempa',tik=['pizz'],slag=('bel',))
s.lied('deck',5,lead=[('viool',0,2),('klok',12,-16)],tweede=('hoorn',0,0),pad='cello',stijl='hoempa',tik=['pizz','gitaar'],slag=('bel','brush'),rit=True);s.pauze(1);s.tempo(148)
s.lied('wens',-2,lead=[('fluit',0,4)],stijl='hoempa',tik=['gitaar'],slag=('tri',))
s.lied('wens',-2,lead=[('viool',0,2),('trom',-12,-16)],tweede=('klar',0,0),stijl='hoempa',tik=['pizz','gitaar'],slag=('bel',),rit=True);s.pauze(1);s.tempo(104)
s.lied('boom',0,lead=[('hobo',0,4)],pad='cello',stijl='harp')
s.lied('boom',0,lead=[('viool',0,2),('klok',12,-20)],tweede=('hoorn',0,2),pad='cello',stijl='harp',slag=('tri',),rit=True);s.pauze(1);s.tempo(124)
s.lied('koning',0,lead=[('hoorn',0,6)],stijl='hoempa',tik=['pizz'],slag=('bel',))
s.lied('koning',0,lead=[('fluit',12,0),('viool',0,2)],tweede=('trom',0,-14),pad='cello',stijl='hoempa',tik=['pizz','gitaar'],slag=('bel','brush'),rit=True)
s.slotakk(7);s.schrijf('bord',-19)
# 2. minigames: vlot, met piano, koper en veegdrums
s=Stuk(184)
s.lied('bel',5,lead=[('trom',0,0)],tweede=('klar',0,0),stijl='swing',tik=['piano'],bas='bas',slag=('bel','brush'))
s.lied('slee',5-12,lead=[('klar',12,4)],stijl='swing',tik=['piano','gitaar'],slag=('brush',))
s.lied('bel',7,lead=[('trom',0,2),('viool',12,-12)],tweede=('hoorn',0,0),stijl='swing',tik=['piano'],slag=('bel','brush'))
s.lied('slee',7-12,lead=[('fluit',12,2),('klok',12,-18)],stijl='swing',tik=['pizz','gitaar'],slag=('bel','brush'))
s.schrijf('spel',-19,1.2)
# 3. middernacht: Auld Lang Syne, van klein naar groots
s=Stuk(88)
s.lied('oud',0,lead=[('hoorn',0,6)],pad='cello',stijl='lang')
s.lied('oud2',0,lead=[('viool',0,4)],tweede=('klar',0,0),pad=['cello'],stijl='lang',slag=('tri',))
s.lied('oud',0,lead=[('viool',0,4),('koor',0,4)],tweede=('hoorn',0,0),pad=['cello','koor'],stijl='harp',slag=('pauk','bekken'))
s.lied('oud2',0,lead=[('viool',12,2),('trom',0,0),('koor',0,6)],tweede=('hoorn',0,4),pad=['cello','koor'],stijl='harp',slag=('pauk','bekken'),rit=True)
s.slotakk(5);s.schrijf('eind',-18)
