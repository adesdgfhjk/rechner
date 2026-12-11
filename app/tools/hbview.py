# Zeigt App (links), Handbuch (Mitte) und Unterschied (rechts, rot = nur Handbuch, blau = nur App) für die Fälle aus HB_DUMP.
import json,glob,sys,cv2,numpy as np
rows=[]
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    j=json.load(open(f)); m=lambda r: np.array([[c=='#' for c in l[:192].ljust(192,'.')] for l in r[:64]])
    a,b=m(j['app']),m(j['ref']); img=lambda x: np.dstack([np.where(x,0,255)]*3).astype(np.uint8)
    df=np.full((64,192,3),255,np.uint8); df[a&b]=(180,180,180); df[b&~a]=(0,0,255); df[a&~b]=(255,0,0)
    t=cv2.hconcat([img(a),np.full((64,4,3),128,np.uint8),img(b),np.full((64,4,3),128,np.uint8),df]); t=cv2.resize(t,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST)
    t=cv2.copyMakeBorder(t,16,2,0,0,cv2.BORDER_CONSTANT,value=(230,230,230)); cv2.putText(t,f.split('/')[-1][:-5]+'  d=%d'%j['d'],(3,12),0,.4,(0,0,0),1); rows.append(t); print(f.split('/')[-1][:-5],j['d'])
n=int(sys.argv[3]) if len(sys.argv)>3 else 8
for i in range(0,len(rows),n): cv2.imwrite(sys.argv[2]%(i//n),cv2.vconcat(rows[i:i+n]))
