# sculpts an animal out of smooth shapes hung on bones, then writes mesh + bones + weights + colour + fur length
import numpy as np, json, gzip, struct
from skimage.measure import marching_cubes
class Beast:
    def __init__(s): s.bones=[]; s.ix={}; s.P=[]
    def bone(s,n,p,par=None): s.ix[n]=len(s.bones); s.bones.append((n,np.array(p,float),-1 if par is None else s.ix[par]))
    def cone(s,b,a,ra,c,rb,k=.03,fl=1,**kw): s.P.append(('c',s.ix[b],np.array(a,float),np.array(c,float),ra,rb,k,fl,kw))
    def ell(s,b,c,r,k=.03,rot=None,sub=0,**kw): s.P.append(('e',s.ix[b],np.array(c,float),np.array(r,float),rot,sub,k,0,kw))
    def dist(s,p,X):
        if p[0]=='c':
            _,_,a,c,ra,rb,k,fl,kw=p; ba=c-a; pa=X-a; l2=ba@ba; h=np.clip((pa@ba)/l2,0,1); q=pa-h[:,None]*ba
            sq=kw.get('sq')
            if sq is not None: q=q/np.array(sq)
            return np.linalg.norm(q,axis=1)-(ra+(rb-ra)*h)
        _,_,c,r,rot,sub,k,_,kw=p; q=X-c
        if rot is not None: q=q@rot
        a=np.linalg.norm(q/r,axis=1); b=np.linalg.norm(q/(r*r),axis=1); return a*(a-1)/np.maximum(b,1e-6)
    def field(s,X):
        d=np.full(len(X),9.,np.float64)
        for p in s.P:
            e=s.dist(p,X); k=p[6]
            if p[0]=='e' and p[5]:
                h=np.clip(.5-.5*(d+e)/k,0,1); d=d*(1-h)-e*h+k*h*(1-h)
            else: h=np.clip(.5+.5*(d-e)/k,0,1); d=d*h*0+np.where(True,e*h+d*(1-h)-k*h*(1-h),0)
        return d
    def mesh(s,lo,hi,c):
        lo=np.array(lo,float); n=np.ceil((np.array(hi)-lo)/c).astype(int)+1; V=np.empty(n,np.float32); g=np.stack(np.meshgrid(lo[0]+np.arange(n[0])*c,lo[1]+np.arange(n[1])*c,indexing='ij'),-1).reshape(-1,2)
        for k in range(n[2]): V[:,:,k]=s.field(np.c_[g,np.full(len(g),lo[2]+k*c)]).reshape(n[0],n[1])
        v,f,_,_=marching_cubes(V,0.); v=v*c+lo
        for _ in range(2):
            G=s.grad(v); st=G*(s.field(v)/np.maximum((G*G).sum(1),.3))[:,None]; L=np.linalg.norm(st,axis=1,keepdims=True); v=v-st*np.minimum(1,.6*c/np.maximum(L,1e-9))
        G=s.grad(v); return v,f,G/np.linalg.norm(G,axis=1,keepdims=True)
    def grad(s,v,e=8e-4): return np.stack([s.field(v+np.eye(3)[i]*e)-s.field(v-np.eye(3)[i]*e) for i in range(3)],1)/(2*e)
    def weights(s,v,soft=.016):
        W=np.zeros((len(v),len(s.bones)))
        for p in s.P:
            if p[0]=='e' and p[5]: continue
            w=np.exp(-np.maximum(s.dist(p,v),-.02)/soft*p[8].get('wk',1))
            b2=p[8].get('b2')
            if b2:   # a part that runs from one bone into the next
                t=np.clip(((v-p[2])@(p[3]-p[2]))/((p[3]-p[2])@(p[3]-p[2])),0,1); t=t*t*(3-2*t); W[:,p[1]]+=w*(1-t); W[:,s.ix[b2]]+=w*t
            else: W[:,p[1]]+=w
        o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); wi=np.round(w*255).astype(int); wi[:,0]+=255-wi.sum(1); return o.astype('u1'),np.clip(wi,0,255).astype('u1')
def write(path,b,v,f,n,col,fur,comb,extra={}):
    J,W=b.weights(v); M=dict(v=len(v),n=int(f.size),bones=[[n_,[round(float(x),4) for x in p],q] for n_,p,q in b.bones],**extra); h=json.dumps(M).encode(); h+=b' '*((4-len(h)%4)%4)
    P=np.round(np.clip(v/2,-1,1)*32767).astype('<i2'); N=np.c_[np.round(n*127).astype('i1'),np.zeros(len(v),'i1')]; C=np.c_[np.round(np.clip(col,0,1)*255).astype('u1'),np.round(np.clip(fur/.08,0,1)*255).astype('u1')]; K=np.c_[np.round(comb*127).astype('i1'),np.zeros(len(v),'i1')]
    pad=lambda x:x+b'\0'*((4-len(x)%4)%4)
    raw=struct.pack('<I',len(h))+h+pad(np.c_[P,np.zeros(len(v),'<i2')].astype('<i2').tobytes())+N.tobytes()+C.tobytes()+K.tobytes()+J.tobytes()+W.tobytes()+pad(f.astype('<u2' if len(v)<65536 else '<u4').tobytes())
    gzip.open(path,'wb',9).write(raw); print(path,len(v),'verts',f.size//3,'tris',len(gzip.compress(raw))//1024,'KB')
