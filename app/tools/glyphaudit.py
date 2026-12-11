#!/usr/bin/env python3
"""
Zeichen-Abgleich: vergleicht jedes gezeichnete Zeichen der App mit dem aus den Gerätefotos
ausgelesenen Raster (tools/extract.py). Pro Zeichen wird über alle Vorkommen pixelweise per
Mehrheit abgestimmt. Ausgabe: Zeichen mit Abweichung und die vom Gerät abgelesene Form.

Aufruf: glyphaudit.py SNAPDIR CMPDIR NAME1 NAME2 ...
"""
import sys, json, collections
import numpy as np

FONTS = {n: json.load(open(f'src/font/{n}.json', encoding='utf-8')) for n in ('big', 'small', 'var')}


def raster(path):
    rows = [l for l in open(path).read().split('\n') if l and set(l) <= set('#.')]
    return np.array([[c == '#' for c in r] for r in rows[-64:]], dtype=np.uint8)


def main():
    snap, cmp_, names = sys.argv[1], sys.argv[2], sys.argv[3:]
    votes = collections.defaultdict(list)
    for n in names:
        app = raster(f'{snap}/r{n}.txt')
        dev = raster(f'{cmp_}/{n}_device.txt')
        for it in json.load(open(f'{snap}/r{n}.chars.json', encoding='utf-8')):
            f = FONTS[it['font']]
            g = f['glyphs'].get(it['ch'])
            if not g or it['ch'] == ' ':
                continue
            h, a = f['h'], g['a']
            x, top = it['x'], it['top']
            if x < 0 or top < 0 or x + a > 192 or top + h > 64:
                continue
            A = app[top:top + h, x:x + a].astype(int)
            D = dev[top:top + h, x:x + a].astype(int)
            # invertiert dargestellt (Menümarkierung)? dann beide zurückdrehen
            inv = A.mean() > 0.5
            if inv:
                A, D = 1 - A, 1 - D
            votes[(it['font'], it['ch'])].append((D, A, n))
    out = []
    for (font, ch), lst in sorted(votes.items()):
        D = np.mean([d for d, _, _ in lst], axis=0)
        A = lst[0][1]
        Dv = (D >= 0.5).astype(int)
        diff = int((Dv != A).sum())
        if diff:
            out.append({'font': font, 'ch': ch, 'n': len(lst), 'diff': diff,
                        'device': [''.join('#' if v else '.' for v in r) for r in Dv],
                        'app': [''.join('#' if v else '.' for v in r) for r in A],
                        'certainty': round(float(np.mean(np.abs(D - 0.5) * 2)), 2)})
    out.sort(key=lambda o: -o['diff'])
    print(json.dumps(out, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
