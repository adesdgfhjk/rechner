import cv2, numpy as np
from model import load
img,_=load()
src=np.float32([[962,2076],[2061,2076],[940,3435],[2073,3434]])
dst=np.float32([[962,2076],[2061,2076],[962,3414],[2061,3414]])
H=cv2.getPerspectiveTransform(src,dst)
out=cv2.warpPerspective(img,H,(img.shape[1],img.shape[0]),flags=cv2.INTER_CUBIC)
cv2.imwrite('rect.png',out[1400:3700,700:2330])   # Ursprung (700,1400)
