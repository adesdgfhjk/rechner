# Mittlere Schrift (10 Zeilen, proportional) aus den Assistenten-Bildern des Handbuchs ergänzen.
# Jede Zeile wird an Leerspalten in Zeichen zerlegt und der bekannten Textfolge zugeordnet.
# Aufruf: python3 tools/font/medium_wizard.py [--apply]
import json,sys
HB=json.load(open('test/ref/hb.json')); M=json.load(open('src/font/medium.json')); G=M['glyphs']
def rows(key):
    h=HB[key]; return [''.join(bin(int(h[(y*24+b)*2:(y*24+b)*2+2],16))[2:].zfill(8) for b in range(24)) for y in range(8,72)]
# (Bild, obere Zeile, x0, x1, invertiert, Text ohne Leerzeichen)
SRC=[('50-233',14,0,125,0,'SUMOFLIST=5⁄2'),('50-233',27,0,105,0,'STORE:Noxy'),('50-233',27,115,192,0,'tabcd'),('50-233',27,107,113,1,'z'),
     ('50-233',1,1,62,1,'SUMLIST'),('50-233',53,160,191,1,'DONE'),
     ('50-232',14,0,76,0,'SUMLIST:'),('50-232',14,96,192,0,'L2L3'),('50-232',53,160,191,1,'CALC'),
     ('49-229',1,1,104,1,'SEQUENCEFILL'),('49-229',14,0,128,0,'FILLLIST:L1L2'),('49-229',53,0,110,0,'1≤dim(list)≤50'),
     ('41-184',40,0,60,0,'RegEQ→:'),('41-184',40,72,87,1,'NO'),('41-184',40,96,126,0,'f(x)'),('41-184',40,133,163,0,'g(x)'),('41-184',53,0,60,0,'y=ax+b'),('41-189',53,0,60,0,'y=ab^x'),
     ('43-198',1,1,83,1,'Binomialpdf'),('43-198',14,0,78,0,'x:SIN\ue020LE'),('43-198',14,118,150,0,'ALL'),('43-199',14,0,90,0,'TRIALS=n=20'),('43-199',27,0,104,0,'p(SUCCESS)=0.6'),('43-200',27,0,62,0,'SAVETO:'),('43-200',14,0,62,0,'xLIST:'),
     ('52-244',14,0,60,0,'Start=0'),('52-244',27,0,60,0,'Step=1'),('52-244',40,1,34,1,'Auto'),('52-244',40,60,100,0,'x=?'),('52-244',1,1,89,1,'TABLESETUP'),
     ('55-257',1,1,74,1,'MATRIX[A]'),('55-257',14,20,62,0,'ROWS:'),('55-257',27,0,62,0,'COLUMNS:'),('55-257',53,88,192,0,'MATRIXEDITOR'),
     ('61-295',1,1,84,1,'ax²+bx+c=0'),('61-298',1,1,133,1,'FORM:a(x-h)²+k=0'),('61-297',1,0,66,0,'STOREx1:'),('61-297',27,0,66,0,'QuadEQ→:'),
     ('50-230',1,0,100,0,'EXPRINx:πx'),('50-230',14,0,100,0,'STARTx:1'),('50-230',27,0,100,0,'ENDx:4'),('50-230',40,0,100,0,'STEPSIZE:1')]
new={}; bad=0
OVERRIDE=['U','→']  # U und → bisher vom Foto abgelesen, das Handbuch-Bild ist genauer  # bisher vom Foto abgelesen, das Handbuch-Bild ist genauer
for key,top,x0,x1,inv,txt in SRC:
    R=[r[x0:x1] for r in rows(key)[top:top+10]]
    if inv: R=[''.join('1' if c=='0' else '0' for c in r) for r in R]
    cols=[any(r[x]=='1' for r in R) for x in range(len(R[0]))]
    runs=[]; x=0
    while x<len(cols):
        if cols[x]:
            s=x
            while x<len(cols) and (cols[x] or (x+1<len(cols) and cols[x+1])): x+=1
            runs.append((s,x))
        else: x+=1
    if len(runs)!=len(txt): print('!! Zahl der Zeichen',key,top,len(runs),len(txt),txt,runs); bad+=1; continue
    for (s,e),ch in zip(runs,txt):
        g=[''.join('#' if c=='1' else '.' for c in r[s:e]) for r in R]
        def norm(gl):
            w=len(gl['r'][0]); r=['.'*w]*gl.get('t',0)+gl['r']; return r+['.'*w]*(10-len(r))
        old=new.get(ch) or (norm(G[ch]) if ch in G else None)
        if ch in OVERRIDE and old!=g: new[ch]=g; old=g; G.pop(ch,None)
        if old and old!=g: print('abweichend',repr(ch),key,top); [print('   ',a,'|',b) for a,b in zip(old,g)]; bad+=1
        elif ch not in G: new[ch]=g
print('neu:',''.join(new), 'Abweichungen:',bad)
if '--apply' in sys.argv:
    for ch,g in new.items(): G[ch]={'t':0,'r':g,'a':len(g[0])+2}
    json.dump(M,open('src/font/medium.json','w'),ensure_ascii=False)
