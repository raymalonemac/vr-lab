# the farm and the woods: cow, horse, sheep, deer, stag, moose, fox, rabbit. Each standing, facing +z, in metres; the legs and the neck are moved by city-herd.js
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from sdf import *
ss=lambda a,c,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1)); H=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
mix=lambda a,b,t:a*(1-np.asarray(t)[:,None])+b*np.asarray(t)[:,None]
noise=lambda v,f,s=0:(np.sin(v@[f,1.7*f,.9*f]+s)+np.sin(v@[-1.3*f,.8*f,1.9*f]+2+s)+np.sin(v@[.7*f,-1.5*f,1.2*f]+4+s))/3
def quad(S):
    b=Beast(); b.bone('a',(0,0,0)); E=b.ell; C=b.cone; k=S['k']
    for c,r in S['body']: E('a',c,r,k,t='body')
    n0,r0,n1,r1=S['neck']; C('a',n0,r0,n1,r1,k,t='neck')
    if 'throat' in S: C('a',*S['throat'],k,t='neck')
    for p in S['head']: (C if len(p)==4 else E)('a',*p,S.get('hk',k*.35),t='head')
    for p in S.get('skull',[]): (C('a',*p[1:],S['hk'],t='head') if p[0]=='c' else E('a',p[1],p[2],S['hk'],rot=p[3],t='head'))
    for s in(1,-1):
        for p in S['ears']:
            a,ra,c,rc=p; m=np.array([s,1,1]); C('a',np.array(a)*m,ra,np.array(c)*m,rc,k*.12,t='ear',sq=S.get('esq',(1,1,.5)))
        for p in S.get('horn',[]):
            a,ra,c,rc=p; m=np.array([s,1,1]); C('a',np.array(a)*m,ra,np.array(c)*m,rc,.008,t='horn')
        for p in S.get('palm',[]): E('a',np.array(p[0])*[s,1,1],p[1],.02,rot=Rz(s*p[2]),t='horn')
        for q,t in(('fl','fl'),('hl','hl')):
            P=S[q]
            for i in range(len(P)-1): (x,y,z,r),(x1,y1,z1,r1)=P[i],P[i+1]; C('a',(s*x,y,z),r,(s*x1,y1,z1),r1,k*(.8 if i==0 else .25),t='leg')
            x,y,z,r=P[-1]; h=S['foot'][1]; C('a',(s*x,h*1.35,z+S['foot'][3]*.2),r*.98,(s*x,h*.15,z+S['foot'][3]),S['foot'][0]*.90,.010,t='hoof')
    for p in S.get('tail',[]): C('a',*p,k*.25,t='tail')
    for p in S.get('extra',[]): E('a',p[0],p[1],p[2],t=p[3])
    return b
# a head is built along its own axis: u from the poll towards the nose, w towards the forehead, x to the side
def skull(S,P,pitch,parts,eye,nose,mouth):
    a=np.array([0,-np.sin(pitch),np.cos(pitch)]); n=np.array([0,np.cos(pitch),np.sin(pitch)]); P=np.array(P,float); M=np.stack([[1,0,0],n,a],1); at=lambda x,u,w:P+np.array([x,0,0])+a*u+n*w; L=[]
    for p in parts:
        if p[0]=='e':
            _,x,u,w,r=p
            for s in((1,-1) if x else(1,)): L.append(('e',at(s*x,u,w),np.array(r),M))
        else:
            _,u0,w0,r0,u1,w1,r1=p; L.append(('c',at(0,u0,w0),r0,at(0,u1,w1),r1))
    S['skull']=L; S['head']=[]; S['muz']=at(0,*nose[1:3]); S['eye']=(*at(eye[0],eye[1],eye[2]),eye[3]); S['nose']=(*at(*nose[:3]),nose[3]); S['mouth']=(*at(0,*mouth[:2]),mouth[2]); S['pitch']=pitch
def Rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]]).T
SP={}
SP['cow']=dict(k=.12,body=[((0,1.0,.42),(.27,.37,.42)),((0,.97,-.05),(.34,.37,.55)),((0,1.04,-.55),(.28,.33,.36)),((0,1.28,-.1),(.10,.10,.62))],neck=((0,1.08,.62),.22,(0,1.22,1.0),.145),throat=((0,.92,.68),.12,(0,1.05,1.02),.08),
 head=[((0,1.27,1.05),.125,(0,1.12,1.30),.095),((0,1.12,1.28),.092,(0,1.02,1.44),.082),((0,1.01,1.47),(.088,.066,.055))],ears=[((.11,1.30,1.02),.030,(.27,1.27,.99),.034)],esq=(1,.8,.5),horn=[((.085,1.37,1.02),.026,(.14,1.46,1.05),.010)],
 fl=[(.17,.85,.50,.15),(.16,.62,.50,.085),(.155,.36,.50,.060),(.155,.08,.50,.052)],hl=[(.17,.95,-.62,.20),(.17,.66,-.58,.115),(.16,.42,-.74,.060),(.155,.08,-.70,.050)],foot=(.066,.055,.078,.02),tail=[((0,1.30,-.88),.035,(0,.95,-.97),.022),((0,.95,-.97),.02,(0,.60,-.96),.045)],extra=[((0,.62,-.42),(.15,.12,.17),.04,'udder')])
SP['horse']=dict(k=.12,body=[((0,1.17,.40),(.24,.33,.38)),((0,1.16,-.05),(.27,.31,.50)),((0,1.23,-.52),(.265,.30,.34)),((0,1.43,.28),(.08,.10,.28))],neck=((0,1.26,.56),.20,(0,1.76,1.0),.105),throat=((0,1.10,.66),.15,(0,1.60,1.02),.075),
 head=[((0,1.80,1.02),.108,(0,1.62,1.24),.088),((0,1.64,1.22),.080,(0,1.42,1.46),.056),((0,1.40,1.475),(.056,.058,.050)),((0,1.66,1.10),(.062,.10,.085))],ears=[((.048,1.88,.99),.026,(.062,2.02,1.0),.008)],esq=(1,1,.6),
 fl=[(.14,1.05,.50,.14),(.14,.76,.48,.082),(.135,.46,.49,.052),(.135,.13,.49,.040),(.135,.08,.51,.046)],hl=[(.14,1.15,-.60,.20),(.15,.82,-.54,.12),(.14,.54,-.74,.058),(.135,.14,-.68,.043),(.135,.08,-.66,.048)],foot=(.062,.058,.074,.02),tail=[((0,1.42,-.80),.036,(0,1.24,-.97),.055),((0,1.24,-.97),.055,(0,.90,-1.00),.062),((0,.90,-1.00),.062,(0,.55,-.97),.022)],extra=[((.010*np.sin(i*1.9),1.965-.052*i,.930-.052*i),(.020+.004*(i%2),.085,.058),.022,'mane') for i in range(10)]+[((.012,1.925,1.01),(.024,.050,.060),.012,'mane'),((.0,1.965,.965),(.026,.035,.045),.015,'mane')])
SP['sheep']=dict(k=.07,body=[((0,.60,.22),(.25,.25,.26)),((0,.60,-.08),(.28,.27,.34)),((0,.61,-.32),(.25,.25,.22))],neck=((0,.70,.34),.15,(0,.82,.48),.10),head=[((0,.86,.50),.078,(0,.74,.66),.048),((0,.735,.665),(.046,.040,.036))],ears=[((.07,.88,.48),.020,(.16,.85,.47),.016)],esq=(1,.7,.5),
 fl=[(.11,.42,.26,.06),(.11,.25,.26,.032),(.11,.05,.26,.026)],hl=[(.11,.45,-.30,.07),(.11,.27,-.34,.036),(.11,.05,-.32,.027)],foot=(.032,.028,.038,.01),tail=[((0,.68,-.50),.05,(0,.52,-.56),.04)],extra=[((0,.92,.43),(.075,.055,.07),.03,'body')])
def deer(st):
    d=dict(k=.07,body=[((0,.82,.28),(.145,.205,.25)),((0,.80,-.02),(.155,.185,.33)),((0,.85,-.33),(.145,.185,.22))],neck=((0,.90,.36),.115,(0,1.24,.60),.062),throat=((0,.82,.42),.08,(0,1.12,.58),.045),head=[((0,1.28,.62),.066,(0,1.20,.74),.050),((0,1.20,.73),.046,(0,1.115,.88),.028),((0,1.11,.888),(.027,.024,.022))],ears=[((.045,1.33,.60),.022,(.135,1.42,.57),.020)],esq=(1,1,.45),
     fl=[(.085,.72,.33,.075),(.085,.50,.32,.038),(.08,.28,.33,.023),(.08,.05,.33,.020)],hl=[(.085,.80,-.36,.115),(.09,.55,-.33,.058),(.08,.36,-.47,.026),(.08,.05,-.43,.021)],foot=(.025,.028,.034,.01),tail=[((0,.96,-.53),.035,(0,.82,-.60),.032)])
    if st:
        B=[((.032,1.34,.60),.017,(.11,1.46,.54),.015),((.11,1.46,.54),.015,(.25,1.60,.55),.014),((.25,1.60,.55),.014,(.30,1.74,.68),.010),((.055,1.385,.58),.013,(.07,1.47,.68),.009),((.17,1.52,.54),.013,(.16,1.68,.60),.009),((.25,1.60,.55),.013,(.24,1.77,.58),.009)]; d['horn']=B
    return d
SP['deer']=deer(0); SP['stag']=deer(1)
SP['moose']=dict(k=.14,body=[((0,1.50,.42),(.27,.42,.42)),((0,1.46,-.08),(.30,.36,.55)),((0,1.46,-.58),(.26,.33,.34)),((0,1.82,.36),(.12,.17,.34))],neck=((0,1.58,.66),.23,(0,1.72,1.04),.15),throat=((0,1.40,.74),.13,(0,1.50,1.08),.07),head=[((0,1.78,1.08),.130,(0,1.56,1.42),.100),((0,1.56,1.40),.098,(0,1.34,1.66),.092),((0,1.30,1.69),(.088,.082,.080)),((0,1.30,1.16),(.035,.13,.05))],ears=[((.11,1.87,1.02),.034,(.26,1.94,.96),.026)],esq=(1,1,.5),horn=[((.09,1.88,1.08),.032,(.52,2.05,1.04),.034),((.62,2.12,1.14),.020,(.72,2.36,1.22),.011),((.50,2.14,1.16),.020,(.52,2.40,1.26),.011),((.40,2.08,1.18),.020,(.36,2.26,1.36),.011),((.70,2.10,1.04),.020,(.90,2.30,1.04),.011)],palm=[((.55,2.07,1.04),(.23,.032,.17),.28)],
 fl=[(.17,1.30,.50,.15),(.16,.92,.50,.082),(.155,.52,.51,.050),(.155,.08,.50,.044)],hl=[(.17,1.36,-.62,.19),(.17,.96,-.56,.10),(.155,.62,-.76,.050),(.155,.08,-.70,.044)],foot=(.055,.055,.078,.02),tail=[((0,1.62,-.88),.045,(0,1.46,-.95),.035)])
SP['fox']=dict(k=.035,body=[((0,.34,.13),(.072,.088,.13)),((0,.335,-.03),(.070,.078,.17)),((0,.345,-.18),(.072,.085,.11))],neck=((0,.38,.19),.058,(0,.46,.29),.045),throat=((0,.33,.22),.045,(0,.43,.30),.036),head=[((0,.485,.31),.050,(0,.465,.36),.036),((0,.462,.35),.028,(0,.437,.445),.011),((0,.437,.452),(.010,.009,.009))],ears=[((.032,.52,.295),.024,(.044,.60,.29),.005)],esq=(1,1,.45),
 fl=[(.042,.30,.16,.034),(.042,.18,.155,.018),(.042,.04,.16,.014)],hl=[(.044,.32,-.20,.05),(.046,.20,-.17,.027),(.042,.12,-.235,.014),(.042,.035,-.215,.013)],foot=(.018,.015,.026,.008),tail=[((0,.36,-.29),.025,(0,.28,-.45),.055),((0,.28,-.45),.055,(0,.24,-.62),.038),((0,.24,-.62),.036,(0,.24,-.70),.012)])
SP['rabbit']=dict(k=.025,body=[((0,.105,.02),(.055,.062,.085)),((0,.115,-.07),(.068,.080,.085))],neck=((0,.14,.06),.042,(0,.175,.10),.036),head=[((0,.195,.11),.038,(0,.180,.145),.027),((0,.175,.160),(.018,.016,.014))],ears=[((.015,.225,.095),.013,(.026,.325,.065),.010)],esq=(1,1,.4),
 fl=[(.030,.09,.07,.022),(.028,.05,.085,.013),(.028,.02,.095,.011)],hl=[(.050,.085,-.07,.045),(.054,.04,-.03,.022),(.052,.02,-.005,.013)],foot=(.013,.011,.028,.012),tail=[((0,.12,-.155),.024,(0,.13,-.165),.020)])
skull(SP['horse'],(0,1.90,.97),.80,[('e',0,.06,-.055,(.088,.092,.10)),('e',0,.17,-.030,(.086,.062,.13)),('e',.046,.195,-.125,(.036,.098,.112)),('c',.16,-.018,.052,.50,-.040,.036),('e',0,.36,-.080,(.050,.058,.17)),('c',.22,-.185,.034,.49,-.130,.024),('e',0,.53,-.072,(.048,.056,.060)),('e',0,.585,-.080,(.038,.040,.034)),('e',0,.545,-.128,(.030,.024,.036)),('e',.030,.565,-.045,(.020,.026,.026)),('e',.072,.175,-.035,(.022,.028,.036)),('e',.052,.30,-.075,(.012,.012,.085))],(.088,.180,-.040,.0215),(.034,.590,-.052,.0125),(.555,-.104,.036))
SP['horse']['hk']=.024; SP['horse']['neck']=((0,1.26,.56),.20,(0,1.81,.965),.084); SP['horse']['throat']=((0,1.10,.64),.145,(0,1.68,.965),.050); SP['horse']['ears']=[((.045,1.915,.955),.024,(.058,2.00,.965),.020),((.058,2.00,.965),.020,(.054,2.075,.985),.005)]
skull(SP['cow'],(0,1.37,1.00),.66,[('e',0,.03,-.030,(.072,.050,.055)),('e',0,.10,-.080,(.108,.092,.11)),('e',0,.17,-.040,(.104,.052,.15)),('e',.062,.20,-.145,(.036,.078,.105)),('c',.20,-.040,.060,.42,-.065,.050),('e',0,.33,-.100,(.074,.062,.14)),('c',.20,-.205,.040,.42,-.165,.036),('e',0,.455,-.095,(.082,.060,.054)),('e',0,.430,-.158,(.056,.026,.046)),('e',.044,.490,-.068,(.024,.022,.020)),('e',.094,.165,-.052,(.024,.030,.036))],(.110,.170,-.056,.0235),(.044,.512,-.072,.0150),(.470,-.134,.060))
SP['cow']['hk']=.026; SP['cow']['neck']=((0,1.08,.60),.215,(0,1.295,1.03),.108); SP['cow']['throat']=((0,.90,.66),.10,(0,1.12,1.00),.050); SP['cow']['ears']=[((.095,1.335,.985),.024,(.19,1.325,.955),.040),((.19,1.325,.955),.040,(.285,1.285,.945),.014)]; SP['cow']['horn']=[((.072,1.385,.985),.025,(.135,1.425,.985),.018),((.135,1.425,.985),.018,(.150,1.500,1.005),.007)]
skull(SP['sheep'],(0,.935,.455),.72,[('e',0,.045,-.035,(.054,.052,.065)),('e',.028,.095,-.066,(.022,.042,.055)),('c',.075,-.018,.034,.195,-.030,.026),('e',0,.155,-.048,(.033,.034,.080)),('e',0,.222,-.050,(.027,.029,.028)),('e',0,.208,-.076,(.019,.014,.024)),('c',.09,-.095,.018,.20,-.074,.013),('e',.044,.082,-.022,(.012,.015,.018))],(.051,.084,-.024,.0118),(.014,.245,-.044,.0058),(.226,-.066,.021))
SP['sheep']['hk']=.014; SP['sheep']['neck']=((0,.70,.34),.15,(0,.84,.45),.09); SP['sheep']['ears']=[((.052,.905,.465),.013,(.105,.895,.45),.020),((.105,.895,.45),.020,(.155,.868,.445),.007)]; SP['sheep']['extra']=[((0,.905,.420),(.048,.034,.050),.03,'body')]
for q in('deer','stag'):
    skull(SP[q],(0,1.350,.560),.58,[('e',0,.040,-.038,(.047,.046,.060)),('e',0,.092,-.024,(.041,.030,.068)),('e',.022,.092,-.070,(.018,.034,.050)),('c',.095,-.026,.028,.255,-.046,.016),('e',0,.185,-.052,(.023,.025,.078)),('e',0,.272,-.055,(.019,.019,.021)),('c',.10,-.094,.015,.25,-.072,.010),('e',.040,.084,-.030,(.011,.014,.018))],(.0455,.084,-.032,.0120),(.0095,.290,-.050,.0046),(.272,-.068,.014))
    SP[q]['hk']=.011; SP[q]['neck']=((0,.90,.36),.115,(0,1.285,.555),.055); SP[q]['throat']=((0,.82,.42),.08,(0,1.18,.555),.040); SP[q]['ears']=[((.026,1.335,.555),.024,(.088,1.408,.537),.027),((.090,1.415,.535),.026,(.145,1.470,.530),.006)]
skull(SP['moose'],(0,1.90,1.00),.62,[('e',0,.10,-.085,(.104,.098,.13)),('e',.056,.22,-.165,(.042,.090,.12)),('c',.16,-.045,.070,.56,-.060,.072),('e',0,.42,-.110,(.074,.078,.20)),('e',0,.64,-.100,(.078,.086,.095)),('e',0,.705,-.150,(.066,.062,.055)),('c',.24,-.225,.044,.56,-.205,.036),('e',.092,.195,-.050,(.022,.028,.036))],(.100,.195,-.055,.0200),(.046,.712,-.110,.0180),(.64,-.188,.052))
SP['moose']['hk']=.030; SP['moose']['neck']=((0,1.58,.66),.23,(0,1.78,1.0),.13)
# THE HEADS OF THE COW AND THE HORSE are not balls put together: they are cut from their outline. Along the head (u: from the poll to the nose,
# metres) come the line of the forehead, the line of the jaw and the width; the section is a soft-cornered oval, narrower at the jaw than at the
# eyes. On that, the relief: brow, cheek plate, cheek bone, nostrils hollowed out, the slit of the mouth.
from scipy.interpolate import PchipInterpolator as PC
class Head:
    def __init__(h,P,pitch,top,bot,wid,jaw,p,bumps,mouth,eye,k,su=1,sb=1):   # su: the whole head that much shorter; sb: its lower half that much deeper, more and more toward the nose
        L=top[-1][0]; top=[(u*su,w) for u,w in top]; bot=[(u*su,w*(1+(sb-1)*min(1,u/L*1.4))) for u,w in bot]; wid=[(u*su,w) for u,w in wid]; jaw=[(u*su,w) for u,w in jaw]; mouth=[(u*su,w*(1+(sb-1)*.8)) for u,w in mouth]; bumps=[(u*su,w*(sb if t=='chin' else 1),x,a,r,t) for u,w,x,a,r,t in bumps]; eye=(eye[0]*su,*eye[1:])
        h.a=np.array([0,-np.sin(pitch),np.cos(pitch)]); h.n=np.array([0,np.cos(pitch),np.sin(pitch)]); h.P=np.array(P,float); h.U=top[-1][0]; f=lambda t:PC(*np.array(t,float).T); h.top,h.bot,h.wid,h.jaw=f(top),f(bot),f(wid),f(jaw); h.p=p; h.k=k; h.mouth=f(mouth); h.m0,h.m1=mouth[0][0],mouth[-1][0]; h.B=[]; h.pitch=pitch
        h.B=[(h.on(u,w,x),amp,np.array(r),t) for u,w,x,amp,r,t in bumps]; h.eye=eye; h.E=h.on(eye[0],eye[1],None)
    def loc(h,X): q=X-h.P; return q[:,0],q@h.a,q@h.n
    def half(h,u,w):
        uc=np.clip(u,0,h.U); t,b=h.top(uc),h.bot(uc); c,H=(t+b)/2,np.maximum((t-b)/2,.004); s=(w-c)/H; g=1-(1-h.jaw(uc))*(lambda q:q*q*(3-2*q))(np.clip((.25-s)/1.1,0,1)); return np.maximum(h.wid(uc)*g,.004),s,H
    def on(h,u,w,x=None):   # the place on the skin: at the side for a given u, w; or at the front for a given x, w
        if x is None: W,s,_=h.half(np.array([u]),np.array([w])); X=W[0]*max(0,1-min(1,abs(s[0]))**h.p)**(1/h.p); return np.array([X,u,w])
        us=np.linspace(h.U*.6,h.U+.03,400); d=h.base(np.full(400,x),us,np.full(400,w)); i=np.argmax(d>0); return np.array([x,us[i],w])
    def base(h,x,u,w):
        W,s,H=h.half(u,w); r=((np.abs(x)/W)**h.p+np.abs(s)**h.p+1e-12)**(1/h.p); f=(r-1)*np.minimum(W,H)*.92; e=np.maximum(u-h.U,0)+np.maximum(-u,0); return np.where(e>0,np.hypot(np.maximum(f,0),e)+np.minimum(f,0)*0,f)
    def slit(h,u,w): return np.abs(w-h.mouth(np.clip(u,h.m0,h.m1)))+np.maximum(h.m0-u,0)*1.5
    def __call__(h,X):
        x,u,w=h.loc(X); ax=np.abs(x); d=h.base(x,u,w)
        for c,amp,r,t in h.B: d=d-amp*np.exp(-(((ax-c[0])/r[0])**2+((u-c[1])/r[1])**2+((w-c[2])/r[2])**2))
        return d+.0035*np.exp(-(h.slit(u,w)/.011)**2)
    def w(h,q): return h.P+np.array([q[0],0,0])+h.a*q[1]+h.n*q[2]
class Beast2(Beast):
    def dist(s,p,X): return p[2](X) if p[0]=='f' else Beast.dist(s,p,X)
    def mesh2(s,ax):   # a lattice as fine as each part deserves: close-set where the face is
        g=np.stack(np.meshgrid(ax[0],ax[1],indexing='ij'),-1).reshape(-1,2); V=np.empty([len(a) for a in ax],np.float32)
        for k,z in enumerate(ax[2]): V[:,:,k]=s.field(np.c_[g,np.full(len(g),z)]).reshape(len(ax[0]),len(ax[1]))
        v,f,_,_=marching_cubes(V,0.); c=np.stack([np.interp(v[:,i],np.arange(len(ax[i])),np.gradient(ax[i])) for i in range(3)],1).min(1); v=np.stack([np.interp(v[:,i],np.arange(len(ax[i])),ax[i]) for i in range(3)],1)
        for _ in range(3): G=s.grad(v,5e-4); st=G*(s.field(v)/np.maximum((G*G).sum(1),.3))[:,None]; L=np.linalg.norm(st,axis=1,keepdims=True); v=v-st*np.minimum(1,.5*c[:,None]/np.maximum(L,1e-9))
        G=s.grad(v,5e-4); return v,f,G/np.linalg.norm(G,axis=1,keepdims=True)
def axis(lo,hi,marks):   # marks: (from, step), the steps easing from one to the next
    a=[lo]
    while a[-1]<hi: a.append(a[-1]+np.interp(a[-1],[m[0] for m in marks],[m[1] for m in marks]))
    return np.array(a)
import copy
SP['unicorn']=copy.deepcopy(SP['horse'])   # Milane's unicorn: the horse, white, with a horn and a rainbow mane
HEAD={}
HEAD['cow']=Head((0,1.405,1.055),.74,
 top=[(0,-.012),(.05,.004),(.12,.002),(.19,-.010),(.27,-.018),(.34,-.018),(.40,-.020),(.440,-.034),(.466,-.068),(.476,-.098)],
 bot=[(0,-.17),(.06,-.238),(.12,-.276),(.18,-.272),(.24,-.240),(.31,-.212),(.37,-.200),(.415,-.196),(.452,-.172),(.476,-.122)],
 wid=[(0,.070),(.05,.098),(.10,.112),(.155,.116),(.21,.101),(.28,.086),(.34,.082),(.395,.090),(.438,.087),(.466,.060),(.476,.032)],
 jaw=[(0,.85),(.12,.80),(.21,.70),(.30,.66),(.39,.78),(.476,.85)],p=2.5,k=.022,
 bumps=[(.150,-.052,None,.015,(.05,.048,.034),'brow'),(.150,-.150,None,.008,(.05,.070,.055),'cheek'),(.250,-.085,None,.005,(.05,.055,.018),'bone'),(.225,-.128,None,-.005,(.05,.045,.022),'dip'),(0,-.078,.050,.008,(.030,.030,.028),'wing'),(0,-.082,.050,-.024,(.0150,.022,.0105),'nos'),(0,-.064,.060,-.011,(.009,.022,.009),'nos'),(.415,-.180,None,.005,(.06,.025,.016),'chin')],
 mouth=[(.320,-.166),(.36,-.160),(.42,-.150),(.476,-.134)],eye=(.150,-.050,.0235),su=.87,sb=1.14)
HEAD['horse']=Head((0,1.905,.985),.86,
 top=[(0,-.010),(.06,.006),(.14,.004),(.24,-.006),(.36,-.018),(.46,-.024),(.53,-.028),(.575,-.042),(.600,-.066),(.612,-.092)],
 bot=[(0,-.175),(.05,-.232),(.11,-.272),(.17,-.274),(.235,-.234),(.32,-.188),(.41,-.160),(.48,-.152),(.53,-.160),(.565,-.158),(.595,-.134),(.612,-.104)],
 wid=[(0,.064),(.06,.086),(.13,.096),(.185,.100),(.25,.083),(.34,.064),(.44,.052),(.52,.057),(.565,.055),(.597,.040),(.612,.020)],
 jaw=[(0,.85),(.12,.80),(.22,.66),(.33,.54),(.45,.62),(.53,.74),(.612,.85)],p=2.5,k=.026,
 bumps=[(.182,-.050,None,.013,(.05,.044,.027),'brow'),(.095,-.040,None,-.007,(.05,.028,.020),'dip'),(.135,-.165,None,.009,(.05,.080,.075),'cheek'),(.300,-.085,None,.0065,(.05,.090,.011),'bone'),(.300,-.125,None,-.005,(.05,.070,.018),'dip'),(.550,-.068,None,.008,(.03,.030,.026),'wing'),(.562,-.068,None,-.021,(.016,.0165,.0105),'nos'),(.578,-.056,None,-.009,(.012,.011,.007),'nos'),(.520,-.150,None,.004,(.05,.022,.014),'chin')],
 mouth=[(.450,-.128),(.50,-.125),(.55,-.122),(.612,-.112)],eye=(.182,-.048,.0215),su=.91,sb=1.12)
HEAD['unicorn']=HEAD['horse']
def rebuild(kind,b):
    h=HEAD[kind]; S=SP[kind]; R=lambda x,y,z:np.stack([np.array(q,float)/np.linalg.norm(q) for q in(x,y,z)],1)
    b.P=[p for p in b.P if p[8]['t'] not in('head','ear','horn')]; lo=h.P-.35; hi=h.P+np.array([.35,.2,.62]); b.P.append(('f',0,h,lo,hi,None,h.k,0,dict(t='head')))
    if kind=='cow':
        for s in(1,-1):   # ears like big soft leaves, out to the side and a little down, hollow in front
            o=np.array([s*.86,-.10,-.16]); o/=np.linalg.norm(o); up=np.array([0,1,.15]); up=up-o*(up@o); fr=np.cross(o,up)*s; M=R(o,up,fr); c=h.w((s*.075,.035,-.052)); b.cone('a',c,.030,c+o*.06,.030,.020,t='ear',sq=None); b.ell('a',c+o*.135,(.108,.056,.020),.016,rot=M,t='ear'); b.ell('a',c+o*.215-up*.006,(.040,.024,.012),.016,rot=M,t='ear')
            b.ell('a',c+o*.140+np.array([0,0,1])*.020,(.090,.040,.017),.008,rot=M,sub=1,t='cut')
    else:
        b.P=[p for p in b.P if p[8]['t']!='mane']
        for s in(1,-1):
            o=h.n*.96-h.a*.16+np.array([s*.10,0,0]); o/=np.linalg.norm(o); fr=h.a*.80+np.array([s*.60,0,0]); fr=fr-o*(fr@o); fr/=np.linalg.norm(fr); sd=np.cross(o,fr); M=R(o,sd,fr); c=h.w((s*.044,.022,-.012)); b.cone('a',c,.025,c+o*.035,.024,.016,t='ear'); b.ell('a',c+o*.078,(.066,.0265,.018),.012,rot=M,t='ear'); b.cone('a',c+o*.11,.014,c+o*.160-np.array([s*.006,0,0]),.003,.012,t='ear')
            b.ell('a',c+o*.082+fr*.019,(.058,.0165,.015),.006,rot=M,sub=1,t='cut')
        rr=np.random.default_rng(5); n0=np.array([0,1.45,.50]); n1=h.w((0,-.03,.0))
        for i in range(34):   # the mane: locks let fall on one side, each its own length
            t=i/33; q=n0*(1-t)+n1*t+np.array([0,.055*np.sin(np.pi*t)+.015,-.02*np.sin(np.pi*t)]); L=.17+.06*rr.random()-.05*t; w0=.100-.030*t+.03*(1-t); d=np.array([0,-1,.10+.25*rr.random()]); a=q+[-.004,0,0]; m=q+np.array([w0*.80,-.055,.0]); e=m+d*L*.55+np.array([.030*(1-t)+.004,0,0]); z=e+d*L*.45+np.array([-.004,0,.01])
            b.cone('a',a,.018,m,.019,.016,t='mane'); b.cone('a',m,.019,e,.015,.010,t='mane'); b.cone('a',e,.015,z,.003,.008,t='mane')
        for i,x in enumerate((-.018,-.006,.007,.019,.001)):   # the forelock, down between the eyes
            L=(.15,.19,.17,.14,.20)[i]; a=h.w((x*.5,-.012,.012)); m=h.w((x*1.1,L*.45,.016+.003*(i%2))); e=h.w((x*1.5,L,.004)); b.cone('a',a,.016,m,.011,.010,t='mane'); b.cone('a',m,.011,e,.0025,.006,t='mane')
        if kind=='unicorn':   # the horn, out of the forehead, up and a little forward
            base=h.w((0,.15,.006)); tip=base+h.n*.30+h.a*.11; b.cone('a',tuple(base),.031,tuple(tip),.0035,.006,t='horn')
    
    def skin(u,w):   # where the finished skin is, straight out to the side
        xs=np.linspace(0,.16,321); d=b.field(np.stack([h.w((x,u,w)) for x in xs])); i=np.nonzero(d<0)[0]; return h.w((xs[i[-1]] if len(i) else 0,u,w))
    S['eye']=(*skin(h.eye[0],h.eye[1]),h.eye[2]); L=[skin(u,float(h.mouth(u))) for u in np.linspace(h.m0,h.U-.004,16)]; w1=float(h.mouth(h.U))
    for x in np.linspace(L[-1][0]*.86,0,8):   # and round the front
        us=np.linspace(h.U-.06,h.U+.03,181); d=b.field(np.stack([h.w((x,u,w1)) for u in us])); i=np.nonzero(d<0)[0]; L.append(h.w((x,us[i[-1]],w1)))
    S['line']=[[round(float(q),4) for q in a] for a in L]; S['nose']=(*h.w(h.B[-2][0]),.01); S['mouth']=(*h.w((0,h.U,h.mouth(h.U))),.04); S['muz']=h.w((0,h.U-.03,-.09)); S['pitch']=h.pitch; S['skull']=1; return b
def gridof(kind,lo,hi,m):
    h=HEAD[kind]; c=CE[kind]*m; f=.0072*max(1,m*.62); cow=kind=='cow'; return [axis(lo[0],hi[0],[(-.30,c),(-.14,f*1.15),(.14,f*1.15),(.30,c)]),axis(lo[1],hi[1],[(.80 if cow else 1.20,c),(1.00 if cow else 1.42,f)]),axis(lo[2],hi[2],[(.72,c),(.90,f)])]
def paint(kind,b,v,n):
    x,y,z=v.T; ax=abs(x); D={}
    for p in b.P:
        if p[8]['t']=='cut': continue
        t=p[8]['t']; D[t]=np.minimum(D.get(t,np.full(len(v),9.)),b.dist(p,v))
    K=list(D); near=np.stack([D[k] for k in K],1).argmin(1); is_=lambda *ts:np.isin(near,[K.index(t) for t in ts if t in K]).astype(float)
    S=SP[kind]; mz=S['muz'] if 'muz' in S else S['head'][2][0] if len(S['head'])>2 else S['head'][-1][0]; muz=lambda r:1-ss(r*.7,r,np.linalg.norm(v-mz,axis=1)); belly=ss(-.1,-.8,n[:,1])
    if kind=='cow':
        q=noise(v,4.1,1)+.35*noise(v,9,3); c=mix(np.tile(H('#ece6da'),(len(v),1)),H('#1c1a1a'),ss(-.02,.02,q+.05)*(1-ss(.30,.22,y))); bl=0*is_('head'); c=mix(c,H('#f1ebe0'),bl); c=mix(c,H('#c98f86'),np.maximum(muz(.11),is_('udder'))); c=mix(c,H('#2a2522'),is_('hoof')); c=mix(c,H('#b9ad95'),is_('horn')); c=mix(c,H('#1c1a1a'),is_('ear')*.9)
    elif kind=='unicorn':
        c=np.tile(H('#f7f4fa'),(len(v),1)); c=mix(c,H('#e4dcf0'),belly*.6); c=mix(c,H('#d8b04a'),is_('hoof'))
    elif kind=='horse':
        c=np.tile(H('#7a4a28'),(len(v),1)); c=mix(c,H('#5a3218'),ss(1.2,1.5,y)*.5); c=mix(c,H('#1a1310'),np.maximum.reduce([is_('mane'),is_('tail'),is_('leg')*ss(.58,.40,y)])); c=mix(c,H('#1d1714'),is_('hoof')); c=mix(c,H('#2b1c16'),muz(.14)); bl=0*is_('head')*ss(.1,.4,n[:,2])*(1-muz(.10)); c=mix(c,H('#f1ece2'),bl)
    elif kind=='sheep':
        c=np.tile(H('#e6dfcd'),(len(v),1)); c=mix(c,H('#cfc5ae'),belly*.6); c=mix(c,H('#26211f'),np.maximum.reduce([is_('head'),1-ss(.006,.016,D['head']-np.minimum(D['body'],0)*0),is_('ear'),is_('leg')*ss(.42,.34,y),is_('hoof')])*(1-ss(.955,.965,y)))
    elif kind in('deer','stag'):
        c=np.tile(H('#93643a'),(len(v),1)); c=mix(c,H('#6f4826'),ss(.3,.95,n[:,1])*.6); c=mix(c,H('#e9dcc4'),np.maximum.reduce([belly*ss(.9,.75,y)*(1-is_('leg'))*.9,(1-ss(.05,.09,np.linalg.norm((v-[0,.86,-.56])*[1,.7,1],axis=1))),is_('neck')*ss(.0,-.6,n[:,1])*ss(.40,.5,z)*.7])); c=mix(c,H('#1d1512'),np.maximum(muz(.036),is_('hoof'))); c=mix(c,H('#cdb892'),is_('horn')); c=mix(c,H('#ead9c0'),is_('head')*ss(-.2,-.7,n[:,1])*.8)
    elif kind=='moose':
        c=np.tile(H('#3d2b1e'),(len(v),1)); c=mix(c,H('#5a4330'),ss(.2,.9,n[:,1])*.5); c=mix(c,H('#8d7d69'),is_('leg')*ss(1.0,.75,y)*.8); c=mix(c,H('#c2ab82'),is_('horn')); c=mix(c,H('#1a1411'),is_('hoof')); c=mix(c,H('#6b5844'),muz(.14)*.6)
    elif kind=='fox':
        c=np.tile(H('#c4622a'),(len(v),1)); c=mix(c,H('#f1ebdf'),np.maximum.reduce([belly*.95*(1-is_('leg')),is_('neck')*ss(.1,.6,n[:,2])*.95,is_('head')*ss(.1,-.4,n[:,1])*.95,is_('tail')*ss(-.60,-.66,z)])); c=mix(c,H('#1e1714'),np.maximum.reduce([is_('leg')*ss(.20,.13,y),is_('hoof'),muz(.014),is_('ear')*ss(.2,-.5,n[:,2])]))
    else:
        c=np.tile(H('#93806a'),(len(v),1)); c=mix(c,H('#6f5d49'),ss(.3,.9,n[:,1])*.5); c=mix(c,H('#efe8dc'),np.maximum(belly*.8,is_('tail'))); c=mix(c,H('#c79a90'),is_('ear')*ss(.2,.7,n[:,2])*.6)
    if kind in HEAD:
        h=HEAD[kind]; hx,u,w=h.loc(v); hx=abs(hx); hd=is_('head'); nos=np.zeros(len(v))
        for q,amp,r,t in h.B:
            if t=='nos': nos=np.maximum(nos,np.exp(-(((hx-q[0])/(r[0]*1.5))**2+((u-q[1])/(r[1]*1.1))**2+((w-q[2])/(r[2]*1.1))**2)))
        hole=b.grad(v); deep=ss(.45,.8,nos)*hd; line=.45*np.exp(-(h.slit(u,w)/.010)**2)*hd*ss(h.m0-.004,h.m0+.012,u)
        if kind=='cow':
            white=H('#efe9de'); c=mix(c,H('#1e1b1a'),hd*ss(.030,.052,hx+.10*np.maximum(u-.20,0)*0+.012*noise(v,17,2))*(1-ss(.255,.31,u+.02*noise(v,13,1)))*ss(-.27,-.22,w)); c=mix(c,white,hd*np.maximum(1-ss(.030,.052,hx+.012*noise(v,17,2)),ss(.255,.31,u+.02*noise(v,13,1))))
            pink=hd*np.maximum(ss(.366,.392,u+.10*(w+.09)*0)*ss(-.150,-.130,w),ss(.395,.42,u)); c=mix(c,H('#cf9a90'),pink); c=mix(c,H('#b98078'),pink*ss(.2,.6,noise(v,60,3))*.35); c=mix(c,H('#e0a9a0'),is_('ear')*ss(.55,.95,n[:,2])*.45)
        else:
            c=mix(c,H('#2a1c16'),hd*ss(.43,.51,u)); c=mix(c,H('#5d3519'),hd*ss(-.16,-.24,w)*.5); star=hd*(1-ss(.012+.010*np.clip((.22-u)/.2,0,1),.020+.014*np.clip((.22-u)/.2,0,1),hx+.004*noise(v,30,1)))*ss(.06,.09,u)*(1-ss(.42,.455,u))*ss(.2,.5,n@h.n)*ss(-.06,-.03,w); c=mix(c,H('#f1ece2'),star); c=mix(c,H('#3a2418'),is_('ear')*ss(.2,.8,n@(h.a*.8+[0,0,0]))*.8)
            lock=.5+.5*np.sin(v[:,2]*210+v[:,1]*60); c=mix(c,H('#3a2a20'),is_('mane')*lock*.45)
        if kind=='unicorn':
            rbw=lambda q:np.clip(np.abs(np.mod(q[:,None]+np.array([0,2/3,1/3]),1)*6-3)-1,0,1)*.85+.15
            c=mix(c,H('#f7f4fa'),hd*(1-ss(.43,.56,u))); c=mix(c,H('#efc6d8'),hd*ss(.43,.56,u)); c=mix(c,H('#f3d2e2'),is_('ear')*ss(.3,.8,n[:,2])*.7)
            mt=np.maximum(is_('mane'),is_('tail')); c=mix(c,rbw(np.mod(y*2.6+z*1.4,1)),mt)
            hp=(v-h.w((0,.15,.006)))@h.n; c=mix(c,mix(np.tile(H('#f4c542'),(len(v),1)),H('#fff4c8'),.5+.5*np.sin(hp*150)),is_('horn'))
        c=mix(c,H('#120b09'),np.clip(deep+line*.75,0,1))
    # eyes: a dark wet bead on each side of the skull, found half way down the head
    if 'eye' in S and kind not in HEAD:
        ex,eyy,ez,er=S['eye']; ey=np.maximum.reduce([1-ss(er*.5,er*.9,np.linalg.norm(v-np.array([q*ex,eyy,ez]),axis=1)) for q in(1,-1)]); c=mix(c,H('#1a120d'),np.maximum.reduce([1-ss(er*1.1,er*2.0,np.linalg.norm(v-np.array([q*ex,eyy,ez]),axis=1)) for q in(1,-1)])*(.0 if kind in('sheep',) else .55)); S=dict(S,head=[((0,0,-9),.001,(0,0,-9),.001)]); keep=ey
    elif kind in HEAD: keep=np.zeros(len(v)); S=dict(S,head=[((0,0,-9),.001,(0,0,-9),.001)])
    else: keep=None
    a,_,e,_=S['head'][0]; e0=np.array(a)*.62+np.array(e)*.38; r=S['head'][0][1]; ey=np.zeros(len(v))
    for s in(1,-1): ey=np.maximum(ey,1-ss(r*.16,r*.22,np.linalg.norm(v-(e0+np.array([s*r*.90,r*.30,r*.20])),axis=1)))
    if keep is not None: ey=keep
    c=mix(c,H('#0b0807'),ey); ey=ey*0 if keep is not None else ey; c=np.clip(c*(1+.05*noise(v,30,5))[:,None],0,1)
    leg=is_('leg','hoof'); top=min(S['fl'][0][1],S['hl'][0][1]); lw=leg*ss(top*1.02,top*.72,y); lid=(x<0)*1+(z<0)*2
    n0=np.array(S['neck'][0]); d=np.array(S['neck'][2])-n0; L=np.linalg.norm(d); t=((v-n0)@d)/(L*L); nw=ss(-.05,.75,t)*np.maximum(is_('neck','head','ear','horn','mane'),ss(.1,.5,t)); nw*=1-leg
    tw=is_('tail')*ss(0,1,np.abs(y-S['tail'][0][0][1])/max(.05,abs(S['tail'][-1][2][1]-S['tail'][0][0][1])))
    best=(9,0)
    for A in np.linspace(0,np.arctan2(d[1],d[2])+(.95 if kind!='rabbit' else .5),60):
        q=v[nw>.98]-n0; yy=n0[1]+q[:,1]*np.cos(A)-q[:,2]*np.sin(A); m=yy.min()
        if abs(m-.015)<best[0]: best=(abs(m-.015),A)
    nod=0.
    if kind in HEAD:   # the head has its own joint on the neck: the neck goes down, the head opens, and the nose comes to the grass
        h=HEAD[kind]; best=(9,0); sel=nw>.98; q0=v[sel]; _,u,w=h.loc(q0); hw=ss(-.07,.06,u)*ss(-.44,-.30,w); po=h.P[1:]
        for A in np.linspace(.4,2.4,160):
            b_=max(0,h.pitch+A-1.38)*hw; q=q0[:,1:]-po; y=q[:,0]*np.cos(b_)+q[:,1]*np.sin(b_)+po[0]-n0[1]; z=q[:,1]*np.cos(b_)-q[:,0]*np.sin(b_)+po[1]-n0[2]; m=(n0[1]+y*np.cos(A)-z*np.sin(A)).min()
            c_=abs(m-.03)+.45*max(0,A-1.45)
            if c_<best[0]: best=(c_,A); low=m
        nod=max(0,h.pitch+best[1]-1.38); print(kind,'graze',round(best[1],2),'nod',round(nod,2),'nose at',round(low,2))
    paint.nod=nod
    return c,ey,np.c_[lw,lid/3,nw,tw],best[1],top
M=[];raw=b''; pad=lambda q:q+b'\0'*((4-len(q)%4)%4); CE=dict(cow=.0215,horse=.0200,unicorn=.0200,sheep=.0130,deer=.0110,stag=.0100,moose=.0240,fox=.0092,rabbit=.0062)
ONLY=sys.argv[1].split(',') if len(sys.argv)>1 else [k for k in SP if k!='unicorn']; OUT=sys.argv[2] if len(sys.argv)>2 else 'beasts/herd.bin.gz'; OLD={}
if len(ONLY)<len(SP) and OUT=='beasts/herd.bin.gz':
    d=gzip.open('beasts/herd.bin.gz').read(); n=struct.unpack('<I',d[:4])[0]; o=4+n
    for m in json.loads(d[4:4+n]): L=m['v']*8+m['v']*12+m['n']*2; L+=(4-L%4)%4; OLD[m['name']]=(m,d[o:o+L]); o+=L
for kind,S in SP.items():
    if kind not in ONLY:
        if OUT!='beasts/herd.bin.gz' or kind=='unicorn': continue   # a file of its own holds only what was asked; the shared herd never carries the unicorn
        for lod in('','-l'): m,r=OLD[kind+lod]; M.append(m); raw+=r
        continue
    b=quad(S); P=[]
    if kind in HEAD: b.__class__=Beast2; rebuild(kind,b)
    for p in b.P: P+= [p[3],p[4]] if p[0]=='f' else [p[2]-p[3].max(),p[2]+p[3].max()] if p[0]=='e' else [np.minimum(p[2],p[3])-max(p[4],p[5]),np.maximum(p[2],p[3])+max(p[4],p[5])]
    lo=np.min(P,0)-.03; hi=np.max(P,0)+.03; lo[1]=-.02
    for lod,cs in(('',1.),('-l',3.6)):
        v,f,n=b.mesh2(gridof(kind,lo,hi,cs)) if kind in HEAD else b.mesh(lo,hi,CE[kind]*cs)
        if kind in HEAD:   # thinned where it is flat, kept where the face is worked
            import fast_simplification as fs
            v,f=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=46000 if lod=='' else 5200,agg=4); v=v.astype(float); G=b.grad(v,5e-4); n=G/np.linalg.norm(G,axis=1,keepdims=True)
        assert len(v)<65536
        if kind=='sheep': w=((1-np.abs(noise(v,52)))*.5+.5*(1-np.abs(noise(v,95,2)))); body=1-ss(.0,.02,np.min([b.dist(p,v) for p in b.P if p[8]['t']=='body'],0)); v=v+n*(w*.030*body)[:,None]; e=1e-3
        c,ey,rig,A,top=paint(kind,b,v,n); M.append(dict(name=kind+lod,v=len(v),n=int(f.size),neck=[float(q) for q in S['neck'][0]],graze=float(A),top=float(top),fz=float(S['fl'][0][2]),hz=float(S['hl'][0][2]),knee=float(S['fl'][2][1] if len(S['fl'])>3 else S['fl'][1][1]),h=float(hi[1]),fore=[float(q) for q in S['fl'][2 if len(S['fl'])>3 else 1][1:3]],hock=[float(q) for q in S['hl'][2 if len(S['hl'])>3 else 1][1:3]],**(dict(nod=float(paint.nod),poll=[float(q) for q in HEAD[kind].P[1:]],axis=[float(q) for q in HEAD[kind].a[1:]]) if kind in HEAD else {}),**({'face':dict(**(dict(fine=1,out=[float(q) for q in (lambda e:(lambda g:g/np.linalg.norm(g))(b.grad(np.array([e]))[0]))(np.array(S['eye'][:3]))],along=[float(q) for q in HEAD[kind].a],line=S['line']) if kind in HEAD else {}),eye=[float(q) for q in S['eye']],nose=[float(q) for q in S['nose']],mouth=[float(q) for q in S['mouth']],pitch=S['pitch'])} if 'eye' in S else {})))
        raw+=pad(np.c_[np.round(v/3*32767),np.zeros(len(v))].astype('<i2').tobytes())+np.c_[np.round(n*127),np.zeros(len(v))].astype('i1').tobytes()+np.c_[np.round(c*255),np.round(ey*255)].astype('u1').tobytes()+np.round(rig*255).astype('u1').tobytes()+pad(f.astype('<u2').tobytes()); print(kind+lod,len(v),f.size//3,round(A,2),flush=True)
h=json.dumps(M).encode(); h+=b' '*((4-len(h)%4)%4); out=gzip.compress(struct.pack('<I',len(h))+h+raw,9); open(OUT,'wb').write(out); print(len(out)//1024,'KB')
