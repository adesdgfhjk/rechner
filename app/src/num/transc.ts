// Transzendente Funktionen auf Dec, intern mit Schutzstellen (WP), Ergebnis auf 13 Stellen gerundet.
import { Dec, P, p10 } from './dec';

export const WP = 36;
const add = (a: Dec, b: Dec, p = WP) => Dec.add(a, b, p);
const sub = (a: Dec, b: Dec, p = WP) => Dec.sub(a, b, p);
const mul = (a: Dec, b: Dec, p = WP) => Dec.mul(a, b, p);
const div = (a: Dec, b: Dec, p = WP) => Dec.div(a, b, p);
const I = (n: number | bigint) => Dec.fromInt(n);

// π auf 160 Stellen (für Argumentreduktion großer Winkel)
const PI_STR =
  '3.141592653589793238462643383279502884197169399375105820974944592307816406286208998628034825342117067982148086513282306647093844609550582231725359408128481117450284102701938521105559644622948954930381964428810975665933446128475648233786783165271201909145648566923460348610454326648213393607260249141273';
export const PI_HI = Dec.parse(PI_STR);
export function piP(p: number): Dec { return PI_HI.round(p); }

export class DomainError extends Error { constructor() { super('Domain'); } }
export class OverflowError extends Error { constructor() { super('Overflow'); } }

export function sqrt(x: Dec, p = P): Dec {
  if (x.sign() < 0) throw new DomainError();
  if (x.isZero()) return Dec.ZERO;
  // m·10^e mit geradem e, auf 2(p+3) Stellen skaliert
  const want = 2 * (p + 3);
  let m = x.m, e = x.e;
  const nd = m.toString().length;
  let shift = Math.max(0, want - nd);
  if ((e - shift) % 2 !== 0) shift++;
  m *= p10(shift); e -= shift;
  let r = isqrt(m);
  const exact = r * r === m;
  r = r * 10n + (exact ? 0n : 1n);
  return Dec.make(r, e / 2 - 1, p);
}
export function isqrt(n: bigint): bigint {
  if (n < 2n) return n;
  let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2) + 1);
  for (;;) {
    const y = (x + n / x) >> 1n;
    if (y >= x) return x;
    x = y;
  }
}

function expW(x: Dec): Dec {
  // x ≥ 0 erwartet
  let k = 0;
  let r = x;
  const lim = Dec.parse('0.001');
  while (Dec.cmp(r.absv(), lim) > 0) { r = div(r, I(2)); k++; }
  let term = Dec.ONE, sum = Dec.ONE;
  for (let n = 1; n < 60; n++) {
    term = div(mul(term, r), I(n));
    if (term.isZero() || term.mag() < sum.mag() - WP - 1) break;
    sum = add(sum, term);
  }
  for (let i = 0; i < k; i++) sum = mul(sum, sum);
  return sum;
}

export function exp(x: Dec, p = P): Dec {
  if (Dec.cmp(x, I(231)) > 0) throw new OverflowError();
  if (Dec.cmp(x, I(-232)) < 0) return Dec.ZERO;
  const r = x.sign() < 0 ? div(Dec.ONE, expW(x.neg())) : expW(x);
  if (r.mag() >= 100) throw new OverflowError();
  return r.round(p);
}

function atanhSeries(z: Dec): Dec {
  // atanh z = z + z³/3 + z⁵/5 …
  const z2 = mul(z, z);
  let pw = z, sum = z;
  for (let n = 3; n < 400; n += 2) {
    pw = mul(pw, z2);
    const t = div(pw, I(n));
    if (t.isZero() || t.mag() < sum.mag() - WP - 1) break;
    sum = add(sum, t);
  }
  return sum;
}
let LN2: Dec | null = null, LN10: Dec | null = null;
function ln2() { return LN2 ??= mul(I(2), atanhSeries(div(Dec.ONE, I(3)))); }
function ln10() { return LN10 ??= add(mul(I(3), ln2()), mul(I(2), atanhSeries(div(Dec.ONE, I(9))))); }

export function lnW(x: Dec): Dec {
  if (x.sign() <= 0) throw new DomainError();
  // x = m · 10^E mit m in [1,10)
  const E = x.mag();
  let m = new Dec(x.m, x.e - E);
  let j = 0;
  const hi = Dec.parse('1.5'), lo = Dec.parse('0.75');
  while (Dec.cmp(m, hi) > 0) { m = div(m, I(2)); j++; }
  while (Dec.cmp(m, lo) < 0) { m = mul(m, I(2)); j--; }
  const z = div(sub(m, Dec.ONE), add(m, Dec.ONE));
  let r = mul(I(2), atanhSeries(z));
  r = add(r, mul(I(j), ln2()));
  r = add(r, mul(I(E), ln10()));
  return r;
}
export function ln(x: Dec, p = P): Dec { return lnW(x).round(p); }
export function log10(x: Dec, p = P): Dec {
  if (x.sign() > 0 && x.m === 1n) return I(x.e); // exakte Zehnerpotenzen
  return div(lnW(x), ln10()).round(p);
}
export function logBase(x: Dec, b: Dec, p = P): Dec {
  const lb = lnW(b);
  if (lb.isZero()) throw new DomainError();
  return div(lnW(x), lb).round(p);
}

/** x^y für Dezimalzahlen, x > 0 */
export function powReal(x: Dec, y: Dec, p = P): Dec {
  if (x.isZero()) { if (y.sign() <= 0) throw new DomainError(); return Dec.ZERO; }
  if (x.sign() < 0) throw new DomainError();
  const t = mul(y, lnW(x));
  if (Dec.cmp(t, I(231)) > 0) throw new OverflowError();
  if (Dec.cmp(t, I(-232)) < 0) return Dec.ZERO;
  const r = t.sign() < 0 ? div(Dec.ONE, expW(t.neg())) : expW(t);
  if (r.mag() >= 100) throw new OverflowError();
  return r.round(p);
}

/** Reduziert x (Bogenmaß) auf r in [-π/4, π/4] und Quadrant q (0..3). */
function reduce(x: Dec): [Dec, number] {
  const prec = Math.max(WP, x.mag() + WP + 4);
  const halfPi = div(piP(prec + 4), I(2), prec);
  // k = round(x / (π/2))
  const kr = roundHalf(Dec.div(x, halfPi, prec));
  const r = Dec.sub(x, Dec.mul(kr, halfPi, prec), prec).round(WP);
  const q = Number(((kr.toBigInt() % 4n) + 4n) % 4n);
  return [r, q];
}
function roundHalf(x: Dec): Dec {
  const f = Dec.add(x, x.sign() < 0 ? Dec.parse('-0.5') : Dec.parse('0.5'), 300).trunc();
  return f;
}
function sinSeries(r: Dec): Dec {
  const r2 = mul(r, r);
  let term = r, sum = r;
  for (let n = 1; n < 60; n++) {
    term = div(mul(term, r2), I((2 * n) * (2 * n + 1))).neg();
    if (term.isZero() || term.mag() < sum.mag() - WP - 1) break;
    sum = add(sum, term);
  }
  return sum;
}
function cosSeries(r: Dec): Dec {
  const r2 = mul(r, r);
  let term = Dec.ONE, sum = Dec.ONE;
  for (let n = 1; n < 60; n++) {
    term = div(mul(term, r2), I((2 * n - 1) * (2 * n))).neg();
    if (term.isZero() || term.mag() < sum.mag() - WP - 1) break;
    sum = add(sum, term);
  }
  return sum;
}
export function sinW(x: Dec): Dec {
  if (x.isZero()) return Dec.ZERO;
  const [r, q] = reduce(x);
  return q === 0 ? sinSeries(r) : q === 1 ? cosSeries(r) : q === 2 ? sinSeries(r).neg() : cosSeries(r).neg();
}
export function cosW(x: Dec): Dec {
  const [r, q] = reduce(x);
  return q === 0 ? cosSeries(r) : q === 1 ? sinSeries(r).neg() : q === 2 ? cosSeries(r).neg() : sinSeries(r);
}

/** Kleine Ergebnisse, die nur Rundungsrest sind, werden zu 0 (relativ zum Argument). */
function clean(v: Dec, ref: Dec): Dec {
  if (!v.isZero() && v.mag() < Math.min(ref.mag(), 0) - WP + 6) return Dec.ZERO;
  return v;
}
export function sin(x: Dec, p = P) { return clean(sinW(x), x).round(p); }
export function cos(x: Dec, p = P) { return clean(cosW(x), x).round(p); }
export function tan(x: Dec, p = P) {
  const c = clean(cosW(x), x);
  if (c.isZero()) throw new DomainError();
  return div(sinW(x), c).round(p);
}

export function atanW(x: Dec): Dec {
  if (x.isZero()) return Dec.ZERO;
  let inv = false, neg = false;
  if (x.sign() < 0) { x = x.neg(); neg = true; }
  if (Dec.cmp(x, Dec.ONE) > 0) { x = div(Dec.ONE, x); inv = true; }
  // zweimal halbieren: atan x = 2 atan(x / (1+√(1+x²)))
  let k = 0;
  for (; k < 3; k++) x = div(x, add(Dec.ONE, sqrt(add(Dec.ONE, mul(x, x)), WP)));
  const x2 = mul(x, x);
  let pw = x, sum = x;
  for (let n = 3; n < 400; n += 2) {
    pw = mul(pw, x2).neg();
    const t = div(pw, I(n));
    if (t.isZero() || t.mag() < sum.mag() - WP - 1) break;
    sum = add(sum, t);
  }
  let r = mul(sum, I(1 << k));
  if (inv) r = sub(div(piP(WP + 2), I(2)), r);
  return neg ? r.neg() : r;
}
export function atan(x: Dec, p = P) { return atanW(x).round(p); }
export function asinW(x: Dec): Dec {
  const c = Dec.cmp(x.absv(), Dec.ONE);
  if (c > 0) throw new DomainError();
  if (c === 0) { const h = div(piP(WP + 2), I(2)); return x.sign() < 0 ? h.neg() : h; }
  return atanW(div(x, sqrt(sub(Dec.ONE, mul(x, x)), WP)));
}
export function acosW(x: Dec): Dec { return sub(div(piP(WP + 2), I(2)), asinW(x)); }
export function atan2W(y: Dec, x: Dec): Dec {
  if (x.isZero()) {
    if (y.isZero()) throw new DomainError();
    const h = div(piP(WP + 2), I(2));
    return y.sign() < 0 ? h.neg() : h;
  }
  const a = atanW(div(y, x));
  if (x.sign() > 0) return a;
  return y.sign() < 0 ? sub(a, piP(WP + 2)) : add(a, piP(WP + 2));
}

export function sinh(x: Dec, p = P) { const e = expW(x.absv()); const r = div(sub(e, div(Dec.ONE, e)), I(2)); return (x.sign() < 0 ? r.neg() : r).round(p); }
export function cosh(x: Dec, p = P) { const e = expW(x.absv()); return div(add(e, div(Dec.ONE, e)), I(2)).round(p); }
export function tanh(x: Dec, p = P) { const e = expW(mul(I(2), x.absv())); const r = div(sub(e, Dec.ONE), add(e, Dec.ONE)); return (x.sign() < 0 ? r.neg() : r).round(p); }
export function asinh(x: Dec, p = P) { const a = x.absv(); const r = lnW(add(a, sqrt(add(mul(a, a), Dec.ONE), WP))); return (x.sign() < 0 ? r.neg() : r).round(p); }
export function acosh(x: Dec, p = P) { if (Dec.cmp(x, Dec.ONE) < 0) throw new DomainError(); return lnW(add(x, sqrt(sub(mul(x, x), Dec.ONE), WP))).round(p); }
export function atanh(x: Dec, p = P) { if (Dec.cmp(x.absv(), Dec.ONE) >= 0) throw new DomainError(); return div(lnW(div(add(Dec.ONE, x), sub(Dec.ONE, x))), I(2)).round(p); }

export { add as addW, sub as subW, mul as mulW, div as divW };
