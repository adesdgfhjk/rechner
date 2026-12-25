// Matrizen (HB S. 54–56): Rechnen mit [A], [B], [C], [Ans], [I2], [I3].
// Eigener kleiner Auswerter über dem Syntaxbaum; alles ohne Matrix geht an den Zahlen-Auswerter.
import { Real, R, ZERO, ONE, add, sub, mul, div, neg, isZero, toDec, cmp, sqrt } from '../num/real';
import { CalcError } from '../num/errors';
import type { Node } from './parse';

export type Mat = Real[][];
/** Vektor [u], [v], [w] (HB S. 56–58) */
export type Vec = Real[];
export type MVal = { m: Mat } | { v: Vec } | { s: Real };
export const VEC_NAMES = ['[u]', '[v]', '[w]'];
export const MAT_NAMES = ['[A]', '[B]', '[C]', '[Ans]', '[I2]', '[I3]'];
export const isMatName = (s: string) => MAT_NAMES.includes(s) || VEC_NAMES.includes(s);
export const identity = (n: number): Mat => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? ONE : ZERO)));

/** enthält der Ausdruck einen Matrixnamen oder eine Matrixfunktion? */
export function hasMat(n: Node): boolean {
  let found = false;
  const walk = (x: unknown) => {
    if (found || !x || typeof x !== 'object') return;
    const o = x as Record<string, unknown>;
    if (o.k === 'var' && isMatName(o.name as string)) { found = true; return; }
    if (o.k === 'fn' && ['det', 'ref', 'rref', 'dotp', 'crossp', 'norm'].includes(o.name as string)) { found = true; return; }
    if (o.k === 'post' && o.name === 'T') { found = true; return; }
    for (const v of Object.values(o)) { if (Array.isArray(v)) v.forEach(walk); else walk(v); }
  };
  walk(n);
  return found;
}

const dims = (a: Mat) => [a.length, a[0].length];
const zip = (a: Mat, b: Mat, f: (x: Real, y: Real) => Real): Mat => {
  if (a.length !== b.length || a[0].length !== b[0].length) throw new CalcError('DIM_MISMATCH');
  return a.map((r, i) => r.map((x, j) => f(x, b[i][j])));
};
export function matMul(a: Mat, b: Mat): Mat {
  if (a[0].length !== b.length) throw new CalcError('DIM_MISMATCH');
  return a.map(r => b[0].map((_, j) => r.reduce<Real>((s, x, k) => add(s, mul(x, b[k][j])), ZERO)));
}
export const transpose = (a: Mat): Mat => a[0].map((_, j) => a.map(r => r[j]));
const square = (a: Mat) => { if (a.length !== a[0].length) throw new CalcError('INVALID_DIM'); }; // [offen: Fehlertext am Gerät]
export function det(a: Mat): Real {
  square(a);
  if (a.length === 1) return a[0][0];
  if (a.length === 2) return sub(mul(a[0][0], a[1][1]), mul(a[0][1], a[1][0]));
  const m = (i: number, j: number) => a[i][j];
  return add(sub(mul(m(0, 0), sub(mul(m(1, 1), m(2, 2)), mul(m(1, 2), m(2, 1)))), mul(m(0, 1), sub(mul(m(1, 0), m(2, 2)), mul(m(1, 2), m(2, 0))))),
    mul(m(0, 2), sub(mul(m(1, 0), m(2, 1)), mul(m(1, 1), m(2, 0)))));
}
/** Betrag als Gleitkommazahl, nur für die Wahl des Pivotelements */
const mag = (x: Real) => Math.abs(Number(toDec(x).toString().replace('E', 'e')));
/**
 * Zeilenstufenform. reduced = false: führende Einsen, Nullen darunter (ref); true: auch Nullen darüber (rref).
 * Pivot: betragsgrößtes Element der Spalte (wie bei TI üblich) [offen: am Gerät vergleichen]
 */
export function rowReduce(a: Mat, reduced: boolean): Mat {
  const m = a.map(r => r.slice()), [rows, cols] = dims(m);
  let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    let p = r;
    for (let i = r + 1; i < rows; i++) if (mag(m[i][c]) > mag(m[p][c])) p = i;
    if (isZero(m[p][c]) || mag(m[p][c]) === 0) continue;
    [m[r], m[p]] = [m[p], m[r]];
    const pv = m[r][c];
    m[r] = m[r].map(x => div(x, pv));
    for (let i = reduced ? 0 : r + 1; i < rows; i++) {
      if (i === r) continue;
      const f = m[i][c];
      if (isZero(f)) continue;
      m[i] = m[i].map((x, j) => sub(x, mul(f, m[r][j])));
    }
    r++;
  }
  return m;
}
export function inverse(a: Mat): Mat {
  square(a);
  const n = a.length, d = det(a);
  if (isZero(d) || cmp(d, ZERO) === 0) throw new CalcError('SINGULAR');
  const aug = a.map((r, i) => [...r, ...identity(n)[i]]);
  return rowReduce(aug, true).map(r => r.slice(n));
}

export type MatEnv = { mats: Record<string, Mat | undefined>; vecs: Record<string, Vec | undefined>; scalar: (n: Node) => Real };

export function evalMat(n: Node, env: MatEnv): MVal {
  const ev = (x: Node) => evalMat(x, env);
  const M = (v: MVal): Mat => { if ('m' in v) return v.m; throw new CalcError('DATA_TYPE'); };
  const S = (v: MVal): Real => { if ('s' in v) return v.s; throw new CalcError('DATA_TYPE'); };
  switch (n.k) {
    case 'var':
      if (isMatName(n.name)) {
        if (n.name === '[I2]') return { m: identity(2) };
        if (n.name === '[I3]') return { m: identity(3) };
        if (VEC_NAMES.includes(n.name)) { const v = env.vecs[n.name]; if (!v) throw new CalcError('UNDEFINED'); return { v }; }
        // [Ans] ist das letzte Matrix- oder Vektor-Ergebnis
        if (n.name === '[Ans]' && env.vecs['[Ans]']) return { v: env.vecs['[Ans]'] };
        const m = env.mats[n.name];
        if (!m) throw new CalcError('UNDEFINED');
        return { m };
      }
      break;
    case 'neg': { const a = ev(n.a); return 'm' in a ? { m: a.m.map(r => r.map(neg)) } : 'v' in a ? { v: a.v.map(neg) } : { s: neg(a.s) }; }
    case 'bin': {
      if (!hasMat(n.a) && !hasMat(n.b)) break;
      const a = ev(n.a), b = ev(n.b), am = 'm' in a, bm = 'm' in b;
      if ('v' in a || 'v' in b) {
        // Vektor ± Vektor, Zahl × Vektor, Matrix × Vektor (Vektor als Spalte)
        if ('v' in a && 'v' in b) {
          if (n.op !== '+' && n.op !== '-') throw new CalcError('DATA_TYPE');
          if (a.v.length !== b.v.length) throw new CalcError('DIM_MISMATCH');
          return { v: a.v.map((x, i) => (n.op === '+' ? add : sub)(x, b.v[i])) };
        }
        if (n.op !== '*') throw new CalcError('DATA_TYPE');
        if ('m' in a && 'v' in b) {
          if (a.m[0].length !== b.v.length) throw new CalcError('DIM_MISMATCH');
          return { v: a.m.map(r => r.reduce<Real>((s, x, k) => add(s, mul(x, b.v[k])), ZERO)) };
        }
        if ('m' in a || 'm' in b) throw new CalcError('DATA_TYPE');
        const sc = ('s' in a ? a : b) as { s: Real }, vec = ('v' in a ? a : b) as { v: Vec };
        return { v: vec.v.map(x => mul(x, sc.s)) };
      }
      if (!am && !bm) {
        const A = (a as { s: Real }).s, B = (b as { s: Real }).s;
        return { s: n.op === '+' ? add(A, B) : n.op === '-' ? sub(A, B) : n.op === '*' ? mul(A, B) : n.op === '/' || n.op === 'div' ? div(A, B) : (() => { throw new CalcError('DATA_TYPE'); })() };
      }
      if (n.op === '+' || n.op === '-') {
        if (!am || !bm) throw new CalcError('DATA_TYPE');
        return { m: zip(a.m, b.m, n.op === '+' ? add : sub) };
      }
      if (n.op === '*') {
        if (am && bm) return { m: matMul(a.m, b.m) };
        const s = (am ? b : a) as { s: Real }, m = (am ? a : b) as { m: Mat };
        return { m: m.m.map(r => r.map(x => mul(x, s.s))) };
      }
      throw new CalcError('DATA_TYPE'); // Division mit Matrizen ist nicht vorgesehen (HB S. 54)
    }
    case 'post': {
      if (!hasMat(n.a)) { if (n.name === 'T') throw new CalcError('DATA_TYPE'); break; }
      const a = ev(n.a);
      if ('v' in a) throw new CalcError('DATA_TYPE');
      if (!('m' in a)) return { s: env.scalar({ ...n, a: { k: 'val', v: a.s } }) };
      if (n.name === 'T') return { m: transpose(a.m) };
      if (n.name === 'inv') return { m: inverse(a.m) };
      if (n.name === 'sq') { square(a.m); return { m: matMul(a.m, a.m) }; }
      throw new CalcError('DATA_TYPE');
    }
    case 'pow': {
      if (!hasMat(n.a) && !hasMat(n.b)) break;
      const a = ev(n.a), b = ev(n.b);
      if ('m' in b || 'v' in b || 'v' in a) throw new CalcError('DATA_TYPE');
      if (!('m' in a)) return { s: env.scalar({ k: 'pow', a: { k: 'val', v: a.s }, b: { k: 'val', v: b.s } }) };
      // ganzzahlige Potenz einer quadratischen Matrix
      const k = Number(toDec(b.s).toString());
      if (!Number.isInteger(k) || Math.abs(k) > 255) throw new CalcError('DOMAIN');
      square(a.m);
      let base = k < 0 ? inverse(a.m) : a.m, out = identity(a.m.length);
      for (let i = 0; i < Math.abs(k); i++) out = matMul(out, base);
      return { m: out };
    }
    case 'fn':
      if (['det', 'ref', 'rref'].includes(n.name)) {
        if (n.args.length !== 1) throw new CalcError('ARGUMENT');
        const a = M(ev(n.args[0]));
        if (n.name === 'det') return { s: det(a) };
        return { m: rowReduce(a, n.name === 'rref') };
      }
      if (['dotp', 'crossp', 'norm'].includes(n.name)) {
        const V = (x: Node): Vec => { const v = ev(x); if ('v' in v) return v.v; throw new CalcError('DATA_TYPE'); };
        if (n.name === 'norm') {
          if (n.args.length !== 1) throw new CalcError('ARGUMENT');
          return { s: sqrt(V(n.args[0]).reduce<Real>((s, x) => add(s, mul(x, x)), ZERO)) };
        }
        if (n.args.length !== 2) throw new CalcError('ARGUMENT');
        const a = V(n.args[0]), b = V(n.args[1]);
        // CrossP mit dim 1 und dim 2 meldet am Gerät „Invalid dimension“ (IMG_6156)
        if (a.length !== b.length) throw new CalcError(n.name === 'crossp' ? 'INVALID_DIM' : 'DIM_MISMATCH');
        if (n.name === 'dotp') return { s: a.reduce<Real>((s, x, i) => add(s, mul(x, b[i])), ZERO) };
        // Kreuzprodukt: zweidimensionale Vektoren gelten als Vektoren mit z = 0 [offen: am Gerät prüfen]
        if (a.length < 2) throw new CalcError('INVALID_DIM');
        const [a1, a2, a3] = [a[0], a[1], a[2] ?? ZERO], [b1, b2, b3] = [b[0], b[1], b[2] ?? ZERO];
        return { v: [sub(mul(a2, b3), mul(a3, b2)), sub(mul(a3, b1), mul(a1, b3)), sub(mul(a1, b2), mul(a2, b1))] };
      }
      break;
  }
  // alles andere ist eine Zahlenrechnung; eine Matrix darin ist ein falscher Datentyp
  if (hasMat(n)) {
    // Zahlenfunktion mit Matrixausdruck, der eine Zahl liefert (z. B. sin(det([A]))): Teilausdrücke vorab ausrechnen
    const sub_ = (x: Node): Node => { if (!hasMat(x)) return x; const v = ev(x); if (!('s' in v)) throw new CalcError('DATA_TYPE'); return { k: 'val', v: v.s }; };
    if (n.k === 'fn') return { s: env.scalar({ ...n, args: n.args.map(sub_) }) };
    throw new CalcError('DATA_TYPE');
  }
  return { s: env.scalar(n) };
}
export { R };
