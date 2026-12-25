# App-Icon im Stil der neuen Oberfläche: python3 tools/icon.py → public/icon-512.png, public/icon-180.png
import json
from PIL import Image, ImageDraw, ImageFilter
S = 2048  # doppelt so groß zeichnen, dann verkleinern
BODY, LCD, ON = (37, 37, 39), (170, 179, 155), (20, 23, 17)
FN, DIGIT, OP, K2, NAV = (18, 18, 19), (143, 146, 151), (83, 94, 107), (169, 198, 239), (89, 98, 108)
im = Image.new('RGB', (S, S), BODY); d = ImageDraw.Draw(im)
# Display: wie in der App oben über die ganze Breite, Inhalt aus der echten Anzeige (x mit Cursor im Exponenten)
x0, y0, x1, y1 = 130, 150, S - 130, 840
d.rounded_rectangle((x0, y0, x1, y1), 50, fill=LCD)
sh = Image.new('L', (S, S), 0); ds = ImageDraw.Draw(sh)
ds.rounded_rectangle((x0, y0, x1, y1), 50, outline=255, width=24); sh = sh.filter(ImageFilter.GaussianBlur(20))
mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle((x0, y0, x1, y1), 50, fill=255)
im.paste(Image.new('RGB', (S, S), (0, 0, 0)), (0, 0), Image.eval(Image.composite(sh, Image.new('L', (S, S), 0), mask), lambda v: v * 70 // 255))
d = ImageDraw.Draw(im)
# /tmp/iconfb.txt: Anzeige nach den Tasten x und x² – x, hochgestellte 2 und Cursor, mittig im Feld (Philipp 25.12.)
fb = open('/tmp/iconfb.txt').read().split('\n')
lit = [(x, y) for y, r in enumerate(fb) for x, c in enumerate(r) if c == '#']
bx0, bx1 = min(x for x, _ in lit), max(x for x, _ in lit); by0, by1 = min(y for _, y in lit), max(y for _, y in lit)
P = 28; ox = (x0 + x1 - (bx1 - bx0 + 1) * P) // 2 - bx0 * P; oy = (y0 + y1 - (by1 - by0 + 1) * P) // 2 - by0 * P
for x, y in lit: d.rectangle((ox + x * P, oy + y * P, ox + x * P + P - 4, oy + y * P + P - 4), fill=ON)
# Tasten wie auf dem Gerät: 2nd/mode/delete und Steuerkreuz, darunter eine ganz schwarze Reihe, dann rechts die Rechentasten,
# ab der sechsten Reihe der Ziffernblock
kx, ky, kw, kh, gx, gy = 150, 960, 290, 185, 75, 66
rows = [[K2, FN, FN, None, None], [FN, FN, FN, None, None], [FN, FN, FN, FN, FN], [FN, FN, FN, FN, OP]]
def key(box, col, r=38):
    s = Image.new('L', (S, S), 0); ImageDraw.Draw(s).rounded_rectangle((box[0], box[1] + 12, box[2], box[3] + 16), r, fill=150)
    im.paste((0, 0, 0), (0, 0), s.filter(ImageFilter.GaussianBlur(10)))
    ImageDraw.Draw(im).rounded_rectangle(box, r, fill=col)
for j, row in enumerate(rows):
    for i, col in enumerate(row):
        if col: key((kx + i * (kw + gx), ky + j * (kh + gy), kx + i * (kw + gx) + kw, ky + j * (kh + gy) + kh), col)
nb = (kx + 3 * (kw + gx), ky, kx + 4 * (kw + gx) + kw, ky + kh + gy + kh); key(nb, NAV, 64)
d = ImageDraw.Draw(im); cx, cy, t = (nb[0] + nb[2]) // 2, (nb[1] + nb[3]) // 2, 26
for dx, dy in [(0, -1), (0, 1), (-1, 0), (1, 0)]:
    ax, ay = cx + dx * 225, cy + dy * 150
    d.polygon([(ax + dx * t, ay + dy * t), (ax - dx * t * .6 + dy * t, ay - dy * t * .6 + dx * t), (ax - dx * t * .6 - dy * t, ay - dy * t * .6 - dx * t)], fill=(52, 58, 66))
for n in (512, 180): im.resize((n, n), Image.LANCZOS).save(f'public/icon-{n}.png')
im.resize((360, 360), Image.LANCZOS).save('/tmp/icon.png')
im.resize((120, 120), Image.LANCZOS).save('/tmp/icon120.png')
