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
SIZE={'fn':(204,148),'digit':(203,172),'op':(201,149),'second':(206,154)}   # gemessene Deckfläche + 2 (vorher: Schacht samt Schatten → zu groß)
def keys():
    out=[]
    for r,row in enumerate(IDS):
        for c,k in enumerate(row):
            if not k: continue
            dig=r>=5 and 1<=c<=3
            kind='digit' if dig else ('op' if c==4 and r>=3 else ('second' if k=='2nd' else 'fn'))
            w,h=SIZE[kind]; cy=DIG[r-5] if dig else ROW[r]
            if kind=='fn': cy-=5      # gemessen wurde der Schacht samt Schatten; die Taste selbst sitzt 5 px höher
            cy-={'add':6,'toggle':8,'enter':7,'2nd':8}.get(k,0)   # Deckfläche in den Nahaufnahmen gemessen (IMG_5078/5080)
            out.append(dict(id=k,kind=kind,x=CX[c]-w/2,y=cy-h/2,w=w,h=h,r=r,c=c,cx=CX[c],cy=cy))
    return out
def regbox(m, only=False):
    """Platzhalter-Kästchen (rechteckiger Ring) durch ein sauberes Rechteck mit gleichmäßiger Strichstärke ersetzen.
    only=True: liefert nur die Kästchen."""
    m=m.astype(np.uint8).copy(); boxes=np.zeros_like(m)
    cs,hier=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
    if hier is None: return m
    hier=hier[0]
    for i,c in enumerate(cs):
        if hier[i][3]!=-1: continue                       # nur Außenkonturen
        kids=[j for j in range(len(cs)) if hier[j][3]==i and cv2.contourArea(cs[j])>4*K*K]
        if len(kids)!=1: continue
        x,y,w,h=cv2.boundingRect(c); hx,hy,hw,hh=cv2.boundingRect(cs[kids[0]])
        if not (7*K<=w<=46*K and 7*K<=h<=50*K): continue
        ao=cv2.contourArea(c); ah=cv2.contourArea(cs[kids[0]])
        if ao<0.88*w*h or ah<0.80*hw*hh: continue          # außen und innen müssen nahezu rechteckig sein
        t=np.mean([hx-x,hy-y,(x+w)-(hx+hw),(y+h)-(hy+hh)])
        if t<1.2*K or t>0.3*min(w,h): continue
        t=int(round(t))
        cv2.drawContours(m,[c],-1,0,-1)
        m[y:y+h,x:x+w]=1; m[y+t:y+h-t,x+t:x+w-t]=0
        boxes[y:y+h,x:x+w]=1; boxes[y+t:y+h-t,x+t:x+w-t]=0
    return boxes if only else m
def trace(mask, ox, oy):
    mask=regbox(mask)
    box=regbox(mask); mask=(cv2.GaussianBlur(mask.astype(np.float32),(0,0),2.2)>0.5).astype(np.uint8)      # Kontur glätten
    mask=regbox(mask)  # Kästchen nach dem Glätten wieder scharfkantig (Druckrand ist nicht gezackt)
    bm=potrace.Bitmap(~mask.astype(bool)); pl=bm.trace(turdsize=int(2.5*K*K),alphamax=1.0,opttolerance=0.4)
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
        fw,fh=FS[k['kind']]
        from skew import skew
        cs=cands(k['x']-8,k['y']-8,k['x']+k['w']+8,k['y']+k['h']+8) or [k['src']]
        def facepos(src):
            if k['kind']=='fn': return k['cx']-fw/2, k['cy']-fh/2          # Lage folgt später aus den Satzregeln
            mm=measure(k,src)
            if mm is None: a_,bx,by=PAR[src]; mm=(a_*(k['cx']-CEN[src][0])+bx, a_*(k['cy']-CEN[src][1])+by)
            return k['cx']+mm[0]-fw/2, k['cy']+mm[1]-fh/2
        def keymask(src,ang=0.0):
            fx,fy=facepos(src); ins=4 if k['kind']!='fn' else -2
            x0,y0,x1,y1=fx+ins,fy+ins,fx+fw-ins,fy+fh-ins
            c=crop(src,x0,y0,x1,y1,True)
            if ang: c=cv2.warpAffine(c,cv2.getRotationMatrix2D((c.shape[1]/2,c.shape[0]/2),ang,1.0),(c.shape[1],c.shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
            c=cv2.medianBlur(c,5)
            if k['kind']=='second':
                # glänzend schwarzer Druck auf Blau: Abstand zur Tastenfarbe (Lab), entrauscht; Glanzstellen im Strich schließen
                cd=cv2.fastNlMeansDenoisingColored(c,None,10,10,7,21); lab_=cv2.cvtColor(cd,cv2.COLOR_BGR2LAB).astype(np.float32)
                med=np.median(lab_.reshape(-1,3),axis=0); dist=cv2.GaussianBlur(np.linalg.norm(lab_-med,axis=2),(0,0),2.0)
                thr,_=cv2.threshold(np.clip(dist*4,0,255).astype(np.uint8),0,255,cv2.THRESH_BINARY+cv2.THRESH_OTSU)
                m=(dist*4>thr*0.8).astype(np.uint8)
                m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2.5*K)|1,)*2))
                # kleine Löcher (Glanz) füllen, die Punze des d bleibt
                inv=1-m; nn_,ll_,ss_,_=cv2.connectedComponentsWithStats(inv)
                for j_ in range(1,nn_):
                    if ss_[j_,cv2.CC_STAT_AREA]<45*K*K: m[ll_==j_]=1
                m=cv2.medianBlur(m*255,int(2.5*K)|1)//255
                g=255-np.clip(dist*4,0,255); lo,hi=0.0,255.0
            else:
                g=cv2.GaussianBlur(cv2.cvtColor(c,cv2.COLOR_BGR2GRAY),(0,0),1.2).astype(np.float32)
                lo,hi=np.percentile(g,[50,99.6]); m=(g>lo+0.66*(hi-lo)).astype(np.uint8)
            band=np.ones(m.shape,bool); q=int((9 if k['kind']!='fn' else 14)*K); band[q:-q,q:-q]=False
            n,lab,st,_=cv2.connectedComponentsWithStats(m); inb=np.bincount(lab[band].ravel(),minlength=n)
            Hm,Wm=m.shape; e6=int(6*K)
            for i in range(1,n):
                x_,y_,w_,h_,a_=st[i]
                glint = h_<6*K and w_>22*K                                   # dünner waagerechter Strich = Glanzkante
                atedge = x_<e6 or y_<e6 or x_+w_>Wm-e6 or y_+h_>Hm-e6        # reicht bis an den Rand der Tastenfläche
                if inb[i]>0.5*a_ or a_<8*K*K or (k['kind']=='fn' and (glint and y_<Hm*0.25 or atedge)): m[lab==i]=0
            m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
            return (hi-lo)/(g[m==0].std()+1e-3), m, x0, y0
        al=[keymask(sr)+(sr,) for sr in cs]; top=max(v[0] for v in al); src=next(v for v in al if v[0]>=0.6*top)[-1]; k['src']=src
        # Schräglage (Taste sitzt im Gerät leicht verdreht): Mittel über die Aufnahmen, nur plausible Werte
        from skew import baseline
        BARS=('sub','div','frac','neg','add')                      # klare Waagerechte: Profil allein genügt
        TEXT=('mode','del','lnlog','math','data','exp','ee','table','clear','sin','cos','tan','fact','xvar','sto','on','enter')
        ang=0.0; face_only=True
        if k['id'] in BARS:
            v=[skew(x[1])[0] for x in al]; v=[x for x in v if abs(x)<=1.8]
            if v: ang=float(np.mean(v)); face_only=False
        elif k['id'] in TEXT:
            # Text: nur begradigen, wenn Profil und Grundlinie übereinstimmen (sonst ist die Messung unsicher → unverändert)
            v=[]
            for x in al:
                p_=skew(x[1])[0]; b_,n_=baseline(x[1],K)
                if b_ is not None and n_>=4 and abs(p_-b_)<=0.3 and abs(p_)<=1.8: v.append((p_+b_)/2)
            if v: ang=float(np.mean(v))
            face_only=False
        if face_only:
            # Kursive, Ziffern und Symbole ohne klare Waagerechte: Winkel der Tastenfläche (helle Tasten), sonst 0
            ang=0.0
            if k['kind']!='fn':
                fa=[]
                for sr in cs:
                    E=30; gg=cv2.GaussianBlur(crop(sr,k['x']-E,k['y']-E,k['x']+k['w']+E,k['y']+k['h']+E),(0,0),3)
                    HH,WW=gg.shape; ring=np.percentile(gg,2.5); face=np.median(gg[HH//2-80:HH//2+80,WW//2-120:WW//2+120])
                    cc=_center_comp((gg>ring+0.45*(face-ring)).astype(np.uint8))
                    if cc is None: continue
                    cc=cv2.morphologyEx(cc.astype(np.uint8),cv2.MORPH_OPEN,np.ones((25,25),np.uint8))
                    cn=cv2.findContours(cc,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0]
                    if not cn: continue
                    (_,_),(rw,rh),ra=cv2.minAreaRect(max(cn,key=cv2.contourArea))
                    ra=((ra+45)%90)-45
                    if abs(ra)<=1.8 and abs(max(rw,rh)/K-fw)<25: fa.append(ra)
                ang=float(np.mean(fa)) if fa else 0.0
        _,m,x0,y0=keymask(src,ang); fx0,fy0=facepos(src)
        ys,xs=np.nonzero(m)
        dx,dy=k['cx']-(fx0+fw/2),k['cy']-(fy0+fh/2)
        if k['kind']=='fn' and len(xs):
            # Satzregeln für schwarze Tasten (aus den Messungen gemittelt): waagerecht mittig, senkrecht nach Grundlinie
            bx0,bx1,by0,by1=x0+xs.min()/K,x0+(xs.max()+1)/K,y0+ys.min()/K,y0+(ys.max()+1)/K
            cxl=(bx0+bx1)/2 - (11.6 if k['id'] in ('sin','cos','tan') else 0)   # ⁻¹ ragt rechts über: Rahmen sitzt 11,6 px rechts der Mitte
            dx=k['cx']-cxl
            if k['id'] in ('fact','sin','cos','tan'): dy=k['cy']+55.2-by1
            elif k['id'] in ('pi','frac','lpar','rpar','xvar'): dy=k['cy']+{'pi':-1.8,'frac':-1.5,'lpar':-4.1,'rpar':-4.1,'xvar':-0.9}[k['id']]-(by0+by1)/2
            else:
                n,lab,st,_=cv2.connectedComponentsWithStats(m)
                big=[i for i in range(1,n) if st[i,cv2.CC_STAT_AREA]>30*K*K]; i0=min(big,key=lambda i:st[i,cv2.CC_STAT_LEFT])
                base=y0+(st[i0,cv2.CC_STAT_TOP]+st[i0,cv2.CC_STAT_HEIGHT])/K
                dy=k['cy']+25.2-base
        k['how']=f"{ang:+.2f}°"
        if DBG and k['id'] in ('sto','mode','math'): cv2.imwrite(f"/tmp/hi/dbg/DBGK_{k['id']}.png",m*255)
        k['path']=trace(m,x0+dx,y0+dy)
        import re
        nn=[float(v) for v in re.findall(r'-?\d+\.?\d*',k['path'])]; lx=(min(nn[0::2])+max(nn[0::2]))/2-k['cx'] if nn else 0; ly=(min(nn[1::2])+max(nn[1::2]))/2-k['cy'] if nn else 0
        print(f"{k['id']:7s} {k['src']} {k['how']} shift=({dx:+.1f},{dy:+.1f}) Beschriftung zur Tastenmitte=({lx:+.1f},{ly:+.1f})")
        out['keys'].append({a:k[a] for a in ('id','kind','x','y','w','h','path')})
    # 2nd: In den Nahaufnahmen glänzt der schwarze Druck (ungleichmäßiger Umriss). Im Gesamtfoto IMG_4995 ist er gleichmäßig
    # dunkel → dessen Umriss nehmen und auf die gemessene Lage (Rahmenmitte +4,5/−2,2 zur Tastenmitte) setzen.
    import re as _re2
    old95={o['id']:o for o in json.load(open('/tmp/kp/traced.json'))['keys']}['2nd']['path']
    nums=[float(v) for v in _re2.findall(r'-?\d+\.?\d*',old95)]; bx=(min(nums[0::2])+max(nums[0::2]))/2; by=(min(nums[1::2])+max(nums[1::2]))/2
    k2=next(k for k in ks if k['id']=='2nd'); tx,ty=k2['cx']+4.5-bx,k2['cy']-2.2-by
    def _mv(mt):
        v=[float(q) for q in mt.group(2).split()]
        return mt.group(1)+' '.join(f"{(q+tx) if j%2==0 else (q+ty):.1f}" for j,q in enumerate(v))
    next(o for o in out['keys'] if o['id']=='2nd')['path']=_re2.sub(r'([MLC])([-0-9. ]+)',_mv,old95)
    # „(“ ist das Spiegelbild von „)“ (auf der „(“-Taste sitzt im Foto ein Staubkorn im Strich) → identische Größe und Höhe
    import re as _re
    kp={k['id']:k for k in ks}; rp=next(o for o in out['keys'] if o['id']=='rpar'); lp=next(o for o in out['keys'] if o['id']=='lpar')
    cxr,cxl=kp['rpar']['cx'],kp['lpar']['cx']
    def _mir(mt):
        cmd=mt.group(1); nums=[float(v) for v in mt.group(2).split()]
        return cmd+' '.join(f"{(cxl-(v-cxr)) if j%2==0 else v:.1f}" for j,v in enumerate(nums))
    lp['path']=_re.sub(r'([MLC])([-0-9. ]+)',_mir,rp['path'])
    # ---- blaue Zweitbeschriftungen: Form aus den Nahaufnahmen, Lage wie in IMG_4995 ----
    lm=cv2.imread('/tmp/kp/labmask.png',0)>0; LJ=json.load(open('/tmp/kp/labmask.json')); LX,LY=LJ['x'],LJ['y']
    grp=cv2.dilate(lm.astype(np.uint8),np.ones((int(8*K),int(26*K)),np.uint8))
    # Guter i-Punkt (aus „distr“) als Vorlage für insert und quit
    def xtop_of(msk):
        n_,l_,s_,_=cv2.connectedComponentsWithStats(msk.astype(np.uint8)); tops=[s_[j,cv2.CC_STAT_TOP] for j in range(1,n_) if s_[j,cv2.CC_STAT_AREA]>60*K*K]
        h_,e_=np.histogram(tops,bins=np.arange(min(tops)-K,max(tops)+3*K,2*K)); b_=int(h_.argmax()); sel=[t for t in tops if e_[b_]<=t<e_[b_+1]]
        return float(np.mean(sel))
    n_,l_,s_,c_=cv2.connectedComponentsWithStats(lm.astype(np.uint8))
    jd=min(range(1,n_),key=lambda j:(c_[j][0]/K+LX-1600)**2+(c_[j][1]/K+LY-1727)**2)
    dx0,dy0,dw,dh=s_[jd,:4]; DOT=(l_[dy0:dy0+dh,dx0:dx0+dw]==jd).astype(np.uint8)
    reg=lm[int((1700-LY)*K):int((1790-LY)*K),int((1540-LX)*K):int((1665-LX)*K)]
    DOT_OFF=(c_[jd][1]-int((1700-LY)*K))-xtop_of(reg)          # Punktmitte relativ zur x-Höhe (negativ = darüber)
    def fix_i(msk, which):
        n2,l2,s2,_=cv2.connectedComponentsWithStats(msk); big=sorted([j for j in range(1,n2) if s2[j,cv2.CC_STAT_AREA]>40*K*K],key=lambda j:s2[j,cv2.CC_STAT_LEFT])
        j=big[which]; xt=xtop_of(msk); x,y,w,h=s2[j,:4]
        comp=(l2==j); low=comp.copy(); low[:int(xt+3*K)]=False; xs_=np.nonzero(low)[1]; cx=xs_.mean()
        # alles über der x-Höhe im Bereich des Stamms entfernen (alter Punkt, auch wenn er mit dem Stamm verschmolzen war)
        x0_,x1_=int(cx-5*K),int(cx+5*K); msk[:int(xt-0.3*K),x0_:x1_]=0
        py=int(round(xt+DOT_OFF-dh/2)); px=int(round(cx-dw/2))
        if py>=0: msk[py:py+dh,px:px+dw]|=DOT
        return msk
    n,lab,st,_=cv2.connectedComponentsWithStats(grp)
    paths=[]; groups=[]
    for i in range(1,n):
        x,y,w,h=st[i,:4]; P=14
        gx0,gy0,gx1,gy1=LX+x/K-P,LY+y/K-P,LX+(x+w)/K+P,LY+(y+h)/K+P
        def bluecomp(mm,br,bl,bh):
            # farblose Glanzlichter verwerfen: je zusammenhängendem Teil muss der mittlere Blau-Anteil stimmen
            nn_,ll_,ss_,_=cv2.connectedComponentsWithStats(mm.astype(np.uint8)); out_=mm.astype(np.uint8).copy()
            sums=np.bincount(ll_.ravel(),weights=br.ravel(),minlength=nn_)
            for j_ in range(1,nn_):
                if sums[j_]/ss_[j_,cv2.CC_STAT_AREA] < bl+0.12*(bh-bl): out_[ll_==j_]=0
            return out_
        def labmask(src):
            c=cv2.fastNlMeansDenoisingColored(crop(src,gx0,gy0,gx1,gy1,True),None,7,7,7,21)
            g=cv2.GaussianBlur(cv2.cvtColor(c,cv2.COLOR_BGR2GRAY),(0,0),1.1).astype(np.float32)
            lo,hi=np.percentile(g,[50,99.3]); m=(g>lo+0.66*(hi-lo)).astype(np.uint8)
            # Blau-Anteil trennt die Beschriftung von farblosen Glanzlichtern
            br=cv2.GaussianBlur(c[...,0].astype(np.float32)-c[...,2].astype(np.float32),(0,0),K*0.8)
            bl,bh=np.percentile(br,[50,99.3]); blue=cv2.dilate((br>bl+0.22*(bh-bl)).astype(np.uint8),np.ones((int(8*K)+1,)*2,np.uint8))
            tight=cv2.dilate((br>bl+0.25*(bh-bl)).astype(np.uint8),np.ones((int(4*K)+1,)*2,np.uint8))
            return (hi-lo)/(g[m==0].std()+1e-3), bluecomp(m,br,bl,bh), tight, g, lo, (br,bl,bh)
        cc=cands(gx0,gy0,gx1,gy1) or [pick((gx0+gx1)/2,(gy0+gy1)/2)[0]]
        al=[labmask(sr)+(sr,) for sr in cc]; top=max(v[0] for v in al); sc,m,tight,gg,glo,gblue,src=next(v for v in al if v[0]>=0.6*top); dist=0
        # Lage: gegen die Maske aus IMG_4995 ausrichten (±12 px)
        ref=np.zeros(m.shape,np.float32); sy,sx=int(round((gy0-LY)*K)),int(round((gx0-LX)*K))
        sub=(lab[max(0,sy):sy+m.shape[0],max(0,sx):sx+m.shape[1]]==i)&lm[max(0,sy):sy+m.shape[0],max(0,sx):sx+m.shape[1]]
        ref[max(0,-sy):max(0,-sy)+sub.shape[0],max(0,-sx):max(0,-sx)+sub.shape[1]]=sub
        S=int(12*K); rb=cv2.GaussianBlur(ref,(0,0),K*1.5); mb=cv2.GaussianBlur(m.astype(np.float32),(0,0),K*1.5)
        r=cv2.matchTemplate(cv2.copyMakeBorder(mb,S,S,S,S,cv2.BORDER_CONSTANT),rb,cv2.TM_CCORR_NORMED)
        _,score,_,loc=cv2.minMaxLoc(r); dx,dy=(loc[0]-S),(loc[1]-S)      # m um (dx,dy) verschoben gegenüber ref
        if score<0.6 or ref.sum()<40*K*K: continue
        # Schwelle neu aus der Beschriftung selbst (Kern der alten Maske), damit Glanzlichter im Ausschnitt sie nicht verschieben
        core=np.roll(np.roll(cv2.erode(ref.astype(np.uint8),np.ones((int(1.5*K)|1,)*2,np.uint8)),dy,0),dx,1)>0
        if core.sum()>20:
            # Untergrund: Ring um die Beschriftung (nicht der ganze Ausschnitt – der enthält dunkle Tasten)
            rfs=np.roll(np.roll(ref.astype(np.uint8),dy,0),dx,1)
            ring=(cv2.dilate(rfs,np.ones((int(18*K)|1,)*2,np.uint8))>0)&(cv2.dilate(rfs,np.ones((int(7*K)|1,)*2,np.uint8))==0)
            for kk in ks:
                a0=int((kk['x']-6-gx0)*K)+dx; b0=int((kk['y']-6-gy0)*K)+dy; a1=int((kk['x']+kk['w']+6-gx0)*K)+dx; b1=int((kk['y']+kk['h']+10-gy0)*K)+dy
                if a1>0 and b1>0: ring[max(0,b0):max(0,b1),max(0,a0):max(0,a1)]=False
            if ring.sum()>50: glo=np.median(gg[ring])
            wide=cv2.dilate(rfs,np.ones((int(4*K)|1,)*2,np.uint8))>0
            ghi=np.percentile(gg[wide],92); m=bluecomp(gg>glo+0.67*(ghi-glo),*gblue)
            # Schräglage der Beschriftung (nur wenn Profil und Grundlinie übereinstimmen)
            from skew import skew, baseline
            p_=skew(m&cv2.dilate(rfs,np.ones((int(8*K)|1,)*2,np.uint8)))[0]; b_,n_=baseline(m&cv2.dilate(rfs,np.ones((int(8*K)|1,)*2,np.uint8)),K)
            if b_ is not None and n_>=4 and abs(p_-b_)<=0.3 and 0.25<abs(p_)<=1.8:
                la=(p_+b_)/2; ys_,xs_=np.nonzero(rfs); R=cv2.getRotationMatrix2D((float(xs_.mean()),float(ys_.mean())),la,1.0)
                gg=cv2.warpAffine(gg,R,(gg.shape[1],gg.shape[0]),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
                gblue=(cv2.warpAffine(gblue[0],R,(gg.shape[1],gg.shape[0]),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),gblue[1],gblue[2])
                m=bluecomp(gg>glo+0.67*(ghi-glo),*gblue); print('   begradigt %.2f°'%la)
        # nur, was zur Gruppe gehört: 4 px um die alte Maske, nicht auf Tasten (dort sitzen Glanzlichter der Kanten)
        near=cv2.dilate(ref.astype(np.uint8),np.ones((int(15*K)+1,int(8*K)+1),np.uint8))   # senkrecht großzügiger: i-Punkte
        near=np.roll(np.roll(near,dy,0),dx,1)
        for kk in ks:
            # oben darf eine Unterlänge bis an die Tastenfläche reichen; unter der Taste (Glanzkante) zählt nur, was blau ist
            a0=int((kk['x']-3-gx0)*K)+dx; b0=int((kk['y']+7-gy0)*K)+dy; a1=int((kk['x']+kk['w']+3-gx0)*K)+dx; b1=int((kk['y']+kk['h']-5-gy0)*K)+dy
            if a1>0 and b1>0 and a0<m.shape[1] and b0<m.shape[0]: near[max(0,b0):max(0,b1),max(0,a0):max(0,a1)]=0
            # Streifen an der Tastenunterkante: dort sitzt die farblose Glanzkante direkt über der Beschriftung →
            # in diesem Streifen zählt nur, was Bildpunkt für Bildpunkt deutlich blau ist
            z0,z1=b1,int((kk['y']+kk['h']+12-gy0)*K)+dy
            if a1>0 and z1>0 and a0<m.shape[1] and z0<m.shape[0]:
                sl=(slice(max(0,z0),max(0,z1)),slice(max(0,a0),max(0,a1)))
                br_,bl_,bh_=gblue; strict=cv2.dilate((br_>bl_+0.42*(bh_-bl_)).astype(np.uint8),np.ones((int(1.0*K)|1,)*2,np.uint8))
                near[sl]&=np.roll(np.roll(strict,dy,0),dx,1)[sl]
        if DBG and gx0<1285<gx1 and gy0<1722<gy1:   # DOTDBG
            px,py=int((1285-gx0)*K)+dx,int((1722-gy0)*K)+dy; sl=(slice(py-16,py+16),slice(px-16,px+16))
            print('DOTDBG glo',glo,'ghi',ghi,'gg max',gg[sl].max(),'m',m[sl].sum(),'near',near[sl].sum(),'weak',weak[sl].sum())
            cv2.imwrite('/tmp/hi/dbg/dot.png',cv2.hconcat([np.clip(gg,0,255).astype(np.uint8),m*255,near*255]))
        m0=m.copy(); m&=near; dx0_,dy0_=dx,dy
        nq,lq,sq_,_=cv2.connectedComponentsWithStats(m)
        for j_ in range(1,nq):
            if sq_[j_,cv2.CC_STAT_AREA]<9*K*K: m[lq==j_]=0            # Reste von Glanzkanten
        if gy1<2035 or (abs((gx0+gx1)/2-2062)<45 and abs((gy0+gy1)/2-2215)<35):     # außerdem %: Glanzkante der clear-Taste klebt in der Nahaufnahme am Zeichen
            # oberste zwei Beschriftungsreihen liegen in IMG_5078 im Lichtreflex (i-Punkte und Ränder gehen verloren):
            # hier die saubere, etwas weichere Maske aus IMG_4995 verwenden
            r8=ref.astype(np.uint8)
            if gy1<1580: r8=fix_i(r8, 0 if (gx0+gx1)/2>1400 else 2)      # insert: 1. Zeichen, quit: 3. Zeichen
            bx_=regbox(r8,only=True)
            # Kästchen beiseitelegen, beim Rest unterbrochene Haarstriche (kursives d, x) schließen
            nb,lb=cv2.connectedComponents(r8); isbox=np.unique(lb[(bx_>0)&(r8>0)]); rest=r8.copy(); rest[np.isin(lb,isbox[isbox>0])]=0
            ital=(gx0+gx1)/2<1090            # d/dx und ∫…dx: kursive Zeichen mit Haarstrichen
            if ital:
                # Haarstriche (Kreuzung des x) fehlen im Gesamtfoto: Kern der Nahaufnahme ergänzt sie
                hc=cv2.erode(m0&near,np.ones((int(1.0*K)|1,)*2,np.uint8)); hc=np.roll(np.roll(hc,-dy0_,0),-dx0_,1)
                hc[bx_>0]=0; hc&=cv2.dilate(rest,np.ones((int(7*K)|1,)*2,np.uint8)); rest=rest|hc
            rest=cv2.morphologyEx(rest,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int((3.4 if ital else 1.6)*K)|1,)*2))
            if ital:
                # abgerissene Strichenden (Haarstriche des kursiven x) mit dem Zeichen verbinden statt sie zu entfernen
                nr,lr,sr,cr=cv2.connectedComponentsWithStats(rest)
                bigm=np.zeros_like(rest)
                for j_ in range(1,nr):
                    if sr[j_,cv2.CC_STAT_AREA]>=60*K*K: bigm[lr==j_]=1
                dist_,lbl=cv2.distanceTransformWithLabels(1-bigm,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
                ys0,xs0=np.nonzero(bigm); idx=lbl[bigm>0]; lut={int(i_):(int(x_),int(y_)) for i_,x_,y_ in zip(idx,xs0,ys0)}
                for j_ in range(1,nr):
                    a_=sr[j_,cv2.CC_STAT_AREA]
                    if a_>=60*K*K: continue
                    if a_<3*K*K: rest[lr==j_]=0; continue
                    yy,xx=np.nonzero(lr==j_); d_=dist_[yy,xx]; q=int(d_.argmin())
                    if d_[q]<8*K:
                        tgt=lut.get(int(lbl[yy[q],xx[q]]))
                        if tgt: cv2.line(rest,(int(cr[j_][0]),int(cr[j_][1])),tgt,1,int(2.6*K))
                    else: rest[lr==j_]=0
            if ital:
                # Kerben an Strichkreuzungen schließen – je Zeichen getrennt, damit Nachbarzeichen nicht verschmelzen
                nr,lr=cv2.connectedComponents(rest); acc=np.zeros_like(rest); ke=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(2.9*K)|1,)*2)
                for j_ in range(1,nr): acc|=cv2.morphologyEx((lr==j_).astype(np.uint8),cv2.MORPH_CLOSE,ke)
                rest=acc
            if gx0<1680<gx1 and gy0<1745<gy1:
                # r von „distr“: der Fahnenstrich endet im Gesamtfoto als Klecks → dieses Zeichen aus der Nahaufnahme
                nr,lr,sr,_c=cv2.connectedComponentsWithStats(rest); big=[j_ for j_ in range(1,nr) if sr[j_,cv2.CC_STAT_AREA]>=20*K*K]
                jr=max(big,key=lambda j_:sr[j_,cv2.CC_STAT_LEFT]); rm=(lr==jr).astype(np.uint8)
                ys_,xs_=np.nonzero(rm); xl,xr=xs_.min(),xs_.max(); wr=xr-xl+1
                top=int(np.median([ys_[xs_==c].min() for c in range(xl+int(.08*wr),xl+int(.30*wr))]))   # Oberkante des Stamms
                cut=rm.copy(); cut[:top,xl+int(.35*wr):]=0                                              # Fahne nicht höher als der Stamm
                # Unterkante der Fahne: gleichmäßig dick wie an ihrer dünnsten Stelle rechts vom Stamm
                cols=[c for c in range(xl+int(.55*wr),xr+1) if cut[:,c].any()]
                th=min(int(cut[:,c].sum()) for c in cols); th=max(th,int(4.6*K))
                for c in cols:
                    yy=np.nonzero(cut[:,c])[0]; cut[yy.min()+th:,c]=0
                print('   r von distr: Fahne begradigt, Dicke %.1f'%(th/K))
                rest[rm>0]=0; rest|=cut
            m=rest|bx_
            m=(cv2.GaussianBlur(m.astype(np.float32),(0,0),K*0.6)>0.5).astype(np.uint8); dx=dy=0
        if DBG: cv2.imwrite(f'/tmp/hi/dbg/g{i}.png',cv2.hconcat([m0*255,m*255]))
        groups.append([m.copy(),gx0-dx/K,gy0-dy/K,(gx0+gx1)/2,(gy0+gy1)/2])
        print('Label',i,src,int(dist),'dx,dy=%.1f,%.1f score=%.2f'%(dx/K,dy/K,score))
    # Zeichen zwischen Gruppen übernehmen (Wunsch 11.12.2026): r von „matrix“ → „distr“, d von „∫…dx“ → beide d von „d/dx“
    def grp_at(cx,cy): return min(groups,key=lambda g:(g[3]-cx)**2+(g[4]-cy)**2)
    def comps(msk):
        n_,l_,s_,_=cv2.connectedComponentsWithStats(msk); js=sorted([j for j in range(1,n_) if s_[j,cv2.CC_STAT_AREA]>30*K*K],key=lambda j:s_[j,cv2.CC_STAT_LEFT])
        return l_,s_,js
    def glyph(g,idx):
        l_,s_,js=comps(g[0]); j=js[idx]; x,y,w,h=s_[j,:4]; return (l_[y:y+h,x:x+w]==j).astype(np.uint8)
    def put(g,idx,tpl):
        l_,s_,js=comps(g[0]); j=js[idx]; x,y,w,h=s_[j,:4]; g[0][l_==j]=0
        th,tw=tpl.shape; y0=y+h-th; print('   Zeichen ersetzt: alt %dx%d neu %dx%d'%(w,h,tw,th))
        g[0][y0:y0+th,x:x+tw]|=tpl
    gm,gd,gdd,gi=grp_at(1245,1745),grp_at(1600,1745),grp_at(960,1745),grp_at(965,1965)
    for nm,g in (('matrix',gm),('distr',gd),('d/dx',gdd),('int',gi)):
        l_,s_,js=comps(g[0]); print('  ',nm,[tuple(int(v) for v in s_[j,:4]) for j in js])
    put(gd,-1,glyph(gm,3))
    dxm=glyph(gi,-1); cs=dxm.sum(0); a_,b_=int(.45*len(cs)),int(.60*len(cs)); cutc=a_+int(cs[a_:b_].argmin())   # d und x hängen zusammen: an der dünnsten Stelle trennen
    dtpl=dxm[:,:cutc].copy(); n_,l_,s_,_=cv2.connectedComponentsWithStats(dtpl); jb=1+int(s_[1:,cv2.CC_STAT_AREA].argmax()); dtpl=(l_==jb).astype(np.uint8)
    ys_,xs_=np.nonzero(dtpl); dtpl=dtpl[ys_.min():ys_.max()+1,xs_.min():xs_.max()+1]; th_,tw_=dtpl.shape; dtpl[int(.78*th_):,int(.865*tw_):]=0      # Ansatz des x am Fuß abschneiden: bleibt ein kurzer Fuß
    pd=cv2.copyMakeBorder(dtpl,20,20,20,20,cv2.BORDER_CONSTANT); pd=cv2.morphologyEx(pd,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))); dtpl=pd[20:-20,20:-20]
    ys_,xs_=np.nonzero(dtpl); dtpl=dtpl[ys_.min():ys_.max()+1,xs_.min():xs_.max()+1]
    cv2.imwrite('/tmp/hi/dtpl.png',dtpl*255); print('   d-Vorlage',dtpl.shape,'Schnitt bei',cutc,'Dicke',int(cs[cutc]))
    l_,s_,js=comps(gdd[0]); tg=[((l_==js[q]),tuple(s_[js[q],:4])) for q in (0,2)]
    # x von d/dx → Integral: dort „dx“ komplett neu setzen (d-Vorlage + x im selben Abstand wie bei d/dx)
    xtpl=glyph(gdd,3); d2=s_[js[2],:4]; x2=s_[js[3],:4]; offx=int(x2[0]-(d2[0]+(d2[2]-dtpl.shape[1])//2)); offb=int((x2[1]+x2[3])-(d2[1]+d2[3]))
    li,si,ji=comps(gi[0]); jx=ji[-1]; X,Y,W,H=si[jx,:4]; gi[0][li==jx]=0
    th,tw=dtpl.shape; gi[0][Y+H-th:Y+H,X:X+tw]|=dtpl
    xh,xw=xtpl.shape; yb=Y+H+offb; gi[0][yb-xh:yb,X+offx:X+offx+xw]|=xtpl; print('   Integral: dx neu gesetzt, x-Abstand %d, Breite alt %d neu %d'%(offx,W,offx+xw))
    for cm,(x,y,w,h) in tg: gdd[0][cm]=0
    for cm,(x,y,w,h) in tg:
        th,tw=dtpl.shape; y0=y+h-th; x0=x+(w-tw)//2; gdd[0][y0:y0+th,x0:x0+tw]|=dtpl; print('   d ersetzt: alt %dx%d neu %dx%d'%(w,h,tw,th))
    paths=[trace(g[0],g[1],g[2]) for g in groups]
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
