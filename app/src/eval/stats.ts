// Statistische Kennwerte einer Liste (HB S. 35–37; IMG_5202–5206).
// Reihenfolge und Schreibweise der Ergebnisliste nach den Gerätefotos; x̄ ist ein eigenes Zeichen der großen Schrift.
import { Real, R, add, mul, div, sqrt, cmp, toDec, asInt, sign } from '../num/real';
import { CalcError } from '../num/errors';

export const XBAR = '\ue019';
export const YBAR = '\ue01a';
/** a und b der Regression sind eigene Zeichen, damit sie nicht mit den Speichervariablen a und b verwechselt werden */
export const REG_A = '§a', REG_B = '§b';
export const STAT_NAMES = ['n', XBAR, 'Sx', 'σx', '∑x', '∑x²', 'minX', 'Q1', 'Med', 'Q3', 'maxX', YBAR, 'Sy', 'σy', '∑y', '∑y²', '∑xy', REG_A, REG_B, 'r²', 'r', 'minY', 'maxY'];

/** Ergebnisse stehen dezimal, ganze Zahlen bleiben ganz (IMG_5202: x̄=3.5, Sx=2.645751311) */
const dec = (v: Real): Real => (asInt(v) !== null ? v : R.dec(toDec(v)));
const sub = (a: Real, b: Real) => add(a, mul(b, R.int(-1)));

export function oneVar(xs: Real[], freq: Real[] | null): [string, Real][] {
  if (!xs.length || (freq && freq.length !== xs.length)) throw new CalcError('STATISTICS');
  const f = freq ?? xs.map(() => R.int(1));
  if (f.some(w => sign(w) < 0)) throw new CalcError('DOMAIN');
  let n: Real = R.int(0), sx: Real = R.int(0), sxx: Real = R.int(0);
  xs.forEach((x, i) => { n = add(n, f[i]); sx = add(sx, mul(f[i], x)); sxx = add(sxx, mul(f[i], mul(x, x))); });
  if (sign(n) <= 0) throw new CalcError('DOMAIN');
  const mean = div(sx, n), ss = sub(sxx, mul(n, mul(mean, mean)));
  const sigma = sqrt(div(ss, n));
  const nm1 = sub(n, R.int(1));
  // Sx braucht ganzzahlige Häufigkeiten und mindestens zwei Werte (HB S. 36)
  const s = sign(nm1) > 0 && asInt(n) !== null ? sqrt(div(ss, nm1)) : null;
  // Median und Quartile über die nach Häufigkeit ausgeschriebene, sortierte Liste; Quartile als Median der unteren und oberen Hälfte
  const all: Real[] = [];
  xs.forEach((x, i) => { const k = asInt(f[i]); if (k === null) throw new CalcError('DOMAIN'); for (let j = 0n; j < k; j++) all.push(x); });
  all.sort(cmp);
  const med = (a: Real[]): Real => (a.length % 2 ? a[(a.length - 1) / 2] : div(add(a[a.length / 2 - 1], a[a.length / 2]), R.int(2)));
  const half = Math.floor(all.length / 2), lo = all.slice(0, half), hi = all.slice(all.length - half);
  const out: [string, Real][] = [['n', n], [XBAR, mean]];
  if (s) out.push(['Sx', s]);
  out.push(['σx', sigma], ['∑x', sx], ['∑x²', sxx], ['minX', all[0]]);
  if (lo.length) out.push(['Q1', med(lo)]);
  out.push(['Med', med(all)]);
  if (hi.length) out.push(['Q3', med(hi)]);
  out.push(['maxX', all[all.length - 1]]);
  return out.map(([k, v]) => [k, dec(v)]);
}

/**
 * Zwei Listen als Wertepaare (IMG_5211–5217). Reihenfolge der Ergebnisliste:
 * n x̄ Sx σx ȳ Sy σy Σx Σx² Σy Σy² Σxy a b r² r x'( y'( minX maxX minY maxY – x'( und y'( sind Funktionen ohne Wert.
 */
export function twoVar(xs: Real[], ys: Real[], freq: Real[] | null): [string, Real | null][] {
  if (!xs.length || xs.length !== ys.length || (freq && freq.length !== xs.length)) throw new CalcError('STATISTICS');
  const f = freq ?? xs.map(() => R.int(1));
  if (f.some(w => sign(w) < 0)) throw new CalcError('DOMAIN');
  const Z = R.int(0);
  let n: Real = Z, sx: Real = Z, sxx: Real = Z, sy: Real = Z, syy: Real = Z, sxy: Real = Z;
  xs.forEach((x, i) => {
    const w = f[i], y = ys[i];
    n = add(n, w); sx = add(sx, mul(w, x)); sxx = add(sxx, mul(w, mul(x, x)));
    sy = add(sy, mul(w, y)); syy = add(syy, mul(w, mul(y, y))); sxy = add(sxy, mul(w, mul(x, y)));
  });
  if (sign(n) <= 0) throw new CalcError('STATISTICS');
  const mx = div(sx, n), my = div(sy, n);
  const ssx = sub(sxx, mul(n, mul(mx, mx))), ssy = sub(syy, mul(n, mul(my, my))), sp = sub(sxy, mul(n, mul(mx, my)));
  const nm1 = sub(n, R.int(1)), sample = sign(nm1) > 0 && asInt(n) !== null;
  const out: [string, Real | null][] = [['n', n], [XBAR, mx]];
  if (sample) out.push(['Sx', sqrt(div(ssx, nm1))]);
  out.push(['σx', sqrt(div(ssx, n))], [YBAR, my]);
  if (sample) out.push(['Sy', sqrt(div(ssy, nm1))]);
  out.push(['σy', sqrt(div(ssy, n))], ['∑x', sx], ['∑x²', sxx], ['∑y', sy], ['∑y²', syy], ['∑xy', sxy]);
  if (sign(ssx) !== 0) {
    // Ausgleichsgerade y = ax + b nach der Methode der kleinsten Quadrate
    const a = div(sp, ssx), b = sub(my, mul(a, mx));
    out.push([REG_A, a], [REG_B, b]);
    if (sign(ssy) !== 0) { const r2 = div(mul(sp, sp), mul(ssx, ssy)); const r = sqrt(r2); out.push(['r²', r2], ['r', sign(sp) < 0 ? mul(r, R.int(-1)) : r]); }
    out.push(["x'(", null], ["y'(", null]);
  }
  const sortedX = [...xs].sort(cmp), sortedY = [...ys].sort(cmp);
  out.push(['minX', sortedX[0]], ['maxX', sortedX[sortedX.length - 1]], ['minY', sortedY[0]], ['maxY', sortedY[sortedY.length - 1]]);
  return out.map(([k, v]) => [k, v && dec(v)]);
}

