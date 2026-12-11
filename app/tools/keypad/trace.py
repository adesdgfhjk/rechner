import cv2, numpy as np, json, potrace
a=cv2.imread('rect.png'); OX,OY=700,1400
g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)
IDS=[['2nd','mode','del',None,None],['lnlog','math','data',None,None],['exp','ee','fact','table','clear'],['pi','sin','cos','tan','div'],['pow','frac','lpar','rpar','mul'],
     ['sq','7','8','9','sub'],['xvar','4','5','6','add'],['sto','1','2','3','toggle'],['on','0','dot','neg','enter']]
CX=[962,1237,1512,1787,2062]
ROW=[1635,1858,2081,2304,2526,2747,2974,3198,3422]; DIG=[2756,3003,3250,3497]
SIZE={'fn':(204,152),'digit':(198,169),'op':(196,150),'second':(200,150)}
K=4
def keys():
    out=[]
    for r,row in enumerate(IDS):
        for c,k in enumerate(row):
            if not k: continue
            dig=r>=5 and 1<=c<=3
            kind='digit' if dig else ('op' if c==4 and r>=3 else ('second' if k=='2nd' else 'fn'))
            w,h=SIZE[kind]; cy=DIG[r-5] if dig else ROW[r]
            out.append(dict(id=k,kind=kind,x=CX[c]-w/2,y=cy-h/2,w=w,h=h,r=r,c=c))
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
def soft(sub):
    up=cv2.resize(sub,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC)
    return cv2.GaussianBlur(up,(0,0),K*0.9)
def level(sub, dark=False):
    lo,hi=np.percentile(sub,[50,99.7]) if not dark else np.percentile(sub,[0.3,50])
    return (lo+hi)/2
if __name__=='__main__':
    ks=keys(); out={'keys':[], 'labels':None}
    occupied=np.zeros(g.shape,np.uint8)
    for k in ks:
        ins=16
        x0,y0=int(k['x']-OX+ins),int(k['y']-OY+ins); x1,y1=int(k['x']-OX+k['w']-ins),int(k['y']-OY+k['h']-ins)
        sub=g[y0:y1,x0:x1]; dark=k['kind']=='second'
        s=soft(sub); t=level(s,dark)
        m=(s<t) if dark else (s>t)
        k['path']=trace(m.astype(np.uint8), x0+OX, y0+OY)
        mg=12 if k['kind'] in('digit','second') else (7 if k['kind']=='fn' else 3)
        cv2.rectangle(occupied,(int(k['x']-OX-mg),int(k['y']-OY-mg)),(int(k['x']-OX+k['w']+mg),int(k['y']-OY+k['h']+mg)),1,-1)
        out['keys'].append(k)
    # blaue Zweitbeschriftungen: alles Helle außerhalb der Tasten
    Y0,Y1,X0,X1=1500-OY,3420-OY,850-OX,2200-OX
    sub=g[Y0:Y1,X0:X1].copy(); occ=occupied[Y0:Y1,X0:X1]
    nav=(slice(1560-OY-Y0,1950-OY-Y0),slice(1660-OX-X0,2180-OX-X0))
    bg=cv2.medianBlur(sub,51)
    s=soft(sub); t=K and None
    hi=np.percentile(sub[occ==0],99.5); lo=np.median(sub[occ==0]); t=(lo+hi)/2
    print('label level',lo,hi,t)
    m=(s>t).astype(np.uint8)
    occK=cv2.resize(occ,None,fx=K,fy=K,interpolation=cv2.INTER_NEAREST); m[occK>0]=0
    m[nav[0].start*K:nav[0].stop*K, nav[1].start*K:nav[1].stop*K]=0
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
