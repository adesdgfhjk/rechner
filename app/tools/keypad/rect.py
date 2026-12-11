# Entzerrt IMG_4995 in einem Schritt (Drehung, Perspektive, Feinabgleich auf die Tastenmitten) und legt den
# Tastaturausschnitt in doppelter Auflösung ab. Ursprung des Ausschnitts: (700,1400) in entzerrten Fotopixeln.
import cv2, numpy as np
a=cv2.imread('/tmp/ref/4995.jpg')
M=np.vstack([cv2.getRotationMatrix2D((1512,2500),0.37,1.0),[0,0,1]])
H1=cv2.getPerspectiveTransform(np.float32([[962,2076],[2061,2076],[940,3435],[2073,3434]]),np.float32([[962,2076],[2061,2076],[962,3414],[2061,3414]]))
H2=np.load('H2.npy')
OX,OY,S=700,1400,2
C=np.array([[S,0,-OX*S],[0,S,-OY*S],[0,0,1]],float)
cv2.imwrite('rect2x.png',cv2.warpPerspective(a,C@H2@H1@M,(1630*S,2300*S),flags=cv2.INTER_LANCZOS4))
