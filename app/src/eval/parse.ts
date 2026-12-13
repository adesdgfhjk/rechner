// Parser nach EOS-Rangfolge (HB S. 8–9, Spezifikation 03, 3.3). Liefert einen Baum.
import { Tok, PostName, ConvName } from './tokens';
import { CalcError } from '../num/errors';

export type Node =
  | { k: 'num'; s: string }
  | { k: 'val'; v: unknown } // bereits berechneter Wert (nur vom Auswerter eingesetzt)
  | { k: 'polar'; a: Node; b: Node } // r∠θ
  | { k: 'bnum'; s: string; suf: '' | 'h' | 'b' | 'o' | 'd' }
  | { k: 'logic'; op: 'and' | 'or' | 'xor' | 'xnor' | 'nand'; a: Node; b: Node }
  | { k: 'const'; name: 'pi' | 'e' | 'i' }
  | { k: 'var'; name: string }
  | { k: 'ans' }
  | { k: 'bin'; op: '+' | '-' | '*' | '/' | 'div' | 'nPr' | 'nCr' | 'dms+'; a: Node; b: Node } // '/' = Bruchvorlage, 'div' = Taste ÷
  | { k: 'neg'; a: Node }
  | { k: 'post'; name: PostName; a: Node }
  | { k: 'pow'; a: Node; b: Node }
  | { k: 'root'; n: Node; a: Node }
  | { k: 'fn'; name: string; args: Node[]; sub?: Node }
  | { k: 'sum' | 'prod'; v: string; lo: Node; hi: Node; f: Node }
  | { k: 'nderiv'; v: string; f: Node; at: Node; tol?: Node }
  | { k: 'fnint'; v: string; lo: Node; hi: Node; f: Node; tol?: Node };

export type Parsed = { node: Node; conv: ConvName[]; sto?: string };

const isDms = (n: Node) => n.k === 'post' && (n.name === 'deg' || n.name === 'min' || n.name === 'sec');

export function parse(toks: Tok[]): Parsed {
  let i = 0;
  const peek = () => toks[i];
  const fail = (): never => { throw new CalcError('SYNTAX', i); };
  const sub = (t: Tok[]) => { const p = parse(t); if (p.conv.length || p.sto) fail(); return p.node; };
  const subOpt = (t: Tok[] | undefined) => (t ? sub(t) : undefined);

  function startsOperand(t: Tok | undefined): boolean {
    if (!t) return false;
    return ['num', 'bnum', 'const', 'var', 'ans', '(', 'fn', 'frac', 'mixed', 'sqrt', 'root', 'exp10', 'expE', 'abs', 'sum', 'prod', 'nderiv', 'fnint', 'neg'].includes(t.k);
  }

  // Ebene 11: or xor xnor; Ebene 10: and nand (HB S. 9)
  function pOr(): Node {
    let a = pAnd();
    for (let t = peek(); t && t.k === 'logic' && (t.name === 'or' || t.name === 'xor' || t.name === 'xnor'); t = peek()) {
      i++;
      a = { k: 'logic', op: t.name, a, b: pAnd() };
    }
    return a;
  }
  function pAnd(): Node {
    let a = pAdd();
    for (let t = peek(); t && t.k === 'logic' && (t.name === 'and' || t.name === 'nand'); t = peek()) {
      i++;
      a = { k: 'logic', op: t.name, a, b: pAdd() };
    }
    return a;
  }
  // Ebene 9: + −
  function pAdd(): Node {
    let a = pMul();
    for (let t = peek(); t && t.k === 'op' && (t.v === '+' || t.v === '-'); t = peek()) {
      i++;
      a = { k: 'bin', op: t.v, a, b: pMul() };
    }
    return a;
  }
  // Ebene 8: × ÷ und implizite Multiplikation
  function pMul(): Node {
    let a = pPerm();
    for (;;) {
      const t = peek();
      if (t && t.k === 'op' && (t.v === '*' || t.v === '/')) { i++; a = { k: 'bin', op: t.v === '/' ? 'div' : '*', a, b: pPerm() }; continue; }
      if (t && t.k === 'ang') { i++; a = { k: 'polar', a, b: pPerm() }; continue; } // Winkelindikator ∠ auf Ebene 8 (HB S. 9)
      if (startsOperand(t)) {
        const b = pPerm();
        // 12°31′45″ wird addiert (HB S. 23)
        a = isDms(a) && isDms(b) ? { k: 'bin', op: 'dms+', a, b } : rightDms(a, b) ?? { k: 'bin', op: '*', a, b };
        continue;
      }
      return a;
    }
  }
  function rightDms(a: Node, b: Node): Node | null {
    // a enthält am rechten Rand ein DMS-Glied (nach vorheriger Addition)
    if (a.k === 'bin' && a.op === 'dms+' && isDms(b)) return { k: 'bin', op: 'dms+', a, b };
    return null;
  }
  // Ebene 7: nPr nCr
  function pPerm(): Node {
    let a = pNeg();
    for (let t = peek(); t && t.k === 'inf'; t = peek()) { i++; a = { k: 'bin', op: t.name, a, b: pNeg() }; }
    return a;
  }
  // Ebene 5: Negation (bindet schwächer als Potenz: −3² = −9)
  function pNeg(): Node {
    if (peek()?.k === 'neg') { i++; return { k: 'neg', a: pNeg() }; }
    return pPost();
  }
  // Ebene 3/4: Postfix und Hochzahl, links nach rechts
  function pPost(): Node {
    let a = pAtom();
    for (let t = peek(); t && (t.k === 'post' || t.k === 'pow'); t = peek()) {
      i++;
      if (t.k === 'post') a = { k: 'post', name: t.name, a };
      else a = { k: 'pow', a, b: sub(t.e) };
    }
    return a;
  }
  function args(): Node[] {
    const out: Node[] = [];
    if (peek()?.k === ')') { i++; return out; }
    for (;;) {
      out.push(pOr());
      const t = peek();
      if (t?.k === ',') { i++; continue; }
      if (t?.k === ')') { i++; return out; }
      if (!t) return out; // fehlende ) am Ende ist erlaubt
      fail();
    }
  }
  function pAtom(): Node {
    const t = peek();
    if (!t) fail();
    i++;
    switch (t.k) {
      case 'num': return { k: 'num', s: t.s };
      case 'bnum': return { k: 'bnum', s: t.s, suf: t.suf };
      case 'const': return { k: 'const', name: t.name };
      case 'var': return { k: 'var', name: t.name };
      case 'ans': return { k: 'ans' };
      case '(': {
        const e = pOr();
        if (peek()?.k === ')') i++;
        else if (peek()) fail();
        return e;
      }
      case 'fn': return { k: 'fn', name: t.name, args: args(), sub: subOpt(t.sub) };
      case 'frac': return { k: 'bin', op: '/', a: sub(t.a), b: sub(t.b) };
      case 'mixed': {
        const w = sub(t.w), f: Node = { k: 'bin', op: '/', a: sub(t.a), b: sub(t.b) };
        return { k: 'fn', name: 'mixed', args: [w, f] };
      }
      case 'sqrt': return { k: 'fn', name: 'sqrt', args: [sub(t.a)] };
      case 'root': return { k: 'root', n: sub(t.n), a: sub(t.a) };
      case 'exp10': return { k: 'pow', a: { k: 'num', s: '10' }, b: sub(t.e) };
      case 'expE': return { k: 'fn', name: 'exp', args: [sub(t.e)] };
      case 'abs': return { k: 'fn', name: 'abs', args: [sub(t.a)] };
      case 'sum': case 'prod': return { k: t.k, v: t.v, lo: sub(t.lo), hi: sub(t.hi), f: sub(t.f) };
      case 'nderiv': return { k: 'nderiv', v: t.v, f: sub(t.f), at: sub(t.at), tol: subOpt(t.tol) };
      case 'fnint': return { k: 'fnint', v: t.v, lo: sub(t.lo), hi: sub(t.hi), f: sub(t.f), tol: subOpt(t.tol) };
    }
    return fail();
  }

  if (toks.length === 0) fail();
  const node = pOr();
  const conv: ConvName[] = [];
  let sto: string | undefined;
  while (peek()?.k === 'conv') conv.push((toks[i++] as { name: ConvName }).name);
  if (peek()?.k === 'sto') sto = (toks[i++] as { name: string }).name;
  if (i < toks.length) fail();
  return { node, conv, sto };
}
