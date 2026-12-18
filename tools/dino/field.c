/* The sculptor's clay: a signed distance field made of lofts, round cones and ellipsoids,
   melted together; and the noises the skin is made of. Built by sculpt.py:
   gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC -o field.so field.c -lm */
#include <math.h>
#include <string.h>
#include <stdlib.h>
typedef struct { int type, op, n, off; float k, lo[3], hi[3]; } Prim;   /* type 0 loft, 1 round cone, 2 ellipsoid ; op 0 add, 1 carve, 2 hard add */
static inline float mn(float a,float b){return a<b?a:b;} static inline float mx(float a,float b){return a>b?a:b;}
/* loft stations: x y z ru rd rs e tx ty (9) */
static float loft(const float*s,int n,float x,float y,float z){ float bd=1e9f,bt=0;int bi=0;
  for(int i=0;i<n-1;i++){const float*a=s+i*9,*b=a+9;float dx=b[0]-a[0],dy=b[1]-a[1],px=x-a[0],py=y-a[1];float l2=dx*dx+dy*dy+1e-12f,t=(px*dx+py*dy)/l2;t=t<0?0:t>1?1:t;float ex=px-dx*t,ey=py-dy*t,d=ex*ex+ey*ey;if(d<bd){bd=d;bi=i;bt=t;}}
  const float*a=s+bi*9,*b=a+9;float t=bt,u=1-t;float cx=a[0]*u+b[0]*t,cy=a[1]*u+b[1]*t,cz=a[2]*u+b[2]*t,ru=a[3]*u+b[3]*t,rd=a[4]*u+b[4]*t,rs=a[5]*u+b[5]*t,e=a[6]*u+b[6]*t,tx=a[7]*u+b[7]*t,ty=a[8]*u+b[8]*t;float l=sqrtf(tx*tx+ty*ty)+1e-9f;tx/=l;ty/=l;
  float px=x-cx,py=y-cy,v=-px*ty+py*tx,w=z-cz,ax=px*tx+py*ty;float rv=v>0?ru:rd;float len=sqrtf(v*v+w*w);float q=powf(powf(fabsf(v)/rv,e)+powf(fabsf(w)/rs,e),1.f/e);float m=mn(rv,rs);float d=q<.02f?-m:len*(1-1/q);if(d<-m)d=-m;
  float cap=0; if(bi==0&&t<=0&&ax<0)cap=-ax; else if(bi==n-2&&t>=1&&ax>0)cap=ax;
  if(cap>0){ /* round end */ float er=m*.8f; float z2=cap/er; if(z2<1){ float sh=sqrtf(1-z2*z2); float q2=q/mx(sh,.02f); d= q2<.02f? -m*sh : len*(1-1/q2); float o=cap-er; d=mx(d,o);} else {float o=mx(d,0);d=sqrtf(o*o+(cap-er)*(cap-er));} }
  return d; }
/* x y z r  x y z r */
static float cone(const float*s,float x,float y,float z){float dx=s[4]-s[0],dy=s[5]-s[1],dz=s[6]-s[2],px=x-s[0],py=y-s[1],pz=z-s[2];float l2=dx*dx+dy*dy+dz*dz+1e-12f,t=(px*dx+py*dy+pz*dz)/l2;t=t<0?0:t>1?1:t;px-=dx*t;py-=dy*t;pz-=dz*t;return sqrtf(px*px+py*py+pz*pz)-(s[3]*(1-t)+s[7]*t);}
/* x y z rx ry rz  + 3x3 rotation rows */
static float ell(const float*s,float x,float y,float z){float a=x-s[0],b=y-s[1],c=z-s[2];const float*m=s+6;float p=(m[0]*a+m[1]*b+m[2]*c),q=(m[3]*a+m[4]*b+m[5]*c),r=(m[6]*a+m[7]*b+m[8]*c);float k0=sqrtf(p*p/(s[3]*s[3])+q*q/(s[4]*s[4])+r*r/(s[5]*s[5])),k1=sqrtf(p*p/powf(s[3],4)+q*q/powf(s[4],4)+r*r/powf(s[5],4));return k1<1e-9f?-mn(s[3],mn(s[4],s[5])):k0*(k0-1)/k1;}
static inline float pd(const Prim*p,const float*dat,float x,float y,float z){const float*s=dat+p->off;return p->type==0?loft(s,p->n,x,y,z):p->type==1?cone(s,x,y,z):ell(s,x,y,z);}
static inline float join(float d,float e,const Prim*p){ if(p->op==2)return mn(d,e); float k=p->k; if(p->op==0){float h=mx(k-fabsf(d-e),0)/k;return mn(d,e)-h*h*k*.25f;} float g=-e,h=mx(k-fabsf(d-g),0)/k;return mx(d,g)+h*h*k*.25f;}
void grid(const Prim*P,int np,const float*dat,const float*X,int nx,const float*Y,int ny,const float*Z,int nz,float*out){
 #pragma omp parallel for schedule(dynamic,2)
 for(int i=0;i<nx;i++){float*o=out+(size_t)i*ny*nz;for(size_t q=0;q<(size_t)ny*nz;q++)o[q]=1.f;
  for(int p=0;p<np;p++){const Prim*R=P+p;if(X[i]<R->lo[0]||X[i]>R->hi[0])continue;for(int j=0;j<ny;j++){if(Y[j]<R->lo[1]||Y[j]>R->hi[1])continue;for(int k=0;k<nz;k++){if(Z[k]<R->lo[2]||Z[k]>R->hi[2])continue;float*c=o+(size_t)j*nz+k;*c=join(*c,pd(R,dat,X[i],Y[j],Z[k]),R);}}}}}
void points(const Prim*P,int np,const float*dat,const float*V,int n,float*out){
 #pragma omp parallel for schedule(dynamic,256)
 for(int i=0;i<n;i++){float d=1.f;for(int p=0;p<np;p++){const Prim*R=P+p;if(V[i*3]<R->lo[0]||V[i*3]>R->hi[0]||V[i*3+1]<R->lo[1]||V[i*3+1]>R->hi[1]||V[i*3+2]<R->lo[2]||V[i*3+2]>R->hi[2])continue;d=join(d,pd(R,dat,V[i*3],V[i*3+1],V[i*3+2]),R);}out[i]=d;}}
static inline unsigned hs(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static inline float f01(unsigned h){return (h&0xffffff)/16777216.f;}
/* cells: F1, F2-F1, a number per cell */
void cells(const float*V,int n,float jit,float*out){
 #pragma omp parallel for schedule(static)
 for(int i=0;i<n;i++){float x=V[i*3],y=V[i*3+1],z=V[i*3+2];int X=floorf(x),Y=floorf(y),Z=floorf(z);float a=9,b=9;unsigned id=0;for(int dx=-1;dx<2;dx++)for(int dy=-1;dy<2;dy++)for(int dz=-1;dz<2;dz++){unsigned h=hs(X+dx,Y+dy,Z+dz),h2=h*1597334677u,h3=h2*3812015801u;float px=X+dx+.5f+jit*(f01(h>>3)-.5f)-x,py=Y+dy+.5f+jit*(f01(h2>>5)-.5f)-y,pz=Z+dz+.5f+jit*(f01(h3>>7)-.5f)-z;float d=px*px+py*py+pz*pz;if(d<a){b=a;a=d;id=h;}else if(d<b)b=d;}a=sqrtf(a);b=sqrtf(b);out[i*3]=a;out[i*3+1]=b-a;out[i*3+2]=f01(id*2654435761u>>4);}}
static float vn(float x,float y,float z){int X=floorf(x),Y=floorf(y),Z=floorf(z);x-=X;y-=Y;z-=Z;x=x*x*x*(x*(x*6-15)+10);y=y*y*y*(y*(y*6-15)+10);z=z*z*z*(z*(z*6-15)+10);
#define H(a,b,c) f01(hs(X+a,Y+b,Z+c)>>2)
 float q=(H(0,0,0)*(1-x)+H(1,0,0)*x)*(1-y)+(H(0,1,0)*(1-x)+H(1,1,0)*x)*y,w=(H(0,0,1)*(1-x)+H(1,0,1)*x)*(1-y)+(H(0,1,1)*(1-x)+H(1,1,1)*x)*y;return q*(1-z)+w*z;}
void fbm(const float*V,int n,int oct,float*out){
 #pragma omp parallel for schedule(static)
 for(int i=0;i<n;i++){float a=.5f,s=0,f=1,t=0;for(int o=0;o<oct;o++){s+=a*vn(V[i*3]*f+o*17.3f,V[i*3+1]*f+o*5.1f,V[i*3+2]*f-o*9.7f);t+=a;a*=.5f;f*=2.03f;}out[i]=s/t;}}
/* each texel of the sheet: which triangle, and where in it */
void raster(const float*uv,const int*F,int nf,int S,int*tri,float*bar){for(int i=0;i<S*S;i++)tri[i]=-1;
 for(int f=0;f<nf;f++){const float*a=uv+2*F[f*3],*b=uv+2*F[f*3+1],*c=uv+2*F[f*3+2];float x0=mn(a[0],mn(b[0],c[0]))*S,x1=mx(a[0],mx(b[0],c[0]))*S,y0=mn(a[1],mn(b[1],c[1]))*S,y1=mx(a[1],mx(b[1],c[1]))*S;float D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(fabsf(D)<1e-14f)continue;
  for(int y=mx(0,floorf(y0-1));y<=y1+1&&y<S;y++)for(int x=mx(0,floorf(x0-1));x<=x1+1&&x<S;x++){float px=(x+.5f)/S-a[0],py=(y+.5f)/S-a[1];float u=(px*(c[1]-a[1])-(c[0]-a[0])*py)/D,v=((b[0]-a[0])*py-px*(b[1]-a[1]))/D;if(u<-.0005f||v<-.0005f||u+v>1.0005f)continue;int i=y*S+x;tri[i]=f;bar[i*2]=u;bar[i*2+1]=v;}}}
/* trilinear reading of an uneven grid */
static inline int loc(const float*A,int n,float x,float*t){int l=0,h=n-1;while(h-l>1){int m=(l+h)>>1;if(A[m]<=x)l=m;else h=m;}float f=(x-A[l])/(A[l+1]-A[l]);*t=f<0?0:f>1?1:f;return l;}
void sample(const float*G,const float*X,int nx,const float*Y,int ny,const float*Z,int nz,const float*V,int n,float*out){
 #pragma omp parallel for schedule(static)
 for(int i=0;i<n;i++){float a,b,c;float zz=fabsf(V[i*3+2]);int x=loc(X,nx,V[i*3],&a),y=loc(Y,ny,V[i*3+1],&b),z=loc(Z,nz,zz,&c);
#define G3(p,q,r) G[((size_t)(x+p)*ny+(y+q))*nz+z+r]
 float u=(G3(0,0,0)*(1-a)+G3(1,0,0)*a)*(1-b)+(G3(0,1,0)*(1-a)+G3(1,1,0)*a)*b,w=(G3(0,0,1)*(1-a)+G3(1,0,1)*a)*(1-b)+(G3(0,1,1)*(1-a)+G3(1,1,1)*a)*b;out[i]=u*(1-c)+w*c;}}
