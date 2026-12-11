# Zeichnet Tastenbeschriftungen und blaue Zweitbeschriftungen aus den vier Nahaufnahmen nach.
# Lage der Tasten: Raster aus IMG_4995 (trace.py). Beschriftung jeder Taste wird relativ zur Deckfläche der Taste
# gemessen (gleiche Ebene, daher ohne Parallaxe) und auf die Rastertaste gesetzt.
import cv2, numpy as np, json, potrace, sys, os
DBG=os.environ.get('DBG'); os.makedirs('/tmp/hi/dbg',exist_ok=True)
from hi import crop, pick, cands, CEN, K, OX, OY
IDS=[['2nd','mode','del',None,None],['lnlog','math','data',None,None],['exp','ee','fact','table','clear'],['pi','sin','cos','tan','div'],['pow','frac','lpar','rpar','mul'],
     ['sq','7','8','9','sub'],['xvar','4','5','6','add'],['sto','1','2','3','toggle'],['on','0','dot','neg','enter']]
CX=[962,1237,1512,1787,2062]
ROW=[1635,1858,2081,2304,2526,2747,2974,3198,3422]; DIG=[2756,3003,3250,3497]
SIZE={'fn':(214,162),'digit':(204,174),'op':(207,153),'second':(207,153)}
def keys():
    out=[]
    for r,row in enumerate(IDS):
        for c,k in enumerate(row):
            if not k: continue
            dig=r>=5 and 1<=c<=3
            kind='digit' if dig else ('op' if c==4 and r>=3 else ('second' if k=='2nd' else 'fn'))
            w,h=SIZE[kind]; cy=DIG[r-5] if dig else ROW[r]
            out.append(dict(id=k,kind=kind,x=CX[c]-w/2,y=cy-h/2,w=w,h=h,r=r,c=c,cx=CX[c],cy=cy))
    return out
def trace(mask, ox, oy):
    bm=potrace.Bitmap(~mask.astype(bool)); pl=bm.trace(turdsize=int(8*K*K),alphamax=1.0,opttolerance=0.4)
    d=[]; f=lambda p: f"{(p.x/K+ox):.1f} {(p.y/K+oy):.1f}"
    for curve in pl:
        d.append('M'+f(curve.start_point))
        for s in curve.segments:
            d.append('L'+f(s.c)+'L'+f(s.end_point) if s.is_corner else 'C'+f(s.c1)+' '+f(s.c2)+' '+f(s.end_point))
        d.append('Z')
    return ''.join(d)
def _bbox(comp,x0,y0):
    cs=comp.sum(0); rs=comp.sum(1)
    cols=np.where(cs>0.5*cs.max())[0]; rows=np.where(rs>0.5*rs.max())[0]
    return (x0+cols[0]/K, y0+rows[0]/K, x0+(cols[-1]+1)/K, y0+(rows[-1]+1)/K)
def _center_comp(m):
    H,W=m.shape; n,lab=cv2.connectedComponents(m)
    sub=lab[H//2-30:H//2+30,W//2-30:W//2+30]; v=sub[sub>0]
    if len(v)==0: return None
    return lab==np.bincount(v).argmax()
def face_box(k):
    """Liefert (Deckfläche+Wand, Schacht) als Rechtecke in Modellkoordinaten; Schacht nur bei schwarzen Tasten."""
    E=34; x0,y0=k['cx']-k['w']/2-E,k['cy']-k['h']/2-E
    g=cv2.GaussianBlur(crop(k['src'],x0,y0,x0+k['w']+2*E,y0+k['h']+2*E),(0,0),K*1.2)
    H,W=g.shape; core=g[H//2-int(40*K):H//2+int(40*K),W//2-int(60*K):W//2+int(60*K)]
    ring=np.percentile(g,2.5); face=np.percentile(core,35 if k['kind']=='fn' else 50)
    blob=None; inner=(g>ring+0.45*(face-ring)).astype(np.uint8)
    if k['kind']=='fn':
        body=np.median(np.concatenate([g[:8].ravel(),g[-8:].ravel(),g[:,:8].ravel(),g[:,-8:].ravel()]))
        bm=_center_comp((g<(face+body)/2).astype(np.uint8))
        if bm is None: return None,None
        blob=_bbox(bm,x0,y0)
        inner&=cv2.erode(bm.astype(np.uint8),np.ones((int(2*K)+1,int(2*K)+1),np.uint8))
    if face-ring<6: return None,blob
    c=_center_comp(inner)
    return (None if c is None else _bbox(c,x0,y0)), blob
if __name__=='__main__':
    ks=keys()
    for k in ks:
        k['src'],_=pick(k['cx'],k['cy']); k['box'],k['blob']=face_box(k)
    FS={'fn':(202.0,146.0)}
    for kind in ('digit','op','second'):
        bb=[k['box'] for k in ks if k['kind']==kind and k['box']]
        ws=sorted(x[2]-x[0] for x in bb); hs=sorted(x[3]-x[1] for x in bb)
        FS[kind]=(ws[len(ws)//6], hs[len(hs)//6])
    print('Deckfläche',{k:(round(v[0],1),round(v[1],1)) for k,v in FS.items()})
    # Parallaxe je Nahaufnahme aus den hellen Tasten (Deckfläche gegen Raster): Versatz = a·(Taste − Bildmitte) + b
    from hi import Hs, Q
    PAR={}
    def measure(k,src):
        kk=dict(k); kk['src']=src; b,_=face_box(kk)
        fw,fh=FS[k['kind']]; ocx,ocy=CEN[src]
        if b is None or abs((b[2]-b[0])-fw)>22 or abs((b[3]-b[1])-fh)>22: return None
        fx0 = b[2]-fw if k['cx']>=ocx else b[0]; fy0 = b[3]-fh if k['cy']>=ocy else b[1]
        return fx0+fw/2-k['cx'], fy0+fh/2-k['cy']
    for src in Hs:
        hh,ww=Q[src].shape[:2]; rows=[]; rhs=[]
        for k in ks:
            if k['kind']=='fn': continue
            p=cv2.perspectiveTransform(np.float32([[[(k['cx']-OX)*2,(k['cy']-OY)*2]]]),np.linalg.inv(Hs[src]))[0,0]
            if min(p[0],p[1],ww-p[0],hh-p[1])<150: continue
            m=measure(k,src)
            if m is None: continue
            rows+= [[k['cx']-CEN[src][0],1,0],[k['cy']-CEN[src][1],0,1]]; rhs+=[m[0],m[1]]
        sol,res,_,_=np.linalg.lstsq(np.array(rows,float),np.array(rhs,float),rcond=None)
        r=np.array(rows)@sol-np.array(rhs)
        PAR[src]=sol; print(src,'Parallaxe a=%.4f b=(%.1f,%.1f) n=%d rms=%.1f'%(sol[0],sol[1],sol[2],len(rhs)//2,np.sqrt((r**2).mean())))
    out={'keys':[]}
    for k in ks:
        fw,fh=FS[k['kind']]; src=k['src']; m=measure(k,src) if k['kind']!='fn' else None
        if m is None:
            a_,bx,by=PAR[src]; m=(a_*(k['cx']-CEN[src][0])+bx, a_*(k['cy']-CEN[src][1])+by); k['how']='modell'
        else: k['how']='gemessen'
        fx0,fy0=k['cx']+m[0]-fw/2, k['cy']+m[1]-fh/2
        ins=4
        def keymask(src):
            mm=measure(k,src) if k['kind']!='fn' else None
            if mm is None: a_,bx,by=PAR[src]; mm=(a_*(k['cx']-CEN[src][0])+bx, a_*(k['cy']-CEN[src][1])+by)
            fx,fy=k['cx']+mm[0]-fw/2, k['cy']+mm[1]-fh/2
            x0,y0,x1,y1=fx+ins,fy+ins,fx+fw-ins,fy+fh-ins
            g=cv2.GaussianBlur(cv2.medianBlur(crop(src,x0,y0,x1,y1),5),(0,0),1.2).astype(np.float32)
            if k['kind']=='second':
                # glänzend schwarzer Druck auf Blau: über den Blau-Anteil trennen (Druck ist farblos)
                c=cv2.medianBlur(crop(src,x0,y0,x1,y1,True),5); g=cv2.GaussianBlur(c[...,0].astype(np.float32)-c[...,2].astype(np.float32),(0,0),2.0)
                lo,hi=np.percentile(g,[1,50]); t=lo+0.5*(hi-lo); m=cv2.morphologyEx((g<t).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
            else: lo,hi=np.percentile(g,[50,99.6]); t=lo+0.55*(hi-lo); m=(g>t).astype(np.uint8)
            bgs=g[m==0].std()+1e-3
            return (hi-lo)/bgs, m, x0, y0, fx, fy
        best=max((keymask(sr)+(sr,) for sr in (cands(k['x']-8,k['y']-8,k['x']+k['w']+8,k['y']+k['h']+8) or [k['src']])), key=lambda v:v[0])
        _,m,x0,y0,fx0,fy0,k['src']=best
        # Glanzlichter der Tastenkante: Flecken, die überwiegend im 9-px-Randstreifen liegen
        band=np.ones(m.shape,bool); q=int(9*K); band[q:-q,q:-q]=False
        n,lab,st,_=cv2.connectedComponentsWithStats(m)
        inb=np.bincount(lab[band].ravel(),minlength=n)
        for i in range(1,n):
            if inb[i]>0.6*st[i,cv2.CC_STAT_AREA]: m[lab==i]=0
        # Deckfläche → Rastertaste
        dx,dy=k['cx']-(fx0+fw/2),k['cy']-(fy0+fh/2)
        k['path']=trace(m,x0+dx,y0+dy)
        import re
        nn=[float(v) for v in re.findall(r'-?\d+\.?\d*',k['path'])]; lx=(min(nn[0::2])+max(nn[0::2]))/2-k['cx'] if nn else 0; ly=(min(nn[1::2])+max(nn[1::2]))/2-k['cy'] if nn else 0
        print(f"{k['id']:7s} {k['src']} {k['how']} shift=({dx:+.1f},{dy:+.1f}) Beschriftung zur Tastenmitte=({lx:+.1f},{ly:+.1f})")
        out['keys'].append({a:k[a] for a in ('id','kind','x','y','w','h','path')})
    # ---- blaue Zweitbeschriftungen: Form aus den Nahaufnahmen, Lage wie in IMG_4995 ----
    lm=cv2.imread('/tmp/kp/labmask.png',0)>0; LJ=json.load(open('/tmp/kp/labmask.json')); LX,LY=LJ['x'],LJ['y']
    grp=cv2.dilate(lm.astype(np.uint8),np.ones((int(8*K),int(26*K)),np.uint8))
    n,lab,st,_=cv2.connectedComponentsWithStats(grp)
    paths=[]
    for i in range(1,n):
        x,y,w,h=st[i,:4]; P=14
        gx0,gy0,gx1,gy1=LX+x/K-P,LY+y/K-P,LX+(x+w)/K+P,LY+(y+h)/K+P
        def labmask(src):
            c=cv2.medianBlur(crop(src,gx0,gy0,gx1,gy1,True),5)
            g=cv2.GaussianBlur(cv2.cvtColor(c,cv2.COLOR_BGR2GRAY),(0,0),1.2).astype(np.float32)
            lo,hi=np.percentile(g,[50,99.3]); m=(g>(lo+hi)/2).astype(np.uint8)
            # Blau-Anteil trennt die Beschriftung von farblosen Glanzlichtern
            br=cv2.GaussianBlur(c[...,0].astype(np.float32)-c[...,2].astype(np.float32),(0,0),K*0.8)
            bl,bh=np.percentile(br,[50,99.3]); blue=cv2.dilate((br>bl+0.22*(bh-bl)).astype(np.uint8),np.ones((int(8*K)+1,)*2,np.uint8))
            return (hi-lo)/(g[m==0].std()+1e-3), m&blue
        cc=cands(gx0,gy0,gx1,gy1) or [pick((gx0+gx1)/2,(gy0+gy1)/2)[0]]
        sc,m,src=max((labmask(sr)+(sr,) for sr in cc), key=lambda v:v[0]); dist=0
        # Lage: gegen die Maske aus IMG_4995 ausrichten (±12 px)
        ref=np.zeros(m.shape,np.float32); sy,sx=int(round((gy0-LY)*K)),int(round((gx0-LX)*K))
        sub=(lab[max(0,sy):sy+m.shape[0],max(0,sx):sx+m.shape[1]]==i)&lm[max(0,sy):sy+m.shape[0],max(0,sx):sx+m.shape[1]]
        ref[max(0,-sy):max(0,-sy)+sub.shape[0],max(0,-sx):max(0,-sx)+sub.shape[1]]=sub
        S=int(12*K); rb=cv2.GaussianBlur(ref,(0,0),K*1.5); mb=cv2.GaussianBlur(m.astype(np.float32),(0,0),K*1.5)
        r=cv2.matchTemplate(cv2.copyMakeBorder(mb,S,S,S,S,cv2.BORDER_CONSTANT),rb,cv2.TM_CCORR_NORMED)
        _,score,_,loc=cv2.minMaxLoc(r); dx,dy=(loc[0]-S),(loc[1]-S)      # m um (dx,dy) verschoben gegenüber ref
        if score<0.6 or ref.sum()<40*K*K: continue
        # nur, was zur Gruppe gehört: 4 px um die alte Maske, nicht auf Tasten (dort sitzen Glanzlichter der Kanten)
        near=cv2.dilate(ref.astype(np.uint8),np.ones((int(8*K)+1,int(8*K)+1),np.uint8))
        near=np.roll(np.roll(near,dy,0),dx,1)
        for kk in ks:
            a0=int((kk['x']-3-gx0)*K)+dx; b0=int((kk['y']-3-gy0)*K)+dy; a1=int((kk['x']+kk['w']+3-gx0)*K)+dx; b1=int((kk['y']+kk['h']+3-gy0)*K)+dy
            if a1>0 and b1>0 and a0<m.shape[1] and b0<m.shape[0]: near[max(0,b0):max(0,b1),max(0,a0):max(0,a1)]=0
        m0=m.copy(); m&=near
        if DBG: cv2.imwrite(f'/tmp/hi/dbg/g{i}.png',cv2.hconcat([g.astype(np.uint8),m0*255,m*255]))
        paths.append(trace(m,gx0-dx/K,gy0-dy/K))
        print('Label',i,src,int(dist),'dx,dy=%.1f,%.1f score=%.2f'%(dx/K,dy/K,score))
    out['labels']=''.join(paths)
    json.dump(out,open('keys_hi.json','w'))
    svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="800 1480 1430 2140" width="1430" height="2140"><rect x="800" y="1480" width="1430" height="2140" fill="#252527"/>']
    col={'fn':'#121213','digit':'#8f9297','op':'#535e6b','second':'#a9c6ef'}
    for k in out['keys']:
        svg.append(f'<rect x="{k["x"]}" y="{k["y"]}" width="{k["w"]}" height="{k["h"]}" rx="16" fill="{col[k["kind"]]}"/><path d="{k["path"]}" fill="{"#111" if k["kind"]=="second" else "#fff"}" fill-rule="evenodd"/>')
    svg.append(f'<path d="{out["labels"]}" fill="#a2c4ec" fill-rule="evenodd"/>')
    svg.append('</svg>'); open('prev.svg','w').write('\n'.join(svg))

    ts=['// ERZEUGT aus den Nahaufnahmen IMG_5078–5081 (tools/keypad/trace_hi.py) – nicht von Hand ändern.','// Tastenlage: Raster aus IMG_4995. Beschriftungen: Umrisse aus den Nahaufnahmen (Koordinaten = Modellpixel).',
        "import type { Key } from '../machine/calc';","export type TKey = { id: Key; kind: 'fn' | 'digit' | 'op' | 'second'; x: number; y: number; w: number; h: number; d: string };",
        "export const VIEW = { x: 800, y: 1486, w: 1424, h: 2124 };","export const NAV = { x: 1705, y: 1576, w: 438, h: 336 };",
        'export const LABELS = '+json.dumps(out['labels'])+';','export const KEYS: TKey[] = [']
    for k in out['keys']: ts.append('  '+json.dumps(dict(id=k['id'],kind=k['kind'],x=k['x'],y=k['y'],w=k['w'],h=k['h'],d=k['path']))+',')
    ts.append('];'); open('traced.ts','w').write('\n'.join(ts)+'\n')
