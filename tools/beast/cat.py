import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from sdf import *
def R(ax,a):
    c,s=np.cos(a),np.sin(a); return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax]).T
b=Beast()
b.bone('root',(0,.50,-.22)); b.bone('spine',(0,.53,-.05),'root'); b.bone('chest',(0,.53,.13),'spine'); b.bone('neck',(0,.585,.27),'chest'); b.bone('head',(0,.755,.385),'neck'); b.bone('jaw',(0,.742,.425),'head')
for s,n in ((1,'L'),(-1,'R')): b.bone('ear'+n,(s*.046,.832,.395),'head')
T=[(0,.515,-.335),(0,.485,-.47),(0,.415,-.585),(0,.375,-.72),(0,.395,-.86)]
for i in range(4): b.bone(f'tail{i}',T[i],'root' if i==0 else f'tail{i-1}')
for s,n in ((1,'L'),(-1,'R')):
    b.bone('fa'+n,(s*.075,.47,.215),'chest'); b.bone('fb'+n,(s*.082,.315,.165),'fa'+n); b.bone('fc'+n,(s*.078,.085,.195),'fb'+n)
    b.bone('ha'+n,(s*.07,.47,-.235),'root'); b.bone('hb'+n,(s*.088,.305,-.165),'ha'+n); b.bone('hc'+n,(s*.082,.165,-.325),'hb'+n); b.bone('hd'+n,(s*.082,.05,-.305),'hc'+n)
# trunk: long and low slung, a deep chest, loose belly
b.ell('chest',(0,.465,.11),(.088,.108,.19),.05); b.ell('spine',(0,.470,-.06),(.086,.098,.18),.06); b.ell('root',(0,.475,-.215),(.088,.102,.135),.05)
b.cone('chest',(0,.50,.21),.074,(0,.645,.325),.056,.05,b2='neck'); b.cone('neck',(0,.64,.315),.056,(0,.755,.39),.050,.04,b2='head'); b.cone('chest',(0,.43,.235),.052,(0,.60,.315),.050,.05,b2='neck')
# head: round, wide cheeks, a short blunt muzzle, big ears
b.ell('head',(0,.788,.412),(.070,.060,.068),.02)
for s in (1,-1):
    b.ell('head',(s*.038,.768,.428),(.034,.034,.038),.025); b.ell('head',(s*.0135,.7655,.478),(.0185,.0155,.0185),.010)
b.ell('head',(0,.790,.468),(.018,.020,.018),.016); b.ell('jaw',(0,.7475,.468),(.018,.0115,.018),.010); b.ell('head',(0,.7795,.4905),(.0072,.0050,.0050),.002,nose=1)
for s in (1,-1): b.ell('head',(s*.0285,.7965,.4640),(.0150,.0135,.0130),.004,sub=1)
for s,n in ((1,'L'),(-1,'R')):
    b.cone('ear'+n,(s*.046,.826,.400),.031,(s*.060,.902,.388),.005,.014,sq=(1,1,.42)); b.ell('ear'+n,(s*.050,.852,.4135),(.0175,.034,.0065),.005,sub=1,rot=R('z',-s*.17)@R('x',-.12))
# legs: slim, neat round paws
for s,n in ((1,'L'),(-1,'R')):
    b.ell('fa'+n,(s*.070,.425,.195),(.032,.082,.056),.04); b.cone('fa'+n,(s*.074,.39,.19),.034,(s*.080,.315,.168),.027,.03,b2='fb'+n)
    b.cone('fb'+n,(s*.080,.315,.168),.027,(s*.079,.125,.183),.0185,.02); b.cone('fb'+n,(s*.079,.125,.183),.0185,(s*.078,.05,.198),.0180,.016,b2='fc'+n); b.ell('fc'+n,(s*.078,.023,.214),(.0265,.0225,.034),.014)
    for t in (-1.5,-.5,.5,1.5): b.ell('fc'+n,(s*.078+t*.0115,.018,.2385-abs(t)*.004),(.0086,.0135,.0135),.005)
    b.ell('ha'+n,(s*.064,.425,-.225),(.046,.105,.088),.045); b.cone('ha'+n,(s*.074,.38,-.205),.054,(s*.085,.305,-.168),.034,.035,b2='hb'+n)
    b.cone('hb'+n,(s*.085,.305,-.168),.033,(s*.083,.170,-.318),.0185,.025); b.cone('hc'+n,(s*.083,.172,-.324),.0185,(s*.082,.055,-.308),.0165,.015,b2='hd'+n); b.ell('hd'+n,(s*.082,.022,-.285),(.0245,.0215,.036),.014)
    for t in (-1.5,-.5,.5,1.5): b.ell('hd'+n,(s*.082+t*.0110,.017,-.2595-abs(t)*.004),(.0082,.013,.0135),.005)
r=[.026,.0225,.021,.0195,.013]
for i in range(4): b.cone(f'tail{i}',T[i],r[i],T[i+1],r[i+1],.02,**({'b2':f'tail{i+1}'} if i<3 else {}))
cell=float(sys.argv[1]) if len(sys.argv)>1 else .008
v,f,n=b.mesh((-.16,-.01,-.92),(.16,.93,.53),cell)
if len(v)<100: raise SystemExit('empty')
ss=lambda a,c,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1))
x,y,z=v.T; ax=np.abs(x)
def near(names,r):
    d=np.full(len(v),9.)
    for p in b.P:
        if b.bones[p[1]][0] in names and not(p[0]=='e' and p[5]): d=np.minimum(d,b.dist(p,v))
    return 1-ss(0,r,d)
head=near(('head','jaw'),.02); ear=near(('earL','earR'),.006)*ss(.826,.842,y); tail=near(('tail0','tail1','tail2','tail3'),.02)*(z<-.34); paw=ss(.07,.035,y)
leg=near([a+s for a in('fa','fb','fc','ha','hb','hc','hd') for s in'LR'],.012)*ss(.36,.28,y)
H=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
fur=np.full(len(v),.017); fur+=.010*ss(.44,.36,y)*(1-leg); fur+=.010*ss(.12,.30,z)*ss(.68,.5,y)*(1-leg)*ss(0,.6,n[:,2]); fur=fur*(1-leg)+leg*.008; fur=fur*(1-tail)+tail*.021; face=head*ss(.43,.47,z); fur=fur*(1-head)+head*(.012-.0075*face); fur=fur*(1-ear)+ear*.0045; fur*=1-.55*paw
col=np.tile(H('#1d1c20'),(len(v),1)); br=ss(.2,.9,n[:,1])*.35; col=col*(1-br[:,None])+H('#29262a')*br[:,None]
spot=1-ss(.030,.040,np.linalg.norm((v-[0,.535,.285])*[1,.72,.55],axis=1)+.006*np.sin(v[:,0]*260)*np.sin(v[:,1]*190)); spot*=ss(.1,.5,n[:,2]); col=col*(1-spot[:,None])+H('#f3f0ea')*spot[:,None]; fur+=spot*.006
inn=np.zeros(len(v))
for p in b.P:
    if p[0]=='e' and p[5] and b.bones[p[1]][0][:3]=='ear': inn=np.maximum(inn,1-ss(.000,.0025,np.abs(b.dist(p,v))))
inn*=ss(.2,.6,n[:,2]); col=col*(1-inn[:,None]*.8)+H('#6b4a4c')*inn[:,None]*.8; fur*=1-.7*inn
nose=np.zeros(len(v))
for p in b.P:
    if p[8].get('nose'): nose=np.maximum(nose,1-ss(.0004,.002,b.dist(p,v)))
col=col*(1-nose[:,None])+H('#2c1f22')*nose[:,None]; ed=np.min([np.linalg.norm(v-[q*.0285,.7965,.4640],axis=1) for q in(1,-1)],0); fur=np.minimum(fur,.0008+.35*np.maximum(0,ed-.0145)); fur=np.maximum(fur,0); fur[nose>.5]=0
# the way it lies: back along the body, down the legs and chest, over and back on the head
comb=np.tile([0,-.35,-1.],(len(v),1)); comb=comb*(1-leg[:,None])+np.array([0,-1.,-.45])*leg[:,None]; ch=ss(.22,.32,z)*(1-head); comb=comb*(1-ch[:,None])+np.array([0,-1.,-.15])*ch[:,None]; comb=comb*(1-ear[:,None])+np.array([0,-1.,-.1])*ear[:,None]; comb=comb*(1-tail[:,None])+np.array([0,-.75,-.7])*tail[:,None]
comb-=n*(comb*n).sum(1,keepdims=True); comb/=np.maximum(np.linalg.norm(comb,axis=1,keepdims=True),1e-3)
hc=np.array([0,.775,.42])
def W(q):
    q=np.atleast_2d(q).astype(float).copy(); Y=q[:,1].copy(); Z=q[:,2].copy(); h=ss(.655,.715,Y)*ss(.2,.3,Z); q=hc+(q-hc)*(1+.17*h)[:,None]
    t=ss(.50,.72,Y)*ss(.10,.30,Z); q[:,1]-=.092*t; q[:,2]-=.030*t; q[:,0]*=1+.13*(1-h)*ss(.30,.42,Y)
    y=q[:,1]; q[:,1]=np.where(y<.40,y*.84,y-.40*.16); return q
v0=v; v=W(v); J0=b.weights(v0); b.bones=[(n_,W(p)[0],q) for n_,p,q in b.bones]; b.weights=lambda _v:J0; EY=[float(x) for x in W([.0285,.7965,.4640])[0]]; print(EY)
write(sys.argv[2],b,v,f,n,col,fur,comb,dict(eye=EY,kind='cat'))
