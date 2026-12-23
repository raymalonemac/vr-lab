# cracks (r), tar and patches (g), oil and wear (b), a tile of 8 m that joins on all sides
import cairocffi as c, math, random, numpy as np
from PIL import Image, ImageFilter
S=1024; random.seed(12)
def surf(draw):
    s=c.ImageSurface(c.FORMAT_A8,S,S); g=c.Context(s)
    for dx in(-S,0,S):
        for dy in(-S,0,S): g.save(); g.translate(dx,dy); st=random.getstate(); random.seed(5); draw(g); random.setstate(st); g.restore()
    st=s.get_stride(); return np.frombuffer(bytes(s.get_data()),np.uint8).reshape(S,st)[:,:S].astype(float)
def walk(g,x,y,a,n,w,depth=0):
    pts=[(x,y)]
    for i in range(n):
        a+=random.gauss(0,.32); x+=math.cos(a)*9; y+=math.sin(a)*9; pts.append((x,y))
        if depth<3 and random.random()<.07: walk(g,x,y,a+random.choice((-1,1))*random.uniform(.5,1.3),int(n*random.uniform(.25,.55)),w*.65,depth+1)
    for i in range(len(pts)-1):
        g.set_line_width(max(.7,w*(1-.75*i/len(pts))*random.uniform(.6,1.35))); g.move_to(*pts[i]); g.line_to(*pts[i+1]); g.stroke()
def cr(g):
    g.set_line_cap(1); g.set_source_rgba(1,1,1,1)
    for i in range(7): walk(g,random.uniform(0,S),random.uniform(0,S),random.uniform(0,6.3),random.randint(45,100),random.uniform(1.8,3.6))
    # a crazed corner, like dried mud
    ox,oy=720,300
    for i in range(16): walk(g,ox+random.gauss(0,70),oy+random.gauss(0,60),random.uniform(0,6.3),random.randint(6,14),1.5,2)
def tar(g):
    g.set_line_cap(1); g.set_line_join(1)
    for i in range(3):
        x,y,a=random.uniform(0,S),random.uniform(0,S),random.uniform(0,6.3); g.move_to(x,y)
        for k in range(40): a+=random.gauss(0,.2); x+=math.cos(a)*13; y+=math.sin(a)*13; g.line_to(x,y)
        g.set_source_rgba(1,1,1,.95); g.set_line_width(random.uniform(8,12)); g.stroke()
    for (x,y,w,h) in((150,560,190,120),(560,760,120,210)): g.set_source_rgba(1,1,1,.42); g.rectangle(x,y,w,h); g.fill(); g.set_source_rgba(1,1,1,.85); g.set_line_width(5); g.rectangle(x,y,w,h); g.stroke()
def oil(g):
    for i in range(26):
        x,y,r=random.uniform(0,S),random.uniform(0,S),random.uniform(12,85); p=c.RadialGradient(x,y,0,x,y,r); p.add_color_stop_rgba(0,1,1,1,random.uniform(.15,.55)); p.add_color_stop_rgba(1,1,1,1,0); g.set_source(p); g.arc(x,y,r,0,7); g.fill()
a=np.dstack([surf(cr),surf(tar),surf(oil)]); Image.fromarray(a.clip(0,255).astype(np.uint8)).save('/tmp/bk/surf/05.png')
