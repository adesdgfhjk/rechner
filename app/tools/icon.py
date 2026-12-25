# App-Icon aus der echten Oberfläche: python3 tools/icon.py → public/icon-512.png, public/icon-180.png
# Braucht /tmp/appfull.png (Bildschirmfoto der gebauten App bei 402 × 874, vierfach) und /tmp/iconfb.txt (Anzeige nach x, x²).
# Oben das Anzeigefeld mit x² und Cursor, mittig (Philipp 25.12.); darunter die ersten vier Tastenreihen, wie die App sie zeichnet.
from PIL import Image, ImageDraw, ImageFilter
S = 1024
BODY, LCD, ON = (37, 37, 39), (170, 179, 155), (20, 23, 17)
im = Image.new('RGB', (S, S), BODY)
app = Image.open('/tmp/appfull.png').convert('RGB'); sc = app.width / 402
keys = app.crop((0, int(219 * sc), app.width, int(476 * sc))); kh = round(keys.height * S / keys.width)
keys = keys.resize((S, kh), Image.LANCZOS); ky = S - kh + 6
im.paste(keys, (0, ky))
x0, y0, x1, y1 = 34, 40, S - 34, ky - 4
d = ImageDraw.Draw(im); d.rounded_rectangle((x0, y0, x1, y1), 30, fill=LCD)
sh = Image.new('L', (S, S), 0); ImageDraw.Draw(sh).rounded_rectangle((x0, y0, x1, y1), 30, outline=255, width=14); sh = sh.filter(ImageFilter.GaussianBlur(12))
mask = Image.new('L', (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle((x0, y0, x1, y1), 30, fill=255)
im.paste((0, 0, 0), (0, 0), Image.eval(Image.composite(sh, Image.new('L', (S, S), 0), mask), lambda v: v * 70 // 255))
d = ImageDraw.Draw(im)
fb = open('/tmp/iconfb.txt').read().split('\n')
lit = [(x, y) for y, r in enumerate(fb) for x, c in enumerate(r) if c == '#']
bx0, bx1 = min(x for x, _ in lit), max(x for x, _ in lit); by0, by1 = min(y for _, y in lit), max(y for _, y in lit)
P = 15; ox = (x0 + x1 - (bx1 - bx0 + 1) * P) // 2 - bx0 * P; oy = (y0 + y1 - (by1 - by0 + 1) * P) // 2 - by0 * P
for x, y in lit: d.rectangle((ox + x * P, oy + y * P, ox + x * P + P - 3, oy + y * P + P - 3), fill=ON)
for n in (512, 180): im.resize((n, n), Image.LANCZOS).save(f'public/icon-{n}.png')
