# Registriert die vier Nahaufnahmen auf das entzerrte Tastaturbild (rect2x.png, 2 px je Modellpixel, Ursprung 700/1400)
import cv2, numpy as np, json
ref=cv2.imread('/tmp/kp/rect2x.png',0)
sift=cv2.SIFT_create(nfeatures=20000)
kr,dr=sift.detectAndCompute(ref,None)
out={}
for n in ['5078','5079','5080','5081']:
    q=cv2.imread(f'{n}.jpg',0); qs=cv2.resize(q,None,fx=0.5,fy=0.5,interpolation=cv2.INTER_AREA)
    kq,dq=sift.detectAndCompute(qs,None)
    m=cv2.BFMatcher().knnMatch(dq,dr,k=2)
    good=[a for a,b in m if a.distance<0.75*b.distance]
    src=np.float32([kq[g.queryIdx].pt for g in good])*2; dst=np.float32([kr[g.trainIdx].pt for g in good])
    H,mask=cv2.findHomography(src,dst,cv2.RANSAC,4.0)
    inl=int(mask.sum()); res=cv2.perspectiveTransform(src[None],H)[0]-dst
    print(n,len(good),inl,'rms',np.sqrt((res[mask.ravel()>0]**2).mean()))
    out[n]=H.tolist()
json.dump(out,open('H.json','w'))
