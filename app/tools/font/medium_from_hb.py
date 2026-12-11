# Mittlere Schrift (Untermenüs der Umrechnungen, 10 Zeilen hoch, Breite je Zeichen + 2) aus den Handbuch-Bildern lesen.
import json,sys
HB=json.load(open('test/ref/hb.json'))
def rows(k):
    h=HB[k]; return [''.join(bin(int(h[(y*24+b)*2:(y*24+b)*2+2],16))[2:].zfill(8) for b in range(24)) for y in range(8,72)]
def segs(r,y0,x0,x1,inv):
    cols=[]
    for x in range(x0,x1):
        col=[(r[y][x]=='1')!=inv for y in range(y0,y0+10)]; cols.append(col)
    out=[];cur=None
    for i,c in enumerate(cols):
        if any(c):
            if cur is None: cur=[i,i]
            cur[1]=i
        elif cur is not None and i-cur[1]>=2: out.append(cur);cur=None
    if cur: out.append(cur)
    return [(x0+a,x0+b,[''.join('#' if cols[i][y] else '.' for i in range(a,b+1)) for y in range(10)]) for a,b in out]
G={}; info=[]
def take(key,y0,x0,x1,inv,s):
    sg=segs(rows(key),y0,x0,x1,inv); chars=[c for c in s if c!=' ']
    if len(sg)!=len(chars): print('!!',key,s,len(sg),len(chars),[ (a,b) for a,b,_ in sg]); return
    for (a,b,g),c in zip(sg,chars):
        if c in G and G[c]!=g: print('abweichend',c,key,s); 
        G.setdefault(c,g)
    info.append((s,[(c,a,b) for (a,b,_),c in zip(sg,chars)]))
T=[('71-341','Temperature',['°F▶°C','°C▶°F','°C▶K','K▶°C']),('71-343','Speed,Length',['km/h▶m/s','m/s▶km/h','LitYr▶m','m▶LitYr','pc▶m','m▶pc','Ang▶m','m▶Ang']),('71-345','Power,Energy',['J▶kWh','kWh▶J','J▶cal','cal▶J','hp▶kW','kW▶hp'])]
SEL={'71-341':0,'71-343':0,'71-345':1}
for key,title,items in T:
    r=rows(key); w=r[0].index('0'); take(key,1,1,w-1,True,title)
    for i,s in enumerate(items):
        y=13+12*(i//2); left=i%2==0; inv=SEL[key]==i
        if inv:
            row=r[y-1]; a=row.index('1'); b=len(row.rstrip('0')); take(key,y,a+2,b-1,True,s)
        else: take(key,y,2 if left else 104,100 if left else 192,False,s)
for s,l in info: print(s,l)
for c in sorted(G): print(c); print('\n'.join('   '+x for x in G[c]))
json.dump(G,open('/tmp/medium_hb.json','w'),ensure_ascii=False)
