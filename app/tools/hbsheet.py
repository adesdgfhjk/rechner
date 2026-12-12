# Übersichtsblatt der Handbuch-Bilder für Seiten: python3 tools/hbsheet.py 46 47 → /tmp/hbsheet.png
import json,sys,cv2,numpy as np
HB=json.load(open('test/ref/hb.json')); pages=sys.argv[1:]
tiles=[]
for k in sorted(HB):
    if k.split('-')[0] not in pages: continue
    h=HB[k]; a=np.array([[255*(1-int(c)) for c in ''.join(bin(int(h[(y*24+b)*2:(y*24+b)*2+2],16))[2:].zfill(8) for b in range(24))] for y in range(72)],np.uint8)
    a=cv2.resize(a,None,fx=2,fy=2,interpolation=cv2.INTER_NEAREST); a=cv2.copyMakeBorder(a,16,3,3,3,cv2.BORDER_CONSTANT,value=200); cv2.putText(a,k,(3,12),0,.4,0,1); tiles.append(a)
cols=int(sys.argv[0] and 3)
while len(tiles)%cols: tiles.append(np.full_like(tiles[0],255))
cv2.imwrite('/tmp/hbsheet.png',cv2.vconcat([cv2.hconcat(tiles[i:i+cols]) for i in range(0,len(tiles),cols)])); print(len(tiles))
