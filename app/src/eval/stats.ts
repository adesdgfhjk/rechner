// Statistische Kennwerte einer Liste (HB S. 35–37; IMG_5202–5206).
// Reihenfolge und Schreibweise der Ergebnisliste nach den Gerätefotos; x̄ ist ein eigenes Zeichen der großen Schrift.
import { Real, R, add, mul, div, sqrt, cmp, toDec, asInt, sign } from '../num/real';
import { CalcError } from '../num/errors';
import { Dec } from '../num/dec';

export const XBAR = '\ue019';
export const YBAR = '\ue01a';
/** a und b der Regression sind eigene Zeichen, damit sie nicht mit den Speichervariablen a und b verwechselt werden */
export const REG_A = '§a', REG_B = '§b';
export const STAT_NAMES = ['n', XBAR, 'Sx', 'σx', '∑x', '∑x²', 'minX', 'Q1', 'Med', 'Q3', 'maxX', YBAR, 'Sy', 'σy', '∑y', '∑y²', '∑xy', REG_A, REG_B, '§c', '§d', 'r²', 'r', 'R²', 'minY', 'maxY'];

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

// ---------- Regressionen (HB S. 32–33, 40–41; IMG_5220–5222) ----------
export const IX = '\ue01d'; // kursives x der großen Schrift
export type RegKind = 'lin' | 'prop' | 'recip' | 'quad' | 'cubic' | 'ln' | 'pwr' | 'exp' | 'expe';
/** Menüeintrag, Titel der Ergebnisliste und Formelzeile des Assistenten */
export const REGS: { kind: RegKind; menu: string; title: string; foot: string }[] = [
  { kind: 'lin', menu: `LinReg  a${IX}+b`, title: `a${IX}+b`, foot: 'y=ax+b' },
  { kind: 'prop', menu: `PropReg a${IX}`, title: `a${IX}`, foot: 'y=ax' },
  { kind: 'recip', menu: `RecipReg a/${IX}+b`, title: `a/${IX}+b`, foot: 'y=a/x+b' },
  { kind: 'quad', menu: 'QuadraticReg', title: 'QuadReg', foot: 'y=ax^2+bx+c' },
  { kind: 'cubic', menu: 'CubicReg', title: 'CubicReg', foot: 'y=ax^3+bx^2+cx+d' },
  { kind: 'ln', menu: `LnReg a+bln${IX}`, title: `a+bln${IX}`, foot: 'y=a+blnx' },
  { kind: 'pwr', menu: `PwrReg a${IX}^b`, title: `a${IX}^b`, foot: 'y=ax^b' },
  { kind: 'exp', menu: `ExpReg ab^${IX}`, title: `ab^${IX}`, foot: 'y=ab^x' },
  { kind: 'expe', menu: `expReg a\ue01e^(b${IX})`, title: `a\ue01e^(b${IX})`, foot: 'y=ae^(bx)' }, // kursives e wie in der Rechenzeile (HB-Bild 41-188)
];
const num = (v: Real): number => { const d = toDec(v); return Number(`${d.m}e${d.e}`); };
const real = (x: number): Real => {
  if (!Number.isFinite(x)) throw new CalcError('STATISTICS');
  if (x === 0) return R.int(0);
  const [m, e] = x.toExponential(13).split('e');
  const v = R.dec(Dec.make(BigInt(m.replace('.', '')), Number(e) - 13));
  return asInt(v) !== null ? R.int(Number(asInt(v))) : v;
};
/** Gewichtete Gerade v = s·u + t mit Korrelation r */
function line(u: number[], v: number[], w: number[]) {
  let n = 0, su = 0, sv = 0, suu = 0, svv = 0, suv = 0;
  u.forEach((x, i) => { n += w[i]; su += w[i] * x; sv += w[i] * v[i]; suu += w[i] * x * x; svv += w[i] * v[i] * v[i]; suv += w[i] * x * v[i]; });
  const du = suu - su * su / n, dv = svv - sv * sv / n, duv = suv - su * sv / n;
  if (!(n > 0) || du === 0) throw new CalcError('STATISTICS');
  const s = duv / du, r = dv === 0 ? NaN : duv / Math.sqrt(du * dv);
  return { s, t: sv / n - s * su / n, r };
}
/** Polynom vom Grad g nach der Methode der kleinsten Quadrate; liefert Koeffizienten (höchste Potenz zuerst) und R² */
function poly(x: number[], y: number[], w: number[], g: number) {
  if (x.length < g + 1) throw new CalcError('STATISTICS');
  const m = g + 1, A: number[][] = Array.from({ length: m }, () => new Array(m + 1).fill(0));
  x.forEach((xi, i) => { for (let r = 0; r < m; r++) { for (let c = 0; c < m; c++) A[r][c] += w[i] * xi ** (2 * g - r - c); A[r][m] += w[i] * y[i] * xi ** (g - r); } });
  for (let c = 0; c < m; c++) {
    let p = c;
    for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-300) throw new CalcError('STATISTICS');
    [A[c], A[p]] = [A[p], A[c]];
    for (let r = 0; r < m; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k <= m; k++) A[r][k] -= f * A[c][k]; }
  }
  const co = A.map((row, i) => row[m] / row[i]);
  let n = 0, sy = 0; y.forEach((v, i) => { n += w[i]; sy += w[i] * v; });
  let sres = 0, stot = 0;
  x.forEach((xi, i) => { const f = co.reduce((a, c) => a * xi + c, 0); sres += w[i] * (y[i] - f) ** 2; stot += w[i] * (y[i] - sy / n) ** 2; });
  return { co, R2: stot === 0 ? NaN : 1 - sres / stot };
}
/** Ergebnisliste einer Regression: a, b, (c, d), r², r bzw. R² */
export function regression(kind: RegKind, xs: Real[], ys: Real[], freq: Real[] | null): [string, Real][] {
  if (!xs.length || xs.length !== ys.length || (freq && freq.length !== xs.length)) throw new CalcError('STATISTICS');
  if (kind === 'lin') {
    // exakt gerechnet wie bei 2-VAR STATS
    const t = twoVar(xs, ys, freq).filter(([k]) => [REG_A, REG_B, 'r²', 'r'].includes(k)) as [string, Real][];
    if (t.length < 2) throw new CalcError('STATISTICS');
    return t;
  }
  const x = xs.map(num), y = ys.map(num), w = freq ? freq.map(num) : x.map(() => 1);
  const pos = (a: number[]) => { if (a.some(v => !(v > 0))) throw new CalcError('DOMAIN'); return a.map(Math.log); };
  const out = (a: number, b: number | null, r: number): [string, Real][] => {
    const o: [string, Real][] = [[REG_A, real(a)]];
    if (b !== null) o.push([REG_B, real(b)]);
    if (b !== null && Number.isFinite(r)) o.push(['r²', real(r * r)], ['r', real(r)]);
    return o;
  };
  switch (kind) {
    case 'prop': { let sxy = 0, sxx = 0; x.forEach((v, i) => { sxy += w[i] * v * y[i]; sxx += w[i] * v * v; }); if (sxx === 0) throw new CalcError('STATISTICS'); return out(sxy / sxx, null, NaN); }
    case 'recip': { if (x.some(v => v === 0)) throw new CalcError('DOMAIN'); const l = line(x.map(v => 1 / v), y, w); return out(l.s, l.t, l.r); }
    case 'ln': { const l = line(pos(x), y, w); return out(l.t, l.s, l.r); }
    case 'pwr': { const l = line(pos(x), pos(y), w); return out(Math.exp(l.t), l.s, l.r); }
    case 'exp': { const l = line(x, pos(y), w); return out(Math.exp(l.t), Math.exp(l.s), l.r); }
    case 'expe': { const l = line(x, pos(y), w); return out(Math.exp(l.t), l.s, l.r); }
    default: {
      const p = poly(x, y, w, kind === 'quad' ? 2 : 3);
      const o: [string, Real][] = p.co.map((c, i) => [[REG_A, REG_B, '§c', '§d'][i], real(c)] as [string, Real]);
      if (Number.isFinite(p.R2)) o.push(['R²', real(p.R2)]);
      return o;
    }
  }
}

