// Komplexe Zahlen (HB S. 71–73): Grundrechenarten, Betrag, Winkel, Kehrwert, ganzzahlige Potenzen, Konjugation.
import { Real, ZERO, add, sub, mul, div, neg, sqrt, isZero } from '../num/real';
import { CalcError } from '../num/errors';

export type Cx = Extract<Real, { t: 'cx' }>;
export const isCx = (x: Real): x is Cx => x.t === 'cx';
/** Verschwindet der Imaginärteil, bleibt eine reelle Zahl */
export const cx = (re: Real, im: Real): Real => (im.t !== 'cx' && re.t !== 'cx' && isZero(im) ? re : { t: 'cx', re, im });
export const re = (x: Real): Real => (isCx(x) ? x.re : x);
export const im = (x: Real): Real => (isCx(x) ? x.im : ZERO);

export const cadd = (a: Real, b: Real) => cx(add(re(a), re(b)), add(im(a), im(b)));
export const csub = (a: Real, b: Real) => cx(sub(re(a), re(b)), sub(im(a), im(b)));
export const cmul = (a: Real, b: Real) => cx(sub(mul(re(a), re(b)), mul(im(a), im(b))), add(mul(re(a), im(b)), mul(im(a), re(b))));
export function cdiv(a: Real, b: Real): Real {
  const d = add(mul(re(b), re(b)), mul(im(b), im(b)));
  if (isZero(d)) throw new CalcError('DIV0');
  const n = cmul(a, cx(re(b), neg(im(b))));
  return cx(div(re(n), d), div(im(n), d));
}
export const cabs = (a: Real) => sqrt(add(mul(re(a), re(a)), mul(im(a), im(a))));
export const conj = (a: Real) => cx(re(a), neg(im(a)));
/** Ganzzahlige Potenz durch wiederholtes Quadrieren; andere Exponenten sind für komplexe Zahlen nicht zulässig */
export function cpowInt(a: Real, n: bigint): Real {
  if (n < 0n) return cdiv({ t: 'q', q: { n: 1n, d: 1n } }, cpowInt(a, -n));
  let r: Real = { t: 'q', q: { n: 1n, d: 1n } }, b = a;
  for (let k = n; k > 0n; k >>= 1n) { if (k & 1n) r = cmul(r, b); b = cmul(b, b); }
  return r;
}
