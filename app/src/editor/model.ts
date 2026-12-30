// Eingabe-Editor: Ausdrucksbaum mit Cursor (Spezifikation 02, 2.2).
// Eine Zeile ist eine Folge von Knoten; 2D-Knoten (Bruch, Wurzel, Hochzahl, Vorlagen) enthalten eigene Zeilen.
import type { Tok } from '../eval/tokens';
import { STAT_NAMES } from '../eval/stats';
import { CLASSIC, CTok, SQ_FLAT, INV_FLAT, INV_MAT, foldClassic } from './classic';
import { isUnit } from '../eval/units';
import { constOf } from '../eval/consts';

export type Kind2D = 'frac' | 'mixed' | 'sqrt' | 'root' | 'pow' | 'exp10' | 'expE' | 'logb' | 'abs' | 'nderiv' | 'fnint' | 'nderivT' | 'fnintT' | 'sum' | 'prod' | 'eqn'; // eqn = Gleichung des numerischen Lösers: linke Seite = rechte Seite
export type Node = { t: 'c'; s: string } | { t: Kind2D; k: Line[] };
export type Line = Node[];
export type Cursor = { path: [number, number][]; pos: number };

export const FIELDS: Record<Kind2D, number> = {
  frac: 2, mixed: 3, sqrt: 1, root: 2, pow: 1, exp10: 1, expE: 1, logb: 2, abs: 1, nderiv: 2, fnint: 3, nderivT: 3, fnintT: 4, sum: 3, prod: 3, eqn: 2,
};
export const MAX_DEPTH = 4; // HB S. 1

export const ch = (s: string): Node => ({ t: 'c', s });
export const box = (t: Kind2D, k?: Line[]): { t: Kind2D; k: Line[] } => ({ t, k: k ?? Array.from({ length: FIELDS[t] }, () => []) });
export const is2D = (n: Node): n is { t: Kind2D; k: Line[] } => n.t !== 'c';

export function lineAt(root: Line, path: [number, number][]): Line {
  let l = root;
  for (const [ni, ci] of path) l = (l[ni] as { k: Line[] }).k[ci];
  return l;
}
export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

/** Zeichen, die als Teil einer Zahl gelten (für Übernahme in Zähler/Wurzelexponent) */
const NUMCH = /^[0-9.E~]$/;
const ATOM = /^([a-dtxyz]|π|e|i|ans)$/;

export class Editor {
  line: Line = [];
  cur: Cursor = { path: [], pos: 0 };
  insert = false; // Einfügemodus (2nd delete)

  get curLine() { return lineAt(this.line, this.cur.path); }
  get depth() { return this.cur.path.length; }
  isEmpty() { return this.line.length === 0; }
  clear() { this.line = []; this.cur = { path: [], pos: 0 }; this.insert = false; }
  load(l: Line) { this.line = clone(l); this.cur = { path: [], pos: this.line.length }; }

  /** Zeichen oder Funktionsname einfügen (überschreibt im Standardmodus). */
  type(s: string) {
    const l = this.curLine;
    if (!this.insert && this.cur.pos < l.length && !is2D(l[this.cur.pos])) l[this.cur.pos] = ch(s);
    else l.splice(this.cur.pos, 0, ch(s));
    this.cur.pos++;
  }

  /** Vorhergehenden Operanden (Zahl, Variable, Klammergruppe, 2D-Element) herauslösen. */
  private grabPrev(): Line {
    const l = this.curLine;
    let i = this.cur.pos;
    if (i === 0) return [];
    const last = l[i - 1];
    if (is2D(last)) { l.splice(i - 1, 1); this.cur.pos--; return [last]; }
    if (last.s === ')') {
      let d = 0, j = i - 1;
      for (; j >= 0; j--) {
        const n = l[j];
        if (is2D(n)) continue;
        if (n.s === ')') d++;
        else if (n.s === '(' || n.s.endsWith('(')) { d--; if (d === 0) break; }
      }
      if (j < 0) return [];
      const g = l.splice(j, i - j); this.cur.pos = j; return g;
    }
    if (ATOM.test(last.s)) { l.splice(i - 1, 1); this.cur.pos--; return [last]; }
    if (NUMCH.test(last.s) && last.s !== '~') {
      let j = i - 1;
      while (j > 0 && !is2D(l[j - 1]) && NUMCH.test((l[j - 1] as { s: string }).s)) j--;
      const g = l.splice(j, i - j); this.cur.pos = j; return g;
    }
    return [];
  }

  /** 2D-Element einfügen. grab: vorherigen Operanden in Feld 0 übernehmen. focus: Feld für den Cursor. */
  insert2D(t: Kind2D, opts: { grab?: boolean; fill?: Line[]; focus?: number } = {}): boolean {
    if (this.depth >= MAX_DEPTH) return false;
    const n = box(t, opts.fill ? clone(opts.fill) : undefined);
    let focus = opts.focus ?? 0;
    if (opts.grab) {
      const g = this.grabPrev();
      if (g.length) { n.k[0] = g; focus = opts.focus ?? 1; }
    }
    const l = this.curLine;
    l.splice(this.cur.pos, 0, n);
    const idx = this.cur.pos;
    if (focus < 0) { this.cur.pos = idx + 1; return true; }
    this.cur = { path: [...this.cur.path, [idx, focus]], pos: n.k[focus].length };
    return true;
  }

  /** Hochzahl: Basis ist der vorhergehende Operand, Cursor in den Exponenten. */
  power() { return this.insert2D('pow'); }

  del() {
    const l = this.curLine;
    if (this.cur.pos < l.length) { l.splice(this.cur.pos, 1); return; }
    if (this.cur.pos > 0) { l.splice(this.cur.pos - 1, 1); this.cur.pos--; return; }
    // leeres Feld: ganzes 2D-Element entfernen, wenn alle Felder leer sind
    if (this.depth > 0) {
      const [ni] = this.cur.path[this.depth - 1];
      const parentPath = this.cur.path.slice(0, -1);
      const parent = lineAt(this.line, parentPath);
      const n = parent[ni];
      if (is2D(n) && n.k.every(f => f.length === 0)) { parent.splice(ni, 1); this.cur = { path: parentPath, pos: ni }; }
    }
  }

  left() {
    this.insert = false; // jede Cursorbewegung beendet das Einfügen (IMG_6390)
    const l = this.curLine;
    if (this.cur.pos > 0) {
      const n = l[this.cur.pos - 1];
      if (is2D(n) && this.depth < MAX_DEPTH + 1) {
        const f = n.k.length - 1;
        this.cur = { path: [...this.cur.path, [this.cur.pos - 1, f]], pos: n.k[f].length };
      } else this.cur.pos--;
      return;
    }
    if (this.depth === 0) return;
    const [ni, ci] = this.cur.path[this.depth - 1];
    const parentPath = this.cur.path.slice(0, -1);
    if (ci > 0 && lineAt(this.line, parentPath)[ni].t !== 'frac') {
      this.cur = { path: [...parentPath, [ni, ci - 1]], pos: lineAt(this.line, [...parentPath, [ni, ci - 1]]).length };
    } else this.cur = { path: parentPath, pos: ni };
  }

  right() {
    this.insert = false;
    const l = this.curLine;
    if (this.cur.pos < l.length) {
      const n = l[this.cur.pos];
      if (is2D(n)) this.cur = { path: [...this.cur.path, [this.cur.pos, 0]], pos: 0 };
      else this.cur.pos++;
      return;
    }
    if (this.depth === 0) return;
    const [ni, ci] = this.cur.path[this.depth - 1];
    const parentPath = this.cur.path.slice(0, -1);
    const n = lineAt(this.line, parentPath)[ni] as { t: Kind2D; k: Line[] };
    if (ci < n.k.length - 1 && n.t !== 'frac') this.cur = { path: [...parentPath, [ni, ci + 1]], pos: 0 };
    else this.cur = { path: parentPath, pos: ni + 1 };
  }

  /** ▲/▼ innerhalb eines Bruchs. Liefert false, wenn nichts zu tun war (→ Verlauf). */
  vertical(dir: -1 | 1): boolean {
    this.insert = false;
    for (let d = this.depth - 1; d >= 0; d--) {
      const [ni, ci] = this.cur.path[d];
      const pp = this.cur.path.slice(0, d);
      const n = lineAt(this.line, pp)[ni] as { t: Kind2D; k: Line[] };
      const pairs: Partial<Record<Kind2D, [number, number]>> = { frac: [0, 1], mixed: [1, 2], fnint: [1, 0], fnintT: [1, 0] };
      const pr = pairs[n.t];
      if (!pr) continue;
      const target = dir > 0 ? (ci === pr[0] ? pr[1] : -1) : (ci === pr[1] ? pr[0] : -1);
      if (target < 0) continue;
      const tl = n.k[target];
      this.cur = { path: [...pp, [ni, target]], pos: Math.min(this.cur.pos, tl.length) };
      return true;
    }
    return false;
  }

  home() { this.insert = false; this.cur = { path: [], pos: 0 }; }
  end() { this.insert = false; this.cur = { path: [], pos: this.line.length }; }

  /** Letzten eingefügten Knoten (vor dem Cursor bzw. das gerade geöffnete 2D-Element) ersetzen – Mehrfachtasten. */
  replaceLast(make: () => { node?: Node; d2?: Kind2D }) {
    const r = make();
    if (r.node) {
      const l = this.curLine;
      if (this.cur.pos > 0) l[this.cur.pos - 1] = r.node;
      return;
    }
    if (r.d2 && this.depth > 0) {
      const [ni, ci] = this.cur.path[this.depth - 1];
      const pp = this.cur.path.slice(0, -1);
      const parent = lineAt(this.line, pp);
      const old = parent[ni] as { k: Line[] };
      parent[ni] = box(r.d2, old.k.length === FIELDS[r.d2] ? old.k : undefined);
      this.cur = { path: [...pp, [ni, Math.min(ci, FIELDS[r.d2] - 1)]], pos: this.cur.pos };
    }
  }
}

// ---------- Umwandlung in Token für den Parser ----------
const FN_MAP: Record<string, string> = {
  'sin(': 'sin', 'cos(': 'cos', 'tan(': 'tan', 'sin⁻¹(': 'asin', 'cos⁻¹(': 'acos', 'tan⁻¹(': 'atan',
  'sinh(': 'sinh', 'cosh(': 'cosh', 'tanh(': 'tanh', 'sinh⁻¹(': 'asinh', 'cosh⁻¹(': 'acosh', 'tanh⁻¹(': 'atanh',
  'ln(': 'ln', 'log(': 'log', 'abs(': 'abs', 'round(': 'round', 'iPart(': 'iPart', 'fPart(': 'fPart', 'int(': 'int',
  'det(': 'det', 'ref(': 'ref', 'rref(': 'rref', 'DotP(': 'dotp', 'CrossP(': 'crossp', 'norm(': 'norm', 'f(': 'ffn', 'g(': 'gfn', 'randint(': 'randint', "x'(": 'xprime', "y'(": 'yprime', 'angle(': 'angle', 'conj(': 'conj', 'real(': 'real', 'imag(': 'imag', 'not(': 'not', "2's(": 'twos', 'min(': 'min', 'max(': 'max', 'mod(': 'mod', 'lcm(': 'lcm', 'gcd(': 'gcd',
  'P▶Rx(': 'PRx', 'P▶Ry(': 'PRy', 'R▶Pr(': 'RPr', 'R▶Pθ(': 'RPt',
};
const POST: Record<string, Tok> = {
  '²': { k: 'post', name: 'sq' }, [SQ_FLAT]: { k: 'post', name: 'sq' }, [INV_FLAT]: { k: 'post', name: 'inv' }, [INV_MAT]: { k: 'post', name: 'inv' }, '⁻¹': { k: 'post', name: 'inv' }, '!': { k: 'post', name: 'fact' }, '%': { k: 'post', name: 'pct' },
  '°': { k: 'post', name: 'deg' }, '′': { k: 'post', name: 'min' }, '″': { k: 'post', name: 'sec' }, 'ᵀ': { k: 'post', name: 'T' }, 'ʳ': { k: 'post', name: 'rad' }, 'ᵍ': { k: 'post', name: 'grad' },
};
const CONV: Record<string, Tok> = {
  '▶n/d↔Un/d': { k: 'conv', name: 'mixed' }, '▶f↔d': { k: 'conv', name: 'fd' }, '↔': { k: 'conv', name: 'tg' }, '▶r∠θ': { k: 'conv', name: 'c:polar' }, '▶a+bi': { k: 'conv', name: 'c:rect' }, '▶Hex': { k: 'conv', name: 'b:hex' }, '▶Bin': { k: 'conv', name: 'b:bin' }, '▶Dec': { k: 'conv', name: 'b:dec' }, '▶Oct': { k: 'conv', name: 'b:oct' }, '▶DMS': { k: 'conv', name: 'dms' }, '▶Pfactor': { k: 'conv', name: 'pfactor' },
};

export function toTokens(l: Line): Tok[] {
  const raw: (Tok | CTok)[] = [];
  const out = raw as Tok[];
  for (let i = 0; i < l.length; i++) {
    const n = l[i];
    if (is2D(n)) {
      const k = n.k.map(toTokens);
      switch (n.t) {
        case 'frac': out.push({ k: 'frac', a: k[0], b: k[1] }); break;
        case 'mixed': out.push({ k: 'mixed', w: k[0], a: k[1], b: k[2] }); break;
        case 'sqrt': out.push({ k: 'sqrt', a: k[0] }); break;
        case 'root': out.push({ k: 'root', n: k[0], a: k[1] }); break;
        case 'pow': out.push({ k: 'pow', e: k[0] }); break;
        case 'exp10': out.push({ k: 'exp10', e: k[0] }); break;
        case 'expE': out.push({ k: 'expE', e: k[0] }); break;
        case 'logb': out.push({ k: 'fn', name: 'logb', sub: k[0] }, ...k[1], { k: ')' }); break; // log_b(x), IMG_5012
        case 'abs': out.push({ k: 'abs', a: k[0] }); break;
        case 'nderiv': out.push({ k: 'nderiv', v: 'x', f: k[0], at: k[1] }); break;
        case 'fnint': out.push({ k: 'fnint', v: 'x', lo: k[0], hi: k[1], f: k[2] }); break;
        // Vorlagen aus dem MATH-Menü mit Toleranz ε als letztem Feld; leer = Standard 1ᴇ⁻5
        case 'nderivT': out.push({ k: 'nderiv', v: 'x', f: k[0], at: k[1], ...(k[2].length ? { tol: k[2] } : {}) }); break;
        case 'fnintT': out.push({ k: 'fnint', v: 'x', lo: k[0], hi: k[1], f: k[2], ...(k[3].length ? { tol: k[3] } : {}) }); break;
        case 'sum': case 'prod': out.push({ k: n.t, v: 'x', lo: k[0], hi: k[1], f: k[2] }); break;
      }
      continue;
    }
    const s = n.s;
    if (/^[0-9.Ａ-Ｆ]$/.test(s) || s === 'E') {
      // Zahl sammeln: Ziffern, Punkt, E und Minus direkt nach E; Hex-Ziffern Ａ–Ｆ; Kennbuchstabe #h #b #o #d danach
      let num = '', hex = false;
      for (; i < l.length; i++) {
        const m = l[i];
        if (is2D(m)) break;
        if (/^[0-9.]$/.test(m.s) || m.s === 'E') num += m.s;
        else if (/^[Ａ-Ｆ]$/.test(m.s)) { num += String.fromCharCode(m.s.charCodeAt(0) - 0xff21 + 65); hex = true; }
        else if (m.s === '~' && num.endsWith('E') && !hex) num += '-';
        else break;
      }
      const sufNode = l[i];
      const suf = sufNode && !is2D(sufNode) && /^#[hbod]$/.test(sufNode.s) ? sufNode.s[1] as 'h' | 'b' | 'o' | 'd' : '';
      if (suf || hex) {
        if (!suf) i--;
        out.push({ k: 'bnum', s: num, suf });
        continue;
      }
      i--;
      if (num.startsWith('E')) num = '1' + num;
      if (num.endsWith('E') || num.endsWith('-')) num += '0';
      out.push({ k: 'num', s: num });
      continue;
    }
    if (s === '→') {
      const v = l[i + 1];
      if (v && !is2D(v)) { out.push({ k: 'sto', name: v.s }); i++; continue; }
    }
    if (CLASSIC.has(s)) { raw.push({ k: 'cl', v: s }); continue; }
    if (FN_MAP[s]) { out.push({ k: 'fn', name: FN_MAP[s] }); continue; }
    if (/^ (and|or|xor|xnor|nand) $/.test(s)) { out.push({ k: 'logic', name: s.trim() as 'and' }); continue; }
    if (POST[s]) { out.push(POST[s]); continue; }
    if (CONV[s]) { out.push(CONV[s]); continue; }
    const kc = constOf(s);
    if (kc) { out.push({ k: '(' }, { k: 'num', s: kc.value }, { k: ')' }); continue; }
    if (s[0] === ' ' && isUnit(s.slice(1))) { out.push({ k: 'conv', name: `u:${s.slice(1)}` }); continue; }
    switch (s) {
      case '+': case '-': out.push({ k: 'op', v: s }); break;
      case '∗': out.push({ k: 'op', v: '*' }); break;
      case '/': out.push({ k: 'op', v: '/' }); break;
      case '~': out.push({ k: 'neg' }); break;
      case '(': case ')': case ',': out.push({ k: s }); break;
      case '⦅': out.push({ k: '(' }); break;
      case '⦆': out.push({ k: ')' }); break;
      case 'π': out.push({ k: 'const', name: 'pi' }); break;
      case 'e': out.push({ k: 'const', name: 'e' }); break;
      case 'i': out.push({ k: 'const', name: 'i' }); break;
      case '∠': out.push({ k: 'ang' }); break;
      case 'ans': out.push({ k: 'ans' }); break;
      case 'nPr': case 'nCr': out.push({ k: 'inf', name: s }); break;
      default:
        if (/^[a-dtxyz]$/.test(s) || s === 'rand' || /^L[123]$/.test(s) || /^\[(A|B|C|Ans|I2|I3|u|v|w)\]$/.test(s) || STAT_NAMES.includes(s)) out.push({ k: 'var', name: s }); // L1–L3: Listenname in einer Listenformel
        else out.push({ k: 'op', v: '+' }); // unbekannt → Syntaxfehler über Parser provozieren
    }
  }
  return foldClassic(raw);
}
