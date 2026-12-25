# App-Icon im Stil der neuen Oberfläche: python3 tools/icon.py → public/icon-512.png, public/icon-180.png
import json
from PIL import Image, ImageDraw, ImageFilter
S = 2048  # doppelt so groß zeichnen, dann verkleinern
BODY, LCD, ON = (37, 37, 39), (170, 179, 155), (20, 23, 17)
FN, DIGIT, OP, K2, NAV = (18, 18, 19), (143, 146, 151), (83, 94, 107), (169, 198, 239), (89, 98, 108)
im = Image.new('RGB', (S, S), BODY); d = ImageDraw.Draw(im)
# Display
x0, y0, x1, y1 = 150, 170, S - 150, 800
d.rounded_rectangle((x0, y0, x1, y1), 56, fill=LCD)
sh = Image.new('L', (S, S), 0); ds = ImageDraw.Draw(sh)
ds.rounded_rectangle((x0, y0, x1, y1), 56, outline=255, width=26); sh = sh.filter(ImageFilter.GaussianBlur(22))
mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle((x0, y0, x1, y1), 56, fill=255)
im.paste(Image.new('RGB', (S, S), (0, 0, 0)), (0, 0), Image.eval(Image.composite(sh, Image.new('L', (S, S), 0), mask), lambda v: v * 70 // 255))
d = ImageDraw.Draw(im)
# Pixelinhalt: kursives x, hochgestellte 2, Cursorblock
V = json.load(open('src/font/var.json'))['glyphs']; B = json.load(open('src/font/big.json'))['glyphs']
px = []
for y, r in enumerate(V['x']['r']): px += [(x, 6 + y) for x, c in enumerate(r) if c == '#']
for y, r in enumerate(B['²']['r']): px += [(10 + x, y) for x, c in enumerate(r) if c == '#']
px += [(23 + x, 1 + y) for x in range(10) for y in range(14)]
P = 44; ox = x0 + (x1 - x0 - 33 * P) // 2; oy = y0 + (y1 - y0 - 15 * P) // 2 - 4
for x, y in px: d.rectangle((ox + x * P, oy + y * P, ox + x * P + P - 5, oy + y * P + P - 5), fill=ON)
# Tasten: 4 Reihen, 5 Spalten; Steuerkreuz über zwei Spalten und zwei Reihen
kx, ky, kw, kh, gx, gy = 170, 930, 290, 200, 65, 62
rows = [[K2, FN, FN, None, None], [FN, FN, FN, None, None], [FN, DIGIT, DIGIT, DIGIT, OP], [FN, DIGIT, DIGIT, DIGIT, OP]]
def key(box, col, r=44):
    s = Image.new('L', (S, S), 0); ImageDraw.Draw(s).rounded_rectangle((box[0], box[1] + 14, box[2], box[3] + 18), r, fill=150)
    im.paste((0, 0, 0), (0, 0), s.filter(ImageFilter.GaussianBlur(12)))
    ImageDraw.Draw(im).rounded_rectangle(box, r, fill=col)
for j, row in enumerate(rows):
    for i, col in enumerate(row):
        if col: key((kx + i * (kw + gx), ky + j * (kh + gy), kx + i * (kw + gx) + kw, ky + j * (kh + gy) + kh), col)
nb = (kx + 3 * (kw + gx), ky, kx + 4 * (kw + gx) + kw, ky + kh + gy + kh); key(nb, NAV, 70)
d = ImageDraw.Draw(im); cx, cy, t = (nb[0] + nb[2]) // 2, (nb[1] + nb[3]) // 2, 30
for dx, dy in [(0, -1), (0, 1), (-1, 0), (1, 0)]:
    ax, ay = cx + dx * 215, cy + dy * 150
    d.polygon([(ax + dx * t, ay + dy * t), (ax - dx * t * .6 + dy * t, ay - dy * t * .6 + dx * t), (ax - dx * t * .6 - dy * t, ay - dy * t * .6 - dx * t)], fill=(52, 58, 66))
for n in (512, 180): im.resize((n, n), Image.LANCZOS).save(f'public/icon-{n}.png')
im.resize((360, 360), Image.LANCZOS).save('/tmp/icon.png')
