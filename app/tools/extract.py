#!/usr/bin/env python3
"""
Messwerkzeug (Spezifikation 05, 5.10): liest aus einem Gerätefoto das 192×64-Pixelraster aus
und vergleicht es mit der Darstellung der App.

Ablauf:
 1. Foto in Graustufen, Hintergrund (Licht, Spiegelungen) herausrechnen → "Dunkelheit" je Bildpunkt.
 2. Lage und Maßstab des Rasters finden: die App-Darstellung (gleicher Bildschirminhalt) wird
    als Schablone über das Foto geschoben (Template-Matching über mehrere Maßstäbe).
 3. Jede der 192×64 Zellen in der Mitte abtasten, Schwelle nach Otsu → Geräte-Raster.
 4. Differenzbild: schwarz = beide an, rot = nur Gerät, blau = nur App.

Aufruf: extract.py FOTO APP_ASCII AUSGABE_PREFIX
"""
import sys, json
import numpy as np, cv2

W, H = 192, 64


def load_app(path):
    lines = open(path).read().split('\n')
    rows = [l for l in lines[1:] if l]
    return np.array([[1 if c == '#' else 0 for c in r] for r in rows[:H]], dtype=np.float32)


def darkness(photo):
    g = cv2.cvtColor(photo, cv2.COLOR_BGR2GRAY).astype(np.float32)
    bg = cv2.GaussianBlur(g, (0, 0), 25)
    d = 1.0 - np.clip(g / (bg + 1e-3), 0, 1.5)
    return np.clip(d, 0, 1)


def register(d, app):
    best = None
    for s in np.arange(5.0, 8.6, 0.04):
        tw, th = int(round(W * s)), int(round(H * s))
        if tw >= d.shape[1] or th >= d.shape[0]:
            continue
        tpl = cv2.resize(app, (tw, th), interpolation=cv2.INTER_NEAREST)
        tpl = tpl - tpl.mean()
        r = cv2.matchTemplate(d, tpl, cv2.TM_CCORR)
        _, v, _, loc = cv2.minMaxLoc(r)
        v /= (np.linalg.norm(tpl) + 1e-6)
        if best is None or v > best[0]:
            best = (v, s, s, loc[0], loc[1])
    # Feinsuche mit getrennten Maßstäben in x und y
    v0, s0, _, x0, y0 = best
    for sx in np.arange(s0 - 0.06, s0 + 0.061, 0.01):
        for sy in np.arange(s0 - 0.06, s0 + 0.061, 0.01):
            tw, th = int(round(W * sx)), int(round(H * sy))
            tpl = cv2.resize(app, (tw, th), interpolation=cv2.INTER_NEAREST)
            tpl = tpl - tpl.mean()
            X0, Y0 = max(0, x0 - 15), max(0, y0 - 15)
            sub = d[Y0:Y0 + th + 30, X0:X0 + tw + 30]
            if sub.shape[0] < th or sub.shape[1] < tw:
                continue
            r = cv2.matchTemplate(sub, tpl, cv2.TM_CCORR)
            _, v, _, loc = cv2.minMaxLoc(r)
            v /= (np.linalg.norm(tpl) + 1e-6)
            if v > best[0]:
                best = (v, sx, sy, X0 + loc[0], Y0 + loc[1])
    return best


JJ, II = np.mgrid[0:H, 0:W].astype(np.float32) + 0.5


def centers(p):
    sx, sy, x0, y0, rot, shear = p
    c, s = np.cos(rot), np.sin(rot)
    X = II * sx + JJ * shear
    Y = JJ * sy
    return (x0 + X * c - Y * s).astype(np.float32), (y0 + X * s + Y * c).astype(np.float32)


def sample_vals(db, p):
    mx, my = centers(p)
    return cv2.remap(db, mx, my, cv2.INTER_LINEAR)


def refine(d, p):
    # Raster so ausrichten, dass die Zellwerte möglichst klar hell/dunkel sind (größte Streuung)
    db = cv2.GaussianBlur(d, (0, 0), max(0.6, p[0] * 0.22))
    def score(q):
        v = sample_vals(db, q)
        return float(v.std())
    p = list(p)
    steps = [0.004, 0.004, 0.25, 0.25, 0.0005, 0.004]
    best = score(p)
    for _ in range(6):
        improved = False
        for k in range(len(p)):
            for sgn in (1, -1):
                for mult in (8, 4, 2, 1):
                    q = p[:]; q[k] += sgn * steps[k] * mult
                    v = score(q)
                    if v > best + 1e-6:
                        best, p, improved = v, q, True
        if not improved:
            break
    return p, best


def sample(d, p):
    db = cv2.GaussianBlur(d, (0, 0), max(0.6, p[0] * 0.22))
    vals = sample_vals(db, p)
    v8 = np.clip(vals * 255 / max(vals.max(), 1e-3), 0, 255).astype(np.uint8)
    t, _ = cv2.threshold(v8, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return (v8 > t).astype(np.uint8), vals


def main():
    photo_p, app_p, out = sys.argv[1:4]
    photo = cv2.imread(photo_p)
    app = load_app(app_p)
    d = darkness(photo)
    # LCD = größte helle Fläche in der oberen Bildhälfte; Suche darauf beschränken
    g = cv2.cvtColor(photo, cv2.COLOR_BGR2GRAY)
    half = g[: int(g.shape[0] * 0.55)]
    _, m = cv2.threshold(half, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    bx, by, bw, bh = st[k, :4]
    region = d[by:by + bh, bx:bx + bw]
    score, sx, sy, x0, y0 = register(region, app)
    x0 += bx; y0 += by
    # Feinausrichtung (subpixelgenau, affin) per ECC gegen die App-Darstellung
    K = 8
    T = cv2.resize(app, (W * K, H * K), interpolation=cv2.INTER_NEAREST)
    T = cv2.GaussianBlur(T, (0, 0), K * 0.35)
    M = np.array([[sx / K, 0, x0 + sx / (2 * K) * 0], [0, sy / K, y0]], np.float32)
    db = cv2.GaussianBlur(d, (0, 0), 1.5)
    try:
        crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6)
        _, M = cv2.findTransformECC(T, db, M, cv2.MOTION_AFFINE, crit, None, 5)
        sharp = 1.0
    except cv2.error:
        sharp = 0.0
    u = (II * K).reshape(-1); v = (JJ * K).reshape(-1)
    mx = (M[0, 0] * u + M[0, 1] * v + M[0, 2]).reshape(H, W).astype(np.float32)
    my = (M[1, 0] * u + M[1, 1] * v + M[1, 2]).reshape(H, W).astype(np.float32)
    sx, sy, x0, y0 = float(M[0, 0] * K), float(M[1, 1] * K), float(M[0, 2]), float(M[1, 2])
    p = [sx, sy, x0, y0, float(M[1, 0]), float(M[0, 1])]
    dsm = cv2.GaussianBlur(d, (0, 0), max(0.6, sx * 0.18))
    vals = cv2.remap(dsm, mx, my, cv2.INTER_LINEAR)
    v8 = np.clip(vals * 255 / max(vals.max(), 1e-3), 0, 255).astype(np.uint8)
    t, _ = cv2.threshold(v8, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    dev = (v8 > t).astype(np.uint8)
    a = app.astype(np.uint8)
    S = 5
    img = np.full((H * S, W * S, 3), (155, 179, 170), np.uint8)
    for j in range(H):
        for i in range(W):
            c = None
            if dev[j, i] and a[j, i]: c = (20, 20, 20)
            elif dev[j, i]: c = (40, 40, 230)   # nur Gerät: rot (BGR)
            elif a[j, i]: c = (230, 120, 30)    # nur App: blau
            if c: img[j * S:j * S + S - 1, i * S:i * S + S - 1] = c
    cv2.imwrite(out + '_diff.png', img)
    # Ausschnitt des Fotos mit eingezeichnetem Raster zur Kontrolle
    crop = photo[int(y0):int(y0 + H * sy), int(x0):int(x0 + W * sx)].copy()
    cv2.imwrite(out + '_photo.png', crop)
    open(out + '_device.txt', 'w').write('\n'.join(''.join('#' if v else '.' for v in row) for row in dev))
    diff = int((dev != a).sum())
    print(json.dumps({'rot': round(float(p[4]), 4), 'shear': round(float(p[5]), 3), 'sharp': round(sharp, 3), 'score': round(float(score), 3), 'sx': round(float(sx), 3), 'sy': round(float(sy), 3),
                      'x0': int(x0), 'y0': int(y0), 'diff': diff, 'on_dev': int(dev.sum()), 'on_app': int(a.sum())}))


if __name__ == '__main__':
    main()
