# Erzeugt Referenzwerte (40 Stellen, gerundet auf 13 signifikante Stellen) für test/praezision.test.ts
import mpmath as mp, random, json
mp.mp.dps = 50
random.seed(7)
def r13(x):
    if x == 0: return "0"
    return mp.nstr(x, 13, min_fixed=-mp.inf, max_fixed=mp.inf, strip_zeros=False)
out = []
for _ in range(60):
    v = mp.mpf(random.choice([random.uniform(-10, 10), random.uniform(0, 1000), random.uniform(-1, 1)]))
    v = mp.mpf(mp.nstr(v, 10))
    s = mp.nstr(v, 10)
    out.append(['sin', s, r13(mp.sin(v))]); out.append(['cos', s, r13(mp.cos(v))]); out.append(['atan', s, r13(mp.atan(v))])
    out.append(['exp', s, r13(mp.exp(v)) if abs(v) < 200 else None])
    if v > 0: out.append(['ln', s, r13(mp.log(v))]); out.append(['sqrt', s, r13(mp.sqrt(v))])
json.dump([o for o in out if o[2]], open('test/ref_values.json', 'w'), indent=0)
print(len(out))
