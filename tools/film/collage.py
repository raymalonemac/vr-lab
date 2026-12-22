# One film for the front page: the places one after another, the picture changing at once, each sound melting into the next.
#   python3 tools/film/collage.py      reads the pictures left in /tmp/film/<name>/ by film.js; writes accueil/collage.mp4 and .jpg, and prints where each place begins
# The sounds are made here, from nothing but numbers (the dinosaurs' voices are the lab's own). No words, no recorded music.
import numpy as np, subprocess, sys, glob, os, cv2
from scipy.signal import butter, sosfilt, fftconvolve
CW,CH=int(os.environ.get('FILM_W',960)),int(os.environ.get('FILM_H',540))
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'../..'); SR=44100; FPS=20; X=1.2; EX=.7   # X: the melt, seconds; EX: the sound begins before its picture and ends after
R=np.random.default_rng(11)
PLAN=[('atterrit',26,8.6),('rue',4,6),('papillon',int(os.environ.get('PAP',40)),8.6),('patinoire',4,6),('vitre',4,8.4),('pizza',4,6),('bassliner',4,7),('boucle',20,6.6),('rugit',int(os.environ.get('RUG',40)),7.4),('pompiers',20,7.6),('pluuume',6,6),('deux',4,6),('centre',4,6),('planetes',4,6.4)]   # Dec 2026: the ones he chose
PLAN=[p for p in PLAN if len(glob.glob(f'/tmp/film/{p[0]}/*.jpg'))>=p[1]+p[2]*FPS-1]
def filt(x,lo=None,hi=None,o=2):
    if lo and hi: s=butter(o,[lo,hi],'band',fs=SR,output='sos')
    elif lo: s=butter(o,lo,'high',fs=SR,output='sos')
    else: s=butter(o,hi,'low',fs=SR,output='sos')
    return sosfilt(s,x,axis=0)
wn=lambda n,c=2:R.standard_normal((n,c))*.3
def brown(n,c=2): x=np.cumsum(R.standard_normal((n,c)),0); x=filt(x,18); return x/np.abs(x).max()
T=lambda n:np.arange(n)/SR
hz=lambda m:440*2**((m-69)/12)
def env(n,a,d): t=T(n); return np.minimum(1,t/a)*np.exp(-t/d)
def pan(x,p): a=(p+1)*np.pi/4; return np.stack([x*np.cos(a),x*np.sin(a)],1)
def add(b,x,at,g=1.):
    i=int(at*SR); 
    if i<0: x=x[-i:]; i=0
    k=min(len(x),len(b)-i)
    if k>0: b[i:i+k]+=x[:k]*g
def verb(x,sec=1.6,mix=.3,hi=5000): k=int(sec*SR); ir=filt(R.standard_normal((k,2)),None,hi)*np.exp(-T(k)/(sec/5))[:,None]; ir/=np.sqrt((ir**2).sum(0)); return x*(1-mix)+np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)*mix*1.6
def curve(n,pts): p=np.array(pts,float); return np.interp(T(n),p[:,0],p[:,1])[:,None]
def bell(m,d=1.2,b=.0): n=int(d*3*SR); t=T(n); f=hz(m); return (np.sin(2*np.pi*f*t)+.45*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*5)+.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*9))*np.minimum(1,t/.003)*np.exp(-t/d*2.2)
def pluck(m,d=1.6,br=.5):   # a string
    f=hz(m); N=int(SR/f); n=int(d*SR); y=np.zeros(n); buf=filt(R.uniform(-1,1,N),None,2000+6000*br); k=np.exp(-3.2/(d*f)); 
    for i in range(0,n,N): q=buf[:min(N,n-i)]; y[i:i+len(q)]=q; buf=k*(.5*buf+.5*np.roll(buf,1))
    return y
def pad(ms,n,br=900):
    t=T(n); y=np.zeros((n,2))
    for m in ms:
        for c,dt in((0,-.06),(1,.06)):
            f=hz(m+dt); ph=R.random()*6; y[:,c]+=sum(np.sin(2*np.pi*f*h*t+ph*h)/h**1.7 for h in range(1,7))
    return filt(y,None,br)/len(ms)
def crackle(n,rate=14):
    y=np.zeros((n,2))
    for _ in range(int(rate*n/SR)): k=int(SR*R.uniform(.004,.03)); s=R.standard_normal(k)*np.exp(-np.arange(k)/(k/5)); add(y,pan(filt(s,R.uniform(700,2500)),R.uniform(-.6,.6)),R.random()*n/SR,R.uniform(.1,.7)**2)
    return y+filt(brown(n),60,500)*.35*(1+.3*np.sin(T(n)*5+np.sin(T(n)*3.1)))[:,None]
def murmur(n,k=9):   # a room full of people, no word to be made out
    y=np.zeros((n,2)); t=T(n)
    for _ in range(k):
        f0=R.choice([115,130,150,205,225,250])*R.uniform(.94,1.06); syl=np.clip(np.interp(t,np.arange(0,n/SR+1,.16),R.random(int(n/SR/.16)+8)[:len(np.arange(0,n/SR+1,.16))]),0,1)**2; f=f0*(1+.07*np.sin(t*R.uniform(2,4)+R.random()*6)); saw=2*((np.cumsum(f)/SR)%1)-1; v=sum(filt(saw,a*.85,a*1.15)*g for a,g in((R.uniform(400,750),1),(R.uniform(1000,1900),.4))); y+=pan(v*syl,R.uniform(-.9,.9))
    return verb(filt(y,None,1700)/k*2.4,1.2,.55)
def chirp(f0,f1,d,trill=0): n=int(d*SR); t=T(n); f=np.linspace(f0,f1,n)+trill*np.sin(2*np.pi*28*t); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/d)**.7
def birds(n,rate=1.6):
    y=np.zeros((n,2))
    for _ in range(int(rate*n/SR)):
        at=R.random()*n/SR; p=R.uniform(-.9,.9); f=R.uniform(2400,4600)
        for k in range(R.integers(2,6)): add(y,pan(chirp(f*R.uniform(.9,1.15),f*R.uniform(.8,1.3),R.uniform(.05,.14),R.choice([0,300])),p),at+k*R.uniform(.10,.17),.5)
    return verb(y,1.4,.35)
def carpass(n,at,side,g=1): t=T(n)-at; a=np.exp(-(t/.85)**2); dop=filt(brown(n,1)[:,0],60,700)*a+filt(wn(n,1)[:,0],500,2600)*a**1.6*.5; p=np.tanh(t*1.6)*side; q=(p+1)*np.pi/4; return np.stack([dop*np.cos(q),dop*np.sin(q)],1)*g
def rocket(n,land):   # the burn, the touch, the quiet
    g=curve(n,[(0,.5),(land-2,1),(land-.2,.95),(land+.35,.10),(land+2.2,.0),(99,0)]); b=brown(n); r=filt(b,24,180)*1.5+filt(b,180,900)*.9+filt(wn(n),900,5200)*.22*(1+.8*filt(wn(n,1),None,16)*6); pop=(np.abs(filt(wn(n,1),None,40))*9); y=r*g*(.75+.35*np.clip(pop,0,1.5)); h=filt(wn(n),1800,7000)*curve(n,[(0,0),(land-.1,0),(land+.3,.30),(land+3,.02),(99,0)]); return np.tanh((y+h)*1.5)
def boom(): n=int(1.1*SR); t=T(n); return pan(np.sin(2*np.pi*(46*t+26*(1-np.exp(-t*18))/18))*np.exp(-t*5)+filt(R.standard_normal(n),None,400)*np.exp(-t*14)*.8,0)
def quiz(n,root,br):
    y=pad([root,root+7,root+16],n,br)*.20; sc=[0,4,7,11,12,16,19,23,24]
    for i in range(int(n/SR/.25)+1): add(y,pan(bell(root+24+sc[(i*5)%9],.5),np.sin(i*1.9)*.7),i*.25,.13 if i%4 else .20)
    for q in(1.6,4.2): 
        for k,m in enumerate((12,16,19,24)): add(y,pan(bell(root+24+m,.9),-.3+k*.2),q+k*.075,.26)
    return verb(y,2.,.35)
def s_rue(n):
    y=filt(brown(n),40,420)*.35+murmur(n,4)*.5
    for at,s,g in((1.2,1,.9),(3.1,-1,.7),(5.2,1,1.)): y+=carpass(n,at,s,g)
    for at in(4.2,4.42): k=int(.13*SR); t=T(k); add(y,pan(filt(np.sign(np.sin(2*np.pi*392*t))+np.sign(np.sin(2*np.pi*494*t)),300,1800)*np.hanning(k)**.3,-.6),at,.05)
    for i in range(16): add(y,pan(filt(R.standard_normal(1800),300,2200)*env(1800,.001,.010),.25*(-1)**i),.2+i*.52,.35)
    return verb(y+birds(n,.5)*.12,1.3,.2)
def s_centre(n): y=filt(brown(n),35,300)*.5+filt(wn(n),200,900)*.05+sum(carpass(n,a,s,.55) for a,s in((.8,1),(2.6,-1),(4.4,1),(6,-1))); return verb(y+birds(n,1.2)*.22,2.4,.4)
def s_vitre(n):   # the aquarium: the deep hum of the water, people murmuring at the glass, bubbles rising
    t=T(n); y=filt(brown(n),30,260)*.9*(1+.15*np.sin(t*.4))[:,None]+filt(wn(n),280,1400)*.05*(1+.4*np.sin(t*.9))[:,None]; R=np.random.RandomState(4); b=np.zeros(n)
    for _ in range(int(n/SR*7)):
        a=R.randint(0,max(1,n-SR//4)); L=int(SR*R.uniform(.03,.08)); tt=np.arange(L)/SR; f0=R.uniform(500,1600); b[a:a+L]+=np.sin(2*np.pi*(f0*tt+f0*2.5*tt*tt/ (2*tt[-1]+1e-6)))*np.exp(-tt*40)*R.uniform(.1,.3)
    return verb(y+np.stack([b,b],1)*.5,2.2,.35)
def s_serre(n): w=filt(wn(n),350,6500)*.34+filt(brown(n),80,700)*.5; w*=(1+.1*np.sin(T(n)*1.7))[:,None]; return verb(w+birds(n,2.4)*.42,1.8,.25)
def s_pluuume(n):
    y=crackle(n,9)*.35; mel=[76,79,84,83,79,76,74,76,79,81,79,76]; 
    for i,m in enumerate(mel): add(y,pan(bell(m,.9),.3*np.sin(i)),.15+i*.56,.34)
    for i,m in enumerate([60,67,64,67,57,64,60,64,62,69,65,69]): add(y,pan(bell(m,.7),-.3),.15+i*.56,.15)
    return verb(y,2.,.35)
def s_patinoire(n):
    y=filt(wn(n),250,1100)*(.10+.06*np.sin(T(n)*.9+1))[:,None]
    for i in range(11): k=int(R.uniform(.32,.5)*SR); t=np.linspace(0,1,k); s=filt(R.standard_normal(k),2200,8500)*np.sin(np.pi*t**.6)**2*(1+.5*np.sin(t*140)); add(y,pan(s,R.uniform(-.8,.8)),i*.66+R.uniform(0,.2),R.uniform(.18,.5))
    bd=60/96; W=[(55,(62,67,71)),(57,(62,66,72)),(50,(62,66,69)),(55,(59,62,67))]
    for b,(lo,ch) in enumerate(W):
        add(y,pan(bell(lo,.8),0),b*3*bd,.20)
        for k in(1,2): [add(y,pan(bell(m,.35),.2),(b*3+k)*bd,.07) for m in ch]
    for i,(m,d) in enumerate([(74,0),(79,2),(83,3),(81,5),(78,6),(74,8),(71,9),(74,10),(79,11)]): add(y,pan(bell(m+12,.8),-.2),d*bd,.17)
    return verb(y,2.6,.4)
def s_pizza(n):
    y=crackle(n,26)*.9+murmur(n,8)*.55
    for at in(1.1,2.7,3.0,4.9): add(y,pan(bell(R.integers(98,106),.14),R.uniform(-.7,.7)),at,.06)
    for i,(m,at) in enumerate([(64,0),(67,.5),(72,1),(71,1.75),(69,2),(67,2.5),(65,3),(69,3.5),(72,4),(76,5),(74,5.5),(72,6)]): 
        for k in range(3): add(y,pan(pluck(m,.35,.6),-.35),.1+at+k*.085,.17-.03*k)   # a mandolin, trembling
    return verb(y,1.1,.22)
def s_montagnes(n):
    sp=curve(n,[(0,.15),(1.6,.35),(3.2,1),(6,.95),(99,.9)]); y=filt(wn(n),300,3800)*sp**1.6*.75+filt(brown(n),40,260)*sp*.9; at=0; 
    while at<n/SR: v=float(np.interp(at,[0,1.6,3.2,6],[.2,.4,1,.95])); s=filt(R.standard_normal(1500),180,1500)*env(1500,.001,.006); add(y,pan(s,.0),at,.5); at+=.19-.145*v
    for k in range(7):   # people with their arms up
        at=R.uniform(2,3.4); d=R.uniform(1.4,2.6); m=int(d*SR); t=T(m); f=R.uniform(620,1050)*(1+.28*np.sin(np.pi*t/d)+.012*np.sin(2*np.pi*6.5*t)); saw=2*((np.cumsum(f)/SR)%1)-1; add(y,pan(filt(saw,900,3400)*np.sin(np.pi*t/d)**.6,R.uniform(-.9,.9)),at,.055)
    return np.tanh(verb(y,1.,.15))
def wav(p): r=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,2).astype(float)
def s_musee(n):
    y=filt(brown(n),40,200)*.14+murmur(n,4)*.22
    for i in range(6): add(y,pan(filt(R.standard_normal(2200),250,1800)*env(2200,.001,.014),-.3+i*.12),.2+i*.58,.35)
    add(y,wav(ROOT+'/dino/brachio.mp3'),2.0,.75); add(y,wav(ROOT+'/dino/step.mp3'),3.4,.8); return verb(y,3.2,.5)
def s_pompiers(n):
    t=T(n); f=760+430*(.5-.5*np.cos(2*np.pi*t/3.4)); s=2*((np.cumsum(f)/SR)%1)-1; w=filt(s,500,2300)*(.55+.45*np.sin(t*.8+1)); y=pan(w,.35)*.11; y=verb(y,2.2,.5); y+=crackle(n,30)*curve(n,[(0,1.),(4,.8),(7.5,.2),(99,.2)]); y+=filt(wn(n),700,7000)*curve(n,[(0,.25),(1,.5),(9,.5)])*.75+filt(brown(n),50,130)*.5; return y
def s_danse(n):
    y=np.zeros((n,2)); b=60/128; N=[33,33,45,33,36,33,43,45,33,45,33,40,33,36,45,31]; ph=0; st=b/4; L=int(st*SR); lead=np.zeros(n)
    for i in range(int(n/SR/st)):
        m=N[i%16]; k=int(L*(1.0 if i%5==2 else .62)); t=T(k); f=hz(m+12); w=2*((f*t)%1)-1; c=300+2400*(i/(n/SR/st))**1.2; 
        sos=butter(2,[c*.72,c*1.28],'band',fs=SR,output='sos'); z=sosfilt(sos,w)*2.6+filt(w,None,c)*.8; e=np.exp(-t*(9 if i%3 else 5)); j=i*L; q=min(k,n-j); lead[j:j+q]+=(np.tanh(z*1.8)*e)[:q]
    y+=pan(lead,0)*.24
    for i in range(int(n/SR/b)+1):
        t=T(int(.34*SR)); add(y,pan(np.tanh(1.6*np.sin(2*np.pi*(48*t+ 150*(1-np.exp(-t*32))/32)))*np.exp(-t*8),0),i*b,.62); h=filt(R.standard_normal(5200),7000)*env(5200,.001,.035); add(y,pan(h,.2),(i+.5)*b,.28)
        if i%2: c=filt(R.standard_normal(9000),900,5200)*env(9000,.001,.05); add(y,pan(c,-.1),i*b,.5)
        for k in(.25,.75): add(y,pan(filt(R.standard_normal(1800),8000)*env(1800,.001,.012),-.3),(i+k)*b,.16)
    return verb(y,1.2,.12)
def s_bakery(n):
    y=murmur(n,7)*.5+crackle(n,12)*.5
    for at in(.5,.72): add(y,pan(bell(96,.6),-.5),at,.14)
    for at in(2.2,2.5,4.6): k=int(.22*SR); add(y,pan(filt(R.standard_normal(k),900,5200)*np.hanning(k)*(1+np.sin(T(k)*260)),.4),at,.16)
    for i,(m,at) in enumerate([(67,.2),(72,.8),(76,1.1),(79,1.4),(77,2.0),(74,2.6),(71,2.9),(74,3.2),(76,3.8),(72,4.4),(67,4.7),(72,5.0),(74,5.6),(76,6.2)]): add(y,pan(pluck(m,1.1,.35),.25),at,.42)
    return verb(y,1.2,.25)
def s_luthier(n):
    y=filt(brown(n),40,160)*.06; C=[(45,52,57,60,64),(41,48,53,57,60),(48,52,55,60,64),(43,50,55,59,62)]
    for b,ch in enumerate(C):
        for k,i in enumerate((0,2,3,4,3,2,4,3)): add(y,pan(pluck(ch[i],2.2,.55),-.15+k*.04),.1+b*1.76+k*.22,.5 if k else .7)
    mel=[(76,0,1.7),(77,1.76,.8),(76,2.6,.9),(79,3.5,1.6),(74,5.2,2.2)]
    for m,at,d in mel:
        k=int(d*SR); t=T(k); f=hz(m)*(1+.006*np.sin(2*np.pi*5.4*t)*np.minimum(1,t/.4)); s=2*((np.cumsum(f)/SR)%1)-1; add(y,pan(filt(s,None,3000)*np.minimum(1,t/.14)*np.minimum(1,(d-t)/.18),.35),at,.10)
    return verb(y,2.2,.35)
def s_cabine(n):
    y=pad([53,57,60,64],n,1200)*.22; 
    for i in range(12): k=int(R.uniform(.2,.45)*SR); add(y,pan(filt(R.standard_normal(k),1800,7000)*np.hanning(k),R.uniform(-.6,.6)),i*.6+R.uniform(0,.2),.05)
    for i in range(22): add(y,pan(bell([77,81,84,88,91][(i*3)%5]+12,.35),np.sin(i*2.2)*.8),.2+i*.3,.07)
    return verb(y,2.4,.45)
def s_espace(n): y=pad([33,45,52,57],n,700)*.5*(1+.2*np.sin(T(n)*.7))[:,None]+filt(brown(n),28,90)*.22; [add(y,pan(bell(m,2.2),p),a,.06) for m,a,p in((88,.6,-.6),(95,2.2,.5),(91,3.9,-.2),(100,5.4,.6))]; return verb(y,4,.6)
def s_planetes(n): y=pad([36,48,55,64,71],n,1100)*.5+filt(brown(n),28,80)*.12; [add(y,pan(bell(m,2.6),p),a,.07) for m,a,p in((84,.3,.5),(91,1.8,-.5),(95,3.3,.2),(88,4.8,-.6))]; return verb(y,4.5,.6)
def s_prop(n): y=rocket(n,6.3-.4+EX-.2); add(y,boom(),.9,.9); add(y,boom(),1.12,.8); return verb(y,2.4,.22)
def s_pince(n): y=rocket(n,6.2+EX-.6); add(y,boom(),.4,.8); k=6.0+EX-.4; add(y,pan(bell(38,.8),.1),k,.35); add(y,pan(bell(45,.5),.1),k,.35); return verb(y,2.6,.25)
def s_papillon(n):   # the winter garden, and a little chime at each touch, a bright run for the rainbow
    y=s_serre(n); T0=float(os.environ.get('PAPT',2.0))
    for k,(a,m) in enumerate(zip((1.7,2.7,3.7,4.4),(79,83,86,91))): add(y,pan(bell(m,.9),.2),T0+a+EX,.22)
    for j,m in enumerate((84,88,91,96,100,103)): add(y,pan(bell(m,1.2),-.3+j*.12),T0+4.95+EX+j*.07,.16)
    return y
def s_lancement(n): y=rocket(n,99); add(y,boom(),.5+EX,.9); add(y,boom(),.75+EX,.7); return verb(y,2.6,.25)
def s_rugit(n): y=filt(brown(n),40,300)*.2+birds(n,1.4)*.25; at=float(os.environ.get('RUGT',3.)); [add(y,wav(ROOT+f'/dino/herbe{1+i%3}.mp3'),.4+i*.75,.5) for i in range(max(0,int(at/.75)))]; add(y,wav(ROOT+'/dino/rex.mp3'),at+EX,1.); return verb(y,2.,.3)
SON=dict(vitre=(s_vitre,.6),atterrit=(s_prop,.95),boucle=(s_montagnes,.85),papillon=(s_papillon,.62),lancement=(s_lancement,.95),rugit=(s_rugit,.9),propulseurs=(s_prop,.95),pince=(s_pince,.95),rue=(s_rue,.62),centre=(s_centre,.55),serre=(s_serre,.6),pluuume=(s_pluuume,.6),patinoire=(s_patinoire,.62),pizza=(s_pizza,.66),montagnes=(s_montagnes,.85),musee=(s_musee,.8),quatre=(lambda n:quiz(n,48,1500),.66),flash=(lambda n:quiz(n,51,1300),.66),pompiers=(s_pompiers,.8),danse=(s_danse,.85),bakery=(s_bakery,.62),luthier=(s_luthier,.68),cabine=(s_cabine,.52),espace=(s_espace,.6),planetes=(s_planetes,.6),bassliner=(s_danse,.85),deux=(lambda n:quiz(n,46,1400),.66))
def main():
    starts=[]; at=0.
    for n,o,d in PLAN: starts.append(round(at,2)); at+=d-X
    total=at; N=int(round(total*FPS)); A=np.zeros((int(total*SR)+1,2)); L=len(A)
    for (n,o,d),t0 in zip(PLAN,starts):
        f,g=SON[n]; k=int((d+2*EX)*SR); y=f(k); y=filt(y,28); r=np.sqrt((y**2).mean()); y*=g*.16/max(r,1e-6); e=int((X+2*EX)*SR); w=np.ones(k); q=np.sin(np.linspace(0,np.pi/2,e)); w[:e]=q; w[-e:]=q[::-1]; y*=w[:,None]
        i=(int((t0-EX)*SR)+np.arange(k))%L; np.add.at(A,i,y); print(n,t0,'peak %.2f'%np.abs(y).max())
    A=np.tanh(A*1.15)*.86; A.astype('<f4').tofile('/tmp/collage.f32')
    P=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{CW}x{CH}','-r',str(FPS),'-i','-','-f','f32le','-ar',str(SR),'-ac','2','-i','/tmp/collage.f32','-c:v','libx264','-crf','30','-preset','slow','-pix_fmt','yuv420p','-g','40','-force_key_frames',','.join('%.3f'%(t+X/2) for t in starts),'-c:a','aac','-b:a','112k','-movflags','+faststart','-shortest',ROOT+'/accueil/collage.mp4'],stdin=subprocess.PIPE)
    F={n:sorted(glob.glob(f'/tmp/film/{n}/*.jpg')) for n,_,_ in PLAN}; H=int(round(X*FPS)); first=None
    for j in range(N):
        t=j/FPS; im=None; live=[]
        for i,((n,o,d),t0) in enumerate(zip(PLAN,starts)):
            u=(t-t0)%total
            if u<d-1e-6: live.append((u,n,o,d))
        live.sort(key=lambda q:-q[0])   # the older one beneath
        for u,n,o,d in live:
            p=cv2.imread(F[n][min(len(F[n])-1,o+int(round(u*FPS)))]); p=cv2.resize(p,(CW,CH),interpolation=cv2.INTER_AREA) if p.shape[:2]!=(CH,CW) else p
            if im is None: im=p
            elif u>=X/2-1e-6: im=p   # the picture changes at once; only the sounds melt
        if j==H+4: cv2.imwrite(ROOT+'/accueil/collage.jpg',cv2.resize(im,(640,360),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,82])
        P.stdin.write(im.tobytes())
    P.stdin.close(); P.wait(); import re; H5=ROOT+'/index.html'; s=open(H5).read(); s=re.sub(r'/\*collage\*/.*?/\*end\*/',lambda m:'/*collage*/['+', '.join(f"['{n}', {round(t+X*.5+.05,2)}]" for (n,_,_),t in zip(PLAN,starts))+']/*end*/',s); open(H5,'w').write(s); print('STARTS',[round(s+X*.5+.05,2) for s in starts],'total',round(total,2),os.path.getsize(ROOT+'/accueil/collage.mp4')//1024,'KB')
if __name__=='__main__': main()
