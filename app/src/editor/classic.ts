// Klassische Eingabe: alles steht als Zeichen in einer Zeile (HB S. 4–5, 15–16, 19, 30).
// Diese Zeichen werden hier in dieselben Elemente gefaltet, die der MathPrint-Editor liefert,
// damit der Rechenkern nur eine Schreibweise kennt.
//   a⁄b · w␣a⁄b · a^b (von links nach rechts) · nˣ√a · √(a) · e^(a) · 10^(a) · logBASE(Wert,Basis)
//   sum(Ausdruck,Variable,untere,obere) · prod(…) · nDeriv(Ausdruck,Variable,Punkt[,Toleranz])
//   fnInt(Ausdruck,Variable,untere,obere[,Toleranz])
import { Tok } from '../eval/tokens';
import { CalcError } from '../num/errors';

/** x² im Modus CLASSIC: eigenes Zeichen, weil es in der Zeile steht statt hochgestellt */
export const SQ_FLAT = '²ᶜ';
/** x⁻¹ im Modus CLASSIC: kleine −1 oben bündig in der Zeile (IMG_5184) */
export const INV_FLAT = '⁻¹ᶜ';
/** ⁻¹ hinter einer Matrix: klein, oben bündig, schmaler als das ⁻¹ der Taste x⁻¹ (HB-Bild 56-264) */
export const INV_MAT = '⁻¹ᵐ';
export const CLASSIC = new Set(['⁄', '␣', '^', 'ˣ√', '√(', 'e^(', '10^(', 'logBASE(', 'sum(', 'prod(', 'nDeriv(', 'fnInt(']);
export type CTok = { k: 'cl'; v: string };
type T = Tok | CTok;

const ATOMS = ['num', 'bnum', 'const', 'var', 'ans', 'frac', 'mixed', 'sqrt', 'root', 'exp10', 'expE', 'abs', 'sum', 'prod', 'nderiv', 'fnint'];
const opens = (t: T) => t.k === '(' || t.k === 'fn' || (t.k === 'cl' && t.v.endsWith('('));
const bad = (): never => { throw new CalcError('SYNTAX'); };

export function foldClassic(src: T[]): Tok[] {
  if (!src.some(t => t.k === 'cl')) return src as Tok[];
  const out: Tok[] = [];
  let i = 0;
  /** nimmt den letzten Operanden (Zahl, Klammer, Funktionsaufruf, samt nachgestellter Zeichen wie ²) aus der Ausgabe */
  function before(): Tok[] {
    const posts: Tok[] = [];
    while (out.length && ['post', 'pow'].includes(out[out.length - 1].k)) posts.unshift(out.pop()!);
    const last = out[out.length - 1];
    if (!last) return bad();
    let res: Tok[];
    if (last.k === ')') {
      let d = 0, j = out.length - 1;
      for (; j >= 0; j--) { if (out[j].k === ')') d++; else if (opens(out[j])) { d--; if (d === 0) break; } }
      if (j < 0) return bad();
      res = out.splice(j);
    } else if (ATOMS.includes(last.k)) res = [out.pop()!];
    else return bad();
    return [...res, ...posts];
  }
  /** liest den nächsten Operanden: Vorzeichen, dann Zahl, Klammer oder Funktionsaufruf */
  function after(): Tok[] {
    const res: T[] = [];
    while (src[i]?.k === 'neg') res.push(src[i++]);
    const t = src[i];
    if (!t) return bad();
    if (opens(t)) {
      let d = 0, j = i;
      for (; j < src.length; j++) { if (opens(src[j])) d++; else if (src[j].k === ')') { d--; if (d === 0) break; } }
      res.push(...src.slice(i, j + 1)); // fehlende Klammer am Zeilenende: bis zum Ende
      i = Math.min(j + 1, src.length);
    } else if (ATOMS.includes(t.k)) { res.push(t); i++; }
    else return bad();
    return foldClassic(res);
  }
  /** Argumente bis zur schließenden Klammer, an Kommas der obersten Ebene getrennt */
  function args(): Tok[][] {
    const a: T[][] = [[]];
    let d = 0;
    for (; i < src.length; i++) {
      const u = src[i];
      if (opens(u)) d++;
      else if (u.k === ')') { if (d === 0) { i++; break; } d--; }
      else if (u.k === ',' && d === 0) { a.push([]); continue; }
      a[a.length - 1].push(u);
    }
    return a.map(foldClassic);
  }
  const varName = (a?: Tok[]): string => (a && a.length === 1 && a[0].k === 'var' ? a[0].name : bad());
  const need = (a: Tok[][], min: number, max = min) => { if (a.length < min || a.length > max || a.some(x => !x.length)) bad(); };

  while (i < src.length) {
    const t = src[i++];
    if (t.k !== 'cl') { out.push(t); continue; }
    switch (t.v) {
      case '⁄': { const a = before(); out.push({ k: 'frac', a, b: after() }); break; }
      case '␣': {
        const w = before(), a = after(), bar = src[i];
        if (!(bar && bar.k === 'cl' && bar.v === '⁄')) bad();
        i++;
        out.push({ k: 'mixed', w, a, b: after() });
        break;
      }
      case '^': out.push({ k: 'pow', e: after() }); break;
      case 'ˣ√': { const n = before(); out.push({ k: 'root', n, a: after() }); break; }
      case '√(': { const a = args(); need(a, 1); out.push({ k: 'sqrt', a: a[0] }); break; }
      case 'e^(': { const a = args(); need(a, 1); out.push({ k: 'expE', e: a[0] }); break; }
      case '10^(': { const a = args(); need(a, 1); out.push({ k: 'exp10', e: a[0] }); break; }
      case 'logBASE(': { const a = args(); need(a, 2); out.push({ k: 'fn', name: 'logb', sub: a[1] }, ...a[0], { k: ')' }); break; }
      case 'sum(': case 'prod(': {
        const a = args(); need(a, 4);
        out.push({ k: t.v === 'sum(' ? 'sum' : 'prod', v: varName(a[1]), lo: a[2], hi: a[3], f: a[0] });
        break;
      }
      case 'nDeriv(': { const a = args(); need(a, 3, 4); out.push({ k: 'nderiv', v: varName(a[1]), f: a[0], at: a[2], ...(a[3] ? { tol: a[3] } : {}) }); break; }
      case 'fnInt(': { const a = args(); need(a, 4, 5); out.push({ k: 'fnint', v: varName(a[1]), lo: a[2], hi: a[3], f: a[0], ...(a[4] ? { tol: a[4] } : {}) }); break; }
      default: bad();
    }
  }
  return out;
}
