// Token-Folge, wie sie der Editor erzeugt. 2D-Elemente (Bruch, Wurzel, Hochzahl, Vorlagen) enthalten
// verschachtelte Folgen. Spezifikation 02, 2.2 und 03, 3.3.

export type PostName = 'sq' | 'inv' | 'fact' | 'pct' | 'deg' | 'min' | 'sec' | 'rad' | 'grad' | 'T'; // T = transponiert (nur Matrizen)
export type ConvName = 'mixed' | 'fd' | 'tg' | 'dms' | 'pfactor' | `u:${string}` | 'c:polar' | 'c:rect' | 'b:hex' | 'b:bin' | 'b:dec' | 'b:oct'; // u:<Umrechnung>, z. B. u:°F▶°C

export type Tok =
  | { k: 'num'; s: string } // Ziffern, Punkt, E-Exponent (Minus als ~)
  | { k: 'bnum'; s: string; suf: '' | 'h' | 'b' | 'o' | 'd' } // Zahl mit Hex-Ziffern und/oder Kennbuchstabe (HB S. 65)
  | { k: 'ang' } // Winkelindikator ∠
  | { k: 'logic'; name: 'and' | 'or' | 'xor' | 'xnor' | 'nand' }
  | { k: 'op'; v: '+' | '-' | '*' | '/' }
  | { k: 'neg' }
  | { k: '(' } | { k: ')' } | { k: ',' }
  | { k: 'fn'; name: string; sub?: Tok[] } // Präfixfunktion inkl. "(", sub = Basis bei logBASE
  | { k: 'post'; name: PostName }
  | { k: 'const'; name: 'pi' | 'e' | 'i' }
  | { k: 'var'; name: string }
  | { k: 'ans' }
  | { k: 'inf'; name: 'nPr' | 'nCr' }
  | { k: 'conv'; name: ConvName }
  | { k: 'sto'; name: string }
  | { k: 'frac'; a: Tok[]; b: Tok[] }
  | { k: 'mixed'; w: Tok[]; a: Tok[]; b: Tok[] }
  | { k: 'sqrt'; a: Tok[] }
  | { k: 'root'; n: Tok[]; a: Tok[] }
  | { k: 'pow'; e: Tok[] } // Hochzahl zum vorherigen Operanden
  | { k: 'exp10'; e: Tok[] } | { k: 'expE'; e: Tok[] }
  | { k: 'abs'; a: Tok[] }
  | { k: 'sum' | 'prod'; v: string; lo: Tok[]; hi: Tok[]; f: Tok[] }
  | { k: 'nderiv'; v: string; f: Tok[]; at: Tok[]; tol?: Tok[] }
  | { k: 'fnint'; v: string; lo: Tok[]; hi: Tok[]; f: Tok[]; tol?: Tok[] };

const FN = ['asinh', 'acosh', 'atanh', 'sinh', 'cosh', 'tanh', 'asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'ln', 'log',
  'randint', 'not', 'twos', 'angle', 'conj', 'real', 'imag', 'abs', 'round', 'iPart', 'fPart', 'int', 'min', 'max', 'mod', 'lcm', 'gcd', 'PRx', 'PRy', 'RPr', 'RPt'];
const VARS = 'xyztabcd';

/**
 * Textschreibweise für Tests (nicht für Benutzer):
 *  ~ Negation · frac{a}{b} · mixed{w}{a}{b} · sqrt{a} · root{n}{a} · ^{e} · e^{x} · 10^{x} · abs{a}
 *  logb{b}( · sum{lo}{hi}{f} · prod{..} · dx{f}{at} · int{lo}{hi}{f} · ² ⁻¹ ! % ° ' " _r _g
 *  nPr nCr · >Un/d >f<>d >DMS >Pfactor · ->x · π e i ans
 */
export function lex(src: string): Tok[] {
  let i = 0;
  function group(): Tok[] {
    if (src[i] !== '{') throw new Error('{ erwartet bei ' + i);
    let depth = 0, j = i;
    for (; j < src.length; j++) {
      if (src[j] === '{') depth++;
      else if (src[j] === '}' && --depth === 0) break;
    }
    const inner = src.slice(i + 1, j);
    i = j + 1;
    return lex(inner);
  }
  const out: Tok[] = [];
  while (i < src.length) {
    const c = src[i];
    const rest = src.slice(i);
    if (c === ' ') { i++; continue; }
    let m: RegExpExecArray | null;
    if ((m = /^(\d+\.?\d*|\.\d+)(E~?\d+)?/.exec(rest))) { out.push({ k: 'num', s: m[0].replace('~', '-') }); i += m[0].length; continue; }
    const kw = (w: string) => rest.startsWith(w) && (i += w.length, true);
    if (kw('->')) { out.push({ k: 'sto', name: src[i++] }); continue; }
    if (kw('>Un/d')) { out.push({ k: 'conv', name: 'mixed' }); continue; }
    if (kw('>f<>d')) { out.push({ k: 'conv', name: 'fd' }); continue; }
    if (kw('>DMS')) { out.push({ k: 'conv', name: 'dms' }); continue; }
    if (kw('>Pfactor')) { out.push({ k: 'conv', name: 'pfactor' }); continue; }
    if (kw('frac')) { const a = group(), b = group(); out.push({ k: 'frac', a, b }); continue; }
    if (kw('mixed')) { const w = group(), a = group(), b = group(); out.push({ k: 'mixed', w, a, b }); continue; }
    if (kw('sqrt')) { out.push({ k: 'sqrt', a: group() }); continue; }
    if (kw('root')) { const n = group(), a = group(); out.push({ k: 'root', n, a }); continue; }
    if (kw('abs{')) { i--; out.push({ k: 'abs', a: group() }); continue; }
    if (kw('e^')) { out.push({ k: 'expE', e: group() }); continue; }
    if (kw('10^')) { out.push({ k: 'exp10', e: group() }); continue; }
    if (kw('^')) { out.push({ k: 'pow', e: group() }); continue; }
    if (kw('logb')) { const b = group(); if (src[i] === '(') i++; out.push({ k: 'fn', name: 'logb', sub: b }); continue; }
    if (kw('sum{') || kw('prod{')) {
      const kind = rest.startsWith('sum') ? 'sum' : 'prod'; i--;
      const lo = group(), hi = group(), f = group();
      out.push({ k: kind, v: 'x', lo, hi, f }); continue;
    }
    if (kw('dx{')) { i--; const f = group(), at = group(); out.push({ k: 'nderiv', v: 'x', f, at }); continue; }
    if (kw('int{')) { i--; const lo = group(), hi = group(), f = group(); out.push({ k: 'fnint', v: 'x', lo, hi, f }); continue; }
    if (kw('nPr')) { out.push({ k: 'inf', name: 'nPr' }); continue; }
    if (kw('nCr')) { out.push({ k: 'inf', name: 'nCr' }); continue; }
    if (kw('ans')) { out.push({ k: 'ans' }); continue; }
    if (kw('_r')) { out.push({ k: 'post', name: 'rad' }); continue; }
    if (kw('_g')) { out.push({ k: 'post', name: 'grad' }); continue; }
    if (kw('⁻¹')) { out.push({ k: 'post', name: 'inv' }); continue; }
    const fn = FN.find(f => rest.startsWith(f + '('));
    if (fn) { out.push({ k: 'fn', name: fn }); i += fn.length + 1; continue; }
    const single: Record<string, Tok> = {
      '+': { k: 'op', v: '+' }, '-': { k: 'op', v: '-' }, '*': { k: 'op', v: '*' }, '/': { k: 'op', v: '/' },
      '~': { k: 'neg' }, '(': { k: '(' }, ')': { k: ')' }, ',': { k: ',' },
      '²': { k: 'post', name: 'sq' }, '!': { k: 'post', name: 'fact' }, '%': { k: 'post', name: 'pct' },
      '°': { k: 'post', name: 'deg' }, "'": { k: 'post', name: 'min' }, '"': { k: 'post', name: 'sec' },
      'π': { k: 'const', name: 'pi' }, 'e': { k: 'const', name: 'e' }, 'i': { k: 'const', name: 'i' },
    };
    if (single[c]) { out.push(single[c]); i++; continue; }
    if (VARS.includes(c)) { out.push({ k: 'var', name: c }); i++; continue; }
    throw new Error(`Unbekanntes Zeichen "${c}" in "${src}"`);
  }
  return out;
}
