import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from sdf import *
def R(ax,a):
    c,s=np.cos(a),np.sin(a); return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax]).T
b=Beast()
b.bone('root',(0,.50,-.22)); b.bone('spine',(0,.53,-.05),'root'); b.bone('chest',(0,.53,.13),'spine'); b.bone('neck',(0,.585,.27),'chest'); b.bone('head',(0,.755,.385),'neck'); b.bone('jaw',(0,.742,.425),'head')
for s,n in ((1,'L'),(-1,'R')): b.bone('ear'+n,(s*.060,.816,.385),'head')
T=[(0,.545,-.345),(0,.50,-.435),(0,.425,-.515),(0,.365,-.60),(0,.35,-.685)]
for i in range(4): b.bone(f'tail{i}',T[i],'root' if i==0 else f'tail{i-1}')
for s,n in ((1,'L'),(-1,'R')):
    b.bone('fa'+n,(s*.075,.47,.215),'chest'); b.bone('fb'+n,(s*.082,.315,.165),'fa'+n); b.bone('fc'+n,(s*.078,.085,.195),'fb'+n)
    b.bone('ha'+n,(s*.07,.47,-.235),'root'); b.bone('hb'+n,(s*.088,.305,-.165),'ha'+n); b.bone('hc'+n,(s*.082,.165,-.325),'hb'+n); b.bone('hd'+n,(s*.082,.05,-.305),'hc'+n)
# trunk
b.ell('chest',(0,.455,.115),(.118,.150,.205),.05); b.ell('chest',(0,.455,.225),(.098,.115,.100),.07); b.cone('chest',(0,.42,.235),.070,(0,.60,.315),.066,.07,b2='neck'); b.ell('spine',(0,.485,-.06),(.104,.112,.17),.06); b.ell('root',(0,.495,-.215),(.108,.112,.145),.06)
b.ell('chest',(0,.555,.16),(.07,.055,.13),.06); b.cone('chest',(0,.535,.215),.098,(0,.655,.325),.080,.06,b2='neck'); b.cone('neck',(0,.645,.315),.082,(0,.755,.385),.068,.05,b2='head')
# head: broad skull, defined stop, strong square muzzle
b.ell('head',(0,.786,.412),(.069,.060,.083),.03); b.ell('head',(0,.768,.43),(.072,.045,.062),.03)
for s in (1,-1):
    b.ell('head',(s*.029,.812,.462),(.024,.017,.024),.02); b.ell('head',(s*.046,.748,.44),(.030,.034,.044),.03)
b.cone('head',(0,.768,.478),.041,(0,.757,.575),.031,.028,sq=(1.02,.92,1)); b.ell('head',(0,.762,.585),(.034,.027,.026),.018)
for s in (1,-1): b.cone('head',(s*.02,.742,.495),.023,(s*.017,.737,.583),.019,.016)
b.cone('jaw',(0,.724,.45),.026,(0,.719,.56),.0165,.010); 
b.ell('head',(0,.773,.604),(.0205,.0145,.0135),.006,nose=1)
for s in (1,-1): b.ell('head',(s*.0105,.7705,.6175),(.0042,.0036,.006),.003,sub=1)
for s in (1,-1): b.ell('head',(s*.0335,.797,.4815),(.0118,.0100,.0110),.005,sub=1)   # eye sockets
# ears: set level with the eyes, folded, hanging to the jaw
for s,n in ((1,'L'),(-1,'R')):
    b.ell('ear'+n,(s*.0865,.760,.398),(.0095,.068,.043),.006,rot=R('z',s*.13)@R('x',-.14)); b.ell('ear'+n,(s*.068,.813,.388),(.024,.017,.036),.012)
# legs
for s,n in ((1,'L'),(-1,'R')):
    b.ell('fa'+n,(s*.082,.425,.195),(.044,.095,.070),.045); b.cone('fa'+n,(s*.084,.395,.19),.050,(s*.083,.315,.168),.039,.04,b2='fb'+n)
    b.cone('fb'+n,(s*.083,.315,.168),.039,(s*.079,.125,.183),.0245,.025); b.cone('fb'+n,(s*.079,.125,.183),.0245,(s*.078,.055,.198),.0235,.02,b2='fc'+n); b.ell('fc'+n,(s*.078,.026,.219),(.0335,.0265,.0455),.018)
    for t in (-1.5,-.5,.5,1.5): b.ell('fc'+n,(s*.078+t*.0148,.021,.2515-abs(t)*.005),(.0108,.0165,.0185),.006)
    b.ell('ha'+n,(s*.076,.435,-.225),(.058,.115,.098),.05); b.cone('ha'+n,(s*.082,.38,-.205),.070,(s*.088,.305,-.168),.048,.04,b2='hb'+n)
    b.cone('hb'+n,(s*.088,.305,-.168),.046,(s*.083,.170,-.318),.0235,.03); b.cone('hc'+n,(s*.083,.172,-.324),.0235,(s*.082,.055,-.308),.0215,.018,b2='hd'+n); b.ell('hd'+n,(s*.082,.025,-.283),(.0315,.0255,.0455),.018)
    for t in (-1.5,-.5,.5,1.5): b.ell('hd'+n,(s*.082+t*.0142,.020,-.2505-abs(t)*.005),(.0104,.016,.018),.006)
r=[.034,.030,.026,.021,.011]
for i in range(4): b.cone(f'tail{i}',T[i],r[i],T[i+1],r[i+1],.025,**({'b2':f'tail{i+1}'} if i<3 else {}))
cell=float(sys.argv[1]) if len(sys.argv)>1 else .008
v,f,n=b.mesh((-.16,-.01,-.72),(.16,.90,.65),cell)
if len(v)<100: raise SystemExit('empty')
ss=lambda a,c,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1))
x,y,z=v.T; ax=np.abs(x)
def near(names,r):
    d=np.full(len(v),9.)
    for p in b.P:
        if b.bones[p[1]][0] in names and not(p[0]=='e' and p[5]): d=np.minimum(d,b.dist(p,v))
    return 1-ss(0,r,d)
head=near(('head','jaw'),.02); ear=near(('earL','earR'),.008); tail=near(('tail0','tail1','tail2','tail3'),.02)*(z<-.34); paw=ss(.09,.04,y); low=ss(.40,.12,y)
leg=near([a+s for a in('fa','fb','fc','ha','hb','hc','hd') for s in'LR'],.012)*ss(.36,.28,y)
# fur length (m)
fur=np.full(len(v),.037); fur+=.016*ss(.46,.36,y)*(1-leg)*ss(-.30,-.05,z); fur+=.034*ss(.14,.34,z)*ss(.62,.50,y)*(n[:,2]>-.2)*(1-leg); fur+=.018*ss(.50,.62,y)*ss(.22,.30,z)*(1-head)
fur=fur*(1-leg)+leg*(.010+.042*ss(.1,-.75,n[:,2])*ss(.08,.16,y)); fur+=.030*near(('haL','haR'),.01)*ss(0,-.7,n[:,2])*ss(.46,.30,y)
fur=fur*(1-tail)+tail*(.026+.054*ss(.3,-.8,n[:,1])); face=head*ss(.40,.47,z); fur=fur*(1-head)+head*(.016-.0105*ss(.39,.47,z)-.0025*ss(.49,.54,z)); fur=fur*(1-ear)+ear*(.013+.016*ss(.79,.71,y)); fur*=1-.72*paw
# colour (srgb): deep gold on the back and ears, cream below, behind the legs and under the tail, paler muzzle
H=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
gold,deep,cream,pale=H('#c98f4c'),H('#a9692f'),H('#ecd2a0'),H('#e3bd84')
rng=np.random.RandomState(3); blot=np.sin(v@[31,17,23])*.5+np.sin(v@[-19,41,13]+2)*.5
t=ss(.60,.34,y+.02*blot); col=gold*(1-t[:,None])+pale*t[:,None]; d=ss(.2,.95,n[:,1])*ss(.50,.60,y)*(1-head)*.65; col=col*(1-d[:,None])+deep*d[:,None]
c=np.maximum.reduce([ss(.25,-.75,n[:,2])*leg*ss(.08,.16,y),ss(.2,-.7,n[:,1])*tail,ss(.10,.42,z)*ss(.78,.36,y)*.55*(1-head),ss(.0,-.7,n[:,1])*ss(.44,.33,y)*.6]); col=col*(1-c[:,None])+cream*c[:,None]
col=col*(1-ear[:,None]*.8)+(deep*.55+gold*.45)*ear[:,None]*.8; mz=head*ss(.46,.56,z)*.75; col=col*(1-mz[:,None])+pale*mz[:,None]; br=head*ss(.80,.82,y)*ss(.44,.40,z)*.4; col=col*(1-br[:,None])+gold*br[:,None]
nose=np.zeros(len(v)); 
for p in b.P:
    if p[8].get('nose'): nose=np.maximum(nose,1-ss(.0005,.0035,b.dist(p,v)))
rim=np.zeros(len(v))
for s in(1,-1): rim=np.maximum(rim,1-ss(.0115,.0175,np.linalg.norm((v-[s*.0335,.797,.4815])*[1,1.12,1],axis=1)))
lip=head*(1-ss(.0015,.0045,np.abs(y-(.7285+.012*ss(.50,.44,z)))))*ss(.468,.485,z)*(1-ss(.60,.62,z)*0)
for m,q in((nose,H('#17110f')),(rim,H('#1c120d')),(lip,H('#2a1a15'))): col=col*(1-m[:,None])+q*m[:,None]; fur*=1-m
ed=np.min([np.linalg.norm(v-[q*.0335,.797,.4815],axis=1) for q in(1,-1)],0); fur=np.minimum(fur,.0012+.35*np.maximum(0,ed-.0155)); fur=np.maximum(fur,0); fur[nose>.5]=0
# the way it lies: back along the body, down the legs and chest, over and back on the head
comb=np.tile([0,-.35,-1.],(len(v),1)); comb=comb*(1-leg[:,None])+np.array([0,-1.,-.45])*leg[:,None]; ch=ss(.22,.32,z)*(1-head); comb=comb*(1-ch[:,None])+np.array([0,-1.,-.15])*ch[:,None]; comb=comb*(1-ear[:,None])+np.array([0,-1.,-.1])*ear[:,None]; comb=comb*(1-tail[:,None])+np.array([0,-.75,-.7])*tail[:,None]
comb-=n*(comb*n).sum(1,keepdims=True); comb/=np.maximum(np.linalg.norm(comb,axis=1,keepdims=True),1e-3)
write(sys.argv[2] if len(sys.argv)>2 else '/tmp/beast/dog.bin.gz',b,v,f,n,col,fur,comb,dict(eye=[.0335,.797,.4815],kind='dog'))
