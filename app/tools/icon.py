# App-Icon: das bisherige Icon (../icon-512.png) mit seinen Tasten, auf die neue Oberfläche gebracht (Philipp 25.12.):
# Anzeigefeld ohne schwarzen Rahmen in der Displayfarbe der App, x² und Cursor in der Pixelschrift der App, 2nd-Taste im neuen Blau.
# python3 tools/icon.py → public/icon-512.png, public/icon-180.png; braucht /tmp/iconfb.txt (Anzeige nach den Tasten x, x²)
from PIL import Image, ImageDraw, ImageFilter
K = 4  # vierfach zeichnen, dann verkleinern
old = Image.open('../icon-512.png').convert('RGB')
# 2nd-Taste: altes Blau (120,160,203) → neues (169,198,239), Schattierung bleibt
px = old.load()
for y in range(230, 300):
    for x in range(36, 130):
        r, g, b = px[x, y]
        if b - r > 35: px[x, y] = (min(255, r * 169 // 120), min(255, g * 198 // 160), min(255, b * 239 // 203))
im = old.resize((512 * K, 512 * K), Image.LANCZOS); S = 512 * K
LCD, ON = (170, 179, 155), (20, 23, 17)
x0, y0, x1, y1 = 44 * K, 52 * K, 468 * K, 222 * K; R = 24 * K
# Fläche des alten Rahmens mit der Gehäusefarbe schließen, darauf das neue Feld
d = ImageDraw.Draw(im); d.rounded_rectangle((x0 - 2 * K, y0 - 2 * K, x1 + 2 * K, y1 + 2 * K), R, fill=(40, 40, 39))
d.rounded_rectangle((x0, y0, x1, y1), R, fill=LCD)
sh = Image.new('L', (S, S), 0); ImageDraw.Draw(sh).rounded_rectangle((x0, y0, x1, y1), R, outline=255, width=7 * K); sh = sh.filter(ImageFilter.GaussianBlur(5 * K))
mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle((x0, y0, x1, y1), R, fill=255)
im.paste((0, 0, 0), (0, 0), Image.eval(Image.composite(sh, Image.new('L', (S, S), 0), mask), lambda v: v * 80 // 255))
d = ImageDraw.Draw(im)
fb = open('/tmp/iconfb.txt').read().split('\n')
lit = [(x, y) for y, r in enumerate(fb) for x, c in enumerate(r) if c == '#']
bx0, bx1 = min(x for x, _ in lit), max(x for x, _ in lit); by0, by1 = min(y for _, y in lit), max(y for _, y in lit)
P = 7 * K; ox = (x0 + x1 - (bx1 - bx0 + 1) * P) // 2 - bx0 * P; oy = (y0 + y1 - (by1 - by0 + 1) * P) // 2 - by0 * P
for x, y in lit: d.rectangle((ox + x * P, oy + y * P, ox + x * P + P - K - 1, oy + y * P + P - K - 1), fill=ON)
# Abstand zu den von iOS gerundeten Ecken: die Grafik auf 94 % verkleinern, der Gehäuseverlauf füllt den Rand (Philipp 25.12.)
F = 0.94; n = round(S * F); off = (S - n) // 2
bg = im.crop((6 * K, 0, 7 * K, S)).resize((S, S), Image.BILINEAR)
small = im.resize((n, n), Image.LANCZOS)
m = Image.new('L', (n, n), 0); ImageDraw.Draw(m).rectangle((10 * K, 10 * K, n - 10 * K, n - 10 * K), fill=255); m = m.filter(ImageFilter.GaussianBlur(6 * K))
bg.paste(small, (off, off), m); im = bg
for n in (512, 180): im.resize((n, n), Image.LANCZOS).save(f'public/icon-{n}-v2.png')
