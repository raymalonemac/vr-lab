/* THE CAVERNS: their shape as one distance field, and the light of every lamp worked out on the rock beforehand (tools/cave/cave.py drives it).
   Positive: air. Negative: rock. Metres. */
#include <math.h>
#include <stdlib.h>
#include <string.h>
typedef float f;
static inline f mn(f a,f b){return a<b?a:b;} static inline f mx(f a,f b){return a>b?a:b;} static inline f cl(f x,f a,f b){return x<a?a:x>b?b:x;} static inline f ss(f a,f b,f x){f t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline f smax(f a,f b,f k){f h=cl(.5f+.5f*(a-b)/k,0,1);return b+(a-b)*h+k*h*(1-h);} static inline f smin(f a,f b,f k){return -smax(-a,-b,k);}
static inline unsigned H(int x,int y,int z){unsigned h=(unsigned)x*374761393u+(unsigned)y*668265263u+(unsigned)z*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static f ns(f x,f y,f z){int X=(int)floorf(x),Y=(int)floorf(y),Z=(int)floorf(z);f u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);f r=0;for(int i=0;i<8;i++){int a=i&1,b=i>>1&1,c=i>>2;r+=(H(X+a,Y+b,Z+c)&0xffff)/65535.f*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);}return r*2-1;}
/* rooms: x z rx rz floor height ; tunnels: ax ay az bx by bz r ; cones: x y z r h dir(+1 up from the floor, -1 hanging) ; ponds: x z rx rz depth */
int NR,NT,NC,NP;f RM[64][6],TN[256][7],CN[4096][6],PD[16][5];
void set(int nr,f*r,int nt,f*t,int nc,f*c,int np,f*p){NR=nr;NT=nt;NC=nc;NP=np;memcpy(RM,r,nr*24);memcpy(TN,t,nt*28);memcpy(CN,c,nc*24);memcpy(PD,p,np*20);}
static f segd(const f*t,f x,f z,f*u){f dx=t[3]-t[0],dz=t[5]-t[2],q=cl(((x-t[0])*dx+(z-t[2])*dz)/(dx*dx+dz*dz+1e-9f),0,1);*u=q;return hypotf(x-t[0]-dx*q,z-t[2]-dz*q);}
/* the height of the ground you walk on: every room and every tunnel pulls it to its own level, by how near it is */
f ground(f x,f z){f s=0,w=0,u;for(int i=0;i<NR;i++){f*r=RM[i],d=hypotf((x-r[0])/r[2],(z-r[1])/r[3]),k=d<.72f?0:(d-.72f)*mn(r[2],r[3]);f q=1/(.02f+k*k*k);s+=q*r[4];w+=q;}for(int i=0;i<NT;i++){f d=segd(TN[i],x,z,&u);d=mx(0,d-.7f);f q=.9f/(.02f+d*d*d);s+=q*(TN[i][1]+(TN[i][4]-TN[i][1])*u);w+=q;}
  f g=s/w+.09f*ns(x*.45f,3,z*.45f)+.035f*ns(x*1.3f,8,z*1.3f);for(int i=0;i<NP;i++){f*p=PD[i],a=atan2f(z-p[1],x-p[0]),d=hypotf((x-p[0])/p[2],(z-p[1])/p[3])*(1+.12f*sinf(a*3+i)+.07f*sinf(a*5+2*i));g-=p[4]*ss(1.12f,.55f,d);}return g;}
static f cone(const f*c,f x,f y,f z,f lim){f dx=x-c[0],dz=z-c[2],R=hypotf(dx,dz);if(R>c[3]*1.6f+lim)return 1e3f;f v=(y-c[1])*c[5],h=c[4];if(v>h+lim||v<-2.5f)return 1e3f;f t=cl(v/h,0,1),w=c[3]*(powf(1-t,c[5]>0?.75f:1.15f)*.92f+.08f*(1-t));w*=1+.10f*sinf(v*5.3f+c[0]*7)+.07f*sinf(v*11.f+c[2]*5)+.09f*sinf(atan2f(dz,dx)*5+c[0]+v*.6f);
  f d=R-w;if(v>h)d=hypotf(mx(d,0),v-h);return d*.8f;}
f sd(f x,f y,f z){f g=1e9f,u;
  f wx=x+.9f*ns(x*.16f,y*.16f,z*.16f+7)+.35f*ns(x*.5f,y*.5f,z*.5f),wy=y,wz=z+.9f*ns(x*.16f+31,y*.16f,z*.16f)+.35f*ns(x*.5f+9,y*.5f,z*.5f+4);
  f a=-1e3f;for(int i=0;i<NR;i++){f*r=RM[i],h=r[5];f X=(wx-r[0])/r[2],Z=(wz-r[1])/r[3],Y=(wy-r[4]-h*.28f)/(h*.72f);if(Y<0)Y*=.62f;f q=sqrtf(X*X+Y*Y*(fabsf(Y)<1?1:1)+Z*Z),m=mn(mn(r[2],r[3]),h*.8f);a=smax(a,(1-q)*m,1.6f);}
  for(int i=0;i<NT;i++){f*t=TN[i],d=segd(t,wx,wz,&u),fy=t[1]+(t[4]-t[1])*u,Y=wy-fy-t[6]*.72f;f q=sqrtf(d*d+Y*Y*.72f);a=smax(a,t[6]-q,1.1f);}
  if(a<-3.2f)return a;
  /* beds of rock, harder and softer, worn back in turn, and the roughness of the walls */
  f bed=ns(3,y*1.1f+.35f*ns(x*.12f,0,z*.12f),5)*.30f+ns(9,y*2.9f,2)*.10f,ro=ns(x*.9f,y*.9f,z*.9f)*.26f+ns(x*2.1f,y*2.1f,z*2.1f)*.11f+(.5f-fabsf(ns(x*3.7f,y*3.7f*1.6f,z*3.7f)))*.085f+(.5f-fabsf(ns(x*7.9f+3,y*7.9f,z*7.9f)))*.035f+ns(x*1.4f+5,y*6.f,z*1.4f)*.05f;   /* fractures, ledges and the grain of the stone */
  g=ground(x,z);f up=y-g;f wall=ss(.2f,1.8f,up);a+=(bed+ro)*wall;
  f s=1e3f;for(int i=0;i<NC;i++){f d=cone(CN[i],x,y,z,2);if(d<s)s=smin(s,d,.18f);}
  if(s<50)a=smin(a,s,.42f);
  a=smin(a,up*.94f,.55f);return a;}
static f*G;static int gx,gy,gz;static f ox,oy,oz,gs;
void grid(f*o,int nx,int ny,int nz,f x0,f y0,f z0,f s){G=o;gx=nx;gy=ny;gz=nz;ox=x0;oy=y0;oz=z0;gs=s;
#pragma omp parallel for schedule(dynamic,2)
  for(int k=0;k<nz;k++)for(int j=0;j<ny;j++)for(int i=0;i<nx;i++)o[((long)k*ny+j)*nx+i]=sd(x0+i*s,y0+j*s,z0+k*s);}
static inline f at(f x,f y,f z){x=(x-ox)/gs;y=(y-oy)/gs;z=(z-oz)/gs;int i=(int)x,j=(int)y,k=(int)z;if(x<0||y<0||z<0||i>=gx-1||j>=gy-1||k>=gz-1)return -3;f u=x-i,v=y-j,w=z-k;f*p=G+((long)k*gy+j)*gx+i;long a=gx,b=(long)gx*gy;
  f c0=(p[0]*(1-u)+p[1]*u)*(1-v)+(p[a]*(1-u)+p[a+1]*u)*v,c1=(p[b]*(1-u)+p[b+1]*u)*(1-v)+(p[b+a]*(1-u)+p[b+a+1]*u)*v;return c0*(1-w)+c1*w;}
void sample(int n,f*p,f*o){for(int i=0;i<n;i++)o[i]=at(p[i*3],p[i*3+1],p[i*3+2]);}
void grounds(int n,f*p,f*o){for(int i=0;i<n;i++)o[i]=ground(p[i*2],p[i*2+1]);}
void normals(int n,f*p,f*o){
#pragma omp parallel for
  for(int i=0;i<n;i++){f x=p[i*3],y=p[i*3+1],z=p[i*3+2],e=.16f;f a=at(x+e,y,z)-at(x-e,y,z),b=at(x,y+e,z)-at(x,y-e,z),c=at(x,y,z+e)-at(x,y,z-e),l=sqrtf(a*a+b*b+c*c)+1e-9f;o[i*3]=a/l;o[i*3+1]=b/l;o[i*3+2]=c/l;}}
/* how far a ray goes through air before it meets rock (soft: how close it came) */
static f see(f x,f y,f z,f dx,f dy,f dz,f L){f t=.12f,s=1;for(int i=0;i<90&&t<L-.15f;i++){f d=at(x+dx*t,y+dy*t,z+dz*t);s=mn(s,9*d/t+.15f);if(d<.015f)return 0;t+=cl(d*.85f,.06f,1.5f);}return cl(s,0,1);}
/* lamps: x y z r g b power reach. out: light rgb. bounce: one second look, from rays sent all round */
void light(int n,f*p,f*N,int nl,f*L,f*out,int rays,f*amb){
#pragma omp parallel for schedule(dynamic,256)
  for(int i=0;i<n;i++){f x=p[i*3],y=p[i*3+1],z=p[i*3+2],*q=N+i*3,R=0,g=0,b=0;f X=x+q[0]*.07f,Y=y+q[1]*.07f,Z=z+q[2]*.07f;
    for(int l=0;l<nl;l++){f*s=L+l*8,dx=s[0]-X,dy=s[1]-Y,dz=s[2]-Z,d=sqrtf(dx*dx+dy*dy+dz*dz);if(d>s[7])continue;dx/=d;dy/=d;dz/=d;f c=(dx*q[0]+dy*q[1]+dz*q[2]+.25f)/1.25f;if(c<=0)continue;f v=d<.35f?1:see(X,Y,Z,dx,dy,dz,d);if(v<=0)continue;f e=1-d/s[7];f w=c*v*s[6]*e*e/(1+d*d*.10f);R+=w*s[3];g+=w*s[4];b+=w*s[5];}
    /* shut-in places are darker */
    unsigned h=H((int)(x*100),(int)(y*100),(int)(z*100));f open=0,ar=0,ag=0,ab=0;for(int k=0;k<rays;k++){f u1=((k*2654435769u+h)&0xffffff)/16777216.f,u2=(k+.5f)/rays,ct=sqrtf(1-u2),st=sqrtf(u2),ph=6.2831853f*u1;f tx,ty,tz;if(fabsf(q[1])<.9f){tx=q[2];ty=0;tz=-q[0];}else{tx=0;ty=-q[2];tz=q[1];}f l=sqrtf(tx*tx+ty*ty+tz*tz);tx/=l;ty/=l;tz/=l;f bx=q[1]*tz-q[2]*ty,by=q[2]*tx-q[0]*tz,bz=q[0]*ty-q[1]*tx;f dx=q[0]*ct+st*(cosf(ph)*tx+sinf(ph)*bx),dy=q[1]*ct+st*(cosf(ph)*ty+sinf(ph)*by),dz=q[2]*ct+st*(cosf(ph)*tz+sinf(ph)*bz);
      f t=.15f;for(int m=0;m<40&&t<5;m++){f d=at(X+dx*t,Y+dy*t,Z+dz*t);if(d<.03f)break;t+=cl(d*.9f,.08f,1.2f);}t=mn(t,5);open+=t/5;
      /* what that spot receives, roughly, with no shadow: the bounce */
      f hx=X+dx*(t-.1f),hy=Y+dy*(t-.1f),hz=Z+dz*(t-.1f);for(int l=0;l<nl;l++){f*s=L+l*8,ex=s[0]-hx,ey=s[1]-hy,ez=s[2]-hz,d=sqrtf(ex*ex+ey*ey+ez*ez);if(d>s[7]*.8f)continue;f e=1-d/(s[7]*.8f),w=s[6]*e*e/(1+d*d*.12f);ar+=w*s[3];ag+=w*s[4];ab+=w*s[5];}}
    open/=rays;f o=.15f+.85f*sqrtf(open);f k=.20f/rays*o;out[i*3]=R*(.55f+.45f*o)+ar*k;out[i*3+1]=g*(.55f+.45f*o)+ag*k;out[i*3+2]=b*(.55f+.45f*o)+ab*k;amb[i]=o;}}
