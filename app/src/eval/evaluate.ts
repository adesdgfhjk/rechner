// Auswertung des Baums (Spezifikation 03, 3.4).
import { Node, Parsed, parse } from './parse';
import { Tok, lex } from './tokens';
import { convert } from './units';
import { Mat, Vec, hasMat, evalMat } from './matrix';
import { Base, baseOf, parseBase, formatBase, logic } from './basen';
import { isCx, cx, re, im, cadd, csub, cmul, cdiv, cabs, conj, cpowInt } from './complex';
import { CalcError } from '../num/errors';
import { Dec } from '../num/dec';
import * as T from '../num/transc';
import {
  Real, R, ZERO, ONE, q, Q, add, sub, mul, div, neg, pow, sqrt, root, toDec, isZero, sign, asInt, asQ, cmp,
  qmul, qdiv, qadd, qzero, mapErr, E13, isExact, checkRange,
} from '../num/real';
import { formatReal, formatExact, formatMixed, formatDMS, NumMode, DEFAULT_MODE } from '../num/format';

export type Angle = 'deg' | 'rad' | 'grad';
export type Env = { angle: Angle; vars: Record<string, Real>; ans: Real; rng: { s1: bigint; s2: bigint }; base: Base; cmode: 'real' | 'rect' | 'polar'; /** Matrizen [A], [B], [C] und [Ans] (HB S. 54) */ mats?: Record<string, Mat | undefined>; /** Vektoren [u], [v], [w] und [Ans] */ vecs?: Record<string, Vec | undefined>; /** Wert der gespeicherten Funktion f oder g an der Stelle x (Funktionstabelle) */ callFn?: (name: 'f' | 'g', x: Real) => Real };
export const newEnv = (): Env => ({ angle: 'deg', vars: Object.fromEntries('xyztabcd'.split('').map(v => [v, ZERO])), ans: ZERO, rng: { s1: 12345n, s2: 67890n }, base: 'dec', cmode: 'real' });

// ---------- Winkel ----------
/** Winkel im aktuellen Modus als Bruchteil einer Umdrehung, falls exakt. */
function turns(x: Real, a: Angle): Q | null {
  if (x.t === 'q') {
    if (a === 'deg') return qdiv(x.q, q(360));
    if (a === 'grad') return qdiv(x.q, q(400));
    return qzero(x.q) ? x.q : null;
  }
  if (x.t === 'p' && a === 'rad') return qdiv(x.c, q(2));
  return null;
}
function fromTurns(t: Q, a: Angle): Real {
  if (a === 'deg') return R.q(qmul(t, q(360)));
  if (a === 'grad') return R.q(qmul(t, q(400)));
  return R.pi(qmul(t, q(2)));
}
function toRadDec(x: Real, a: Angle): Dec {
  const v = x.t === 'p' && a === 'rad' ? Dec.mul(T.piP(T.WP), toDec(R.q(x.c), T.WP), T.WP) : toDec(x, T.WP);
  if (a === 'rad') return v;
  return Dec.div(Dec.mul(v, T.piP(T.WP), T.WP), Dec.fromInt(a === 'deg' ? 180 : 200), T.WP);
}
function fromRadDec(v: Dec, a: Angle): Real {
  if (a === 'rad') return R.dec(v);
  return R.dec(Dec.div(Dec.mul(v, Dec.fromInt(a === 'deg' ? 180 : 200), T.WP), T.piP(T.WP), T.WP));
}

// Exakte Werte auf dem Zwölftel- und Achtelkreis
const S3_2 = (): Real => ({ t: 'r', terms: [{ c: q(1, 2), r: 3n }] });
const S2_2 = (): Real => ({ t: 'r', terms: [{ c: q(1, 2), r: 2n }] });
const S3 = (): Real => ({ t: 'r', terms: [{ c: q(1), r: 3n }] });
const S3_3 = (): Real => ({ t: 'r', terms: [{ c: q(1, 3), r: 3n }] });
const HALF = () => R.q(q(1, 2));
const S15 = (): Real => ({ t: 'r', terms: [{ c: q(-1, 4), r: 2n }, { c: q(1, 4), r: 6n }] }); // (√6−√2)/4, IMG_5035
const S75 = (): Real => ({ t: 'r', terms: [{ c: q(1, 4), r: 2n }, { c: q(1, 4), r: 6n }] }); // (√6+√2)/4
/** sin für Vielfache von 1/24 Umdrehung (30°, 45°, …); null wenn nicht exakt. */
function exactSin(t: Q): Real | null {
  // t mod 1, in Vierundzwanzigsteln
  const n24 = qmul(t, q(24));
  if (n24.d !== 1n) return null;
  const k = Number(((n24.n % 24n) + 24n) % 24n);
  const table: Record<number, () => Real> = {
    0: () => ZERO, 1: S15, 2: HALF, 3: S2_2, 4: S3_2, 5: S75, 6: () => ONE, 7: S75, 8: S3_2, 9: S2_2, 10: HALF, 11: S15, 12: () => ZERO,
  };
  if (k <= 12) return table[k]?.() ?? null;
  const v = table[k - 12]?.();
  return v ? neg(v) : null;
}
const exactCos = (t: Q) => exactSin(qadd(t, q(1, 4)));

/** Umkehrfunktion exakter Werte: liefert Winkel in Umdrehungen. */
const keyOf = (f: () => Real) => formatExact(f());
let ASIN_MAP: Record<string, Q> | null = null;
let ATAN_MAP: Record<string, Q> | null = null;
function exactAsin(x: Real): Q | null {
  const key = formatExact(x);
  const map = ASIN_MAP ??= {
    [keyOf(() => ZERO)]: q(0), [keyOf(S15)]: q(1, 24), [keyOf(HALF)]: q(1, 12), [keyOf(S2_2)]: q(1, 8),
    [keyOf(S3_2)]: q(1, 6), [keyOf(S75)]: q(5, 24), [keyOf(() => ONE)]: q(1, 4),
  };
  if (map[key]) return map[key];
  const nk = formatExact(neg(x));
  if (map[nk]) return qmul(map[nk], q(-1));
  return null;
}
const T15 = (): Real => ({ t: 'r', terms: [{ c: q(2), r: 1n }, { c: q(-1), r: 3n }] }); // 2−√3
const T75 = (): Real => ({ t: 'r', terms: [{ c: q(2), r: 1n }, { c: q(1), r: 3n }] }); // 2+√3
function exactAtan(x: Real): Q | null {
  const key = formatExact(x);
  const map = ATAN_MAP ??= {
    [keyOf(() => ZERO)]: q(0), [keyOf(T15)]: q(1, 24), [keyOf(S3_3)]: q(1, 12), [keyOf(() => ONE)]: q(1, 8),
    [keyOf(S3)]: q(1, 6), [keyOf(T75)]: q(5, 24),
  };
  if (map[key]) return map[key];
  const nk = formatExact(neg(x));
  if (map[nk]) return qmul(map[nk], q(-1));
  return null;
}

// ---------- Hilfen ----------
function wrap<X>(f: () => X): X { try { return f(); } catch (e) { throw mapErr(e); } }
function needInt(x: Real): bigint { const n = asInt(x); if (n === null) throw new CalcError('DOMAIN'); return n; }
function d(x: Real) { return toDec(x, T.WP); }
function fact(n: bigint): bigint { let r = 1n; for (let k = 2n; k <= n; k++) r *= k; return r; }
function bigGcd(a: bigint, b: bigint) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; }

// ---------- Zufallszahlen (HB S. 44) ----------
// Kombinierter Kongruenzgenerator nach L'Ecuyer. Startwert n→rand setzt s1 = n, s2 = 0; damit ergibt
// 5→rand, rand = 0.000093165 und danach randint(3,5) = 5 wie im Handbuchbild S. 44.
const M1 = 2147483563n, M2 = 2147483399n;
export function rand(env: Env): Real {
  const g = env.rng;
  g.s1 = (g.s1 * 40014n) % M1; g.s2 = (g.s2 * 40692n) % M2;
  let d = g.s1 - g.s2; if (d <= 0n) d += M1;
  return R.dec(Dec.fromFrac(d, M1, 13));
}
export function seed(env: Env, v: Real) {
  const n = asInt(v);
  if (n === null || n < 0n) throw new CalcError('DOMAIN');
  env.rng = n === 0n ? { s1: 12345n, s2: 67890n } : { s1: n % M1, s2: 0n };
}

const val = (v: Real): Node => ({ k: 'val', v });
const needReal = (v: Real): Real => { if (isCx(v)) throw new CalcError('DATA_TYPE'); return v; };

/**
 * Auswertung mit komplexen Zahlen. Jeder Teilausdruck wird genau einmal berechnet; sind alle Operanden reell,
 * rechnet der reelle Auswerter (evalR) mit den fertigen Werten weiter. Funktionen ohne komplexe Variante
 * melden bei komplexem Argument „Invalid data type“ (HB S. 76).
 */
export function evalNode(n: Node, env: Env): Real {
  const ev = (x: Node) => evalNode(x, env);
  switch (n.k) {
    case 'val': return n.v as Real;
    case 'const': if (n.name === 'i') return cx(ZERO, ONE); break;
    case 'neg': { const a = ev(n.a); return isCx(a) ? neg(a) : evalR({ k: 'neg', a: val(a) }, env); }
    case 'bin': {
      if (!['+', '-', '*', '/', 'div'].includes(n.op)) break;
      const a = ev(n.a), b = ev(n.b);
      if (!isCx(a) && !isCx(b)) return evalR({ ...n, a: val(a), b: val(b) }, env);
      return n.op === '+' ? cadd(a, b) : n.op === '-' ? csub(a, b) : n.op === '*' ? cmul(a, b) : cdiv(a, b);
    }
    case 'post': {
      const a = ev(n.a);
      if (!isCx(a)) return evalR({ ...n, a: val(a) }, env);
      if (n.name === 'sq') return cmul(a, a);
      if (n.name === 'inv') return cdiv(ONE, a);
      throw new CalcError('DATA_TYPE');
    }
    case 'pow': {
      const a = ev(n.a), b = ev(n.b);
      if (!isCx(a) && !isCx(b)) return evalR({ k: 'pow', a: val(a), b: val(b) }, env);
      const k = isCx(b) ? null : asInt(b);
      if (k === null) throw new CalcError('DATA_TYPE');
      return cpowInt(a, k);
    }
    case 'polar': {
      // r∠θ im eingestellten Winkelmaß (HB-Bild 73-347: 5∠π/2 = 5i)
      const r = needReal(ev(n.a)), t = needReal(ev(n.b));
      return cx(mul(r, fn('cos', [t], env)), mul(r, fn('sin', [t], env)));
    }
    case 'fn': {
      if (!['abs', 'sqrt', 'angle', 'conj', 'real', 'imag'].includes(n.name)) break;
      if (n.args.length !== 1) throw new CalcError('ARGUMENT');
      const a = ev(n.args[0]);
      switch (n.name) {
        case 'abs': return isCx(a) ? cabs(a) : evalR({ ...n, args: [val(a)] }, env);
        case 'sqrt':
          if (isCx(a)) throw new CalcError('DATA_TYPE');
          // Wurzel aus negativer Zahl nur in den Modi a+bi und r∠θ (HB S. 18)
          if (sign(a) < 0 && env.cmode !== 'real') return cx(ZERO, sqrt(neg(a)));
          return evalR({ ...n, args: [val(a)] }, env);
        case 'conj': return conj(a);
        case 'real': return re(a);
        case 'imag': return im(a);
        case 'angle': return fn('RPt', [re(a), im(a)], env);
      }
    }
  }
  return evalR(n, env);
}

function evalR(n: Node, env: Env): Real {
  const ev = (x: Node) => needReal(evalNode(x, env));
  switch (n.k) {
    case 'val': return n.v as Real;
    case 'polar': throw new CalcError('DATA_TYPE');
    case 'bnum': {
      const b = n.suf ? baseOf(n.suf) : env.base;
      if (b === 'dec') { if (!/^\d+$/.test(n.s)) throw new CalcError('SYNTAX'); return R.int(BigInt(n.s)); }
      return R.int(parseBase(n.s, b));
    }
    case 'logic': {
      const a = asInt(ev(n.a)), b = asInt(ev(n.b));
      if (a === null || b === null) throw new CalcError('DOMAIN');
      return R.int(logic(n.op, a, b));
    }
    case 'num': {
      // in HEX/BIN/OCT sind Zahlen ohne Kennbuchstabe Ziffern des eingestellten Systems
      if (env.base !== 'dec') { if (!/^\d+$/.test(n.s)) throw new CalcError('SYNTAX'); return R.int(parseBase(n.s, env.base)); }
      // zwei Kommas, Komma im Exponenten, Exponent ohne Ziffern (1.2.3, 1ᴇ.5, 1ᴇᴇ5): Syntaxfehler
      if (!/^(\d+\.?\d*|\.\d+)(E-?\d+)?$/.test(n.s)) throw new CalcError('SYNTAX');
      const v = Dec.parse(n.s);
      // Ganze Zahlen und Zahlen ohne Komma sind exakt; Dezimalpunkt macht dezimal (HB S. 14)
      if (n.s.includes('.') || n.s.includes('E')) {
        if (!n.s.includes('.') && v.isInt()) return R.int(v.toBigInt());
        return R.dec(v);
      }
      return R.int(BigInt(n.s));
    }
    case 'const':
      if (n.name === 'pi') return R.pi(q(1));
      if (n.name === 'e') return R.dec(E13);
      throw new CalcError('DATA_TYPE');
    case 'var': return n.name === 'rand' ? rand(env) : env.vars[n.name] ?? ZERO;
    case 'ans': return env.ans;
    case 'neg': return neg(ev(n.a));
    case 'bin': {
      const a = ev(n.a), b = ev(n.b);
      switch (n.op) {
        case '+': case 'dms+': return checkRange(add(a, b));
        case '-': return checkRange(sub(a, b));
        case '*': return checkRange(mul(a, b));
        case '/': return checkRange(div(a, b));
        case 'div': {
          // Taste ÷: ein rein rationales, nicht ganzzahliges Ergebnis wird dezimal (1÷3 → 0.333333333, IMG_5047);
          // π- und Wurzelformen bleiben exakt (π÷2 → π/2, √8÷2 → √2, IMG_5053–5054)
          const r = checkRange(div(a, b));
          return r.t === 'q' && r.q.d !== 1n ? R.dec(toDec(r)) : r;
        }
        case 'nPr': case 'nCr': {
          const N = needInt(a), K = needInt(b);
          if (N < 0n || K < 0n) throw new CalcError('DOMAIN');
          if (K > N) return ZERO;
          let r = 1n;
          for (let j = 0n; j < K; j++) r *= N - j;
          if (n.op === 'nCr') r /= fact(K);
          return checkRange(R.int(r));
        }
      }
    }
    case 'post': {
      const a = ev(n.a);
      switch (n.name) {
        case 'sq': return checkRange(mul(a, a));
        case 'inv': return div(ONE, a);
        case 'pct': return div(a, R.int(100));
        case 'fact': {
          const k = asInt(a);
          if (k === null || k < 0n || k > 69n) throw new CalcError('DOMAIN');
          return R.int(fact(k));
        }
        case 'deg': return angleIn(a, 'deg', env.angle);
        case 'min': return angleIn(div(a, R.int(60)), 'deg', env.angle);
        case 'sec': return angleIn(div(a, R.int(3600)), 'deg', env.angle);
        case 'rad': return angleIn(a, 'rad', env.angle);
        case 'grad': return angleIn(a, 'grad', env.angle);
        default: throw new CalcError('DATA_TYPE'); // ᵀ gibt es nur für Matrizen
      }
    }
    case 'pow': return wrap(() => checkRange(pow(ev(n.a), ev(n.b))));
    case 'root': return wrap(() => root(ev(n.n), ev(n.a)));
    case 'fn': return wrap(() => fn(n.name, n.args.map(ev), env, n.sub ? ev(n.sub) : undefined));
    case 'sum': case 'prod': {
      const lo = needInt(ev(n.lo)), hi = needInt(ev(n.hi));
      if (lo > hi) throw new CalcError('ARGUMENT');
      const old = env.vars[n.v];
      let acc: Real = n.k === 'sum' ? ZERO : ONE;
      try {
        for (let j = lo; j <= hi; j++) {
          env.vars[n.v] = R.int(j);
          acc = n.k === 'sum' ? add(acc, ev(n.f)) : mul(acc, ev(n.f));
        }
      } finally { env.vars[n.v] = old; }
      return checkRange(acc);
    }
    case 'nderiv': {
      const h = n.tol ? ev(n.tol) : R.dec(Dec.parse('1E-5'));
      const at = ev(n.at);
      const f = (x: Real) => withVar(env, n.v, x, () => ev(n.f));
      const r = div(sub(f(add(at, h)), f(sub(at, h))), mul(R.int(2), h));
      return R.dec(toDec(r));
    }
    case 'fnint': {
      const lo = d(ev(n.lo)), hi = d(ev(n.hi));
      const f = (x: Dec) => d(withVar(env, n.v, R.dec(x.round(T.WP)), () => ev(n.f)));
      const v = integrate(f, lo, hi);
      // Im Bogenmaß zeigt das Gerät ein Integral, das ein einfaches Vielfaches von π ist, als π an (IMG_6241: ∫₀^π x·sin(x) dx = π).
      // [offen] Grenze der Nenner und ob das auch in DEG/GRAD gilt, ist nicht belegt.
      if (env.angle === 'rad') {
        const m = ratApprox(v.toNumber() / Math.PI, 12);
        if (m) return R.pi(q(BigInt(m[0]), BigInt(m[1])));
      }
      return R.dec(v);
    }
  }
}

function withVar(env: Env, v: string, x: Real, f: () => Real): Real {
  const old = env.vars[v];
  env.vars[v] = x;
  try { return f(); } finally { env.vars[v] = old; }
}

/** Winkelzeichen: Wert in Einheit `from` in den aktuellen Modus umrechnen. */
function angleIn(x: Real, from: Angle, mode: Angle): Real {
  if (from === mode) return x;
  const t = from === 'rad' ? (x.t === 'p' ? qdiv(x.c, q(2)) : null) : turns(x, from);
  if (t) return fromTurns(t, mode);
  return fromRadDec(toRadDec(x, from), mode);
}

function fn(name: string, a: Real[], env: Env, base?: Real): Real {
  const ang = env.angle;
  const arity = (k: number) => { if (a.length !== k) throw new CalcError('ARGUMENT'); };
  switch (name) {
    case 'sin': case 'cos': case 'tan': {
      arity(1);
      const t = turns(a[0], ang);
      if (t) {
        const s = exactSin(t), c = exactCos(t);
        if (name === 'sin' && s) return s;
        if (name === 'cos' && c) return c;
        if (name === 'tan' && s && c) { if (isZero(c)) throw new CalcError('DOMAIN'); return div(s, c); }
      }
      const r = toRadDec(a[0], ang);
      return R.dec(name === 'sin' ? T.sin(r) : name === 'cos' ? T.cos(r) : T.tan(r));
    }
    case 'asin': case 'acos': case 'atan': {
      arity(1);
      const x = a[0];
      if (isExact(x)) {
        const t = name === 'atan' ? exactAtan(x) : exactAsin(x);
        if (t) return fromTurns(name === 'acos' ? qadd(q(1, 4), qmul(t, q(-1))) : t, ang);
      }
      const v = d(x);
      return fromRadDec(name === 'asin' ? T.asinW(v) : name === 'acos' ? T.acosW(v) : T.atanW(v), ang);
    }
    case 'sinh': return R.dec(T.sinh(d(a[0])));
    case 'cosh': return R.dec(T.cosh(d(a[0])));
    case 'tanh': return R.dec(T.tanh(d(a[0])));
    case 'asinh': return R.dec(T.asinh(d(a[0])));
    case 'acosh': return R.dec(T.acosh(d(a[0])));
    case 'atanh': return R.dec(T.atanh(d(a[0])));
    case 'ln': {
      arity(1);
      if (a[0].t === 'q' && a[0].q.n === 1n && a[0].q.d === 1n) return ZERO;
      return R.dec(T.ln(d(a[0])));
    }
    case 'log': case 'logb': {
      arity(1);
      const b = name === 'log' ? R.int(10) : base!;
      const x = a[0];
      // exakte Potenzen: log_b(b^k) = k
      const bi = asInt(b), xq = asQ(x);
      if (bi !== null && bi > 1n && xq && b.t === 'q') {
        for (const [num, den, s] of [[xq.n, xq.d, 1n], [xq.d, xq.n, -1n]] as const) {
          if (den !== 1n) continue;
          let p = 1n, k = 0n;
          while (p < num) { p *= bi; k++; }
          if (p === num) return R.int(s * k);
        }
      }
      if (sign(x) <= 0) throw new CalcError('DOMAIN');
      return R.dec(name === 'log' ? T.log10(d(x)) : T.logBase(d(x), d(b)));
    }
    case 'exp': {
      arity(1);
      if (isZero(a[0])) return ONE;
      return checkRange(R.dec(T.exp(d(a[0]))));
    }
    case 'sqrt': arity(1); return sqrt(a[0]);
    case 'mixed': {
      // Ganzzahlteil und Bruch haben dasselbe Vorzeichen
      return sign(a[0]) < 0 ? sub(a[0], a[1]) : add(a[0], a[1]);
    }
    case 'abs': arity(1); return sign(a[0]) < 0 ? neg(a[0]) : a[0];
    // gespeicherte Funktionen der Funktionstabelle (HB S. 51, Bild 53-251)
    case 'ffn': case 'gfn': {
      arity(1);
      if (!env.callFn) throw new CalcError('INVALID_FUNC');
      return env.callFn(name === 'ffn' ? 'f' : 'g', a[0]);
    }
    // Vorhersage aus der letzten Regressionsgeraden y = ax + b (HB S. 35)
    case 'xprime': case 'yprime': {
      arity(1);
      const ra = env.vars['§a'], rb = env.vars['§b'];
      if (!ra || !rb) throw new CalcError('STATISTICS');
      return name === 'yprime' ? R.dec(toDec(add(mul(ra, a[0]), rb))) : R.dec(toDec(div(add(a[0], neg(rb)), ra)));
    }
    case 'round': {
      arity(2);
      const k = Number(needInt(a[1]));
      if (k < 0 || k > 9) throw new CalcError('DOMAIN');
      const v = d(a[0]);
      const s = v.sign() < 0 ? -1 : 1;
      const scaled = Dec.mul(v.absv(), Dec.fromInt(10n ** BigInt(k)), T.WP);
      const r = Dec.add(scaled, Dec.parse('0.5'), T.WP).floor();
      const res = Dec.div(r, Dec.fromInt(10n ** BigInt(k)), 30);
      const out = s < 0 ? res.neg() : res;
      return isExact(a[0]) && out.isInt() ? R.int(out.toBigInt()) : R.dec(out);
    }
    case 'iPart': case 'fPart': case 'int': {
      arity(1);
      const x = a[0];
      if (x.t === 'q') {
        const tr = x.q.n / x.q.d; // Richtung null
        if (name === 'iPart') return R.int(tr);
        if (name === 'fPart') return R.q(q(x.q.n - tr * x.q.d, x.q.d));
        return R.int(x.q.n < 0n && x.q.n % x.q.d !== 0n ? tr - 1n : tr);
      }
      const v = d(x);
      if (name === 'iPart') return R.dec(v.trunc());
      if (name === 'fPart') return R.dec(Dec.sub(v, v.trunc(), T.WP));
      return R.dec(v.floor());
    }
    case 'not': { arity(1); const k = asInt(a[0]); if (k === null) throw new CalcError('DOMAIN'); return R.int(~k); }
    case 'twos': { arity(1); const k = asInt(a[0]); if (k === null) throw new CalcError('DOMAIN'); return R.int(-k); }
    case 'randint': {
      arity(2);
      const lo = asInt(a[0]), hi = asInt(a[1]);
      if (lo === null || hi === null || lo > hi) throw new CalcError('DOMAIN');
      const g = env.rng; rand(env);
      let d = g.s1 - g.s2; if (d <= 0n) d += M1;
      return R.int(lo + (d * (hi - lo + 1n)) / M1);
    }
    case 'min': arity(2); return cmp(a[0], a[1]) <= 0 ? a[0] : a[1];
    case 'max': arity(2); return cmp(a[0], a[1]) >= 0 ? a[0] : a[1];
    case 'mod': {
      arity(2);
      if (isZero(a[1])) return a[0];
      const fl = fn('int', [div(a[0], a[1])], env);
      return sub(a[0], mul(a[1], fl));
    }
    case 'lcm': case 'gcd': {
      arity(2);
      const x = needInt(a[0]), y = needInt(a[1]);
      if (x < 0n || y < 0n) throw new CalcError('DOMAIN');
      const g = bigGcd(x, y);
      return R.int(name === 'gcd' ? g : g === 0n ? 0n : (x / g) * y);
    }
    case 'PRx': case 'PRy': {
      arity(2);
      return mul(a[0], fn(name === 'PRx' ? 'cos' : 'sin', [a[1]], env));
    }
    case 'RPr': arity(2); return sqrt(add(mul(a[0], a[0]), mul(a[1], a[1])));
    case 'RPt': {
      arity(2);
      const [x, y] = a;
      if (isZero(x) && !isZero(y)) return fromTurns(q(sign(y), 4), ang); // auf der imaginären Achse ±π/2 (IMG_6412)
      if (isExact(x) && isExact(y) && !isZero(x)) {
        const t = exactAtan(div(y, x));
        if (t) {
          const base = sign(x) > 0 ? t : qadd(t, sign(y) < 0 ? q(-1, 2) : q(1, 2));
          return fromTurns(base, ang);
        }
      }
      return fromRadDec(T.atan2W(d(y), d(x)), ang);
    }
  }
  throw new CalcError('SYNTAX');
}

/** Adaptive Gauß-Kronrod-Integration (7/15 Punkte), Toleranz 1E-5 relativ [offen: Verfahren des Geräts]. */
const GK = {
  x: ['0.991455371120812639206854697526329', '0.949107912342758524526189684047851', '0.864864423359769072789712788640926',
    '0.741531185599394439863864773280788', '0.586087235467691130294144845693013', '0.405845151377397166906606412076961',
    '0.207784955007898467600689403773245', '0'],
  wk: ['0.022935322010529224963732008058970', '0.063092092629978553290700663189204', '0.104790010322250183839876322541518',
    '0.140653259715525918745189590510238', '0.169004726639267902826583426598550', '0.190350578064785409913256402421014',
    '0.204432940075298892414161999234649', '0.209482141084727828012999174891714'],
  wg: ['0', '0.129484966168869693270611432679082', '0', '0.279705391489276667901467771423780', '0',
    '0.381830050505118944950369775488975', '0', '0.417959183673469387755102040816327'],
};
function integrate(f: (x: Dec) => Dec, a: Dec, b: Dec): Dec {
  const X = GK.x.map(Dec.parse), WK = GK.wk.map(Dec.parse), WG = GK.wg.map(Dec.parse);
  const W = 24;
  function seg(a: Dec, b: Dec): [Dec, Dec] {
    const c = Dec.div(Dec.add(a, b, W), Dec.fromInt(2), W), h = Dec.div(Dec.sub(b, a, W), Dec.fromInt(2), W);
    let k = Dec.ZERO, g = Dec.ZERO;
    for (let j = 0; j < 8; j++) {
      const pts = j === 7 ? [c] : [Dec.sub(c, Dec.mul(h, X[j], W), W), Dec.add(c, Dec.mul(h, X[j], W), W)];
      for (const p of pts) {
        const fv = f(p);
        k = Dec.add(k, Dec.mul(WK[j], fv, W), W);
        g = Dec.add(g, Dec.mul(WG[j], fv, W), W);
      }
    }
    return [Dec.mul(k, h, W), Dec.mul(g, h, W)];
  }
  const tol = Dec.parse('1E-12');
  function rec(a: Dec, b: Dec, depth: number): Dec {
    const [k, g] = seg(a, b);
    const err = Dec.sub(k, g, W).absv();
    if (depth > 12 || Dec.cmp(err, Dec.mul(tol, Dec.add(k.absv(), Dec.ONE, W), W)) <= 0) return k;
    const m = Dec.div(Dec.add(a, b, W), Dec.fromInt(2), W);
    return Dec.add(rec(a, m, depth + 1), rec(m, b, depth + 1), W);
  }
  return rec(a, b, 0).round();
}

// ---------- Gesamtauswertung mit Umwandlungen ----------
export type Result = { value: Real; text: string; /** Ergebnis ist eine Matrix: wird im Matrix-Bildschirm gezeigt */ mat?: Mat; vec?: Vec };

export function primeFactors(n: bigint): [bigint, number][] {
  const out: [bigint, number][] = [];
  for (let p = 2n; p * p <= n; p += p === 2n ? 1n : 2n) {
    let e = 0;
    while (n % p === 0n) { n /= p; e++; }
    if (e) out.push([p, e]);
  }
  if (n > 1n) out.push([n, 1]);
  return out;
}

export function run(p: Parsed, env: Env, mode: NumMode = DEFAULT_MODE): Result {
  let value: Real;
  if (hasMat(p.node)) {
    // Rechnung mit Matrizen: Zellen sind reelle Zahlen; ein Matrix-Ergebnis geht nach [Ans] (HB S. 54)
    const scalar = (n: Node) => { const v = evalNode(n, env); if (isCx(v)) throw new CalcError('DATA_TYPE'); return v; };
    const r = evalMat(p.node, { mats: env.mats ?? {}, vecs: env.vecs ?? {}, scalar });
    if (!('s' in r)) {
      if (p.conv.length || p.sto) throw new CalcError('DATA_TYPE');
      env.mats ??= {}; env.vecs ??= {};
      if ('m' in r) { env.mats['[Ans]'] = r.m; delete env.vecs['[Ans]']; return { value: ZERO, text: '', mat: r.m }; }
      env.vecs['[Ans]'] = r.v; delete env.mats['[Ans]'];
      return { value: ZERO, text: '', vec: r.v };
    }
    value = r.s;
  } else value = evalNode(p.node, env);
  // Komplexe Ergebnisse zeigt das Gerät dezimal, nicht als Bruch: (1+i)/2 = 0.5+0.5i (IMG_5175).
  // Wurzeln ohne Bruch bleiben stehen: 2√40+√45·i = 4√10+3√5i (HB-Bild 67-336) [offen: Wurzeln mit Nenner, Vielfache von π]
  if (isCx(value)) {
    const whole = (x: Real) => x.t === 'r' && x.terms.every(t => t.c.d === 1n);
    const d = (x: Real): Real => (asInt(x) !== null || whole(x) ? x : R.dec(toDec(x)));
    value = cx(d(re(value)), d(im(value)));
  }
  // Anzeige im eingestellten Zahlensystem; ▶Hex ▶Bin ▶Oct ▶Dec am Ende der Eingabe hat Vorrang
  // Polarform r∠θ: Winkel im eingestellten Maß; dezimal (HB-Bild 73-350: 5∠0.927295218), Vielfache von π als Bruch (IMG_6412: 1∠π/2)
  const polar = () => {
    const t = fn('RPt', [re(value), im(value)], env), exact = formatReal(t, mode);
    return `${formatReal(cabs(value), mode)}∠${exact.includes('π') ? exact : formatReal(R.dec(toDec(t)), mode)}`;
  };
  const inBase = (b: Base) => {
    if (b === 'dec') return isCx(value) && env.cmode === 'polar' ? polar() : formatReal(value, mode);
    const n = asInt(value);
    if (n === null) throw new CalcError('DOMAIN');
    return formatBase(n, b);
  };
  let text = inBase(env.base);
  for (const c of p.conv) {
    if (c.startsWith('b:')) { text = inBase(c.slice(2) as Base); continue; }
    if (c === 'c:polar') { text = polar(); continue; }
    if (c === 'c:rect') { text = formatReal(value, mode); continue; }
    if (c === 'mixed') text = formatMixed(value);
    else if (c === 'dms') text = formatDMS(angleIn(value, env.angle, 'deg'));
    else if (c === 'pfactor') {
      const n = asInt(value);
      if (n === null || n < 2n) throw new CalcError('DOMAIN');
      text = primeFactors(n).map(([b, e]) => (e > 1 ? `${b}^${e}` : `${b}`)).join('∗');
    } else if (c.startsWith('u:')) {
      value = convert(c.slice(2), value);
      text = formatReal(value, mode);
    } else if (c === 'fd') {
      value = isExact(value) ? R.dec(toDec(value)) : value;
      text = formatReal(value, mode);
    } else if (c === 'tg') {
      // ◂▸ am Ende der Eingabe: die andere Darstellung – exakt → dezimal, dezimal → Bruch, wenn einer passt (HB-Bild 31-146: 16/3)
      if (isCx(value)) throw new CalcError('DATA_TYPE');
      value = isExact(value) ? R.dec(toDec(value)) : rationalize(value) ?? value;
      text = formatReal(value, mode);
    }
  }
  if (p.sto === 'rand') seed(env, value); else if (p.sto) env.vars[p.sto] = value;
  env.ans = value;
  return { value, text };
}

/**
 * Dezimalzahl als Bruch, wenn ein Bruch mit Nenner bis 1000 sie auf 11 Stellen trifft (Kettenbruch).
 * [offen] Die Nennergrenze des Geräts ist nicht belegt.
 */
function rationalize(x: Real): Real | null {
  if (x.t !== 'd') return null;
  const f = ratApprox(x.v.toNumber(), 1000);
  return f && f[1] !== 1 ? R.q(q(BigInt(f[0]), BigInt(f[1]))) : null;
}
/** Kettenbruch: Zähler und Nenner (Nenner höchstens maxDen), wenn der Bruch die Zahl auf 11 Stellen trifft */
function ratApprox(v: number, maxDen: number): [number, number] | null {
  if (!isFinite(v) || Math.abs(v) >= 1e9 || v === 0) return null;
  const neg = v < 0, a = Math.abs(v);
  let h0 = 0, h1 = 1, k0 = 1, k1 = 0, r = a;
  for (let i = 0; i < 20; i++) {
    const f = Math.floor(r), h = f * h1 + h0, k = f * k1 + k0;
    if (k > maxDen) return null;
    h0 = h1; h1 = h; k0 = k1; k1 = k;
    if (Math.abs(a - h / k) <= 5e-12 * Math.max(1, a)) return [neg ? -h : h, k];
    if (r - f < 1e-13) return null;
    r = 1 / (r - f);
  }
  return null;
}

/** Testhilfe: Textschreibweise auswerten. */
export function calc(src: string, env: Env = newEnv(), mode?: NumMode): string {
  try { return run(parse(lex(src)), env, mode).text; }
  catch (e) { if (e instanceof CalcError) return 'ERR:' + e.code; throw e; }
}
export { lex, parse };
export type { Tok };
