import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from sdf import *
ss=lambda a,c,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(c-a),0,1)); H=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def Rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]]).T
def Rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]]).T
mix=lambda a,b,t:a*(1-t[:,None])+b*t[:,None]
parts=[]
def add(name,b,lo,hi,c,colour,pivot):
    v,f,n=b.mesh(lo,hi,c); col,kind=colour(v,n,b); parts.append((name,v-np.array(pivot),f,n,col,kind,pivot)); print(name,len(v),len(f))
T=.38
# body, wings folded, tail
b=Beast(); b.bone('a',(0,0,0))
b.ell('a',(0,.122,-.005),(.049,.050,.095),.02,rot=Rx(T)); b.ell('a',(0,.128,.045),(.046,.050,.050),.03); b.cone('a',(0,.150,.052),.037,(0,.178,.068),.028,.025)
for s in(1,-1):
    b.ell('a',(s*.0375,.1325,-.014),(.0098,.035,.088),.011,rot=Rx(T)@Rz(s*.26)); b.cone('a',(s*.0310,.112,-.070),.0195,(s*.011,.089,-.172),.0055,.005,sq=(.27,1,1))
    b.ell('a',(s*.021,.074,.004),(.0165,.028,.020),.016)
b.cone('a',(0,.098,-.085),.030,(0,.062,-.205),.027,.018,sq=(1,.20,1))
def cb(v,n,b):
    x,y,z=v.T; ax=np.abs(x); c=np.tile(H('#7d8794'),(len(v),1)); c=mix(c,H('#8f98a4'),ss(.12,.07,y)*.6)
    along=-(z*np.cos(T)-(y-.13)*-np.sin(T)); u=-z*np.cos(.38)+(.136-y)*np.sin(.38)   # distance back along the wing
    wing=np.zeros(len(v))
    for p in b.P[3:]:
        if p[0]=='e' and abs(p[2][0]-0)>.03 or p[0]=='c' and abs(p[2][0])>.03: wing=np.maximum(wing,1-ss(.001,.006,b.dist(p,v)))
    c=mix(c,H('#a7afb9'),wing*.85); bar=lambda a,w:(ss(a-w,a-w+.004,u)*(1-ss(a+w-.004,a+w,u)))
    c=mix(c,H('#26282e'),wing*np.maximum(bar(.030,.008),bar(.062,.010))*ss(.155,.140,y+u*.35)); c=mix(c,H('#33363d'),wing*ss(.085,.12,u))
    c=mix(c,H('#dfe3e8'),(1-wing)*ss(-.05,-.075,z)*ss(-.115,-.095,z)*ss(.2,.8,n[:,1])*.8); tail=ss(-.11,-.13,z)*(1-wing); c=mix(c,H('#767f8c'),tail); c=mix(c,H('#24262b'),ss(-.176,-.183,z)*(1-ss(-.199,-.203,z)))
    neck=ss(.128,.160,y)*ss(.012,.045,z)*(1-wing); c=mix(c,H('#4b5360'),neck); return c,np.maximum(neck,0)
add('body',b,(-.07,.03,-.25),(.07,.22,.11),.0042,cb,(0,0,0))
# neck and head
b=Beast(); b.bone('a',(0,0,0)); b.cone('a',(0,.158,.055),.0345,(0,.205,.079),.0205,.02); b.cone('a',(0,.205,.079),.0205,(0,.226,.088),.0175,.015); b.ell('a',(0,.2300,.0935),(.0172,.0170,.0205),.010); b.ell('a',(0,.234,.103),(.0125,.0105,.0135),.010)
b.cone('a',(0,.2275,.113),.0058,(0,.2225,.1330),.0021,.004); b.ell('a',(0,.2312,.1165),(.0048,.0034,.0055),.002,cere=1)
def ch(v,n,b):
    x,y,z=v.T; c=np.tile(H('#59626f'),(len(v),1)); c=mix(c,H('#4b5360'),ss(.215,.19,y)); beak=ss(.1135,.1165,z)*ss(.238,.234,y); c=mix(c,H('#2f2b2b'),beak)
    for p in b.P:
        if p[8].get('cere'): c=mix(c,H('#e6e2dc'),1-ss(.0003,.0015,b.dist(p,v)))
    for s in(1,-1):
        d=np.linalg.norm(v-[s*.0152,.2335,.1020],axis=1); c=mix(c,H('#c9c4bc'),1-ss(.0046,.0056,d))
    return c,ss(.218,.200,y)*(1-beak)
add('head',b,(-.05,.11,.0),(.05,.26,.145),.0028,ch,(0,.160,.055))
# a leg: scaled shank, three toes forward and one back, claws
b=Beast(); b.bone('a',(0,0,0)); b.cone('a',(0,.066,.004),.0072,(0,.050,.002),.0044,.006); b.cone('a',(0,.052,.002),.0041,(0,.0085,-.002),.0036,.004)
for a,l in((0,.034),(.62,.028),(-.62,.028),(np.pi,.018)):
    e=np.array([np.sin(a)*l,.0034,np.cos(a)*l-.002]); b.cone('a',(0,.0075,-.002),.0040,e,.0027,.003); b.cone('a',e,.0024,e+np.array([np.sin(a),-.18,np.cos(a)])*.007,.0007,.0015)
def cl(v,n,b):
    x,y,z=v.T; r=np.hypot(x,z+.002); c=np.tile(H('#b4504e'),(len(v),1)); c=mix(c,H('#7d8794'),ss(.052,.060,y)); tip=np.where(z<-.004,ss(.0185,.0205,r),ss(.0295,.0315,r/np.where(np.abs(x)>.006,.84,1.0)+.0005)); return mix(c,H('#26221f'),tip),np.zeros(len(v))
add('leg',b,(-.03,-.004,-.03),(.03,.078,.048),.0021,cl,(0,.066,.004))
# an open wing (the left), flat, its shoulder at 0
b=Beast(); b.bone('a',(0,0,0)); b.ell('a',(.075,0,-.010),(.085,.0065,.058),.03); b.ell('a',(.19,.0,-.012),(.100,.0045,.044),.03); b.cone('a',(0,0,.018),.011,(.13,.002,.034),.0055,.01)
for i in range(7): b.cone('a',(.20+i*.004,0,-.010+i*.004),.010,(.262+.010*i*(1 if i<4 else .9),-.001,-.062+i*.0165),.0055,.006,sq=(1,.25,1))
def cw(v,n,b):
    x,y,z=v.T; under=ss(-.1,-.6,n[:,1]); c=np.tile(H('#a7afb9'),(len(v),1)); c=mix(c,H('#26282e'),ss(-.030,-.034,z)*ss(-.046,-.042,z)*ss(.165,.15,x)); c=mix(c,H('#3a3d45'),ss(.17,.24,x-z*.6)); c=mix(c,H('#3a3d45'),ss(-.050,-.060,z)*.7); return mix(c,H('#d3d8de'),under*.7),np.zeros(len(v))
add('wing',b,(-.02,-.016,-.085),(.32,.016,.065),.0038,cw,(0,0,0))
M=[];raw=b''; pad=lambda x:x+b'\0'*((4-len(x)%4)%4)
for name,v,f,n,c,k,pv in parts:
    M.append(dict(name=name,v=len(v),n=int(f.size),pivot=[float(a) for a in pv])); raw+=pad(np.c_[np.round(v/.4*32767),np.zeros(len(v))].astype('<i2').tobytes())+np.c_[np.round(n*127),np.zeros(len(v))].astype('i1').tobytes()+np.c_[np.round(np.clip(c,0,1)*255),np.round(np.clip(k,0,1)*255)].astype('u1').tobytes()+pad(f.astype('<u2').tobytes())
h=json.dumps(M).encode(); h+=b' '*((4-len(h)%4)%4); out=gzip.compress(struct.pack('<I',len(h))+h+raw,9); open('beasts/pigeon.bin.gz','wb').write(out); print(len(out)//1024,'KB')
