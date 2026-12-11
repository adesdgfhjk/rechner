import cv2, numpy as np, json, potrace
a2=cv2.imread('rect2x.png'); OX,OY=700,1400
g2=cv2.cvtColor(a2,cv2.COLOR_BGR2GRAY)
g2=cv2.fastNlMeansDenoising(g2,None,h=9,templateWindowSize=7,searchWindowSize=21)
# Entfaltung (Richardson–Lucy) gegen die Unschärfe des Fotos
from skimage.restoration import richardson_lucy
_s=2.6; _k=cv2.getGaussianKernel(int(_s*6)|1,_s); _psf=_k@_k.T
g2=(np.clip(richardson_lucy(g2.astype(np.float32)/255,_psf,num_iter=8,clip=True),0,1)*255).astype(np.uint8)
cv2.imwrite('rl.png',g2)
g=cv2.resize(g2,None,fx=0.5,fy=0.5,interpolation=cv2.INTER_AREA)
IDS=[['2nd','mode','del',None,None],['lnlog','math','data',None,None],['exp','ee','fact','table','clear'],['pi','sin','cos','tan','div'],['pow','frac','lpar','rpar','mul'],
     ['sq','7','8','9','sub'],['xvar','4','5','6','add'],['sto','1','2','3','toggle'],['on','0','dot','neg','enter']]
CX=[962,1237,1512,1787,2062]
ROW=[1635,1858,2081,2304,2526,2747,2974,3198,3422]; DIG=[2756,3003,3250,3497]
SIZE={'fn':(214,162),'digit':(204,174),'op':(207,153),'second':(207,153)}
K=4
def keys():
    out=[]
    for r,row in enumerate(IDS):
        for c,k in enumerate(row):
            if not k: continue
            dig=r>=5 and 1<=c<=3
            kind='digit' if dig else ('op' if c==4 and r>=3 else ('second' if k=='2nd' else 'fn'))
            w,h=SIZE[kind]; cy=DIG[r-5] if dig else ROW[r]
            # Schwarze Tasten: gemessen wurde der dunkle Schacht samt Schatten; die Deckfläche liegt etwas höher
            # und in den Außenspalten wegen der Kameraperspektive leicht nach außen versetzt.
            ox = (-3 if c==0 else 3 if c==4 else 0) if kind=='fn' else 0
            oy = -5 if kind=='fn' else 0
            out.append(dict(id=k,kind=kind,x=CX[c]-w/2+ox,y=cy-h/2+oy,w=w,h=h,r=r,c=c))
    return out
def trace(mask, ox, oy):
    """mask: uint8 0/1 in K-fach vergrößerten Koordinaten; ox,oy Ursprung in Bildkoordinaten"""
    bm=potrace.Bitmap(~mask.astype(bool)); pl=bm.trace(turdsize=int(18*K*K),alphamax=1.0,opttolerance=0.5)
    d=[]
    f=lambda p: f"{(p.x/K+ox):.1f} {(p.y/K+oy):.1f}"
    for curve in pl:
        d.append('M'+f(curve.start_point))
        for s in curve.segments:
            if s.is_corner: d.append('L'+f(s.c)+'L'+f(s.end_point))
            else: d.append('C'+f(s.c1)+' '+f(s.c2)+' '+f(s.end_point))
        d.append('Z')
    return ''.join(d)
def soft(x0,y0,x1,y1):
    """Ausschnitt (entzerrte Fotopixel, relativ zum Ursprung) K-fach vergrößert und nachgeschärft"""
    sub=g2[y0*2:y1*2,x0*2:x1*2].astype(np.float32)
    up=cv2.resize(sub,None,fx=K/2,fy=K/2,interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(up,(0,0),K*0.5)
def level(sub, dark=False):
    lo,hi=np.percentile(sub,[50,99.7]) if not dark else np.percentile(sub,[0.3,50])
    return lo+(hi-lo)*(0.45 if dark else 0.55)
if __name__=='__main__':
    ks=keys(); out={'keys':[], 'labels':None}
    occupied=np.zeros(g.shape,np.uint8)
    for k in ks:
        ins=14
        x0,y0=int(k['x']-OX+ins),int(k['y']-OY+ins); x1,y1=int(k['x']-OX+k['w']-ins),int(k['y']-OY+k['h']-ins)
        dark=k['kind']=='second'
        s=soft(x0,y0,x1,y1); t=level(s,dark)
        m=((s<t) if dark else (s>t)).astype(np.uint8)
        # Glanzlichter der Tastenkante entfernen: alles, was den Rand des Ausschnitts berührt
        n,lab=cv2.connectedComponents(m)
        edge=set(lab[0,:])|set(lab[-1,:])|set(lab[:,0])|set(lab[:,-1]); edge.discard(0)
        if edge: m[np.isin(lab,list(edge))]=0
        k['path']=trace(m.astype(np.uint8), x0+OX, y0+OY)
        mg=8 if k['kind'] in('digit','second') else (6 if k['kind']=='op' else 2)
        if k['kind']=='fn':
            # schwarze Tasten: nur die Deckfläche (204×148, 5 px über der Schachtmitte) sperren, damit Unterlängen
            # der Beschriftung darüber (g von stat-reg/distr) nicht abgeschnitten werden
            fx,fy=k['x']+k['w']/2-102, k['y']+k['h']/2-74-(5 if True else 0)
            cv2.rectangle(occupied,(int(fx-OX-4),int(fy-OY+6)),(int(fx-OX+208),int(fy-OY+148+10)),1,-1)
        else:
            cv2.rectangle(occupied,(int(k['x']-OX-mg),int(k['y']-OY-mg)),(int(k['x']-OX+k['w']+mg),int(k['y']-OY+k['h']+mg)),1,-1)
        out['keys'].append(k)
    # blaue Zweitbeschriftungen: alles Helle außerhalb der Tasten
    Y0,Y1,X0,X1=1500-OY,3420-OY,850-OX,2200-OX
    sub=g[Y0:Y1,X0:X1].copy(); occ=occupied[Y0:Y1,X0:X1]
    nav=(slice(1560-OY-Y0,1950-OY-Y0),slice(1660-OX-X0,2180-OX-X0))
    bg=cv2.medianBlur(sub,51)
    s=soft(X0,Y0,X1,Y1)
    hi=np.percentile(sub[occ==0],99.5); lo=np.median(sub[occ==0]); t=lo+(hi-lo)*0.55
    print('label level',lo,hi,t)
    m=(s>t).astype(np.uint8)
    occK=cv2.resize(occ,None,fx=K,fy=K,interpolation=cv2.INTER_NEAREST); m[occK>0]=0
    m[nav[0].start*K:nav[0].stop*K, nav[1].start*K:nav[1].stop*K]=0
    # Glanzlichter an Tastenkanten entfernen: Flecken, die ganz im 11-px-Saum einer Taste liegen
    near=cv2.dilate(occK,np.ones((22*K+1,22*K+1),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(m)
    inside=np.bincount(lab[near>0].ravel(),minlength=n)
    for i in range(1,n):
        if inside[i]==st[i,cv2.CC_STAT_AREA]: m[lab==i]=0
    cv2.imwrite('/tmp/kp/labmask.png',m*255); json.dump(dict(x=X0+OX,y=Y0+OY,K=K),open('/tmp/kp/labmask.json','w'))
    out['labels']=trace(m, X0+OX, Y0+OY)
    out['nav']=dict(x=1705,y=1576,w=438,h=336)
    json.dump(out,open('traced.json','w'))
    ts=['// ERZEUGT aus dem Gerätefoto IMG_4995 (tools/keypad/trace.py) – nicht von Hand ändern.','// Tastenlage und Beschriftungen sind vom entzerrten Foto abgenommen (Koordinaten = Fotopixel).',
        "import type { Key } from '../machine/calc';","export type TKey = { id: Key; kind: 'fn' | 'digit' | 'op' | 'second'; x: number; y: number; w: number; h: number; d: string };",
        "export const VIEW = { x: 800, y: 1486, w: 1424, h: 2124 };","export const NAV = { x: 1705, y: 1576, w: 438, h: 336 };",
        'export const LABELS = '+json.dumps(out['labels'])+';','export const KEYS: TKey[] = [']
    for k in out['keys']: ts.append('  '+json.dumps(dict(id=k['id'],kind=k['kind'],x=k['x'],y=k['y'],w=k['w'],h=k['h'],d=k['path']))+',')
    ts.append('];'); open('traced.ts','w').write('\n'.join(ts)+'\n')
    # Vorschau
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="800 1480 1430 2140" width="1430" height="2140"><rect x="800" y="1480" width="1430" height="2140" fill="#252527"/>']
    col={'fn':'#121213','digit':'#8f9297','op':'#535e6b','second':'#a9c6ef'}
    for k in out['keys']:
        svg.append(f'<rect x="{k["x"]}" y="{k["y"]}" width="{k["w"]}" height="{k["h"]}" rx="16" fill="{col[k["kind"]]}"/><path d="{k["path"]}" fill="{"#111" if k["kind"]=="second" else "#fff"}" fill-rule="evenodd"/>')
    svg.append(f'<path d="{out["labels"]}" fill="#a2c4ec" fill-rule="evenodd"/></svg>')
    open('prev.svg','w').write('\n'.join(svg))
    print(sum(len(k['path']) for k in out['keys'])+len(out['labels']))
