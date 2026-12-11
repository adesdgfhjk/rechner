import cv2, numpy as np, json
a=cv2.imread('rect.png'); OX,OY=700,1400
g=cv2.GaussianBlur(cv2.cvtColor(a,cv2.COLOR_BGR2GRAY),(0,0),2)
hsv=cv2.cvtColor(cv2.GaussianBlur(a,(0,0),2),cv2.COLOR_BGR2HSV)
from model import CX,IDS
# grobe Reihenmitten im entzerrten Bild
ROW_TOP=[1636,1856,2076,2296,2516]; ROW_OUT=[2742,2966,3190,3414]; ROW_DIG=[2746,2996,3245,3495]
res=[]
for r,row in enumerate(IDS):
    for c,k in enumerate(row):
        if not k: continue
        dig=r>=5 and 1<=c<=3
        cy=ROW_TOP[r] if r<5 else (ROW_DIG[r-5] if dig else ROW_OUT[r-5]); cx=CX[c]
        x0,y0=cx-OX-150,cy-OY-125; sub=g[y0:y0+250,x0:x0+300]; sh=hsv[y0:y0+250,x0:x0+300]
        if dig: m=(sh[...,2]>105)&(sh[...,1]<45)
        elif k=='2nd': m=(sh[...,2]>170)
        elif c==4 and r>=3: m=(sh[...,2]>50)&(sh[...,1]>40)&(sh[...,0]>90)&(sh[...,0]<125)
        else: m=sub<30
        m=m.astype(np.uint8)
        m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((45,45),np.uint8))
        n,l,s,_=cv2.connectedComponentsWithStats(m)
        i=l[125,150]
        if i==0: res.append((k,r,c,None)); continue
        comp=(l==i)
        cols=np.where(comp.sum(0)>0.5*comp.sum(0).max())[0]; rows=np.where(comp.sum(1)>0.5*comp.sum(1).max())[0]
        res.append((k,r,c,(int(x0+cols[0]+OX),int(y0+rows[0]+OY),int(cols[-1]-cols[0]+1),int(rows[-1]-rows[0]+1))))
for k,r,c,b in res:
    if b: print(f"{k:7s} r{r} c{c} x={b[0]} y={b[1]} w={b[2]} h={b[3]} cx={b[0]+b[2]/2:.0f} cy={b[1]+b[3]/2:.0f}")
    else: print(k,'FAIL')
json.dump(res,open('refined.json','w'))
