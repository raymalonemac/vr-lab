import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from sdf import *
H=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]); parts=[]
def add(name,b,lo,hi,c,cols,soft=.0015):
    v,f,n=b.mesh(lo,hi,c); D=np.stack([b.dist(p,v) for p in b.P],1)
    reg=[p[8].get('t',0) for p in b.P]; T=sorted(set(reg)); m=np.stack([D[:,[i for i,r in enumerate(reg) if r==t]].min(1) for t in T],1); k=m.argmin(1); col=np.array([cols[T[i]] for i in k]); parts.append((name,v,f,n,col)); print(name,len(v),len(f))
b=Beast(); b.bone('a',(0,0,0)); C=b.cone
C('a',(0,.165,-.085),.078,(0,.185,.05),.074,.04)
for s in(1,-1):
    C('a',(s*.045,.15,.07),.044,(s*.058,.048,.092),.047,.03); C('a',(s*.045,.15,-.10),.05,(s*.06,.048,-.115),.047,.03); C('a',(s*.044,.365,.075),.030,(s*.060,.435,.062),.019,.018)
C('a',(0,.2,.05),.066,(0,.275,.085),.072,.03); C('a',(0,.312,.085),.078,(0,.238,.215),.056,.03); C('a',(0,.22,-.135),.036,(0,.315,-.158),.025,.025); b.ell('a',(0,.238,.262),(.027,.022,.016),.002,t=1)
for s in(1,-1): b.ell('a',(s*.058,.318,.158),(.009,.011,.011),.001,t=1)
add('dog',b,(-.14,-.01,-.24),(.14,.48,.30),.0062,[H('#b9b8b0'),H('#121316')])
b=Beast(); b.bone('a',(0,0,0)); C=b.cone; E=b.ell
E('a',(0,.50,0),(.158,.138,.082),.02); 
for s in(1,-1):
    E('a',(s*.150,.565,.0),(.058,.066,.026),.015); E('a',(s*.152,.560,.022),(.034,.043,.010),.002,t=1); C('a',(s*.10,.355,.01),.055,(s*.185,.270,.03),.060,.02); C('a',(s*.072,.09,.0),.052,(s*.078,.03,.0),.050,.015); E('a',(s*.092,-.008,.028),(.062,.046,.074),.006,t=2)
    C('a',(s*.072,.20,.062),.024,(s*.062,.40,.056),.022,.006,t=3,sq=(1,1,.55))
E('a',(0,.28,0),(.125,.15,.058),.02); E('a',(0,.185,.006),(.160,.115,.074),.008,t=3); E('a',(0,.452,.068),(.074,.074,.036),.004,t=1); E('a',(0,.472,.103),(.043,.030,.012),.001,t=4)
C('a',(0,.612,-.005),.088,(.055,.690,-.005),.060,.02,t=3,sq=(1,1,.75)); C('a',(.055,.690,-.005),.056,(.150,.615,.005),.030,.02,t=3,sq=(1,1,.8)); C('a',(-.09,.612,.012),.026,(.10,.606,.012),.026,.004,t=1,sq=(1,1,2.6)); E('a',(.172,.585,.01),(.030,.030,.026),.004,t=1)
add('bear',b,(-.27,-.07,-.12),(.27,.78,.15),.0078,[H('#6d4526'),H('#f3f1ec'),H('#0f6a41'),H('#c8141e'),H('#4a3322')])
M=[];raw=b''; pad=lambda x:x+b'\0'*((4-len(x)%4)%4)
for name,v,f,n,c in parts:
    M.append(dict(name=name,v=len(v),n=int(f.size))); raw+=pad(np.c_[np.round(v/1.*32767),np.zeros(len(v))].astype('<i2').tobytes())+np.c_[np.round(n*127),np.zeros(len(v))].astype('i1').tobytes()+np.c_[np.round(c*255),np.full(len(v),255)].astype('u1').tobytes()+pad(f.astype('<u2').tobytes())
h=json.dumps(M).encode(); h+=b' '*((4-len(h)%4)%4); out=gzip.compress(struct.pack('<I',len(h))+h+raw,9); open('beasts/family.bin.gz','wb').write(out); print(len(out)//1024,'KB')
