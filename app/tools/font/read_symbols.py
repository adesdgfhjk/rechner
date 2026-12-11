# Liest aus einem Gerätefoto des Konstanten-Menüs das Pixelraster der linken Bildschirmhälfte.
# Lage und Maßstab über den invertierten Titel „NAMES“ (pixelgenau aus Handbuch-Bild 68-337).
import cv2,json,sys,numpy as np
HB=json.load(open('/home/claude/rechner/app/test/ref/hb.json'))
def rows(k):
    h=HB[k]; return np.array([[int(c) for c in ''.join(bin(int(h[(y*24+b)*2:(y*24+b)*2+2],16))[2:].zfill(8) for b in range(24))] for y in range(8,72)],np.uint8)
T=rows('68-337')[0:16,0:61]
def disp(n):
    a=cv2.imread(f'/tmp/ref/{n}.jpg'); hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV)
    m=((hsv[...,2]>120)&(hsv[...,1]>40)&(hsv[...,0]>20)&(hsv[...,0]<50)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((25,25),np.uint8))
    n_,l,s,c=cv2.connectedComponentsWithStats(m); j=1+s[1:,4].argmax(); x,y,w,h=s[j,:4]; return a[y:y+h, x:x+int(w*.5)]
def read(n,ncols=96):
    c=disp(n); g=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY).astype(np.float32); g=cv2.GaussianBlur(g,(0,0),2)
    bg=cv2.GaussianBlur(g,(0,0),60); d=np.clip((bg-g)/bg,0,1)          # Dunkelheit
    best=None
    for s in np.arange(9,17,.125):
        t=cv2.resize(T.astype(np.float32),None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
        if t.shape[0]>=d.shape[0] or t.shape[1]>=d.shape[1]: continue
        r=cv2.matchTemplate(d,t,cv2.TM_CCOEFF_NORMED); _,v,_,loc=cv2.minMaxLoc(r)
        if best is None or v>best[0]: best=(v,s,loc)
    v,s,(x0,y0)=best
    out=np.zeros((64,ncols),np.float32)
    for y in range(64):
        for x in range(ncols):
            cx,cy=x0+(x+.5)*s,y0+(y+.5)*s
            if cy+2<d.shape[0] and cx+2<d.shape[1]: out[y,x]=d[int(cy)-2:int(cy)+3,int(cx)-2:int(cx)+3].mean()
    # Schwelle je Zeile von 16 (Reflexe): lokales Otsu
    res=np.zeros_like(out,np.uint8)
    for b in range(0,64,16):
        blk=out[b:b+16]; u=(255*blk/max(blk.max(),1e-6)).astype(np.uint8); th,_=cv2.threshold(u,0,255,cv2.THRESH_OTSU); res[b:b+16]=u>th
    return res,v,s
if __name__=='__main__':
    for n in sys.argv[1:]:
        r,v,s=read(n); print(n,'score %.2f scale %.2f'%(v,s))
        for y in range(16,64): print('%2d '%y+''.join('#' if c else '.' for c in r[y][:72]))
