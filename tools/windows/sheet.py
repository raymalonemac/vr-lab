import json,glob,os,cv2,numpy as np
ids=[i for i in open('/tmp/ids').read().strip().split(',') if i!='pub' and os.path.exists(f'/tmp/w/{i}.jpg') and os.path.getsize(f'/tmp/w/{i}.json')>6]
C,R=8,7; W,H=512,320; A=np.zeros((R*H,C*W,3),np.uint8); M={}
for k,i in enumerate(ids[:C*R]):
    d=json.load(open(f'/tmp/w/{i}.json')); im=cv2.resize(cv2.imread(f'/tmp/w/{i}.jpg'),(W,H),interpolation=3); A[(k//C)*H:(k//C+1)*H,(k%C)*W:(k%C+1)*W]=im; M[i]=[k,round(d['w'],2),round(d['d'],2),3.5]
cv2.imwrite('/home/claude/vr-lab/town/salles.webp',A,[cv2.IMWRITE_WEBP_QUALITY,72]); open('/home/claude/vr-lab/town/salles.js','w').write('/* made by photographing each room from inside its window (see windows.js) */\nexport const COLS = %d, ROWS = %d, SALLES = %s;\n'%(C,R,json.dumps(M)))
cv2.imwrite('/tmp/m.jpg',cv2.resize(A,None,fx=.4,fy=.4,interpolation=3)); print(len(ids),os.path.getsize('/home/claude/vr-lab/town/salles.webp')//1024,'KB',[i for i in open('/tmp/ids').read().strip().split(',') if i not in ids])
