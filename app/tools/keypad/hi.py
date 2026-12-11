import cv2, numpy as np, json, sys
sys.path.insert(0,'/tmp/kp')
OX,OY,K=700,1400,4
Hs={n:np.array(h) for n,h in json.load(open('/tmp/hi/H.json')).items()}
Q={n:cv2.imread(f'/tmp/hi/{n}.jpg') for n in Hs}
CEN={}
for n,H in Hs.items():
    h,w=Q[n].shape[:2]; p=cv2.perspectiveTransform(np.float32([[[w/2,h/2]]]),H)[0,0]/2
    CEN[n]=(p[0]+OX,p[1]+OY)
def pick(cx,cy,margin=0):
    """Nahaufnahme, in der der Punkt (Modellkoordinaten) am weitesten vom Bildrand liegt"""
    best=None
    for n,H in Hs.items():
        h,w=Q[n].shape[:2]
        p=cv2.perspectiveTransform(np.float32([[[(cx-OX)*2,(cy-OY)*2]]]),np.linalg.inv(H))[0,0]
        d=min(p[0],p[1],w-p[0],h-p[1])
        if best is None or d>best[0]: best=(d,n)
    return best[1],best[0]
def cands(x0,y0,x1,y1,margin=60):
    """Nahaufnahmen, die das Rechteck (Modellkoordinaten) ganz enthalten, beste Randlage zuerst"""
    r=[]
    for n,H in Hs.items():
        h,w=Q[n].shape[:2]
        p=cv2.perspectiveTransform(np.float32([[[(x-OX)*2,(y-OY)*2] for x,y in ((x0,y0),(x1,y0),(x0,y1),(x1,y1))]]),np.linalg.inv(H))[0]
        d=min(p[:,0].min(),p[:,1].min(),w-p[:,0].max(),h-p[:,1].max())
        if d>margin: r.append((d,n))
    return [n for d,n in sorted(r,reverse=True)]
def crop(n,x0,y0,x1,y1,color=False):
    """Ausschnitt in Modellkoordinaten, K Pixel je Modellpixel"""
    M=np.array([[K/2,0,-(x0-OX)*K],[0,K/2,-(y0-OY)*K],[0,0,1]],float)@Hs[n]
    im=cv2.warpPerspective(Q[n],M,(int((x1-x0)*K),int((y1-y0)*K)),flags=cv2.INTER_CUBIC)
    return im if color else cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
if __name__=='__main__':
    print(CEN)
    tiles=[]
    for (cx,cy,w,h) in [(962,1853,214,162),(1237,2756,204,174),(2062,3422,207,153),(962,3417,214,162),(2062,2304,207,153),(1787,3497,204,174)]:
        n,d=pick(cx,cy); print(cx,cy,n,int(d))
        c=crop(n,cx-150,cy-125,cx+150,cy+125,True)
        cv2.rectangle(c,(int((150-w/2)*K),int((125-h/2)*K)),(int((150+w/2)*K),int((125+h/2)*K)),(0,255,0),2)
        tiles.append(cv2.resize(c,None,fx=0.6,fy=0.6,interpolation=cv2.INTER_AREA))
    cv2.imwrite('/tmp/hi/dbg.jpg',cv2.vconcat([cv2.hconcat(tiles[:3]),cv2.hconcat(tiles[3:])]),[cv2.IMWRITE_JPEG_QUALITY,80])
