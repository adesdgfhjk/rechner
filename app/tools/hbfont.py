# Schrift-Abgleich mit den Handbuch-Bildern: schneidet für jedes von der App gezeichnete Zeichen die Zelle aus dem
# Handbuchbild und vergleicht sie mit der Schrifttabelle. Ausgabe: Zeichen, deren Handbuchform einheitlich abweicht.
# Aufruf: HB_DUMP=/tmp/hbout npx vitest run test/hb.test.ts ; python3 tools/hbfont.py /tmp/hbout [--apply]
import json,glob,sys,collections
fonts={n:json.load(open(f'src/font/{n}.json')) for n in ('big','small','var')}
seen=collections.defaultdict(collections.Counter)
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    j=json.load(open(f)); ref=j['ref']
    for g in j['glyphs']:
        if g['font'] not in fonts: continue
        F=fonts[g['font']]; gl=F['glyphs'].get(g['ch'])
        if not gl or g['ch']==' ': continue
        w=max(len(r) for r in gl['r']) if gl['r'] else 0; x,top=g['x'],g['top']; H=F['h']
        if x<0 or x+gl['a']>192 or top<0 or top+H>64: continue
        cell=[ref[top+y][x:x+gl['a']] for y in range(H)]
        if all(r[-1]=='#' for r in cell) or sum(r.count('#') for r in cell)>0.6*H*gl['a']: cell=[''.join('.' if c=='#' else '#' for c in r) for r in cell]   # invertiert
        seen[(g['font'],g['ch'])][tuple(cell)]+=1
chg=0
for (fn,ch),cnt in sorted(seen.items()):
    F=fonts[fn]; gl=F['glyphs'][ch]; H=F['h']; a=gl['a']
    cur=['.'*a]*H; cur=[('.'*a) for _ in range(H)]
    for i,r in enumerate(gl['r']): cur[gl['t']+i]=r.ljust(a,'.')[:a]
    (best,n),tot=cnt.most_common(1)[0],sum(cnt.values())
    if list(best)==cur: continue
    ok = n==tot or n>=0.8*tot
    print(f"--- {fn} '{ch}'  {n}/{tot} {'EINHEITLICH' if ok else 'uneinheitlich'}")
    for y in range(H): print('   '+cur[y]+'   '+best[y])
    if ok and '--apply' in sys.argv and (len(sys.argv)<4 or ch in sys.argv[3:] ):
        rows=list(best); t=0
        while rows and '#' not in rows[0]: rows.pop(0); t+=1
        while rows and '#' not in rows[-1]: rows.pop()
        wd=max((r.rfind('#')+1 for r in rows),default=0); wd=max(wd,a-2)
        gl['t']=t; gl['r']=[r[:wd] for r in rows]; chg+=1
if chg:
    for n,F in fonts.items(): json.dump(F,open(f'src/font/{n}.json','w'),ensure_ascii=False,separators=(',',':'))
    print(chg,'Zeichen übernommen')
