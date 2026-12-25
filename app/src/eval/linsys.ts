// Lineare Gleichungssysteme 2×2 und 3×3 (HB S. 61–64): genau eine Lösung, unendlich viele in geschlossener Form oder keine
import { type Real, R, sub, mul, div, neg, isZero } from '../num/real';

export type LinResult =
  | { kind: 'unique'; x: Real[] }
  /** je Unbekannte: Konstante und Faktoren der freien Unbekannten; free[i] = die Unbekannte ist frei wählbar */
  | { kind: 'infinite'; konst: Real[]; coef: Real[][]; free: boolean[] }
  | { kind: 'none' };

/** a: n Zeilen mit n Koeffizienten und der rechten Seite */
export function solveLinear(a: Real[][]): LinResult {
  const n = a.length, m = a.map(r => r.slice());
  const pivCol: number[] = [];
  let row = 0;
  for (let col = 0; col < n && row < n; col++) {
    let p = -1;
    for (let i = row; i < n; i++) if (!isZero(m[i][col])) { p = i; break; }
    if (p < 0) continue;
    [m[row], m[p]] = [m[p], m[row]];
    const pv = m[row][col];
    m[row] = m[row].map(v => div(v, pv));
    for (let i = 0; i < n; i++) if (i !== row && !isZero(m[i][col])) { const f = m[i][col]; m[i] = m[i].map((v, j) => sub(v, mul(f, m[row][j]))); }
    pivCol.push(col); row++;
  }
  // Zeile 0 = c mit c ≠ 0: keine Lösung
  for (let i = row; i < n; i++) if (!isZero(m[i][n])) return { kind: 'none' };
  if (row === n) return { kind: 'unique', x: m.map(r => r[n]) };
  const free = Array.from({ length: n }, (_, j) => !pivCol.includes(j));
  const konst: Real[] = [], coef: Real[][] = [];
  for (let j = 0; j < n; j++) {
    const r = pivCol.indexOf(j);
    konst.push(r < 0 ? R.int(0) : m[r][n]);
    coef.push(Array.from({ length: n }, (_, k) => (r < 0 || !free[k] ? R.int(0) : neg(m[r][k]))));
  }
  return { kind: 'infinite', konst, coef, free };
}

