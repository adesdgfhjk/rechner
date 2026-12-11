import cv2, numpy as np, json
ANG=0.37
def load():
    a=cv2.imread('/tmp/ref/4995.jpg'); h,w=a.shape[:2]
    M=cv2.getRotationMatrix2D((1512,2500),ANG,1.0)
    return cv2.warpAffine(a,M,(w,h),flags=cv2.INTER_CUBIC), M
CX=[962,1238,1512,1786,2061]
KW=204
ROW_TOP=[1632,1852,2072,2292,2513]          # Reihen 1–5 (alle Spalten)
ROW_OUT=[2743,2972,3202,3432]               # Reihen 6–9 Außenspalten
ROW_DIG=[2747,3003,3258,3514]               # Reihen 6–9 Ziffern
HB,HD=154,172
IDS=[['2nd','mode','del',None,None],['lnlog','math','data',None,None],['exp','ee','fact','table','clear'],['pi','sin','cos','tan','div'],['pow','frac','lpar','rpar','mul'],
     ['sq','7','8','9','sub'],['xvar','4','5','6','add'],['sto','1','2','3','toggle'],['on','0','dot','neg','enter']]
def keys():
    out=[]
    for r,row in enumerate(IDS):
        for c,k in enumerate(row):
            if not k: continue
            dig = r>=5 and 1<=c<=3
            cy = ROW_TOP[r] if r<5 else (ROW_DIG[r-5] if dig else ROW_OUT[r-5])
            h = HD if dig else HB
            kind = 'digit' if dig else ('op' if c==4 and r>=3 else ('second' if k=='2nd' else 'fn'))
            out.append(dict(id=k,kind=kind,x=CX[c]-KW/2,y=cy-h/2,w=KW,h=h,r=r,c=c))
    return out
NAV=dict(x=1696,y=1596,w=438,h=320)
if __name__=='__main__':
    img,_=load(); vis=img.copy()
    for k in keys(): cv2.rectangle(vis,(int(k['x']),int(k['y'])),(int(k['x']+k['w']),int(k['y']+k['h'])),(0,255,0),2)
    n=NAV; cv2.rectangle(vis,(n['x'],n['y']),(n['x']+n['w'],n['y']+n['h']),(0,255,0),2)
    cv2.imwrite('m_top.jpg',vis[1480:2640,800:2230][::1,::1], [cv2.IMWRITE_JPEG_QUALITY,80])
    cv2.imwrite('m_bot.jpg',vis[2560:3680,800:2230], [cv2.IMWRITE_JPEG_QUALITY,80])
