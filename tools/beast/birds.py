# water birds: swan, cygnet, mallard drake and hen afloat (y = 0 is the water), and a goose and a crow on the wing. Facing +z, in metres. -> beasts/birds.bin.gz, read by city-birds.js
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from sdf import *
ss=lambda a,c,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1)); H=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
mix=lambda a,b,t:a*(1-np.asarray(t)[:,None])+b*np.asarray(t)[:,None]
def chain(b,P,k,t):
    for (p,r),(q,s) in zip(P,P[1:]): b.cone('a',p,r,q,s,k,t=t)
def curve(P,n=26):
    P=[np.array(p,float) for p in P]; out=[]; Q=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]
    for i in range(n+1):
        u=i/n*(len(P)-1); j=min(int(u),len(P)-2); f=u-j; a,b,c,d=Q[j:j+4]; out.append(.5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3))
    return out
def floater(S):
    b=Beast(); b.bone('a',(0,0,0)); s=S['s']
    for c,r in S['body']: b.ell('a',c,r,S['k'],t='body')
    N=curve([q[:3] for q in S['neck']]); R=np.interp(np.linspace(0,1,len(N)),np.linspace(0,1,len(S['neck'])),[q[3] for q in S['neck']]); chain(b,list(zip(N,R)),S['k']*.5,'neck')
    for c,r in S['head']: b.ell('a',c,r,S['k']*.35,t='head')
    for a,ra,c,rc,sq in S['bill']: b.cone('a',a,ra,c,rc,S['k']*.1,t='bill',sq=sq)
    for c,r,rot in S['wing']:
        for q in(1,-1): b.ell('a',np.array(c)*[q,1,1],r,S['k']*.25,rot=Ry(q*rot[0])@Rx(rot[1]),t='wing')
    for a,ra,c,rc,sq in S['tail']: b.cone('a',a,ra,c,rc,S['k']*.5,t='tail',sq=sq)
    return b
def Ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
SW=dict(s=1,k=.06,body=[((0,.11,.06),(.20,.17,.34)),((0,.13,-.20),(.185,.15,.30)),((0,.10,.30),(.13,.14,.16))],
 neck=[(0,.16,.36,.085),(0,.28,.47,.060),(0,.46,.47,.046),(0,.63,.37,.039),(0,.80,.36,.036),(0,.885,.43,.036)],head=[((0,.892,.470),(.045,.047,.070)),((0,.880,.515),(.035,.035,.046))],
 bill=[((0,.872,.538),.027,(0,.846,.640),.015,(1.05,.62,1)),((0,.895,.538),.015,(0,.889,.556),.011,(1,1,1))],wing=[((.135,.215,-.10),(.075,.125,.36),(.10,-.14)),((.10,.285,-.30),(.055,.065,.25),(.16,-.24)),((.145,.19,.06),(.06,.10,.20),(.02,-.05))],tail=[((0,.17,-.44),.06,(0,.235,-.63),.014,(1.5,.5,1))])
def scale(S,f,**o):
    def z(v): return tuple(z(q) for q in v) if isinstance(v,(tuple,list)) and isinstance(v[0],(tuple,list)) else v
    T=dict(S); T['k']=S['k']*f; m=lambda p:tuple(q*f for q in p)
    T['body']=[(m(c),m(r)) for c,r in S['body']]; T['neck']=[m(q) for q in S['neck']]; T['head']=[(m(c),m(r)) for c,r in S['head']]; T['bill']=[(m(a),ra*f,m(c),rc*f,q) for a,ra,c,rc,q in S['bill']]; T['wing']=[(m(c),m(r),q) for c,r,q in S['wing']]; T['tail']=[(m(a),ra*f,m(c),rc*f,q) for a,ra,c,rc,q in S['tail']]; T.update(o); return T
CY=scale(SW,.46,neck=[(0,.08,.15,.045),(0,.13,.195,.034),(0,.19,.195,.028),(0,.235,.185,.026)],head=[((0,.258,.200),(.031,.031,.037))],bill=[((0,.250,.228),.013,(0,.240,.268),.008,(1.1,.6,1))],wing=[((.056,.085,-.05),(.030,.045,.12),(.08,-.1))])
DU=dict(s=1,k=.03,body=[((0,.045,.02),(.090,.072,.15)),((0,.060,-.09),(.080,.060,.12)),((0,.045,.12),(.062,.060,.07))],neck=[(0,.075,.145,.040),(0,.125,.170,.030),(0,.165,.175,.028)],head=[((0,.188,.185),(.031,.033,.040))],
 bill=[((0,.180,.215),.016,(0,.170,.268),.013,(1.15,.45,1))],wing=[((.062,.085,-.04),(.032,.048,.15),(.10,-.10))],tail=[((0,.075,-.19),.026,(0,.105,-.255),.009,(1.5,.45,1))])
def noise(v,f,s=0): return (np.sin(v@[f,1.7*f,.9*f]+s)+np.sin(v@[-1.3*f,.8*f,1.9*f]+2+s)+np.sin(v@[.7*f,-1.5*f,1.2*f]+4+s))/3
def flier(o):
    b=Beast(); b.bone('a',(0,0,0)); f=o['f']; V=lambda *p:tuple(q*f for q in p)
    b.ell('a',V(0,0,-.02),V(.085,.085,.24),.05*f,t='body'); b.cone('a',V(0,.01,.16),.052*f,V(0,.03,.16+o['nk']),.026*f,.04*f,t='neck'); b.ell('a',V(0,.035,.20+o['nk']),V(.030,.031,.048),.02*f,t='head'); b.cone('a',V(0,.028,.235+o['nk']),.014*f,V(0,.022,.295+o['nk']),.006*f,.006*f,t='bill',sq=(1,.7,1)); b.cone('a',V(0,.0,-.22),.045*f,V(0,.0,-.40),.030*f,.04*f,t='tail',sq=(2.2,.3,1))
    L=[(.06,.05,.02,.14),(.28,.07,.05,.125),(.50,.06,.02,.105),(.72,.04,-.06,.075),(.90,.02,-.14,.03)]
    for q in(1,-1):
        for (x,y,z,r),(x1,y1,z1,r1) in zip(L,L[1:]): b.cone('a',V(q*x,y,z),r*f,V(q*x1,y1,z1),r1*f,.02*f,t='wing',sq=(1,.13,1))
    return b
def make(kind):
    if kind=='goose': return flier(dict(f=1.0,nk=.22)),.0125
    if kind=='crow': return flier(dict(f=.62,nk=.04)),.0085
    return floater(dict(swan=SW,cygnet=CY,drake=DU,hen=DU)[kind]),dict(swan=.0098,cygnet=.0052,drake=.0046,hen=.0046)[kind]
def paint(kind,b,v,n):
    D={}
    for p in b.P: t=p[8]['t']; D[t]=np.minimum(D.get(t,np.full(len(v),9.)),b.dist(p,v))
    K=list(D); near=np.stack([D[k] for k in K],1).argmin(1); is_=lambda *ts:np.isin(near,[K.index(t) for t in ts if t in K]).astype(float); x,y,z=v.T; ax=abs(x)
    soft=lambda t,w:ss(w,-w,D[t]-np.min([D[k] for k in K if k!=t],0))
    if kind in('swan','cygnet'):
        c=np.tile(H('#fbfaf6' if kind=='swan' else '#a89c8e'),(len(v),1)); f=np.sin(z*(90 if kind=='swan' else 200)+ax*60)*is_('wing','tail'); c=c*(1-.035*np.clip(f,0,1)[:,None]); c=mix(c,H('#d9dde0' if kind=='swan' else '#8c8074'),ss(.05,-.6,n[:,1])*.6); c=mix(c,H('#f3e9d2' if kind=='swan' else '#b8ac9c'),is_('neck')*ss(.6,.85,y)*.35)
        bl=is_('bill'); c=mix(c,H('#e8762a' if kind=='swan' else '#4a4444'),bl)
        if kind=='swan':
            e=np.maximum.reduce([1-ss(.006,.013,np.linalg.norm(v-np.array([q*.036,.902,.502]),axis=1)) for q in(1,-1)]); lore=np.maximum.reduce([1-ss(.012,.020,np.linalg.norm((v-np.array([q*.028,.886,.522]))*[1,1.5,.8],axis=1)) for q in(1,-1)]); c=mix(c,H('#17120f'),np.maximum.reduce([e,lore,bl*ss(.885,.893,y),bl*ss(.630,.640,z)]))
        else: c=mix(c,H('#0c0a08'),np.maximum.reduce([1-ss(.003,.006,np.linalg.norm(v-np.array([q*.027,.265,.212]),axis=1)) for q in(1,-1)]))
    elif kind in('drake','hen'):
        q=noise(v,70,1)*.5+.5*np.sin(z*260+ax*120)
        if kind=='drake':
            c=np.tile(H('#b9b7b2'),(len(v),1))*(1+.05*q[:,None]); c=mix(c,H('#6a5a4c'),is_('wing')*.75); c=mix(c,H('#4a2417'),ss(.085,.11,z)*(1-is_('wing'))); c=mix(c,H('#0f4a30'),np.maximum(is_('head'),is_('neck')*ss(.122,.130,y))); ring=is_('neck')*ss(.110,.114,y)*ss(.130,.126,y); c=mix(c,H('#f4f2ec'),ring); c=mix(c,H('#15161a'),ss(-.165,-.18,z)); c=mix(c,H('#f0eee8'),is_('tail')*ss(-.225,-.235,z)); c=mix(c,H('#e0b81e'),is_('bill'))
        else:
            c=np.tile(H('#8a6a48'),(len(v),1)); c=mix(c,H('#4a3420'),ss(.0,.8,q)*.7); c=mix(c,H('#a88a64'),np.maximum(is_('head'),is_('neck'))*.6); c=mix(c,H('#c07a2a'),is_('bill'))
        c=mix(c,H('#2a50a8'),is_('wing')*ss(.016,.008,abs(z+.11))*ss(.055,.07,ax)*ss(.105,.09,y)); c=mix(c,H('#0a0806'),np.maximum.reduce([1-ss(.0032,.006,np.linalg.norm(v-np.array([s*.0275,.196,.199]),axis=1)) for s in(1,-1)]))
    elif kind=='goose':
        c=np.tile(H('#7d6e5c'),(len(v),1)); c=mix(c,H('#4a4036'),is_('wing')*np.maximum(ss(.45,.8,ax),ss(.02,-.06,z)*.7)); c=mix(c,H('#d8cfc0'),ss(-.2,-.8,n[:,1])*is_('body')); c=mix(c,H('#14120f'),np.maximum(is_('head','bill'),is_('neck')*ss(.20,.24,z))); c=mix(c,H('#f0ece2'),is_('head')*ss(.018,.024,ax)*ss(.045,.035,y)); c=mix(c,H('#1c1916'),is_('tail')*ss(-.30,-.34,z))
    else: c=np.tile(H('#1b1b21'),(len(v),1))*(1+.15*noise(v,40))[:,None]
    return np.clip(c*(1+.02*noise(v,55,3))[:,None],0,1)
M=[];raw=b''; pad=lambda q:q+b'\0'*((4-len(q)%4)%4)
for kind in('swan','cygnet','drake','hen','goose','crow'):
    b,cs=make(kind); P=[]
    for p in b.P: P+= [p[2]-p[3].max(),p[2]+p[3].max()] if p[0]=='e' else [np.minimum(p[2],p[3])-max(p[4],p[5])*2.3,np.maximum(p[2],p[3])+max(p[4],p[5])*2.3]
    lo=np.min(P,0)-.02; hi=np.max(P,0)+.02
    if kind not in('goose','crow'): lo[1]=-.03
    for lod,q in(('',1.),('-l',2.6)):
        v,f,n=b.mesh(lo,hi,cs*q); c=paint(kind,b,v,n); M.append(dict(name=kind+lod,v=len(v),n=int(f.size))); raw+=pad(np.c_[np.round(v/2*32767),np.zeros(len(v))].astype('<i2').tobytes())+np.c_[np.round(n*127),np.zeros(len(v))].astype('i1').tobytes()+np.c_[np.round(c*255),np.zeros(len(v))].astype('u1').tobytes()+pad(f.astype('<u2' if len(v)<65536 else '<u4').tobytes())
h=json.dumps(M).encode(); h+=b' '*((4-len(h)%4)%4); out=gzip.compress(struct.pack('<I',len(h))+h+raw,9); open('beasts/birds.bin.gz','wb').write(out); print(len(out)//1024,'KB',[(m['name'],m['v']) for m in M])
