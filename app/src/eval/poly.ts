// Polynom-Löser (HB S. 60–61): Nullstellen von ax²+bx+c und ax³+bx²+cx+d mit reellen Koeffizienten.
import { Real, R, add, sub, mul, div, neg, sqrt, sign, isZero, toDec, asInt, isExact } from '../num/real';
import { solve1, nearFraction } from './solve';
import { realOf } from './stats';

const num = (x: Real) => Number(toDec(x).toString());
const two = R.int(2), four = R.int(4);
/** komplexe Zahl; Brüche bleiben Brüche (IMG_6408: −1/2+0.8660254…i), Wurzeln mit Nenner werden dezimal, ganze Wurzelvielfache bleiben (02, 2.22) */
function cx(re: Real, im: Real): Real {
  if (isZero(im)) return re;
  const whole = (x: Real) => x.t === 'r' && x.terms.every(t => t.c.d === 1n);
  const d = (x: Real): Real => (asInt(x) !== null || x.t === 'q' || whole(x) ? x : R.dec(toDec(x)));
  return { t: 'cx', re: d(re), im: d(im) };
}
/** Nullstellen von ax²+bx+c, exakt: zuerst die mit +√ (HB-Bild 61-295: x1 = 1+i, x2 = 1−i) */
export function quadRoots(a: Real, b: Real, c: Real): Real[] {
  const D = sub(mul(b, b), mul(four, mul(a, c))), den = mul(two, a), nb = neg(b);
  if (sign(D) >= 0) { const s = sqrt(D); return [div(add(nb, s), den), div(sub(nb, s), den)]; }
  const s = div(sqrt(neg(D)), den), re = div(nb, den);
  // +i zuerst, auch wenn a negativ ist
  const im = sign(s) < 0 ? neg(s) : s;
  return [cx(re, im), cx(re, neg(im))];
}
/** Nullstellen von ax³+bx²+cx+d: eine reelle Nullstelle numerisch, der Rest über die quadratische Gleichung */
export function cubicRoots(a: Real, b: Real, c: Real, d: Real): Real[] {
  const [A, B, C, D] = [a, b, c, d].map(num);
  const f = (x: number) => ((A * x + B) * x + C) * x + D;
  const bound = 1 + Math.max(Math.abs(B / A), Math.abs(C / A), Math.abs(D / A));
  const start = solve1(f, 0, -bound, bound);
  let r = typeof start === 'number' ? start : 0;
  for (let i = 0; i < 4; i++) { const df = (3 * A * r + 2 * B) * r + C; if (df !== 0) r -= f(r) / df; } // nachschärfen
  // Bruch mit kleinem Nenner, der die Gleichung genau erfüllt: exakt weiterrechnen
  const fr = nearFraction(r, 1e5);
  if (fr && [a, b, c, d].every(isExact)) {
    const x = div(R.int(fr[0]), R.int(fr[1]));
    if (isZero(add(mul(add(mul(add(mul(a, x), b), x), c), x), d))) {
      const b2 = add(b, mul(a, x)), c2 = add(c, mul(b2, x));
      return order([x, ...quadRoots(a, b2, c2)]);
    }
  }
  const x = R.dec(toDec(real14(r))), b2 = B + A * r, c2 = C + b2 * r;
  const q = quadRoots(real14(A), real14(b2), real14(c2)).map(v => (v.t === 'cx' ? v : R.dec(toDec(v))));
  return order([x, ...q]);
}
/** Reihenfolge bei Grad 3: reelle Lösungen von groß nach klein (Gerät: 3, 2, 1 – IMG_6160–6162), komplexe danach */
function order(v: Real[]): Real[] {
  const re = v.filter(x => x.t !== 'cx').sort((p, q) => num(q) - num(p));
  return [...re, ...v.filter(x => x.t === 'cx')];
}
const real14 = (x: number): Real => realOf(x);
/** Scheitelpunktform a(x−h)²+k (HB-Bild 61-298) */
export function vertexForm(a: Real, b: Real, c: Real): { h: Real; k: Real } {
  return { h: div(neg(b), mul(two, a)), k: sub(c, div(mul(b, b), mul(four, a))) };
}
