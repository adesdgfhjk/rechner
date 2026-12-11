// Dezimalzahl mit wählbarer Genauigkeit: Wert = m · 10^e (Spezifikation 03, 3.1).
// Rechenwerte haben 13 signifikante Stellen, interne Funktionsberechnungen mehr.

export const P = 13;

const TEN = 10n;
const pow10cache: bigint[] = [1n];
export function p10(n: number): bigint {
  while (pow10cache.length <= n) pow10cache.push(pow10cache[pow10cache.length - 1] * TEN);
  return pow10cache[n];
}
const abs = (x: bigint) => (x < 0n ? -x : x);
export function ndigits(x: bigint): number {
  x = abs(x);
  if (x === 0n) return 0;
  return x.toString().length;
}

export class Dec {
  constructor(readonly m: bigint, readonly e: number) {}

  static ZERO = new Dec(0n, 0);
  static ONE = new Dec(1n, 0);

  /** Rundet auf p signifikante Stellen (kaufmännisch, halbe weg von null). */
  static make(m: bigint, e: number, p: number = P): Dec {
    if (m === 0n) return Dec.ZERO;
    const d = ndigits(m);
    if (d > p) {
      const k = d - p;
      const div = p10(k);
      let q = m / div;
      const r = abs(m - q * div);
      const sgn = m < 0n ? -1n : 1n;
      if (2n * r >= div) q += sgn;
      m = q;
      e += k;
      if (ndigits(m) > p) { m /= TEN; e += 1; }
    }
    while (m !== 0n && m % TEN === 0n) { m /= TEN; e += 1; }
    return new Dec(m, e);
  }

  static fromInt(n: bigint | number): Dec { return Dec.make(BigInt(n), 0, 60); }

  /** Liest "123.45", "1.2E-4", ".5" exakt (ohne Rundung). */
  static parse(s: string): Dec {
    if (s.startsWith('-')) return Dec.parse(s.slice(1)).neg();
    const mt = /^(\d*)(?:\.(\d*))?(?:E(-?\d+))?$/.exec(s);
    if (!mt) throw new Error('bad number ' + s);
    const ip = mt[1] || '', fp = mt[2] || '', ex = mt[3] ? parseInt(mt[3], 10) : 0;
    const digits = (ip + fp).replace(/^0+/, '') || '0';
    return Dec.make(BigInt(digits), ex - fp.length, 200);
  }

  isZero() { return this.m === 0n; }
  sign(): number { return this.m === 0n ? 0 : this.m < 0n ? -1 : 1; }
  neg(): Dec { return new Dec(-this.m, this.e); }
  absv(): Dec { return this.m < 0n ? this.neg() : this; }
  /** Größenordnung: Exponent der höchsten Stelle. */
  mag(): number { return this.e + ndigits(this.m) - 1; }

  round(p: number = P): Dec { return Dec.make(this.m, this.e, p); }

  static add(a: Dec, b: Dec, p: number = P): Dec {
    if (a.m === 0n) return b.round(p);
    if (b.m === 0n) return a.round(p);
    // Wenn b weit unter der Genauigkeit von a liegt, reicht ein Rundungsanteil.
    const gap = a.mag() - b.mag();
    if (gap > p + 3) return Dec.make(a.m * p10(3) + BigInt(b.sign()), a.e - 3, p);
    if (-gap > p + 3) return Dec.make(b.m * p10(3) + BigInt(a.sign()), b.e - 3, p);
    const e = Math.min(a.e, b.e);
    const m = a.m * p10(a.e - e) + b.m * p10(b.e - e);
    return Dec.make(m, e, p);
  }
  static sub(a: Dec, b: Dec, p: number = P): Dec { return Dec.add(a, b.neg(), p); }
  static mul(a: Dec, b: Dec, p: number = P): Dec { return Dec.make(a.m * b.m, a.e + b.e, p); }
  static div(a: Dec, b: Dec, p: number = P): Dec {
    if (b.m === 0n) throw new RangeError('div0');
    if (a.m === 0n) return Dec.ZERO;
    const k = p + 4 + Math.max(0, ndigits(b.m) - ndigits(a.m));
    const num = abs(a.m) * p10(k), den = abs(b.m);
    let q = num / den;
    // Sticky-Stelle, damit die Rundung bei genau ...5 korrekt ist
    q = q * TEN + (num % den === 0n ? 0n : 1n);
    if ((a.m < 0n) !== (b.m < 0n)) q = -q;
    return Dec.make(q, a.e - b.e - k - 1, p);
  }
  static cmp(a: Dec, b: Dec): number { return Dec.sub(a, b, 200).sign(); }

  /** Ganzzahliger Anteil (Richtung null). */
  trunc(): Dec {
    if (this.e >= 0) return this;
    return Dec.make(this.m / p10(-this.e), 0, 200);
  }
  floor(): Dec {
    const t = this.trunc();
    if (this.m < 0n && Dec.cmp(t, this) !== 0) return Dec.sub(t, Dec.ONE, 200);
    return t;
  }
  isInt(): boolean { return this.e >= 0 || this.m % p10(-this.e) === 0n; }
  toBigInt(): bigint { const t = this.trunc(); return t.m * p10(t.e); }

  /** Exakter Bruch n/d */
  toFrac(): [bigint, bigint] {
    return this.e >= 0 ? [this.m * p10(this.e), 1n] : [this.m, p10(-this.e)];
  }
  static fromFrac(n: bigint, d: bigint, p: number = P): Dec {
    return Dec.div(new Dec(n, 0), new Dec(d, 0), p);
  }

  toNumber(): number { return Number(this.m) * Math.pow(10, this.e); }
  toString(): string { return `${this.m}E${this.e}`; }
}
