// Reelle Werte: exakt (Bruch, Wurzelsumme, π-Vielfaches) oder dezimal (Spezifikation 03, 3.1).
import { Dec, P, p10 } from './dec';
import * as T from './transc';
import { CalcError } from './errors';

export type Q = { n: bigint; d: bigint }; // d > 0, gekürzt
export type Term = { c: Q; r: bigint }; // c·√r, r quadratfrei ≥ 1
export type Real =
  | { t: 'q'; q: Q }
  | { t: 'r'; terms: Term[] } // mindestens ein r > 1
  | { t: 'p'; c: Q } // c·π
  | { t: 'd'; v: Dec }
  | { t: 'cx'; re: Real; im: Real }; // komplexe Zahl, nur vom Auswerter erzeugt (eval/complex.ts); im ≠ 0

// ---------- Grenzen des exakten Formats [offen: am Gerät ermitteln] ----------
export const LIM = 10n ** 12n; // Zähler/Nenner intern
const RAD_LIM = 999n; // größter Radikand: √1003 ist dezimal (IMG_5039) [offen: √999 am Gerät]

// ---------- Bruchrechnung ----------
const babs = (x: bigint) => (x < 0n ? -x : x);
export function gcd(a: bigint, b: bigint): bigint { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; }
export function q(n: bigint | number, d: bigint | number = 1n): Q {
  let N = BigInt(n), D = BigInt(d);
  if (D === 0n) throw new CalcError('DIV0');
  if (D < 0n) { N = -N; D = -D; }
  const g = gcd(N, D) || 1n;
  return { n: N / g, d: D / g };
}
export const qadd = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const qsub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const qmul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const qdiv = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n);
export const qneg = (a: Q): Q => ({ n: -a.n, d: a.d });
export const qzero = (a: Q) => a.n === 0n;
export const qcmp = (a: Q, b: Q) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
export const qbig = (a: Q) => babs(a.n) > LIM || a.d > LIM;
export const qdec = (a: Q, p = P) => Dec.fromFrac(a.n, a.d, p);

// ---------- Konstruktoren ----------
export const R = {
  q: (a: Q): Real => ({ t: 'q', q: a }),
  int: (n: bigint | number): Real => ({ t: 'q', q: q(n) }),
  dec: (v: Dec): Real => ({ t: 'd', v: v.round(P) }),
  pi: (c: Q): Real => (qzero(c) ? R.int(0) : { t: 'p', c }),
};
export const ZERO = R.int(0), ONE = R.int(1);

/** Normalisiert eine Wurzelsumme; zu groß → dezimal. */
function mkRad(terms: Term[]): Real {
  const map = new Map<bigint, Q>();
  for (const t of terms) {
    if (qzero(t.c)) continue;
    const old = map.get(t.r);
    map.set(t.r, old ? qadd(old, t.c) : t.c);
  }
  const out: Term[] = [];
  for (const [r, c] of [...map.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) if (!qzero(c)) out.push({ c, r });
  if (out.length === 0) return ZERO;
  if (out.length === 1 && out[0].r === 1n) return R.q(out[0].c);
  // Das Gerät zeigt höchstens zwei Summanden exakt [offen: genaue Formen prüfen]
  if (out.length > 2 || out.some(t => qbig(t.c) || t.r > RAD_LIM)) return R.dec(radDec(out));
  return { t: 'r', terms: out };
}
function radDec(terms: Term[], p = P): Dec {
  let s = Dec.ZERO;
  for (const t of terms) s = Dec.add(s, Dec.mul(qdec(t.c, T.WP), T.sqrt(Dec.fromInt(t.r), T.WP), T.WP), T.WP);
  return s.round(p);
}
function terms(x: Real): Term[] | null {
  if (x.t === 'q') return [{ c: x.q, r: 1n }];
  if (x.t === 'r') return x.terms;
  return null;
}
function fixQ(x: Q): Real { return qbig(x) ? R.dec(qdec(x)) : R.q(x); }

// ---------- Umwandlung ----------
// Für π gilt in Rechnungen 3,14159265359 (HB S. 19)
export const PI13 = Dec.parse('3.14159265359');
export const E13 = Dec.parse('2.718281828459');

export function toDec(x: Real, p = P): Dec {
  switch (x.t) {
    case 'd': return x.v.round(p);
    case 'q': return qdec(x.q, p);
    case 'r': return radDec(x.terms, p);
    case 'p': return Dec.mul(qdec(x.c, T.WP), PI13, p);
    case 'cx': throw new CalcError('DATA_TYPE');
  }
}
export const isExact = (x: Real) => x.t !== 'd';
export function isZero(x: Real) { return x.t === 'q' ? qzero(x.q) : x.t === 'd' ? x.v.isZero() : false; }
export function sign(x: Real): number {
  if (x.t === 'q') return x.q.n < 0n ? -1 : x.q.n > 0n ? 1 : 0;
  if (x.t === 'p') return x.c.n < 0n ? -1 : 1;
  return toDec(x, 30).sign();
}
export function asQ(x: Real): Q | null { return x.t === 'q' ? x.q : null; }
export function asInt(x: Real): bigint | null {
  if (x.t === 'q') return x.q.d === 1n ? x.q.n : null;
  if (x.t === 'd') return x.v.isInt() ? x.v.toBigInt() : null;
  return null;
}
export function cmp(a: Real, b: Real): number {
  if (a.t === 'q' && b.t === 'q') return qcmp(a.q, b.q);
  return Dec.cmp(toDec(a, 30), toDec(b, 30));
}

// ---------- Grundrechenarten ----------
export function neg(x: Real): Real {
  switch (x.t) {
    case 'q': return R.q(qneg(x.q));
    case 'r': return { t: 'r', terms: x.terms.map(t => ({ c: qneg(t.c), r: t.r })) };
    case 'p': return R.pi(qneg(x.c));
    case 'd': return R.dec(x.v.neg());
    case 'cx': return { t: 'cx', re: neg(x.re), im: neg(x.im) };
  }
}
function decOp(a: Real, b: Real, f: (x: Dec, y: Dec) => Dec): Real {
  const r = f(toDec(a, T.WP), toDec(b, T.WP));
  return checkRange(R.dec(r));
}
export function checkRange(x: Real): Real {
  if (x.t === 'd' && !x.v.isZero() && x.v.mag() >= 100) throw new CalcError('OVERFLOW');
  if (x.t === 'd' && !x.v.isZero() && x.v.mag() < -99) return ZERO;
  return x;
}

export function add(a: Real, b: Real): Real {
  if (a.t === 'q' && b.t === 'q') return fixQ(qadd(a.q, b.q));
  if (a.t === 'p' && b.t === 'p') { const c = qadd(a.c, b.c); return qbig(c) ? R.dec(toDec(R.pi(c))) : R.pi(c); }
  const ta = terms(a), tb = terms(b);
  if (ta && tb) return mkRad([...ta, ...tb]);
  return decOp(a, b, (x, y) => Dec.add(x, y, T.WP));
}
export const sub = (a: Real, b: Real) => add(a, neg(b));

export function mul(a: Real, b: Real): Real {
  if (a.t === 'q' && b.t === 'q') return fixQ(qmul(a.q, b.q));
  if (a.t === 'p' && b.t === 'q') return R.pi(qmul(a.c, b.q));
  if (a.t === 'q' && b.t === 'p') return R.pi(qmul(a.q, b.c));
  const ta = terms(a), tb = terms(b);
  if (ta && tb) {
    const out: Term[] = [];
    for (const x of ta) for (const y of tb) {
      const [k, r] = squareFree(x.r * y.r);
      out.push({ c: qmul(qmul(x.c, y.c), q(k)), r });
    }
    return mkRad(out);
  }
  return decOp(a, b, (x, y) => Dec.mul(x, y, T.WP));
}

export function div(a: Real, b: Real): Real {
  if (isZero(b)) throw new CalcError('DIV0');
  if (b.t === 'q') {
    if (a.t === 'q') return fixQ(qdiv(a.q, b.q));
    if (a.t === 'p') return R.pi(qdiv(a.c, b.q));
    if (a.t === 'r') return mkRad(a.terms.map(t => ({ c: qdiv(t.c, b.q), r: t.r })));
  }
  if (a.t === 'p' && b.t === 'p') return fixQ(qdiv(a.c, b.c));
  const ta = terms(a), tb = terms(b);
  if (ta && tb) {
    // Nenner rational machen: mit konjugiertem Ausdruck erweitern
    if (tb.length === 1) {
      const t = tb[0]; // c√r → 1/(c√r) = √r/(c r)
      return mul(a, mkRad([{ c: qdiv(q(1), qmul(t.c, q(t.r))), r: t.r }]));
    }
    if (tb.length === 2) {
      const conj = mkRad([tb[0], { c: qneg(tb[1].c), r: tb[1].r }]);
      const den = mul(b, conj);
      if (den.t === 'q') return div(mul(a, conj), den);
    }
  }
  return decOp(a, b, (x, y) => Dec.div(x, y, T.WP));
}

/** n = k²·r mit r quadratfrei (Probedivision bis 10^6). */
export function squareFree(n: bigint): [bigint, bigint] {
  if (n < 0n) throw new CalcError('DOMAIN');
  let k = 1n, r = 1n, m = n;
  for (let p = 2n; p * p <= m; p += p === 2n ? 1n : 2n) {
    if (p > 1_000_000n) { r *= m; m = 1n; break; }
    let e = 0;
    while (m % p === 0n) { m /= p; e++; }
    if (e) { k *= p ** BigInt(e >> 1); if (e & 1) r *= p; }
  }
  r *= m;
  return [k, r];
}

export function sqrt(x: Real): Real {
  if (sign(x) < 0) throw new CalcError('DOMAIN');
  if (x.t === 'q') {
    const [k1, r1] = squareFree(x.q.n * x.q.d);
    // √(n/d) = √(n·d)/d
    return mkRad([{ c: q(k1, x.q.d), r: r1 }]);
  }
  return R.dec(T.sqrt(toDec(x, T.WP)));
}

/** Ganzzahlige x-te Wurzel, falls exakt; sonst null. */
function intRoot(n: bigint, k: number): bigint | null {
  if (n < 0n) return null;
  const est = BigInt(Math.round(Math.pow(Number(n), 1 / k)));
  for (const c of [est - 1n, est, est + 1n]) if (c >= 0n && c ** BigInt(k) === n) return c;
  return null;
}

export function powInt(x: Real, n: bigint): Real {
  if (n === 0n) { if (isZero(x)) throw new CalcError('DOMAIN'); return ONE; }
  if (n < 0n) return div(ONE, powInt(x, -n));
  if (x.t === 'q' || x.t === 'r' || x.t === 'p') {
    if (n <= 64n) {
      let r: Real = ONE, b: Real = x, e = n;
      while (e > 0n) {
        if (e & 1n) r = mul(r, b);
        e >>= 1n;
        if (e > 0n) b = mul(b, b);
        if (r.t === 'd' || b.t === 'd') break;
      }
      if (r.t !== 'd' && b.t !== 'd') return r;
    }
  }
  return powDec(x, R.int(n));
}

function powDec(x: Real, y: Real): Real {
  const xd = toDec(x, T.WP), yd = toDec(y, T.WP);
  if (xd.sign() < 0) {
    const yi = asInt(y);
    if (yi === null) throw new CalcError('DOMAIN');
    const r = T.powReal(xd.neg(), yd);
    return R.dec(yi % 2n === 0n ? r : r.neg());
  }
  try { return R.dec(T.powReal(xd, yd)); } catch (e) { throw mapErr(e); }
}

export function pow(x: Real, y: Real): Real {
  const yi = asInt(y);
  if (yi !== null && y.t !== 'd') return powInt(x, yi);
  if (yi !== null && x.t === 'd') return powInt(x, yi);
  const yq = asQ(y);
  if (yq && x.t === 'q') {
    // x^(p/k): exakte Wurzel versuchen
    const k = Number(yq.d);
    if (k === 2) return powInt(sqrt(x), yq.n);
    if (k <= 12) {
      const sgn = x.q.n < 0n ? -1n : 1n;
      if (sgn < 0n && k % 2 === 0) throw new CalcError('DOMAIN');
      const rn = intRoot(babs(x.q.n), k), rd = intRoot(x.q.d, k);
      if (rn !== null && rd !== null) return powInt(R.q(q(sgn * rn, rd)), yq.n);
      if (sgn < 0n) return neg(powDec(neg(x), y));
    }
  }
  if (isZero(x)) { if (sign(y) <= 0) throw new CalcError('DOMAIN'); return ZERO; }
  return powDec(x, y);
}

/** x-te Wurzel: ˣ√y (HB S. 18) */
export function root(k: Real, y: Real): Real {
  if (isZero(k)) throw new CalcError('DOMAIN');
  const ki = asInt(k);
  if (sign(y) < 0) {
    if (ki === null || ki % 2n === 0n) throw new CalcError('DOMAIN');
    return neg(root(k, neg(y)));
  }
  return pow(y, div(ONE, k));
}

export function mapErr(e: unknown): unknown {
  if (e instanceof T.DomainError) return new CalcError('DOMAIN');
  if (e instanceof T.OverflowError) return new CalcError('OVERFLOW');
  if (e instanceof RangeError && e.message === 'div0') return new CalcError('DIV0');
  return e;
}

export { p10 };
