# small beasts: farm hens, rooster, chick, songbirds, budgie, squirrel (sitting, running), rabbit, guinea pig. Feet at y = 0, facing +z, in metres. -> beasts/small-farm|wood|pets.bin.gz, read by small-beasts.js
# the fourth number of a position: 0..1 belongs to the head, -1..0 to the legs
import sys,json,gzip,struct; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from sdf import *
ss=lambda a,c,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1)); H=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
mix=lambda a,b,t:a*(1-np.asarray(t)[:,None])+b*np.asarray(t)[:,None]
def Ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def Rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def Rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def curve(P,n):
    P=[np.array(p,float) for p in P]; out=[]; Q=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]
    for i in range(n+1):
        u=i/n*(len(P)-1); j=min(int(u),len(P)-2); f=u-j; a,b,c,d=Q[j:j+4]; out.append(.5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3))
    return out
def tube(b,P,k,t,n=10,sq=(1,1,1)):
    C=curve(P,n)
    for p,q in zip(C,C[1:]): b.cone('a',tuple(p[:3]),max(p[3],.0008),tuple(q[:3]),max(q[3],.0008),k,t=t,sq=sq)
two=lambda f:[f(q) for q in(1,-1)]
def bushy(b,P,k,n=14,puff=.85):
    # a squirrel's tail: the core made fat, and tufts of fur all round it, so its edge is soft and lumpy, not a smooth sausage
    P=[(x,y,z,r*puff) for x,y,z,r in P]; tube(b,P,k,'tail',n,(1.15,1,1))
    rs=np.random.RandomState(7); C=curve(P,n*2)
    for i,(p,q) in enumerate(zip(C,C[1:])):
        d=np.array(q[:3])-np.array(p[:3]); L=np.linalg.norm(d)+1e-9; d=d/L; u=np.cross(d,[1,0,0]); u=u/(np.linalg.norm(u)+1e-9); w=np.cross(d,u); r=max(p[3],.004)
        for j in range(7):
            a=j/7*2*np.pi+rs.rand()*.8; off=(np.cos(a)*u+np.sin(a)*w)*r*(.5+rs.rand()*.25)+d*r*rs.rand()*.4
            c=np.array(p[:3])+off; s=r*(.34+rs.rand()*.16)
            b.ell('a',tuple(c),(s,s,s*1.5),.004,t='tail')
def hen(cock=False):
    b=Beast(); b.bone('a',(0,0,0))
    b.ell('a',(0,.235,0),(.092,.095,.145),.04,t='body'); b.ell('a',(0,.235,.085),(.076,.086,.075),.04,t='body'); b.ell('a',(0,.285,-.125),(.062,.066,.085),.04,t='body'); b.ell('a',(0,.165,-.04),(.07,.05,.08),.04,t='fluff')
    u=.05 if cock else 0
    tube(b,[(0,.265,.10,.066),(0,.335+u*.4,.135,.048),(0,.405+u*.8,.142,.034),(0,.435+u,.148,.029)],.02,'neck')
    h=.450+u; b.ell('a',(0,h,.155),(.0265,.028,.036),.008,t='head'); b.cone('a',(0,h-.004,.182),.0115,(0,h-.012,.214),.0032,.004,t='bill',sq=(.8,1,1))
    C=[(.172,.010,.011),(.158,.020,.011),(.142,.026,.012),(.126,.022,.011),(.112,.012,.010)]
    for z,y,r in C: b.ell('a',(0,h+.026+y*(1.25 if cock else .55),z),(.0042,r*(1.75 if cock else 1.2),r*.72),.006,t='comb')
    two(lambda q:b.ell('a',(q*.011,h-.036-(.008 if cock else 0),.180),(.0045,.024 if cock else .014,.011),.004,t='comb')); two(lambda q:b.ell('a',(q*.0255,h-.012,.150),(.004,.010,.008),.004,t='lobe'))
    two(lambda q:b.ell('a',(q*.083,.252,-.018),(.026,.064,.115),.012,rot=Ry(q*.10)@Rx(-.16),t='wing')); two(lambda q:b.ell('a',(q*.066,.275,-.115),(.016,.036,.070),.012,rot=Ry(q*.22)@Rx(-.34),t='wing'))
    if cock:
        for i,(a,l) in enumerate([(0,1.),(.10,.92),(-.10,.92),(.2,.8),(-.2,.8),(.32,.66),(-.32,.66)]): x=a*.16; tube(b,[(x*.4,.30,-.17,.022),(x,.43*l+.02,-.235,.020),(x*1.7,.485*l,-.33*l-.02,.017),(x*2.2,.40*l,-.43*l-.01,.013),(x*2.4,.29*l+.02,-.47*l-.01,.005)],.008,'tail',12,(.34,1,1))
    else:
        for i in range(-3,4): e=abs(i); b.cone('a',(i*.008,.30,-.16),.026,(i*.020,.425-.012*e,-.275-.004*e),.018,.010,t='tail',sq=(.36,1,1))
    for q in(1,-1):
        b.cone('a',(q*.045,.185,.0),.042,(q*.047,.115,.012),.018,.02,t='fluff'); b.cone('a',(q*.047,.12,.012),.011,(q*.047,.014,-.004),.0075,.006,t='leg')
        for a in(-.5,0,.5): b.cone('a',(q*.047,.011,-.004),.0072,(q*.047+np.sin(a)*.056,.006,np.cos(a)*.056-.004),.0042,.004,t='leg')
        b.cone('a',(q*.047,.011,-.004),.007,(q*.047,.006,-.038),.004,.004,t='leg')
        if cock: b.cone('a',(q*.047,.045,-.006),.006,(q*.045,.055,-.026),.002,.004,t='leg')
    return b
def chick():
    b=Beast(); b.bone('a',(0,0,0)); b.ell('a',(0,.044,0),(.029,.028,.036),.02,t='body'); b.cone('a',(0,.052,-.028),.012,(0,.060,-.044),.005,.014,t='body'); b.ell('a',(0,.078,.022),(.021,.021,.022),.012,t='head'); b.cone('a',(0,.076,.040),.0052,(0,.073,.052),.0016,.002,t='bill')
    two(lambda q:b.ell('a',(q*.028,.046,-.004),(.007,.014,.022),.005,rot=Rx(-.2),t='wing'))
    for q in(1,-1):
        b.cone('a',(q*.011,.024,.004),.005,(q*.012,.005,.002),.0022,.004,t='leg')
        for a in(-.5,0,.5): b.cone('a',(q*.012,.0035,.002),.0022,(q*.012+np.sin(a)*.015,.002,np.cos(a)*.015),.0014,.0015,t='leg')
    return b
def song(crest=0,long=1.,fat=1.,hook=0):
    b=Beast(); b.bone('a',(0,0,0)); t=-.62; b.ell('a',(0,.056,.0),(.0235*fat,.0245*fat,.042),.014,rot=Rx(t),t='body'); b.ell('a',(0,.066,.016),(.0225*fat,.024*fat,.026),.014,t='body'); h=(0,.096,.027); b.ell('a',h,(.0185,.0185,.0205),.011,t='head')
    if hook: b.cone('a',(0,.097,.044),.0062,(0,.0905,.0515),.0030,.003,t='bill')
    else: b.cone('a',(0,.095,.043),.0046,(0,.093,.0605),.0012,.002,t='bill')
    if crest: b.cone('a',(0,.104,.018),.0130,(0,.1205,-.006),.0028,.009,t='head',sq=(.7,1,1))
    two(lambda q:b.ell('a',(q*.0225*fat,.058,-.010),(.0075,.0195,.041),.004,rot=Ry(q*.10)@Rx(t-.02),t='wing')); two(lambda q:b.cone('a',(q*.012,.040,-.034),.0085,(q*.004,.022,-.066),.0035,.004,t='wing',sq=(.5,1,1)))
    b.cone('a',(0,.036,-.032),.011,(0,.036-.034*long,-.032-.052*long),.0085,.007,t='tail',sq=(1.15,.36,1))
    for q in(1,-1):
        b.cone('a',(q*.010,.036,.006),.0052,(q*.0105,.020,.010),.0022,.004,t='leg'); b.cone('a',(q*.0105,.021,.010),.0017,(q*.011,.003,.006),.0016,.002,t='leg')
        for a in(-.35,0,.35): b.cone('a',(q*.011,.0025,.006),.0016,(q*.011+np.sin(a)*.014,.0018,.006+np.cos(a)*.014),.0011,.001,t='leg')
        b.cone('a',(q*.011,.0025,.006),.0016,(q*.011,.0018,-.005),.0011,.001,t='leg')
    return b
def sqhead(b,h,rx=0):
    R=Rx(rx); P=lambda x,y,z:tuple(np.array(h)+R@np.array([x,y,z])); b.ell('a',P(0,0,0),(.0225,.0225,.0285),.010,rot=R,t='head'); b.ell('a',P(0,-.006,.024),(.0125,.0115,.017),.009,rot=R,t='head'); b.ell('a',P(0,-.002,.0405),(.0035,.003,.003),.002,t='nose')
    two(lambda q:b.ell('a',P(q*.0155,.0265,-.008),(.0035,.0150,.0090),.005,rot=R@Rz(-q*.22),t='ear')); two(lambda q:b.ell('a',P(q*.012,-.006,.010),(.011,.011,.013),.006,rot=R,t='head'))
def squirrel(run=0):
    b=Beast(); b.bone('a',(0,0,0))
    if run:
        b.ell('a',(0,.072,-.050),(.034,.036,.052),.022,t='body'); b.ell('a',(0,.074,.030),(.027,.030,.052),.022,t='body'); b.cone('a',(0,.080,.062),.022,(0,.092,.088),.018,.012,t='body'); sqhead(b,(0,.101,.112),.15)
        bushy(b,[(0,.078,-.095,.014),(0,.088,-.130,.024),(0,.112,-.180,.029),(0,.118,-.235,.027),(0,.104,-.285,.016)],.012,12)
        for q in(1,-1):
            b.ell('a',(q*.026,.058,-.052),(.016,.030,.030),.012,t='body'); tube(b,[(q*.030,.044,-.060,.013),(q*.033,.026,-.084,.0075),(q*.033,.007,-.068,.0055),(q*.034,.005,-.034,.005)],.006,'leg',8); tube(b,[(q*.019,.058,.058,.012),(q*.021,.032,.070,.0072),(q*.021,.006,.084,.0048),(q*.021,.004,.100,.0044)],.006,'leg',8)
    else:
        b.ell('a',(0,.046,-.012),(.037,.042,.040),.02,t='body'); b.ell('a',(0,.086,.004),(.028,.042,.028),.022,rot=Rx(.18),t='body'); b.cone('a',(0,.112,.012),.020,(0,.130,.022),.017,.012,t='body'); sqhead(b,(0,.149,.034),.10)
        bushy(b,[(0,.018,-.045,.015),(0,.030,-.085,.025),(0,.085,-.098,.032),(0,.145,-.082,.033),(0,.188,-.088,.029),(0,.196,-.125,.020),(0,.172,-.140,.012)],.010,16)
        for q in(1,-1):
            b.ell('a',(q*.030,.036,.004),(.015,.031,.032),.010,rot=Rx(-.3),t='body'); b.cone('a',(q*.030,.008,-.010),.0078,(q*.033,.0055,.046),.0056,.005,t='leg',sq=(1,.8,1)); tube(b,[(q*.022,.105,.018,.010),(q*.027,.083,.034,.0066),(q*.016,.090,.053,.0048),(q*.007,.098,.056,.0042)],.005,'arm',8)
        b.ell('a',(0,.104,.060),(.0095,.0115,.0095),.001,t='nut'); b.ell('a',(0,.113,.060),(.0105,.0052,.0105),.001,t='cap')
    return b
def rabbit():
    b=Beast(); b.bone('a',(0,0,0)); b.ell('a',(0,.075,-.050),(.062,.070,.078),.03,t='body'); b.ell('a',(0,.072,.030),(.048,.054,.062),.03,t='body'); h=(0,.128,.085); b.cone('a',(0,.092,.055),.040,(0,.118,.075),.032,.02,t='body'); b.ell('a',h,(.034,.035,.044),.015,rot=Rx(.15),t='head'); b.ell('a',(0,.114,.121),(.020,.018,.021),.014,t='head'); b.ell('a',(0,.119,.1415),(.0048,.0034,.0034),.003,t='nose'); two(lambda q:b.ell('a',(q*.010,.110,.132),(.0115,.0095,.010),.006,t='head'))
    for q in(1,-1):
        tube(b,[(q*.014,.155,.066,.010),(q*.021,.190,.050,.0165),(q*.026,.226,.030,.0165),(q*.028,.250,.014,.007)],.006,'ear',9,(1,1,.40)); b.ell('a',(q*.046,.052,-.055),(.026,.048,.056),.016,t='body'); b.cone('a',(q*.048,.013,-.075),.0145,(q*.050,.0105,.010),.0105,.008,t='leg',sq=(1,.8,1)); tube(b,[(q*.024,.050,.055,.018),(q*.024,.025,.070,.0115),(q*.024,.009,.082,.0095),(q*.024,.0085,.100,.0085)],.008,'leg',8)
    b.ell('a',(0,.086,-.130),(.022,.023,.020),.006,t='scut'); return b
def cavy():
    b=Beast(); b.bone('a',(0,0,0)); b.ell('a',(0,.055,-.030),(.046,.046,.070),.03,t='body'); b.ell('a',(0,.058,.030),(.042,.043,.055),.03,t='body'); b.ell('a',(0,.066,.082),(.030,.031,.038),.02,t='head'); b.ell('a',(0,.056,.108),(.018,.017,.017),.012,t='head'); b.ell('a',(0,.060,.1245),(.004,.003,.003),.002,t='nose')
    for q in(1,-1):
        b.ell('a',(q*.029,.083,.066),(.0045,.014,.012),.004,rot=Rz(q*.9),t='ear')
        for z in(-.055,.045): b.cone('a',(q*.026,.022,z),.011,(q*.027,.006,z+.016),.0058,.008,t='leg')
    return b
def noise(v,f,s=0): return (np.sin(v@[f,1.7*f,.9*f]+s)+np.sin(v@[-1.3*f,.8*f,1.9*f]+2+s)+np.sin(v@[.7*f,-1.5*f,1.2*f]+4+s))/3
def feathers(v,sz,sl=.0):   # overlapping scales: 0 at the root, 1 at the dark rim
    a=np.arctan2(v[:,0],.0+np.abs(v[:,1]-sl)+1e-6); u=v[:,2]/sz+v[:,1]/sz*.35; w=v[:,1]*np.sign(v[:,0])/sz*1.1+v[:,0]/sz*.4; r=np.floor(u); fx=(w+(r%2)*.5)%1-.5; fu=u-r; d=np.sqrt((fx*1.5)**2+(1-fu)**2*.9); return np.clip(d,0,1)
def spots(v,P,r0,r1): return np.maximum.reduce([1-ss(r0,r1,np.linalg.norm(v-np.array(p),axis=1)) for p in P])
def paint(kind,b,v,n):
    D={}
    for p in b.P: t=p[8]['t']; D[t]=np.minimum(D.get(t,np.full(len(v),9.)),b.dist(p,v))
    K=list(D); near=np.stack([D[k] for k in K],1).argmin(1); is_=lambda *ts:np.isin(near,[K.index(t) for t in ts if t in K]).astype(float); x,y,z=v.T; ax=abs(x); N=len(v); T=lambda h:np.tile(H(h),(N,1)); w=np.zeros(N)
    both=lambda a,bb,c:[(q*a,bb,c) for q in(1,-1)]
    if kind[:3]=='hen' or kind=='rooster':
        S=dict(hen=('#a8541f','#6b2c10','#c8742c','#3a1c0e'),henw=('#f1ece0','#cfc6b4','#f7f3ea','#d8d0c0'),henb=('#4a3020','#1c1210','#8a5a2a','#15110f'),rooster=('#7a2c12','#3a1208','#d98a22','#0c2a24'))[kind]; u=.05 if kind=='rooster' else 0
        f=feathers(v,.026 if kind!='rooster' else .03,.23); c=mix(T(S[0]),H(S[1]),ss(.55,1.,f)*.85); c=c*(1+.14*noise(v,90))[:,None]; nk=is_('neck'); st=.5+.5*np.sin(np.arctan2(x,z-.10)*34+y*60); c=mix(c,mix(T(S[2]),H(S[1]),st*.45),nk*(1-.0*y)); c=mix(c,H(S[2]),is_('head')); c=mix(c,H(S[2])*.9,is_('fluff')*.35)
        wi=is_('wing'); c=mix(c,H(S[1]),wi*ss(-.06,-.13,z)*.7); c=mix(c,H('#2a5a8a') if kind=='rooster' else H(S[1]),wi*ss(.006,.0,abs(z+.06+.3*(y-.25))-.006)*.6); c=mix(c,H(S[3])*(1+.3*0),is_('tail')); c=c*(1-is_('tail')*.18*(.5+.5*np.sin(y*300+z*220)))[:,None]
        c=mix(c,H('#c21f1a'),np.maximum(is_('comb'),0)); h=.450+u; c=mix(c,H('#c23a2a'),is_('head')*ss(.146,.156,z)*ss(h+.02,h-.0,y)*.9); c=mix(c,H('#f3ead8') if kind!='rooster' else H('#c8321f'),is_('lobe')); c=mix(c,H('#d8a24a'),is_('bill')); c=mix(c,H('#d89a3c')*(1),is_('leg')); c=c*(1-is_('leg')*.2*(np.sin(y*700)>.4))[:,None]
        E=both(.0235,h+.004,.164); c=mix(c,H('#e08a1c'),spots(v,E,.0052,.0064)); c=mix(c,H('#0c0806'),spots(v,E,.0030,.0040)); w=np.clip((y-.31)/(.13+u),0,1)*np.maximum.reduce([is_('neck','head','bill','comb','lobe')]); w=np.where(is_('leg')>0,-np.clip((.125-y)/.10,0,1),w)
    elif kind=='chick':
        c=T('#f3cf52')*(1+.07*noise(v,260))[:,None]; c=mix(c,H('#f8e49a'),ss(.03,.0,y-.03)*.5); c=mix(c,H('#d9a53a'),is_('wing')*.5); c=mix(c,H('#e88a3a'),is_('bill','leg')); c=mix(c,H('#0c0806'),spots(v,both(.0178,.0815,.0335),.0024,.0036)); w=np.where(is_('head','bill')>0,np.clip((y-.055)/.02,0,1),0); w=np.where(is_('leg')>0,-np.clip((.024-y)/.02,0,1),w)
    elif kind in('robin','jay','chickadee','cardinal','budgie','budgieb'):
        hd=is_('head'); wi=is_('wing'); bd=is_('body'); tl=is_('tail'); front=ss(-.005,.012,(z+.0)*.8+(.062-y)*.55); bars=.5+.5*np.sin((z*.8+y*.62)*900)
        if kind=='robin': c=T('#5d5348'); c=mix(c,H('#c4531c'),bd*front); c=mix(c,H('#efe9df'),bd*ss(.044,.034,y)); c=mix(c,H('#26211e'),np.maximum(hd,0)); c=mix(c,H('#3c352e'),np.maximum(wi*ss(.3,.8,bars)*.7,tl)); c=mix(c,H('#d8a22c'),is_('bill')); ring=spots(v,both(.0158,.099,.0345),.0044,.0056); c=mix(c,H('#f4f0e8'),ring*.9)
        elif kind=='cardinal': c=T('#b81f1c'); c=mix(c,H('#7a1a18'),wi*.7+tl*.5); c=mix(c,H('#14100e'),hd*ss(.036,.042,z)*ss(.107,.099,y)); c=mix(c,H('#e8622a'),is_('bill')); c=mix(c,H('#8a1714'),wi*ss(.4,.9,bars)*.5)
        elif kind=='jay': c=T('#4f7fc4'); c=mix(c,H('#eef0f2'),bd*front); c=mix(c,H('#f2f3f4'),hd*ss(.097,.090,y)*ss(.02,.03,z)); c=mix(c,H('#2f62b4'),np.maximum(wi,tl)); st=ss(.45,.75,bars); c=mix(c,H('#14151c'),np.maximum(wi,tl)*st*.75); c=mix(c,H('#f4f6f8'),wi*ss(.004,.0015,abs(z+.018+.5*(y-.058)))); col=ss(.0035,.001,abs(np.linalg.norm(v-np.array([0,.099,.024]),axis=1)-.0215)); c=mix(c,H('#14151a'),col*ss(.0,.01,z)); c=mix(c,H('#20222a'),is_('bill'))
        elif kind=='chickadee': c=T('#85898a'); c=mix(c,H('#e8dcc6'),bd*front); c=mix(c,H('#f6f4ee'),hd); c=mix(c,H('#121214'),hd*np.maximum(ss(.0995,.1025,y),ss(.0885,.0855,y)*ss(.02,.03,z))); c=mix(c,H('#55595c'),np.maximum(wi*.8,tl)); c=mix(c,H('#dfe2e2'),wi*ss(.5,.9,bars)*.45); c=mix(c,H('#17171a'),is_('bill'))
        else:
            A,B=(('#5fb838','#f2dc3a') if kind=='budgie' else ('#4f9fdc','#f4f4ee')); c=T(A); c=mix(c,H(B),hd); st=ss(.35,.65,.5+.5*np.sin((z*1.1+y*.6)*760)); c=mix(c,mix(T(B),H('#1a1a1c'),st),np.maximum(wi,hd*ss(.030,.018,z))); c=mix(c,H('#2a4a8a'),tl); c=mix(c,H('#5a6ad0'),spots(v,both(.015,.087,.034),.003,.005)); c=mix(c,H('#d8b88a'),is_('bill'))
        c=mix(c,H('#4a3c34'),is_('leg')); c=mix(c,H('#0a0706'),spots(v,both(.0165,.0995,.0355),.0026,.0037)); c=mix(c,H('#ffffff'),spots(v,both(.0172,.1010,.0370),.0005,.0011)*.9); c=c*(1+.06*noise(v,330))[:,None]; w=np.where(is_('head','bill')>0,np.clip((y-.078)/.012,0,1),0)
    elif kind[:5]=='squir':
        run=kind[-1]=='r'; c=T('#8a5a34') if 0 else T('#7a6c5e'); c=mix(c,H('#8a5c34'),ss(-.2,.6,n[:,1])*.45); bel=(ss(-.15,-.65,n[:,1]) if run else is_('body')*ss(.25,.75,n[:,2])*ss(.026,.016,ax)); c=mix(c,H('#f0e8da'),bel*(1-is_('tail'))); c=mix(c,H('#9a6a3e'),is_('leg','arm')*.7); tl=is_('tail'); rr=D['tail']; C=.5+.35*noise(v,300,5)+.35*noise(v,520,1); c=mix(c,mix(T('#6a5a4a'),H('#d8ccb8'),ss(.35,.9,C)*.75),tl)
        hh=np.array([0,.101,.112]) if run else np.array([0,.149,.034]); E=[hh+np.array([q*.0195,.005,.0095]) for q in(1,-1)]; c=mix(c,H('#f2eadc'),spots(v,E,.0058,.0082)*.8); c=mix(c,H('#0b0807'),spots(v,E,.0040,.0052)); c=mix(c,H('#ffffff'),spots(v,[e+np.array([np.sign(e[0])*.0028,.0020,.0016]) for e in E],.0008,.0016)); c=mix(c,H('#f0e6d6'),is_('head')*ss(hh[1]-.008,hh[1]-.014,y)); c=mix(c,H('#2a1a16'),is_('nose')); c=mix(c,H('#a8703c'),is_('ear')*.5)
        c=mix(c,H('#8a5220'),is_('nut')); c=mix(c,H('#4a3018'),is_('cap')); c=c*(1+.11*noise(v,330)+.06*noise(v,620,2))[:,None]; w=np.where(is_('head','ear','nose')>0,np.clip((z-.085)/.02 if run else (y-.122)/.018,0,1),0); w=np.where(is_('leg')*(1 if run else 0)>0,-np.clip((.05-y)/.04,0,1),w)
    elif kind[:6]=='rabbit':
        A=dict(rabbit='#a08468',rabbitw='#f2eee6',rabbitg='#8c8c90')[kind]; c=T(A); c=mix(c,H('#f4efe6'),np.maximum(ss(-.1,-.7,n[:,1]),is_('scut'))*.85); c=mix(c,H(A)*.72,ss(.3,.9,n[:,1])*is_('body')*.35); c=mix(c,H('#f6f1ea'),is_('head')*ss(.112,.124,z)*ss(.118,.108,y)*.8); c=mix(c,H('#e0a89c'),is_('ear')*ss(.15,.6,n[:,2])*.8); E=both(.0305,.136,.098); c=mix(c,H('#f2e8da'),spots(v,E,.0078,.0105)*.6); c=mix(c,H('#120a08'),spots(v,E,.0058,.0072)); c=mix(c,H('#ffffff'),spots(v,both(.0345,.1395,.1015),.0012,.0022)); c=mix(c,H('#d88a86'),is_('nose')); c=c*(1+.08*noise(v,210)+.06*noise(v,420,2))[:,None]; w=np.where(is_('head','nose','ear')>0,np.clip((z-.04)/.04+np.clip((y-.14)/.02,0,1),0,1),0)
    else:
        p=noise(v,34,1.2); c=T('#f2ece0'); c=mix(c,H('#b8672c'),ss(.06,.14,p)); c=mix(c,H('#2a211d'),ss(-.14,-.24,p)); c=mix(c,H('#f4eee4'),is_('head')*ss(.011,.006,ax)); c=mix(c,H('#8a5a4a'),is_('ear')); c=mix(c,H('#d89a90'),is_('nose','leg')); E=both(.0268,.074,.090); c=mix(c,H('#0c0807'),spots(v,E,.0046,.0060)); c=mix(c,H('#ffffff'),spots(v,both(.0302,.0768,.0925),.0009,.0018)); c=c*(1+.09*noise(v,260)+.06*noise(v,520,2))[:,None]; w=np.where(is_('head','nose','ear')>0,np.clip((z-.05)/.03,0,1),0)
    return np.clip(c,0,1),w
KIND=dict(hen=(hen,.0055),henw=(hen,.0055),henb=(hen,.0055),rooster=(lambda:hen(True),.0058),chick=(chick,.0021),robin=(song,.0018),jay=(lambda:song(1,1.5),.0018),chickadee=(lambda:song(0,1.,1.08),.0018),cardinal=(lambda:song(1,1.3),.0018),budgie=(lambda:song(0,1.7,.95,1),.0018),budgieb=(lambda:song(0,1.7,.95,1),.0018),squirrel=(squirrel,.0030),squirrelr=(lambda:squirrel(1),.0030),rabbit=(rabbit,.0040),rabbitw=(rabbit,.0040),rabbitg=(rabbit,.0040),cavy=(cavy,.0034))
FILES=dict(farm=['hen','henw','henb','rooster','chick'],wood=['robin','jay','chickadee','cardinal','squirrel','squirrelr'],pets=['budgie','budgieb','rabbit','rabbitw','rabbitg','cavy'])
pad=lambda q:q+b'\0'*((4-len(q)%4)%4); geo={}
for file,names in FILES.items():
  if len(sys.argv)>1 and file not in sys.argv[1:]: continue
  M=[];raw=b''
  for kind in names:
    mk,cs=KIND[kind]
    b=mk(); P=[]
    for p in b.P: P+= [p[2]-p[3].max(),p[2]+p[3].max()] if p[0]=='e' else [np.minimum(p[2],p[3])-max(p[4],p[5])*1.5,np.maximum(p[2],p[3])+max(p[4],p[5])*1.5]
    lo=np.min(P,0)-.01; hi=np.max(P,0)+.01; key=mk.__code__.co_name+str(cs)+(kind if kind in('rooster','jay','chickadee','cardinal','squirrelr') else 'b' if kind[:3]=='bud' else '')
    for lod,q in(('',1.),('-l',1.6)):
        if key+lod not in geo: geo[key+lod]=b.mesh(lo,hi,cs*q)
        v,f,n=geo[key+lod]; c,w=paint(kind,b,v,n); M.append(dict(name=kind+lod,v=len(v),n=int(f.size),piv=[float(q) for q in ([0,.30,.11] if kind[:3]=='hen' or kind=='rooster' else [0,.058,.012] if kind=='chick' else [0,.084,.018] if kind in('robin','jay','chickadee','cardinal','budgie','budgieb') else [0,.122,.018] if kind=='squirrel' else [0,.085,.075] if kind=='squirrelr' else [0,.10,.06] if kind[:3]=='rab' else [0,.06,.06])]))
        raw+=pad(np.c_[np.round(v/2*32767),np.round(w*32767)].astype('<i2').tobytes())+np.c_[np.round(n*127),np.zeros(len(v))].astype('i1').tobytes()+np.c_[np.round(c*85)*3,np.full(len(v),255)].astype('u1').tobytes()+pad(f.astype('<u2' if len(v)<65536 else '<u4').tobytes())
  h=json.dumps(M).encode(); h+=b' '*((4-len(h)%4)%4); out=gzip.compress(struct.pack('<I',len(h))+h+raw,9); open('beasts/small-'+file+'.bin.gz','wb').write(out); print(len(out)//1024,'KB',[(m['name'],m['v']) for m in M])
