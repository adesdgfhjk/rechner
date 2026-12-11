import cv2, numpy as np
def skew(mask, rng=4.0, step=0.1):
    """Schräglage einer Beschriftung in Grad (positiv = im Bild im Uhrzeigersinn gedreht), über die Schärfe der
    Zeilen- und Spaltenprofile. Liefert (Winkel, Gewinn gegenüber 0°)."""
    m=cv2.resize(mask.astype(np.float32),None,fx=0.5,fy=0.5,interpolation=cv2.INTER_AREA)
    m=cv2.GaussianBlur(m,(0,0),2.5)
    h,w=m.shape; pad=40; m=cv2.copyMakeBorder(m,pad,pad,pad,pad,cv2.BORDER_CONSTANT); h,w=m.shape
    # Vordrehung um 7°, damit auch der Kandidat 0° interpoliert wird (sonst gewinnt 0° durch fehlende Glättung)
    PRE=7.0; m=cv2.warpAffine(m,cv2.getRotationMatrix2D((w/2,h/2),PRE,1.0),(w,h),flags=cv2.INTER_LINEAR)
    best=None; s0=None; res=[]
    for a in np.arange(-rng,rng+1e-6,step):
        R=cv2.getRotationMatrix2D((w/2,h/2),a-PRE,1.0); r=cv2.warpAffine(m,R,(w,h),flags=cv2.INTER_LINEAR)
        s=(np.diff(r.sum(1))**2).sum()+(np.diff(r.sum(0))**2).sum()
        res.append((a,s))
    res=np.array(res); i=int(res[:,1].argmax()); s0=res[np.argmin(np.abs(res[:,0])),1]
    # Parabel um das Maximum
    if 0<i<len(res)-1:
        y0,y1,y2=res[i-1,1],res[i,1],res[i+1,1]; d=(y0-y2)/(2*(y0-2*y1+y2)+1e-9); a=res[i,0]+d*step
    else: a=res[i,0]
    return a, res[i,1]/s0-1

def baseline(mask, K=4):
    """Schräglage über die Grundlinie: Gerade durch die tiefsten Punkte der Zeichen (linkes/rechtes Drittel je Zeichen).
    Liefert (Winkel in Grad wie skew(), Anzahl Stützpunkte) oder (None,0)."""
    n,l,st,_=cv2.connectedComponentsWithStats(mask.astype(np.uint8)); pts=[]
    for i in range(1,n):
        x,y,w,h,a=st[i]
        if a<40*K: continue
        comp=(l[y:y+h,x:x+w]==i)
        for part in (slice(0,max(1,w//3)),slice(w-max(1,w//3),w)):
            cols=np.nonzero(comp[:,part].any(0))[0]
            if len(cols)==0: continue
            bot=max(np.nonzero(comp[:,part][:,c])[0].max() for c in cols)
            pts.append((x+part.start+cols.mean(),y+bot))
    if len(pts)<4: return None,0
    pts=np.array(pts,float); best=(None,0)
    # je Zeile: Punkte nahe einer gemeinsamen Höhe
    for y0 in np.unique(np.round(pts[:,1]/(4*K))):
        p=pts[np.abs(pts[:,1]-y0*4*K)<5*K]
        if len(p)>=4 and np.ptp(p[:,0])>40*K and len(p)>best[1]:
            a_,b_=np.polyfit(p[:,0],p[:,1],1); best=(float(np.degrees(np.arctan(a_))),len(p))
    return best
