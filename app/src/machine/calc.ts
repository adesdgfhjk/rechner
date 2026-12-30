// Zustandsautomat: Taste → neuer Zustand (Spezifikation 02). Ohne Oberfläche, vollständig testbar.
import { Editor, Line, Node, Kind2D, ch, clone, toTokens, is2D, lineAt } from '../editor/model';
import { SQ_FLAT, INV_FLAT, INV_MAT } from '../editor/classic';
import { parse } from '../eval/parse';
import { GROUPS, gridItems } from '../eval/units';
import { CONSTS, constNode } from '../eval/consts';
import type { Mat, Vec } from '../eval/matrix';
import { resultBox, scrollMax } from '../layout/expr';
import { solve1, nearFraction } from '../eval/solve';
import { quadRoots, cubicRoots, vertexForm } from '../eval/poly';
import { solveLinear } from '../eval/linsys';
import { oneVar, twoVar, regression, REGS, binomPdf, binomCdf, poissonPdf, poissonCdf, normalPdf, normalCdf, invNormal, realOf, numOf, RegKind, STAT_NAMES } from '../eval/stats';
import { run, newEnv, Env, Angle } from '../eval/evaluate';
import { CalcError, ErrCode } from '../num/errors';
import { NumMode } from '../num/format';
import { CONTRAST_MAX } from '../lcd/render';
import { Real, toDec, R, isExact, cmp, add, sub, mul, div, sign, asInt, isZero as isZeroReal } from '../num/real';
import type { Wizard, WizRow } from '../layout/screens';
import { drawWords } from '../layout/screens';
import { formatReal, DEFAULT_MODE as FLOAT } from '../num/format';

export type Key =
  | '2nd' | 'mode' | 'del' | 'up' | 'down' | 'left' | 'right'
  | 'lnlog' | 'math' | 'data' | 'exp' | 'ee' | 'fact' | 'table' | 'clear'
  | 'pi' | 'sin' | 'cos' | 'tan' | 'div' | 'pow' | 'frac' | 'lpar' | 'rpar' | 'mul'
  | 'sq' | '7' | '8' | '9' | 'sub' | 'xvar' | '4' | '5' | '6' | 'add'
  | 'sto' | '1' | '2' | '3' | 'toggle' | 'on' | '0' | 'dot' | 'neg' | 'enter';

export type Mode = {
  angle: Angle; notation: 'normal' | 'sci' | 'eng'; fix: number | null;
  complex: 'real' | 'rect' | 'polar'; base: 'dec' | 'hex' | 'bin' | 'oct'; print: 'mathprint' | 'classic';
};
export const DEFAULT_MODE: Mode = { angle: 'deg', notation: 'normal', fix: null, complex: 'real', base: 'dec', print: 'mathprint' };

export type Entry = { input: Line; value: Real; text: string; approx?: boolean; toggled?: boolean; n?: number }; // n: Zähler der gespeicherten Operation
export type Menu = { id: string; tabs: string[]; items: string[][]; tab: number; sel: number; top: number; tabX?: (number | null)[] };
export type Screen = 'home' | 'mode' | 'menu' | 'grid' | 'setop' | 'msg' | 'error' | 'splash' | 'data' | 'wiz' | 'func' | 'table' | 'expr' | 'matrix' | 'nsolv' | 'poly' | 'sys';

// Mehrfachtasten (HB S. 5)
type Variant = { c?: string; d2?: Kind2D };
const MULTI: Partial<Record<Key, Variant[]>> = {
  xvar: 'xyztabcd'.split('').map(c => ({ c })),
  sin: [{ c: 'sin(' }, { c: 'sin⁻¹(' }, { c: 'sinh(' }, { c: 'sinh⁻¹(' }],
  cos: [{ c: 'cos(' }, { c: 'cos⁻¹(' }, { c: 'cosh(' }, { c: 'cosh⁻¹(' }],
  tan: [{ c: 'tan(' }, { c: 'tan⁻¹(' }, { c: 'tanh(' }, { c: 'tanh⁻¹(' }],
  lnlog: [{ c: 'ln(' }, { c: 'log(' }, { d2: 'logb' }],
  exp: [{ d2: 'expE' }, { d2: 'exp10' }],
  fact: [{ c: '!' }, { c: 'nCr' }, { c: 'nPr' }],
  pi: [{ c: 'π' }, { c: 'e' }, { c: 'i' }],
};

const MENUS: Record<string, { tabs: string[]; items: string[][]; tabX?: (number | null)[] }> = {
  math: {
    tabs: ['MATH', 'NUM', 'DMS', 'R↔P'],
    items: [
      ['▶n/d↔Un/d', 'lcm(', 'gcd(', '▶Pfactor', 'sum(', 'prod(', 'nDeriv(', 'fnInt('],
      ['abs(', 'round(', 'iPart(', 'fPart(', 'int(', 'min(', 'max(', 'mod('],
      ['°', '′', '″', 'ʳ', 'ᵍ', '▶DMS'],
      ['P▶Rx(', 'P▶Ry(', 'R▶Pr(', 'R▶Pθ('],
    ],
  },
  // 2nd math = matrix (HB S. 54–55, Bilder 55-256, 56-260, 56-266; IMG_5272, IMG_5273)
  matrix: { tabs: ['NAMES', 'MATH', 'EDIT'], tabX: [null, null, 132], items: [['[A]', '[B]', '[C]', '[Ans]', '[I2]', '[I3]'], ['Determinant', 'ᵀ Transpose', 'Inverse', 'ref reduced', 'rref reduced'], ['[A]', '[B]', '[C]']] },
  // 2nd EE = vector (HB S. 56–57, Bild 58-269)
  vector: { tabs: ['NAMES', 'MATH', 'EDIT'], tabX: [null, null, 132], items: [['[u]', '[v]', '[w]', '[Ans]'], ['DotProduct', 'CrossProduct', 'norm magnitude'], ['[u]', '[v]', '[w]']] },
  // Taste table (HB S. 51, Bild 53-250)
  ftable: { tabs: ['FUNCTION TABLE'], items: [['Add/Edit Func', 'f(', 'g(']] },
  reset: { tabs: ['RESET'], items: [['No', 'Yes']] },
  names: { tabs: ['NAMES'], items: [['L1', 'L2', 'L3']] },
  // 2nd data: Statistik, Regressionen und Verteilungen (HB S. 31–34, Bild 37-154)
  statreg: {
    tabs: ['STAT-REG', 'DISTR'],
    items: [
      ['StatVars', '1-VAR STATS', '2-VAR STATS', ...REGS.map(r => r.menu)],
      ['Normalpdf', 'Normalcdf', 'invNormal', 'Binomialpdf', 'Binomialcdf', 'Poissonpdf', 'Poissoncdf'],
    ],
  }, // Listennamen für Formeln (HB-Bild 49-226)
  // Menü der Taste data im Dateneditor (HB S. 48, Bilder 49-224, 50-234, 50-235)
  data: { tabs: ['CLR', 'FORMULA', 'OPS'], items: [['Clear L1', 'Clear L2', 'Clear L3', 'Clear ALL'], ['Add/Edit Frmla', 'Clear L1 Frmla', 'Clear L2 Frmla', 'Clear L3 Frmla', 'Clear ALL'], ['Sort Sm-Lg...', 'Sort Lg-Sm...', 'Sequence...', 'Sum List...']] },
  clearvar: { tabs: ['CLEAR VAR'], items: [['Yes', 'No']] },
  basen: { tabs: ['CONVR', 'TYPE', 'LOGIC'], items: [['▶Hex', '▶Bin', '▶Dec', '▶Oct'], ['h', 'b', 'd', 'o'], ['and', 'or', 'xor', 'xnor', 'not(', "2's(", 'nand']] },
  // Titel am Gerät nicht belegt [offen]; Einträge nach HB S. 72
  complex: { tabs: ['COMPLEX'], items: [['∠', 'polar angle', 'magnitude', '▶r∠θ', '▶a+bi', 'conjugate', 'real', 'imaginary']] },
  random: { tabs: ['RANDOM'], items: [['rand', 'randint(']] },
  constants: { tabs: ['NAMES', 'UNITS'], items: [CONSTS.map(c => `${c.sym} ${c.name}`), CONSTS.map(c => `${c.sym} ${c.unit}`)] },
  convert: { tabs: ['CONVERSIONS'], items: [GROUPS.map(g => g.menu)] },
  recall: { tabs: ['RECALL VAR'], items: [[]] }, // Einträge mit den aktuellen Werten, siehe openMenu
};

export const MODE_ROWS = [
  ['DEGREE', 'RADIAN', 'GRADIAN'],
  ['NORMAL', 'SCI', 'ENG'],
  ['FLOAT', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
  ['REAL', 'a+bi', 'r∠θ'],
  ['DEC', 'HEX', 'BIN', 'OCT'],
  ['MATHPRINT', 'CLASSIC'],
];

export class Calc {
  ed = new Editor();
  mode: Mode = { ...DEFAULT_MODE };
  env: Env = this.mkEnv();
  private mkEnv(): Env { const e = newEnv(); e.callFn = (n, x) => this.callFn(n, x); return e; }
  history: Entry[] = [];
  screen: Screen = 'home';
  second = false;
  histSel: number | null = null; // Index in selectables()
  /** so viele Verlaufseinträge sind nach clear ausgeblendet (bis ▲ sie zurückholt) */
  histHide = 0;
  menu: Menu | null = null;
  /** Untermenü der Umrechnungen: Gruppe und markierter Eintrag (gerade = linke Spalte) */
  grid: { g: number; items: string[]; sel: number } | null = null;
  modeCur = { r: 0, c: 0 };
  error: { code: ErrCode } | null = null;
  private multi: { key: Key; idx: number } | null = null;
  /** Nach enter blinkt kein Cursor, bis wieder getippt wird (Hinweis Philipp 11.12.) */
  idle = false;
  /** Gespeicherte Operation (2nd set op), null = keine */
  op: Line | null = null;
  /** Editor des Bildschirms op= ; solange er offen ist, zeigt this.ed darauf */
  private edHome: Editor | null = null;
  /** Dateneditor (HB S. 47–50): drei Listen mit je höchstens 50 Werten, markierte Zelle, oberste sichtbare Zeile */
  lists: Real[][] = [[], [], []];
  dataCur = { c: 0, r: 0 };
  dataTop = 0;
  /** Listenformeln (HB S. 48) und der Zustand „Formel bearbeiten“ */
  formulas: (Line | null)[] = [null, null, null];
  dataFormula = false;
  /** Assistent des Dateneditors (Sortieren, Summe) */
  wiz: Wizard | null = null;
  /** Bildschirm, zu dem Menüs und Fehlermeldungen zurückkehren */
  private ret: Screen = 'home';
  /** Meldung über den ganzen Bildschirm (4 Zeilen), beliebige Taste schließt sie */
  msg: string[] | null = null;

  get multiActive() { return this.multi !== null; }

  numMode(): NumMode { return { notation: this.mode.notation, fix: this.mode.fix }; }

  /** Auswählbare Verlaufselemente von oben nach unten: [Eintrag, 0 = Eingabe | 1 = Ergebnis] */
  selectables(): [number, 0 | 1][] {
    const out: [number, 0 | 1][] = [];
    this.history.forEach((_, i) => { out.push([i, 0]); out.push([i, 1]); });
    return out;
  }

  /** Kontraststufe, 0 = Grundeinstellung, größer = dunkler. Reset stellt sie auf 0 (Philipp 30.12.) */
  contrast = 0;
  /** ausgeschaltet (2nd on = off): Anzeige leer, nur die Taste on wirkt */
  off = false;
  press(k: Key) {
    if (this.off) {
      // Einschalten: Hauptbildschirm, Verlauf und Speicher bleiben; eine angefangene Eingabe ist weg (IMG_6391)
      if (k !== 'on') return;
      this.off = false; this.second = false; this.multi = null;
      if (this.wizEd) { this.ed = this.wizEd; this.wizEd = null; }
      this.wiz = null; this.error = null; this.ed.clear(); this.histSel = null; this.screen = 'home';
      return;
    }
    const second = this.second;
    this.second = false;
    if (k === '2nd') { this.second = !second; return; }
    if (second && k === 'on') { this.off = true; return; }
    // Kontrast (HB S. 1): wirkt auf jedem Bildschirm und lässt alles andere stehen
    if (second && (k === 'add' || k === 'sub')) {
      this.multi = null;
      this.contrast = Math.max(-CONTRAST_MAX, Math.min(CONTRAST_MAX, this.contrast + (k === 'add' ? 1 : -1)));
      return;
    }
    // Mehrfachtaste fortsetzen?
    const m = this.variants(k);
    if (m && !second && this.multi?.key === k && ['home', 'data', 'wiz', 'func', 'table', 'expr', 'matrix', 'nsolv', 'poly', 'sys'].includes(this.screen)) {
      const prev = m[this.multi.idx];
      this.multi.idx = (this.multi.idx + 1) % m.length;
      const v = m[this.multi.idx];
      const e = this.ed;
      if (prev.c && v.c) e.replaceLast(() => ({ node: ch(v.c!) }));
      else if (prev.d2 && v.d2) e.replaceLast(() => ({ d2: v.d2 }));
      else if (prev.c && v.d2) { e.curLine.splice(e.cur.pos - 1, 1); e.cur.pos--; e.insert2D(v.d2); }
      else if (prev.d2 && v.c) {
        // 2D-Element verlassen und entfernen, dann Zeichen setzen
        const pp = e.cur.path.slice(0, -1), ni = e.cur.path[e.cur.path.length - 1][0];
        const parent = lineAt(e.line, pp);
        parent.splice(ni, 1);
        e.cur = { path: pp, pos: ni };
        e.type(v.c);
      }
      if (this.screen === 'wiz' && this.wiz?.id === 'seq2') this.seqPage(this.wiz.focus); // Feldanzeige des Assistenten nachführen
      return;
    }
    const wasMulti = this.multi;
    this.multi = null;
    if (k !== 'toggle') this.idle = false;
    switch (this.screen) {
      case 'splash': this.screen = 'home'; if (k !== 'clear' && k !== 'on') this.homeKey(k, second, null); return;
      case 'error': return this.errorKey(k, second);
      case 'mode': return this.modeKey(k, second);
      case 'menu': return this.menuKey(k, second);
      case 'grid': return this.gridKey(k, second);
      case 'msg': this.msg = null; this.msgMid = false; this.screen = 'home'; return;
      case 'setop': return this.setopKey(k, second, wasMulti);
      case 'data': return this.dataKey(k, second, wasMulti);
      case 'wiz': return this.wizKey(k, second);
      case 'matrix': return this.matrixKey(k, second, wasMulti);
      case 'poly': return this.polyKey(k, second, wasMulti);
      case 'sys': return this.sysKey(k, second, wasMulti);
      case 'nsolv': return this.nsolvKey(k, second, wasMulti);
      case 'expr': return this.exprKey(k, second, wasMulti);
      case 'func': return this.funcKey(k, second, wasMulti);
      case 'table': return this.tableKey(k, second, wasMulti);
      default: return this.homeKey(k, second, wasMulti);
    }
  }

  // ---------- Hauptbildschirm ----------
  /** Modus CLASSIC: Ein- und Ausgabe in einer Zeile */
  get classic() { return this.mode.print === 'classic' || this.screen === 'data' || this.screen === 'wiz' || this.screen === 'matrix' || (this.screen === 'sys' && this.ss.step === 'edit'); } // Bearbeitungszeile des Dateneditors ist klassisch (HB S. 14)
  /** Mehrfachbelegung einer Taste; im Modus CLASSIC stehen Vorlagen als Text (HB S. 28) */
  private variants(k: Key): Variant[] | undefined {
    const m = MULTI[k];
    if (!m || !this.classic) return m;
    const TEXT: Partial<Record<Kind2D, string>> = { logb: 'logBASE(', expE: 'e^(', exp10: '10^(' };
    return m.map(v => (v.d2 ? { c: TEXT[v.d2]! } : v));
  }
  /** Ergebnistext als Eingabezeile, je nach Modus mit Vorlagen oder in klassischen Zeichen */
  private toLine(s: string): Line { return this.classic ? classicLine(s) : textToLine(s); }
  private startEntry() {
    // Operator am Zeilenanfang setzt ans davor (HB S. 7) – auch ohne Verlauf, ans ist dann 0 (Philipp 11.12.)
    // im Bildschirm op= beginnt die Operation ohne ans (HB-Bild 46-213)
    if (this.ed.isEmpty() && !['setop', 'data', 'wiz'].includes(this.screen)) this.ed.type('ans');
  }
  private typeChar(s: string) { this.leaveHist(); this.ed.type(s); }
  private leaveHist() {
    if (this.histSel !== null) this.histSel = null;
  }

  private homeKey(k: Key, second: boolean, wasMulti: { key: Key; idx: number } | null) {
    const e = this.ed;
    // Verlaufsauswahl
    if (this.histSel !== null) {
      if (k === 'up') { this.histSel = Math.max(0, this.histSel - 1); return; }
      if (k === 'down') { const n = this.selectables().length; this.histSel = this.histSel + 1 >= n ? null : this.histSel + 1; return; }
      if (k === 'enter') { this.pasteSel(); return; }
      if (k === 'clear' || k === 'left' || k === 'right') { this.histSel = null; if (k === 'clear') return; }
    }
    if (this.needsDec(k, second)) return;
    if (second) return this.homeSecond(k);
    if (/^[0-9]$/.test(k)) return this.typeChar(k);
    const multi = this.variants(k);
    if (multi) {
      this.leaveHist();
      const v = multi[0];
      if (k === 'fact') this.startEntry();
      if (v.c) e.type(v.c);
      else if (v.d2 === 'logb') { e.insert2D('logb'); }
      else if (v.d2) e.insert2D(v.d2);
      this.multi = { key: k, idx: 0 };
      return;
    }
    switch (k) {
      case 'dot': return this.typeChar('.');
      case 'neg': return this.typeChar('~');
      case 'ee': return this.typeChar('E');
      case 'add': this.startEntry(); return this.typeChar('+');
      case 'sub': this.startEntry(); return this.typeChar('-');
      case 'mul': this.startEntry(); return this.typeChar('∗');
      case 'div': this.startEntry(); return this.typeChar('/');
      case 'sq': this.startEntry(); return this.typeChar(this.classic ? SQ_FLAT : '²');
      case 'pow': this.startEntry(); this.leaveHist(); if (this.classic) e.type('^'); else e.power(); return;
      case 'frac':
        // klassisch: dicker Bruchstrich in der Zeile (HB S. 14, Bild 04-013)
        if (this.classic) { this.startEntry(); return this.typeChar('⁄'); }
        this.leaveHist(); e.insert2D('frac', { grab: true }); return;
      case 'lpar': return this.typeChar('(');
      case 'rpar': return this.typeChar(')');
      case 'sto': this.startEntry(); return this.typeChar('→');
      // nach einer Mehrfachtaste (x, π …) schließt der erste Pfeil nur deren Auswahl ab, auch in den Apps (HB-Bild 59-282, Philipp 30.12.)
      case 'left': if (wasMulti) return; e.left(); return;
      case 'right': if (wasMulti) return; e.right(); return;
      case 'up':
        if (e.vertical(-1)) return;
        if (this.history.length) { this.histHide = 0; this.histSel = this.selectables().length - 1; }
        return;
      case 'down': e.vertical(1); return;
      case 'del': e.del(); return;
      case 'clear':
        // In einem MathPrint-Feld: volles Feld leeren; leeres Feld → das äußerste Element auf der Hauptzeile
        // entfernen (1²³⁴⁵: clear → 1²³⁴□, clear → 1), Philipp 11.12.
        if (e.depth > 0) {
          if (e.curLine.length) { e.curLine.splice(0); e.cur.pos = 0; return; }
          const ni = e.cur.path[0][0];
          e.line.splice(ni, 1);
          e.cur = { path: [], pos: ni };
          return;
        }
        // clear auf leerer Zeile räumt nur den Bildschirm: der Verlauf bleibt erhalten und ist mit ▲ wieder erreichbar
        // (IMG_6213, Philipp 25.12.; Handbuch-Bilder 56-264, 58-274: ▲ leuchtet bei leerem Bildschirm)
        if (!e.isEmpty()) e.clear(); else this.histHide = this.history.length;
        return;
      case 'enter': return this.enter();
      case 'mode': this.screen = 'mode'; this.modeCur = { r: 0, c: 0 }; return;
      case 'math': return this.openMenu('math');
      case 'data': return this.openData();
      case 'table': return this.openMenu('ftable');
      case 'toggle': return this.toggleLast();
      case 'on': return;
      default: return; // weitere Tasten folgen in späteren Phasen
    }
  }

  /** Apps, die nur im Modus DEC verfügbar sind (HB S. 74–75): Tasten ohne und mit 2nd */
  private needsDec(k: Key, second: boolean): boolean {
    if (this.mode.base === 'dec' || this.screen !== 'home') return false;
    const keys: Key[] = second ? ['table', '8', 'data', 'sin', 'cos', 'tan', 'math', 'ee'] : ['table', 'data'];
    if (!keys.includes(k)) return false;
    this.leaveHist();
    this.ret = 'home';
    this.error = { code: 'CHANGE_MODE' };
    this.screen = 'error';
    return true;
  }
  private homeSecond(k: Key) {
    const e = this.ed;
    switch (k) {
      case 'mode': this.ed.clear(); this.histSel = null; return; // quit
      case 'del': e.insert = !e.insert; return; // insert
      case 'data': return this.openMenu('statreg');
      case 'math': return this.openMenu('matrix');
      case 'ee': return this.openMenu('vector');
      case 'sin': return this.openNsolv();
      case 'cos': return this.openPoly();
      case 'tan': return this.openSys();
      case 'table': return this.openExpr();
      case 'left': e.home(); return;
      case 'right': e.end(); return;
      case 'up': if (this.history.length) { this.histHide = 0; this.histSel = this.selectables().length - 1; } return;
      case 'sq': if (this.classic) return this.typeChar('√('); this.leaveHist(); e.insert2D('sqrt'); return;
      case 'pow': if (this.classic) { this.startEntry(); return this.typeChar('ˣ√'); } this.leaveHist(); e.insert2D('root', { grab: true }); return;
      case 'frac': {
        // Kehrwert-Vorlage 1/□, auf leerer Zeile mit ans im Nenner (IMG_5022)
        this.leaveHist();
        if (this.classic) { this.startEntry(); e.type(INV_FLAT); return; } // IMG_5184
        const useAns = e.isEmpty();
        e.insert2D('frac', { fill: [[ch('1')], useAns ? [ch('ans')] : []], focus: useAns ? -1 : 1 });
        return;
      }
      case '7': if (this.classic) return this.typeChar('␣'); this.leaveHist(); e.insert2D('mixed', { grab: true }); return;
      case 'lnlog': if (this.classic) return this.typeChar('nDeriv('); this.leaveHist(); e.insert2D('nderiv'); return;
      case 'exp': if (this.classic) return this.typeChar('fnInt('); this.leaveHist(); e.insert2D('fnint'); return;
      case 'div': this.startEntry(); return this.typeChar('%');
      case 'dot': return this.typeChar(',');
      case 'neg': return this.typeChar('ans');
      case 'toggle': this.startEntry(); return this.typeChar('▶f↔d');
      case '0': return this.openMenu('reset');
      case '1': case '2': case '3': case '4': case '5': case '6':
        return this.typeChar(String.fromCharCode(0xff21 + Number(k) - 1)); // Hex-Ziffern Ａ–Ｆ als eigene Zeichen (E ist das kleine ᴇ der Taste EE)
      case 'xvar': return this.openMenu('clearvar');
      case 'sto': return this.openMenu('recall');
      case 'fact': return this.openMenu('random');
      case '8': return this.openMenu('convert');
      case '9': return this.openMenu('basen');
      case 'pi': return this.openMenu('complex');
      case 'lpar': return this.openMenu('constants');
      case 'mul': return this.openSetop();
      case 'rpar': return this.applyOp();
      default: return;
    }
  }

  private pasteSel() {
    const [i, part] = this.selectables()[this.histSel!];
    const h = this.history[i];
    this.histSel = null;
    const nodes = part === 0 ? clone(h.input) : this.toLine(this.displayText(h));
    for (const n of nodes) {
      const l = this.ed.curLine;
      l.splice(this.ed.cur.pos, 0, n);
      this.ed.cur.pos++;
    }
  }

  displayText(h: Entry): string {
    if (h.approx) return formatReal(isExact(h.value) ? R.dec(toDec(h.value)) : h.value, this.numMode());
    return h.text;
  }

  private toggleLast() {
    // In einer angefangenen Eingabe setzt die Taste das Zeichen ◂▸ an die Cursorstelle (HB-Bild 31-145)
    if (!this.ed.isEmpty()) { this.ed.type('↔'); return; }
    if (!this.history.length) return;
    // Steht die leere Eingabezeile mit Cursor da (z. B. nach clear), setzt die Taste nur das Zeichen ◂▸ in die Zeile;
    // enter allein danach gibt den Fehler Syntax (IMG_6224, IMG_6236). Direkt nach einem Ergebnis wandelt sie sofort um (IMG_5109–5112).
    if (!this.idle) { this.ed.type('↔'); return; }
    this.toggleNow();
  }
  private toggleNow() {
    const h = this.history[this.history.length - 1];
    if (h.value.t === 'cx' || /^-?\d+$/.test(h.text)) return;
    if (!isExact(h.value)) {
      // Dezimalergebnis (z. B. 1÷8 = 0.125): neue Zeile 0.125↔ = 1/8 (IMG_6392). Ohne passenden Bruch (Nenner über 1000) kommt ebenfalls eine neue Zeile, rechts dieselbe Zahl (Philipp am Gerät, 30.12.)
      const input = [...this.toLine(fullDec(h.value)), ch('↔')];
      try {
        const r = run(parse(toTokens(input)), this.env, this.numMode());
        this.history.push({ input, value: r.value, text: r.text, toggled: true });
        if (this.history.length > 30) this.history.shift();
      } catch (err) { if (!(err instanceof CalcError)) throw err; }
      return;
    }
    // Jeder Druck legt eine neue Zeile an: Eingabe = bisher angezeigtes Ergebnis + ↔, Ergebnis = andere Darstellung.
    // Die dezimale Eingabe steht in voller Länge (13 Stellen): 2.828427124746↔ (IMG_5109–5112, HB-Bild 07-028).
    const shown = h.approx ? fullDec(h.value) : h.text;
    this.history.push({ input: [...this.toLine(shown), ch('↔')], value: h.value, text: h.text, approx: !h.approx, toggled: true });
    if (this.history.length > 30) this.history.shift();
  }

  private enter() {
    const e = this.ed;
    if (e.isEmpty()) {
      // leere Zeile: letzten Eintrag erneut auswerten [offen]
      if (!this.history.length) return;
      e.load(this.history[this.history.length - 1].input);
    }
    // leere Toleranz der MATH-Vorlagen: im Protokoll steht der Standardwert ε=1ᴇ⁻5 (HB-Bild 30-143)
    const fillTol = (l: Line) => l.forEach(n => {
      if (!is2D(n)) return;
      if ((n.t === 'nderivT' || n.t === 'fnintT') && !n.k[n.k.length - 1].length) n.k[n.k.length - 1] = ['1', 'E', '~', '5'].map(ch);
      n.k.forEach(fillTol);
    });
    fillTol(e.line);
    try {
      this.env.base = this.mode.base;
      this.env.cmode = this.mode.complex;
      const r = run(parse(toTokens(e.line)), this.env, this.numMode());
      if (r.mat || r.vec) {
        // Matrix als Ergebnis: steht in [Ans] und erscheint im Matrix-Bildschirm (HB-Bild 56-263, IMG_5274);
        // im Protokoll steht die Rechnung mit dem Ergebnis „[Ans]“ (IMG_6151)
        this.history.push({ input: autoParens(clone(e.line)), value: R.int(0), text: '[Ans]' });
        if (this.history.length > 30) this.history.shift();
        e.clear();
        this.idle = true;
        return this.openMatrix('Ans', true, !!r.vec);
      }
      this.history.push({ input: autoParens(clone(e.line)), value: r.value, text: r.text });
      if (this.history.length > 30) this.history.shift();
      e.clear();
      this.idle = true;
    } catch (err) {
      if (err instanceof CalcError) { this.error = { code: err.code }; this.screen = 'error'; return; }
      throw err;
    }
  }

  private errorKey(k: Key, second: boolean) {
    if (second && k === 'mode') {
      // quit führt immer zum Hauptbildschirm (HB S. 74): eine App, zu der clear zurückkehren würde, wird dabei verlassen
      this.screen = this.ret; this.error = null;
      if (this.ret === 'home') this.ed.clear(); else { this.press('2nd'); this.press('mode'); }
      return;
    }
    if (k === 'clear' || k === 'left' || k === 'right' || k === 'del') { this.screen = this.ret; this.error = null; return; }
  }

  // ---------- Mode-Menü ----------
  private modeVal(r: number): number {
    const m = this.mode;
    switch (r) {
      case 0: return ['deg', 'rad', 'grad'].indexOf(m.angle);
      case 1: return ['normal', 'sci', 'eng'].indexOf(m.notation);
      case 2: return m.fix === null ? 0 : m.fix + 1;
      case 3: return ['real', 'rect', 'polar'].indexOf(m.complex);
      case 4: return ['dec', 'hex', 'bin', 'oct'].indexOf(m.base);
      default: return ['mathprint', 'classic'].indexOf(m.print);
    }
  }
  modeValues() { return MODE_ROWS.map((_, r) => this.modeVal(r)); }
  private modeKey(k: Key, second: boolean) {
    const c = this.modeCur;
    if (k === 'clear' || (second && k === 'mode') || k === 'mode') { this.screen = 'home'; return; }
    if (k === 'up') { c.r = Math.max(0, c.r - 1); c.c = Math.min(c.c, MODE_ROWS[c.r].length - 1); return; }
    if (k === 'down') { c.r = Math.min(MODE_ROWS.length - 1, c.r + 1); c.c = Math.min(c.c, MODE_ROWS[c.r].length - 1); return; }
    if (k === 'left') { c.c = Math.max(0, c.c - 1); return; }
    if (k === 'right') { c.c = Math.min(MODE_ROWS[c.r].length - 1, c.c + 1); return; }
    if (k === 'enter') {
      const m = this.mode;
      switch (c.r) {
        case 0: m.angle = (['deg', 'rad', 'grad'] as const)[c.c]; this.env.angle = m.angle; break;
        case 1: m.notation = (['normal', 'sci', 'eng'] as const)[c.c]; break;
        case 2: m.fix = c.c === 0 ? null : c.c - 1; break;
        case 3: m.complex = (['real', 'rect', 'polar'] as const)[c.c]; break;
        case 4: m.base = (['dec', 'hex', 'bin', 'oct'] as const)[c.c]; break;
        case 5: {
          // Wechsel zwischen MATHPRINT und CLASSIC leert den Hauptbildschirm (IMG_5185)
          const p = (['mathprint', 'classic'] as const)[c.c];
          if (p !== m.print) { this.history = []; this.histHide = 0; this.histSel = null; this.ed.clear(); }
          m.print = p; break;
        }
      }
    }
  }

  // ---------- Menüs ----------
  private openMenu(id: string) {
    const d = MENUS[id];
    let items = d.items;
    // recall: x=Wert … d=Wert in der eingestellten Notation (HB-Bilder S. 12, IMG 016-045/053)
    if (id === 'recall') items = ['xyztabcd'.split('').map(v => `${v}=${formatReal(this.env.vars[v], this.numMode())}`)];
    // NAMES und EDIT zeigen hinter definierten Matrizen die Größe: „[A] 2×2“, „[Ans] 2×2“ (IMG_5272, IMG_6147, IMG_6152)
    // \ue022 = Malkreuz der Größenangabe, vom Foto IMG_5272 abgelesen; Vektoren nach HB S. 57 als „dim=n“ [offen: am Gerät prüfen]
    const dim = (n: string) => { const m = this.mats[n], v = this.vecs[n]; return v ? `${n} dim=${v.length}` : m ? `${n} ${m.length}\ue022${m[0].length}` : n; };
    if (id === 'matrix') items = [[dim('[A]'), dim('[B]'), dim('[C]'), dim('[Ans]'), '[I2]', '[I3]'], d.items[1], [dim('[A]'), dim('[B]'), dim('[C]')]];
    if (id === 'vector') items = [[dim('[u]'), dim('[v]'), dim('[w]'), dim('[Ans]')], d.items[1], [dim('[u]'), dim('[v]'), dim('[w]')]];
    this.menu = { id, tabs: d.tabs, items, tab: 0, sel: 0, top: 0, tabX: d.tabX };
    this.screen = 'menu';
  }
  private menuKey(k: Key, second: boolean) {
    const m = this.menu!;
    const items = m.items[m.tab];
    if (k === 'clear' || (second && k === 'mode')) { this.screen = this.ret; this.menu = null; return; }
    // Aus der Ergebnisliste der Statistik führt data in den Listen-Bildschirm, Markierung auf L1(1) (HB S. 39, Bild 39-171)
    if (m.id === 'statvars' && k === 'data' && !second) {
      this.menu = null;
      if (this.ret === 'data') { this.dataCur = { c: 0, r: 0 }; this.dataTop = 0; this.screen = 'data'; return; }
      this.screen = this.ret;
      return this.openData();
    }
    if (k === 'left' || k === 'right') {
      if (m.tabs.length > 1) { m.tab = (m.tab + (k === 'right' ? 1 : m.tabs.length - 1)) % m.tabs.length; m.sel = 0; m.top = 0; }
      return;
    }
    if (k === 'up') { m.sel = (m.sel + items.length - 1) % items.length; }
    else if (k === 'down') { m.sel = (m.sel + 1) % items.length; }
    else if (/^[1-9]$/.test(k) && Number(k) <= items.length) { m.sel = Number(k) - 1; return this.choose(); }
    else if (k === 'enter') return this.choose();
    if (m.sel < m.top) m.top = m.sel;
    if (m.sel > m.top + 2) m.top = m.sel - 2;
  }
  private choose() {
    const m = this.menu!;
    const item = m.items[m.tab][m.sel];
    this.screen = this.ret;
    this.menu = null;
    const e = this.ed;
    switch (m.id) {
      case 'data':
        // CLR: Listen leeren. FORMULA und OPS folgen in Schritt 6b.
        if (m.tab === 1) {
          // FORMULA: Formel der markierten Liste bearbeiten oder Formeln löschen (die Werte bleiben stehen)
          if (m.sel === 0) return this.startFormula();
          for (const i of m.sel === 4 ? [0, 1, 2] : [m.sel - 1]) this.formulas[i] = null;
          return;
        }
        if (m.tab === 0) {
          for (const i of m.sel === 3 ? [0, 1, 2] : [m.sel]) this.lists[i] = [];
          this.recalc();
          this.dataCur.r = Math.min(this.dataCur.r, this.lists[this.dataCur.c].length);
          this.dataScroll();
        }
        // OPS: Assistenten. Sequence folgt mit den Formeln.
        if (m.tab === 2) this.openWiz(m.sel === 3 ? 'sum' : m.sel === 2 ? 'seq' : m.sel === 0 ? 'sortUp' : 'sortDown');
        return;
      case 'names': e.type(item); return;
      case 'statreg':
        // StatVars zeigt die letzte Ergebnisliste; die Regressionen und Verteilungen folgen (6c Teil 2, 6d)
        if (m.tab === 0 && m.sel === 0) {
          if (this.stat) return this.openStatVars();
          // noch nichts berechnet: Hinweis des Geräts (IMG_5209)
          this.msg = ['Calculate', '1-Var,2-Var Stat', 'or a regression.']; this.msgMid = true; this.screen = 'msg'; return;
        }
        if (m.tab === 0 && m.sel === 1) return this.openWiz('var1');
        if (m.tab === 0 && m.sel === 2) return this.openWiz('var2');
        if (m.tab === 0 && m.sel >= 3) { this.regKind = REGS[m.sel - 3].kind; return this.openWiz('reg'); }
        // Verteilungen: bisher Binomialpdf und Binomialcdf mit LIST und ALL (HB S. 42–43); die übrigen folgen nach Fotos
        if (m.tab === 1) return this.openDist(item);
        return;
      case 'vector':
        if (m.tab === 0) { e.type(MENUS.vector.items[0][m.sel]); return; }
        if (m.tab === 1) { e.type(['DotP(', 'CrossP(', 'norm('][m.sel]); return; }
        return this.openVdim(['u', 'v', 'w'][m.sel]);
      case 'matrix':
        if (m.tab === 0) { e.type(MENUS.matrix.items[0][m.sel]); return; }
        if (m.tab === 1) { e.type(['det(', 'ᵀ', INV_MAT, 'ref(', 'rref('][m.sel]); return; } // ⁻¹ steht ohne Zeilenerhöhung (HB-Bild 56-264)
        return this.openMdim(['A', 'B', 'C'][m.sel]);
      case 'ftable':
        if (m.sel === 0) return this.openFunc(0);
        e.type(item); return; // f( oder g( in die Rechenzeile (HB-Bild 53-251)
      case 'statvars': e.type(this.stat!.items[m.sel][0]); return; // Variablenzeichen in die Rechenzeile (HB-Bild 37-157)
      case 'reset':
        if (item === 'Yes') this.reset();
        return;
      case 'random': e.type(item); return;
      case 'complex':
        switch (m.sel) {
          case 0: e.type('∠'); return;
          case 1: e.type('angle('); return;
          case 2: e.insert2D('abs'); return;
          case 3: case 4: this.startEntry(); e.type(item); return;
          case 5: e.type('conj('); return;
          case 6: e.type('real('); return;
          case 7: e.type('imag('); return;
        }
        return;
      case 'basen':
        if (m.tab === 0) { this.startEntry(); e.type(item); }
        else if (m.tab === 1) e.type('#' + item);
        else if (item.endsWith('(')) e.type(item);
        else { this.startEntry(); e.type(` ${item} `); }
        return;
      case 'constants': e.type(constNode(CONSTS[m.sel])); return;
      case 'convert': this.grid = { g: m.sel, items: gridItems(m.sel), sel: 0 }; this.screen = 'grid'; return;
      case 'recall': {
        // Der Wert (nicht der Name) wird eingefügt, in voller Länge unabhängig von SCI/ENG (HB-Bild 017-054: 150∗196000)
        const v = this.env.vars['xyztabcd'[m.sel]];
        for (const n of this.toLine(formatReal(v, FLOAT))) { e.curLine.splice(e.cur.pos, 0, n); e.cur.pos++; }
        return;
      }
      case 'clearvar':
        if (item === 'Yes') for (const v of Object.keys(this.env.vars)) this.env.vars[v] = R.int(0);
        return;
      case 'math': {
        const tab = m.tabs[m.tab];
        if (tab === 'MATH' && !this.classic) {
          if (item === 'sum(') { e.insert2D('sum'); return; }
          if (item === 'prod(') { e.insert2D('prod'); return; }
          if (item === 'nDeriv(') { e.insert2D('nderivT'); return; }
          if (item === 'fnInt(') { e.insert2D('fnintT'); return; }
          if (item.startsWith('▶')) this.startEntry();
        }
        // abs( erscheint im Modus MathPrint als Betragsstriche (HB-Bild 21-094)
        if (tab === 'NUM' && !this.classic && item === 'abs(') { e.insert2D('abs'); return; }
        if (tab === 'DMS') {
          const map: Record<string, string> = { '°': '°', '′': '′', '″': '″', 'ʳ': 'ʳ', 'ᵍ': 'ᵍ', '▶DMS': '▶DMS' };
          if (item === '▶DMS') this.startEntry();
          e.type(map[item]); return;
        }
        e.type(item);
        return;
      }
    }
  }

  // ---------- Gespeicherte Operation (HB S. 46–47) ----------
  private openSetop() {
    this.edHome = this.ed;
    this.ed = new Editor();
    if (this.op) this.ed.load(this.op);
    this.histSel = null;
    this.screen = 'setop';
  }
  private closeSetop() { this.ed = this.edHome!; this.edHome = null; this.screen = 'home'; }
  private setopKey(k: Key, second: boolean, wasMulti: Calc['multi']) {
    if (second && k === 'mode') return this.closeSetop();
    if (k === 'up' || k === 'down') return;
    if (!second && k === 'clear') { this.ed.clear(); this.op = null; return; }
    if (!second && k === 'enter') {
      if (this.ed.isEmpty()) return;
      this.op = clone(this.ed.line);
      this.closeSetop();
      this.msg = ['Operation set!', '[2nd][op] pastes', 'to Home Screen.'];
      this.screen = 'msg';
      return;
    }
    // Menüs und andere Bildschirme sind von hier aus nicht erreichbar; getippt wird wie auf dem Hauptbildschirm
    if (second && ['xvar', 'sto', 'fact', '8', 'lpar', 'mul', 'rpar', '0'].includes(k)) return;
    if (!second && ['mode', 'math'].includes(k)) return;
    this.homeKey(k, second, wasMulti);
  }
  /** 2nd op: hängt die Operation an die Eingabe (oder an das letzte Ergebnis) und rechnet sofort */
  private applyOp() {
    // ohne gespeicherte Operation: Fehlerbildschirm mit Titel Error (IMG_5169)
    if (!this.op) { this.error = { code: 'OP_UNDEFINED' }; this.screen = 'error'; return; }
    const e = this.ed, last = this.history[this.history.length - 1];
    let n = 1;
    if (e.isEmpty()) {
      // ohne Eingabe: letztes Ergebnis als Zahl; folgt es direkt auf ein op-Ergebnis, zählt n weiter
      if (last?.n) n = last.n + 1;
      e.load(this.toLine(last ? (isExact(last.value) ? last.text : fullDec(last.value)) : '0'));
      e.cur = { path: [], pos: e.line.length };
    }
    for (const node of clone(this.op)) { e.line.push(node); }
    e.cur = { path: [], pos: e.line.length };
    this.enter();
    if (this.screen === 'home' && this.ed.isEmpty()) this.history[this.history.length - 1].n = n;
  }

  private gridKey(k: Key, second: boolean) {
    const g = this.grid!, n = g.items.length;
    if (second && k === 'mode') { this.screen = 'home'; this.grid = null; return; }
    if (k === 'clear') { const sel = g.g; this.grid = null; this.openMenu('convert'); this.menu!.sel = sel; this.menu!.top = Math.max(0, Math.min(sel, 2)); return; }
    if (k === 'left' || k === 'right') { g.sel ^= 1; return; }
    if (k === 'down' && g.sel + 2 < n) { g.sel += 2; return; }
    if (k === 'up' && g.sel >= 2) { g.sel -= 2; return; }
    if (k === 'enter') {
      // Umrechnung steht am Ende des Ausdrucks, mit Leerzeichen davor (HB-Bild 71-342)
      this.screen = 'home'; this.grid = null;
      this.startEntry();
      this.ed.type(' ' + g.items[g.sel]);
    }
  }

  // ---------- Dateneditor ----------
  private openData() {
    this.edHome = this.ed;
    this.ed = new Editor();
    this.ret = 'data';
    this.dataCur = { c: 0, r: 0 };
    this.dataTop = 0;
    this.screen = 'data';
  }
  private closeData() { this.ed = this.edHome!; this.edHome = null; this.ret = 'home'; this.screen = 'home'; }
  private dataScroll() {
    const r = this.dataCur.r;
    if (r < this.dataTop) this.dataTop = r;
    if (r > this.dataTop + 3) this.dataTop = r - 3;
  }
  /** Bearbeitungszeile auswerten und in die markierte Zelle schreiben; false bei Fehler */
  private dataCommit(): boolean {
    const e = this.ed, L = this.lists[this.dataCur.c];
    try {
      this.env.base = this.mode.base;
      this.env.cmode = this.mode.complex;
      const v = run(parse(toTokens(e.line)), this.env, this.numMode()).value;
      if (v.t === 'cx') throw new CalcError('DATA_TYPE'); // komplexe Zahlen sind in Listen nicht zulässig (HB S. 72)
      // Formel-Liste: »Wert → Variable« lässt sie unverändert (HB-Bild 51-241); ein getippter Wert ersetzt die Zelle,
      // und die Formel ist danach weg, der Zellname ist nicht mehr invertiert (IMG_6405)
      const stores = e.line.some(n => !is2D(n) && n.s === '→');
      if (!this.formulas[this.dataCur.c] || !stores) { this.formulas[this.dataCur.c] = null; if (this.dataCur.r < L.length) L[this.dataCur.r] = v; else L.push(v); }
      e.clear();
      this.recalc();
      return true;
    } catch (err) {
      if (err instanceof CalcError) { this.error = { code: err.code }; this.screen = 'error'; return false; }
      throw err;
    }
  }
  private dataMove(dc: number, dr: number) {
    const cur = this.dataCur;
    cur.c = (cur.c + dc + 3) % 3;
    cur.r = Math.max(0, Math.min(cur.r + dr, this.lists[cur.c].length, 49));
    this.dataScroll();
  }
  /** unterste Zeile (Listen, Matrix, Vektor) zeigt den Bruch der markierten Zelle als Dezimalzahl */
  dataDec = false;
  private dataKey(k: Key, second: boolean, wasMulti: { key: Key; idx: number } | null) {
    const editing = !this.ed.isEmpty(), cur = this.dataCur, L = this.lists[cur.c], wasDec = this.dataDec;
    this.dataDec = false; // jede andere Taste führt zum Bruch zurück, auch enter (Philipp am Gerät, 30.12.)
    if (this.dataFormula) {
      // Formel bearbeiten: data fügt einen Listennamen ein, enter übernimmt die Formel (HB-Bilder 49-225 … 49-228)
      if (second && k === 'mode') { this.dataFormula = false; this.ed.clear(); return this.closeData(); }
      if (!second && k === 'data') return this.openMenu('names');
      if (!second && k === 'enter') return this.commitFormula();
      if (!second && k === 'clear') { this.ed.clear(); return; }
      if (!second && ['mode', 'table', 'toggle', 'on', 'up', 'down'].includes(k)) return;
      if (second && ['0', 'mul', 'rpar', 'xvar', 'sto', 'up', 'down'].includes(k)) return;
      return this.homeKey(k, second, wasMulti);
    }
    if (second) {
      if (k === 'mode') { this.ed.clear(); return this.closeData(); }
      if (!editing && k === 'up') { cur.r = 0; return this.dataScroll(); }
      if (!editing && k === 'down') { cur.r = Math.min(L.length, 49); return this.dataScroll(); }
      // Menüs und Bildschirme, die den Editor verlassen würden, sind hier gesperrt
      // 2nd recall ist erlaubt und fügt den Variablenwert in die Bearbeitungszeile ein (HB-Bild 51-242)
      if (['0', 'mul', 'rpar', 'xvar', 'up', 'down'].includes(k)) return;
      return this.homeKey(k, true, wasMulti);
    }
    if (k === 'data') return this.openMenu('data');
    if (k === 'toggle' && !editing) {
      // ◀▶≈ auf einer markierten Zelle zeigt den Bruch unten als Dezimalzahl; die Liste selbst behält den Bruch (IMG_6404)
      const v = L[cur.r];
      if (v && isExact(v)) this.dataDec = !wasDec;
      return;
    }
    if (['mode', 'table', 'toggle', 'on'].includes(k)) return;
    // sto auf einer markierten Zelle öffnet die Formel der Liste; in der Bearbeitungszeile speichert es in eine Variable (HB S. 48)
    if (k === 'sto' && !editing) return this.startFormula();
    if (editing) {
      if (k === 'enter' || k === 'down') { if (this.dataCommit()) this.dataMove(0, 1); return; }
      if (k === 'up') { if (this.dataCommit()) this.dataMove(0, -1); return; }
      if (k === 'clear') { this.ed.clear(); return; }
      return this.homeKey(k, false, wasMulti);
    }
    switch (k) {
      case 'up': return this.dataMove(0, -1);
      case 'down': return this.dataMove(0, 1);
      case 'enter':
        // enter auf einer Zelle mit Wert holt den Wert in die Bearbeitungszeile (HB S. 50: ▲ ▶ enter … sto z)
        if (cur.r < L.length) { this.ed.load(classicLine(this.cellFull(L[cur.r]))); this.ed.home(); } // Cursor am Anfang: 2, enter, 9 ergibt 9 (IMG_6405)
        return;
      case 'left': return this.dataMove(-1, 0);
      case 'right': return this.dataMove(1, 0);
      case 'del': if (cur.r < L.length && !this.formulas[cur.c]) { L.splice(cur.r, 1); this.recalc(); } return; // Zelle löschen, die folgenden rücken auf (IMG_5192)
      case 'clear': return;
      default:
        return this.homeKey(k, false, wasMulti); // Eingabe beginnt in der Bearbeitungszeile
    }
  }
  // ---------- Assistenten des Dateneditors (HB S. 49–50, IMG_5195/5196) ----------
  /** Eingabefelder des Folgen-Assistenten und der Editor der Bearbeitungszeile, solange ein Feld bearbeitet wird */
  private seqEds: Editor[] = [];
  /** Feld zeigt noch seinen alten Wert; die erste getippte Taste ersetzt ihn (HB S. 49: 1 enter 4 enter 1 enter) */
  private seqFresh = false;
  private seqTarget = 0;
  private wizEd: Editor | null = null;
  /** letzte Statistik: Titel und Ergebnisse in der Reihenfolge der Ergebnisliste */
  /** Hinweis ohne Kopfzeile, alle Zeilen in der Bildmitte (IMG_5209) */
  msgMid = false;
  stat: { title: string; items: [string, Real | null | 'Error'][]; head?: number } | null = null;
  private wizBack: Screen = 'data';
  /** Ergebnisliste; direkt nach einer Regression nur deren Werte (IMG_5221: a, b, r², r) */
  private openStatVars(only?: number) {
    const st = this.stat!, max = ['§a', '§b', '§c', '§d', 'r²', 'r', 'R²'];
    const items = (only ? st.items.slice(0, only) : st.items).map(([k, v]) => {
      if (v === null) return k;
      if (v === 'Error') return `${k}=Error`;
      // Der Wert füllt die 16 Zeichen der Zeile: gerundet auf so viele Zeichen, wie hinter »n:Name=« Platz haben
      // (Gerät IMG_5211/5212: x̄=2.3333333333, Sx=1.527525232; HB-Bilder 39-170, 41-190, 42-191)
      const name = k.replace('§', ''), plain = this.mode.notation === 'normal' && this.mode.fix === null;
      return `${name}=${plain ? coefText(v, 13 - [...name].length).replace('-', '⁻') : max.includes(k) ? coefText(v) : formatReal(v, this.numMode())}`;
    });
    this.menu = { id: 'statvars', tabs: [st.title], items: [items], tab: 0, sel: 0, top: 0 };
    this.screen = 'menu';
  }
  private regKind: RegKind = 'lin';
  private openWiz(id: 'sum' | 'sortUp' | 'sortDown' | 'seq' | 'var1' | 'var2' | 'reg') {
    this.wizBack = this.ret;
    if (id === 'reg') {
      // Regression: ohne Titel, vier Auswahlzeilen, unten links die Modellgleichung (HB-Bilder 41-184, 41-189; IMG_5220)
      const L = (label: string, lx: number, sel: number): WizRow => ({ label, lx, opts: ['L1', 'L2', 'L3'], xs: [73, 97, 121], sel });
      this.wiz = {
        id, title: '', button: 'CALC', focus: 0, cur: 0, foot: REGS.find(r => r.kind === this.regKind)!.foot,
        rows: [L('xDATA:', 10, 0), L('yDATA:', 12, 1), { label: 'FREQ:', lx: 20, opts: ['ONE', 'L1', 'L2', 'L3'], xs: [64, 97, 121, 145], sel: 0 },
          { label: 'RegEQ→:', lx: 2, opts: ['NO', 'f(x)', 'g(x)'], xs: [72, 97, 134], sel: 0 }],
      };
      this.screen = 'wiz';
      return;
    }
    if (id === 'var2') {
      // HB-Bild 37-162
      const L = (label: string, lx: number, sel: number): WizRow => ({ label, lx, opts: ['L1', 'L2', 'L3'], xs: [73, 97, 121], sel });
      this.wiz = {
        id, title: '2-VAR STATS', button: 'CALC', focus: 0, cur: 0,
        rows: [L('xDATA:', 10, 0), L('yDATA:', 12, 1), { label: 'FREQ:', lx: 20, opts: ['ONE', 'L1', 'L2', 'L3'], xs: [64, 97, 121, 145], sel: 0 }],
      };
      this.screen = 'wiz';
      return;
    }
    if (id === 'var1') {
      // HB-Bild 37-155: Optionen der Datenzeile ab 73, der Häufigkeitszeile ab 64 (ONE) und 97
      this.wiz = {
        id, title: '1-VAR STATS', button: 'CALC', focus: 0, cur: 0,
        rows: [{ label: 'DATA:', lx: 20, opts: ['L1', 'L2', 'L3'], xs: [73, 97, 121], sel: 0 }, { label: 'FREQ:', lx: 20, opts: ['ONE', 'L1', 'L2', 'L3'], xs: [64, 97, 121, 145], sel: 0 }],
      };
      this.screen = 'wiz';
      return;
    }
    // Optionen beginnen 13 Pixel hinter dem Doppelpunkt, Raster 24 (HB-Bilder 50-232: ab 78; 49-229: ab 83)
    const lists = (label: string, lx: number, sel: number, x0 = 78): WizRow => ({ label, lx, opts: ['L1', 'L2', 'L3'], xs: [x0, x0 + 24, x0 + 48], sel });
    const src = 0; // Vorbelegung immer L1, Ziel L2 – auch wenn L2 markiert ist (IMG_5195, IMG_5198)
    if (id === 'seq') {
      // Vorbelegung der Felder: Start 0, Ende 1, Schrittweite 1 (IMG_5199)
      this.seqEds = ['', '0', '1', '1'].map(t => { const e = new Editor(); if (t) e.type(t); return e; }); this.wiz = { id: 'seq1', title: 'SEQUENCE FILL', rows: [lists('FILL LIST:', 1, src, 83)], foot: '1≤dim(list)≤50', more: true, button: '', focus: 0, cur: src }; }
    else if (id === 'sum') this.wiz = { id, title: 'SUM LIST', rows: [lists('SUM LIST:', 1, src)], button: 'CALC', focus: 0, cur: src };
    else this.wiz = { id, title: id === 'sortUp' ? 'SORT SMALL-LARGE' : 'SORT LARGE-SMALL', rows: [lists('SORT LIST:', 1, src, 83), lists('→ LIST:', 23, 1, 83)], button: 'SORT', focus: 0, cur: src };
    this.screen = 'wiz';
  }
  private wizKey(k: Key, second: boolean) {
    const w = this.wiz!;
    // clear schließt den Assistenten nicht (Philipp 13.12.); 2nd quit führt auch aus dem Listen-Bildschirm heraus auf den Hauptbildschirm (IMG_6396)
    if (second && k === 'mode') {
      if (w.id === 'tset') return this.tableExit();
      this.wizExit();
      if (this.screen === 'data') { this.dataFormula = false; this.ed.clear(); this.closeData(); }
      return;
    }
    if (w.id === 'seq2') return this.seqKey(k, second);
    if (w.id === 'pstore' && !second && k === 'up' && w.focus === 0) { this.wiz = null; this.ps.step = 'root'; this.ps.ri = this.ps.roots.length - 1; this.screen = 'poly'; return; }
    if (w.id === 'pstore' && second && k === 'mode') return this.psExit();
    if (w.id === 'pstore' && w.footBtn && !second) {
      // Grad 3: unter den Zeilen stehen SOLVE AGAIN und QUIT nebeneinander; gespeichert wird mit enter auf einer der beiden (wie bei den Verteilungen)
      const n = w.rows.length, row = w.rows[w.focus];
      if (w.focus < n) {
        if (k === 'left') w.cur = (w.cur + row.opts.length - 1) % row.opts.length;
        if (k === 'right') w.cur = (w.cur + 1) % row.opts.length;
        if (k === 'enter') row.sel = w.cur;
        if (k === 'enter' || k === 'down') { w.focus++; w.cur = w.focus < n ? w.rows[w.focus].sel : 0; }
        if (k === 'up') { w.focus--; w.cur = w.rows[w.focus].sel; }
        return;
      }
      if (k === 'left' || k === 'right') { w.focus = 2 * n + 1 - w.focus; return; }
      if (k === 'up') { w.focus = n - 1; w.cur = w.rows[n - 1].sel; return; }
      if (k !== 'enter') return;
      const quit = w.focus === n + 1;
      this.psSave(w);
      this.wiz = null;
      return quit ? this.psExit() : this.openPoly();
    }
    if (w.id === 'nsel' || w.id === 'nbnd') return this.nsolvWizKey(k, second);
    if (w.id === 'tset') return this.tsetKey(k, second);
    if (w.id === 'dist2') return this.distKey(k, second);
    if (second || k === 'clear') return;
    if (w.id === 'distR') return this.distResultKey(k);
    const n = w.rows.length, row = w.rows[w.focus];
    if (w.id === 'dist1') {
      // Seite 1 der Verteilung: Art der x-Eingabe wählen (HB-Bild 43-198)
      // die Auswahl wandert mit dem Cursor: nach ▶ ist nur LIST hervorgehoben (HB-Bild 43-198)
      if (k === 'left' || k === 'right') { const n = row.opts.length; w.cur = (w.cur + (k === 'right' ? 1 : n - 1)) % n; row.sel = w.cur; return; }
      if (k === 'enter' || k === 'down') { this.distMode = row.sel; return this.distPage(0, 0); }
      return;
    }
    if (w.id === 'seq1') {
      // Seite 1 der Folge: Liste wählen; enter oder ▼ führt zu den Eingabefeldern (HB-Bilder 49-229, 50-230)
      if (k === 'left' || k === 'right') { w.cur = (w.cur + (k === 'right' ? 1 : 2)) % 3; return; }
      if (k === 'enter') row.sel = w.cur;
      if (k === 'enter' || k === 'down') { this.seqTarget = row.sel; return this.seqPage(0); }
      return;
    }
    const focus = (f: number) => { w.focus = f; w.cur = f < n ? w.rows[f].sel : 0; };
    switch (k) {
      case 'up': return focus((w.focus + n) % (n + 1));
      case 'down': return focus((w.focus + 1) % (n + 1));
      case 'left': if (row) w.cur = (w.cur + row.opts.length - 1) % row.opts.length; return;
      case 'right': if (row) w.cur = (w.cur + 1) % row.opts.length; return;
      case 'enter':
        if (row) { row.sel = w.cur; return focus(w.focus + 1); } // Auswahl übernehmen, weiter zur nächsten Zeile
        return this.wizDone();
      default: return;
    }
  }
  private wizExit() {
    if (this.wizEd) { this.ed = this.wizEd; this.wizEd = null; }
    this.wiz = null;
    this.screen = this.wizBack;
  }
  /** Seite 2 der Folge zeigen, Cursor in Feld f (4 = Schaltfläche) */
  private seqPage(f: number) {
    if (!this.wizEd) this.wizEd = this.ed;
    if (f < 4) { if (this.ed !== this.seqEds[f]) this.seqFresh = !this.seqEds[f].isEmpty(); this.ed = this.seqEds[f]; }
    const labels: [string, number][] = [['EXPR IN x:', 1], ['START x:', 15], ['END x:', 30], ['STEP SIZE:', 1]];
    const show = (e: Editor) => e.line.map(n => (is2D(n) ? '?' : ({ '~': '⁻', '∗': '*' } as Record<string, string>)[n.s] ?? n.s));
    this.wiz = { id: 'seq2', title: '', rows: [], fields: labels.map(([label, lx], i) => ({ label, lx, text: show(this.seqEds[i]) })), button: 'SEQUENCE FILL', focus: f, cur: 0 };
  }
  private seqKey(k: Key, second: boolean) {
    const f = this.wiz!.focus;
    if (!second && (k === 'enter' || k === 'down')) { if (f === 4 && k === 'enter') return this.seqRun(); return this.seqPage(Math.min(f + 1, 4)); }
    if (!second && k === 'up') {
      if (f > 0) return this.seqPage(f - 1);
      // zurück zur Listenwahl
      this.ed = this.wizEd!; this.wizEd = null;
      this.wiz = { id: 'seq1', title: 'SEQUENCE FILL', rows: [{ label: 'FILL LIST:', lx: 1, opts: ['L1', 'L2', 'L3'], xs: [83, 107, 131], sel: this.seqTarget }], foot: '1≤dim(list)≤50', more: true, button: '', focus: 0, cur: this.seqTarget };
      return;
    }
    if (f === 4) return;
    if (!second && k === 'clear') { this.ed.clear(); this.seqFresh = false; return this.seqPage(f); }
    if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k) || (second && ['0', 'mul', 'rpar', 'xvar', 'sto', 'up', 'down', 'fact', '8', '9', 'pi', 'lpar'].includes(k))) return;
    if (this.seqFresh && !['left', 'right', 'del', '2nd'].includes(k)) this.ed.clear();
    this.seqFresh = false;
    this.homeKey(k, second, null);
    this.seqPage(f);
  }
  // ---------- Matrizen (HB S. 54–56, Bilder 55-256 … 56-268; IMG_5271–5275) ----------
  /** [A], [B], [C] und [Ans]; dieselbe Tabelle nutzt der Auswerter */
  get mats(): Record<string, Mat | undefined> { return (this.env.mats ??= {}); }
  /** Matrix-Bildschirm: Name ohne Klammern, markierte Zelle, nur ansehen (Ergebnis) oder bearbeiten */
  get vecs(): Record<string, Vec | undefined> { return (this.env.vecs ??= {}); }
  /** vec: der Bildschirm zeigt einen Vektor (eine Zeile, unten „u2=…“, HB-Bild 58-271) */
  mx: { name: string; r: number; c: number; view: boolean; vec?: boolean } = { name: 'A', r: 0, c: 0, view: false };
  /** Dimension eines Vektors festlegen (HB-Bild 58-270) */
  private openVdim(name: string) {
    this.wizBack = 'home';
    const v = this.vecs[`[${name}]`];
    this.mx = { name, r: 0, c: 0, view: false, vec: true };
    this.wiz = { id: 'vdim', title: `VECTOR [${name}]`, rows: [{ label: 'DIMENSION:', lx: 1, opts: ['1', '2', '3'], xs: [87, 101, 115], sel: v ? v.length - 1 : 0 }], button: 'VECTOR EDITOR', buttonDx: -1, focus: 0, cur: v ? v.length - 1 : 0 };
    this.screen = 'wiz';
  }
  private mxEdit = new Editor();
  /** Größe festlegen (HB-Bild 55-257): ROWS und COLUMNS je 1 2 3, Schaltfläche MATRIX EDITOR */
  private openMdim(name: string) {
    this.wizBack = 'home';
    const m = this.mats[`[${name}]`], R_ = (label: string, lx: number, sel: number): WizRow => ({ label, lx, opts: ['1', '2', '3'], xs: [71, 85, 99], sel });
    this.mx = { name, r: 0, c: 0, view: false };
    this.wiz = { id: 'mdim', title: `MATRIX [${name}]`, rows: [R_('ROWS:', 27, m ? m.length - 1 : 0), R_('COLUMNS:', 1, m ? m[0].length - 1 : 0)], button: 'MATRIX EDITOR', tightButton: true, focus: 0, cur: m ? m.length - 1 : 0 };
    this.screen = 'wiz';
  }
  private openMatrix(name: string, view: boolean, vec = false) {
    this.mx = { name, r: 0, c: 0, view, vec };
    if (!this.wizEd) this.wizEd = this.ed;
    this.mxEdit = new Editor();
    this.ed = this.mxEdit;
    this.wiz = null;
    this.screen = 'matrix';
  }
  /** Zellen des Bildschirms; ein Vektor ist eine Zeile (dieselbe Liste, Änderungen wirken direkt) */
  mxMat(): Mat { return this.mx.vec ? [this.vecs[`[${this.mx.name}]`]!] : this.mats[`[${this.mx.name}]`]!; }
  private mxExit() {
    if (this.wizEd) { this.ed = this.wizEd; this.wizEd = null; }
    this.ret = 'home';
    this.screen = 'home';
  }
  /** Eingabe in die markierte Zelle übernehmen; false bei Fehler */
  private mxCommit(): boolean {
    if (this.ed.isEmpty()) return true;
    try {
      this.env.base = this.mode.base;
      this.env.cmode = this.mode.complex;
      const r = run(parse(toTokens(clone(this.ed.line))), this.env, this.numMode());
      if (r.mat || r.value.t === 'cx') throw new CalcError('DATA_TYPE');
      this.mxMat()[this.mx.r][this.mx.c] = r.value;
      this.ed.clear();
      return true;
    } catch (err) {
      if (err instanceof CalcError) { this.ret = 'matrix'; this.error = { code: err.code }; this.screen = 'error'; return false; }
      throw err;
    }
  }
  private matrixKey(k: Key, second: boolean, wasMulti: { key: Key; idx: number } | null) {
    const x = this.mx, m = this.mxMat(), rows = m.length, cols = m[0].length, wasDec = this.dataDec;
    this.dataDec = false;
    // ◀▶≈ zeigt den Bruch der markierten Zelle unten als Dezimalzahl, wie im Listen-Bildschirm (Philipp am Gerät, 30.12.)
    if (k === 'toggle' && !second && this.ed.isEmpty()) { if (isExact(m[x.r][x.c])) this.dataDec = !wasDec; return; }
    if (second && k === 'mode') { this.ed.clear(); return this.mxExit(); }
    // Die Menüs matrix und vector lassen sich direkt aus dem Bildschirm öffnen (HB S. 57: [v] gleich nach [u] definieren)
    if (second && (k === 'math' || k === 'ee')) { this.ed.clear(); this.mxExit(); return this.openMenu(k === 'math' ? 'matrix' : 'vector'); }
    if (x.view) {
      // Ergebnis: nur ansehen, Pfeile bewegen die Markierung
      if (second) return;
      if (k === 'up') x.r = Math.max(0, x.r - 1);
      else if (k === 'down') x.r = Math.min(rows - 1, x.r + 1);
      else if (k === 'left') x.c = Math.max(0, x.c - 1);
      else if (k === 'right') x.c = Math.min(cols - 1, x.c + 1);
      else if (k === 'clear') this.mxExit(); // [offen: clear im Ergebnis]
      return;
    }
    if (second && !['neg', 'sq', 'pow', 'frac', 'lnlog', 'exp', 'pi', 'sin', 'cos', 'tan', '7'].includes(k)) return;
    const typing = !this.ed.isEmpty();
    if (!second && k === 'enter') {
      if (!this.mxCommit()) return;
      // enter geht zur nächsten Zelle in Leserichtung und bleibt in der letzten stehen (IMG_6153, HB-Bild 56-259)
      const j = Math.min(rows * cols - 1, x.r * cols + x.c + 1);
      x.r = Math.floor(j / cols); x.c = j % cols;
      return;
    }
    // Pfeile bewegen die Markierung in ihre Richtung: ▼ von (1,1) nach (2,1) (IMG_6150). Das Handbuch (S. 55) nennt
    // „1 ▼ 2 ▼ 3 ▼ 4 ▼“ für 1 2 / 3 4 – das passt nicht zum Gerät, das Gerät geht vor.
    if (!second && (k === 'up' || k === 'down' || ((k === 'left' || k === 'right') && !typing))) {
      if (!this.mxCommit()) return;
      if (k === 'up') x.r = Math.max(0, x.r - 1);
      if (k === 'down') x.r = Math.min(rows - 1, x.r + 1);
      if (k === 'left') x.c = Math.max(0, x.c - 1);
      if (k === 'right') x.c = Math.min(cols - 1, x.c + 1);
      return;
    }
    if (!second && k === 'clear') { this.ed.clear(); return; }
    if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k)) return;
    this.homeKey(k, second, wasMulti);
  }

  // ---------- Numerischer Gleichungslöser: 2nd sin (HB S. 59–60, Bilder 59-281 … 60-290) ----------
  /** Gleichung als ein Knoten mit linker und rechter Seite; bleibt bis zum Reset erhalten */
  nsEq = eqnEditor();
  /** Seite: Gleichung, Variable i, Lösung */
  ns: { step: 'eq' | 'var' | 'sol' | 'again'; /** Seite SOLVE AGAIN / QUIT: 0 oder 1 */ again?: number; vars: string[]; vi: number; target: number; fresh: boolean; sol?: { value: Real; exact: boolean; showExact: boolean; diff: string } } = { step: 'eq', vars: [], vi: 0, target: 0, fresh: false };
  private nsVarEds: Editor[] = [];
  private nsBnd: Editor[] = [edOf('~1E99'), edOf('1E99')];
  private openNsolv() {
    if (!this.wizEd) this.wizEd = this.ed;
    this.ns = { step: 'eq', vars: [], vi: 0, target: 0, fresh: false };
    this.ed = this.nsEq;
    this.ed.cur = { path: [[0, 0]], pos: 0 }; // Cursor beim Öffnen in der linken Seite (clear leerte bei Philipp nur links)
    this.wiz = null;
    this.screen = 'nsolv';
  }
  private nsExit() {
    if (this.wizEd) { this.ed = this.wizEd; this.wizEd = null; }
    this.wiz = null;
    this.ret = 'home';
    this.screen = 'home';
  }
  private nsSides(): [Line, Line] { const n = this.nsEq.line[0] as { k: Line[] }; return [n.k[0], n.k[1]]; }
  private nsVarPage(i: number) {
    this.ns.step = 'var'; this.ns.vi = i;
    this.ed = this.nsVarEds[i];
    this.ed.end();
    this.ns.fresh = true; // die erste Eingabe ersetzt den angezeigten Wert (HB S. 59: 1⁄2 wird direkt getippt)
    this.wiz = null;
    this.screen = 'nsolv';
  }
  /** Wert der Variablenseite speichern; false bei Fehler */
  private nsStore(): boolean {
    try {
      this.env.base = this.mode.base;
      this.env.cmode = this.mode.complex;
      const v = run(parse(toTokens(clone(this.ed.line))), this.env, this.numMode()).value;
      if (v.t === 'cx') throw new CalcError('INPUT_REAL');
      this.env.vars[this.ns.vars[this.ns.vi]] = v;
      return true;
    } catch (err) {
      if (err instanceof CalcError) { this.nsExit(); this.error = { code: err.code }; this.screen = 'error'; return false; }
      throw err;
    }
  }
  /** Seite SELECT SOLUTION VAR (HB-Bild 60-287): die Auswahl wandert mit dem Cursor */
  private nsSelPage() {
    this.ed = this.wizEd ?? this.ed;
    const xs: number[] = []; let x = 83;
    for (const v of this.ns.vars) { xs.push(x); x += drawWords(null, v, 0, 0) + 3; }
    this.wizBack = 'home';
    this.wiz = { id: 'nsel', title: 'SELECT SOLUTION VAR', rows: [{ label: 'SOLVE FOR:', lx: 1, opts: this.ns.vars, xs, sel: this.ns.target }], more: true, button: '', focus: 0, cur: this.ns.target };
    this.screen = 'wiz';
  }
  /** Seite ENTER SOLUTION BOUNDS (HB-Bild 60-288) */
  private nsBndPage(f: number) {
    if (f < 2) { if (this.ed !== this.nsBnd[f]) this.seqFresh = !this.nsBnd[f].isEmpty(); this.ed = this.nsBnd[f]; }
    const show = (e: Editor) => e.line.map(n => (is2D(n) ? '?' : ({ '~': '⁻', '∗': '*' } as Record<string, string>)[n.s] ?? n.s));
    this.wiz = {
      id: 'nbnd', title: 'ENTER SOLUTION BOUNDS', info: 'SOLVE ON [LOWER,UPPER]:', fieldTop: 27, inline: true, curStart: this.seqFresh, rows: [],
      fields: [{ label: 'LOWER=', lx: 9, text: show(this.nsBnd[0]) }, { label: 'UPPER=', lx: 9, text: show(this.nsBnd[1]) }], button: 'SOLVE', focus: f, cur: 0,
    };
    this.screen = 'wiz';
  }
  private nsolvWizKey(k: Key, second: boolean) {
    const w = this.wiz!;
    if (second && k === 'mode') return this.nsExit();
    if (w.id === 'nsel') {
      if (second) return;
      const row = w.rows[0], n = row.opts.length;
      if (k === 'left' || k === 'right') { w.cur = (w.cur + (k === 'right' ? 1 : n - 1)) % n; row.sel = w.cur; this.ns.target = w.cur; return; }
      if (k === 'enter' || k === 'down') return this.nsBndPage(0);
      if (k === 'up') return this.nsVarPage(this.ns.vars.length - 1);
      return;
    }
    const f = w.focus;
    if (f === 2) {
      if (second) return;
      if (k === 'up') return this.nsBndPage(1);
      if (k === 'enter') return this.nsSolve();
      return;
    }
    if (!second && (k === 'enter' || k === 'down')) return this.nsBndPage(f + 1);
    if (!second && k === 'up') return f > 0 ? this.nsBndPage(0) : this.nsSelPage();
    if (!second && k === 'clear') { this.ed.clear(); this.seqFresh = false; return this.nsBndPage(f); }
    if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k) || (second && ['0', 'mul', 'rpar', 'xvar', 'sto', 'up', 'down', 'fact', '8', '9', 'pi', 'lpar'].includes(k))) return;
    if (this.seqFresh && !['left', 'right', 'del', '2nd'].includes(k)) this.ed.clear();
    this.seqFresh = false;
    this.homeKey(k, second, null);
    this.nsBndPage(f);
  }
  private nsolvKey(k: Key, second: boolean, wasMulti: { key: Key; idx: number } | null) {
    const ns = this.ns;
    if (second && k === 'mode') return this.nsExit();
    if (ns.step === 'sol') {
      if (second) return;
      const s = ns.sol!;
      if (k === 'toggle' && s.exact) s.showExact = !s.showExact; // ◀▶≈ schaltet zwischen Dezimalzahl und Bruch (HB-Bild 60-290)
      else if (k === 'up') this.nsBndPage(2);
      else if (k === 'down' || k === 'enter') { ns.step = 'again'; ns.again = 0; } // Seite NUMERIC SOLVER mit SOLVE AGAIN und QUIT (IMG_6159)
      return;
    }
    if (ns.step === 'again') {
      if (second) return;
      if (k === 'left' || k === 'right') ns.again = 1 - (ns.again ?? 0);
      else if (k === 'up') ns.step = 'sol';
      else if (k === 'enter') { if (ns.again === 1) this.nsExit(); else this.openNsolv(); }
      return;
    }
    if (ns.step === 'eq') {
      if (!second && (k === 'enter' || k === 'down')) {
        const [l, r] = this.nsSides();
        // leere Seite oder keine Variable (1000=10000): Fehler, clear führt zur Gleichung zurück (HB S. 74, 76)
        const bad = () => { this.ret = 'nsolv'; this.error = { code: 'INVALID_EQ' }; this.screen = 'error'; };
        if (!l.length || !r.length) return bad();
        const used: string[] = [];
        const walk = (ln: Line) => ln.forEach(n => { if (is2D(n)) n.k.forEach(walk); else if (n.s.length === 1 && 'xyztabcd'.includes(n.s) && !used.includes(n.s)) used.push(n.s); });
        walk(l); walk(r);
        if (!used.length) return bad();
        ns.vars = used; ns.target = 0;
        this.nsVarEds = used.map(v => { const e = new Editor(), val = this.env.vars[v]; e.load(this.toLine(isExact(val) ? formatReal(val, this.numMode()) : fullDec(val))); return e; });
        return this.nsVarPage(0);
      }
      if (!second && k === 'up') return;
      if (!second && k === 'clear') {
        // clear leert nur die Seite, in der der Cursor steht (Philipp 25.12.: rechts stand danach noch ⁻1)
        const side = this.ed.cur.path[0]?.[1] ?? 0;
        (this.ed.line[0] as { k: Line[] }).k[side] = [];
        this.ed.cur = { path: [[0, side]], pos: 0 };
        return;
      }
      if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k) || (second && ['0', 'mul', 'rpar', 'sto', 'up', 'down', 'fact', '8', '9', 'lpar', 'sin', 'cos', 'tan'].includes(k))) return;
      // Der Cursor bleibt in der Gleichung: der Knoten lässt sich weder verlassen noch löschen
      const before = { line: clone(this.ed.line), cur: { path: this.ed.cur.path.map(p => [...p] as [number, number]), pos: this.ed.cur.pos } };
      this.homeKey(k, second, wasMulti);
      const okShape = this.ed.line.length === 1 && is2D(this.ed.line[0]) && this.ed.line[0].t === 'eqn';
      if (!okShape || this.ed.cur.path.length === 0) { this.ed.line = before.line; this.ed.cur = before.cur; }
      return;
    }
    // Variablenseite
    if (!second && (k === 'enter' || k === 'down')) {
      if (!this.nsStore()) return;
      return ns.vi < ns.vars.length - 1 ? this.nsVarPage(ns.vi + 1) : this.nsSelPage();
    }
    if (!second && k === 'up') { if (ns.vi > 0) return this.nsVarPage(ns.vi - 1); ns.step = 'eq'; this.ed = this.nsEq; this.ed.cur = { path: [[0, 0]], pos: 0 }; return; }
    if (!second && k === 'clear') { this.ed.clear(); ns.fresh = false; return; }
    if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k) || (second && ['0', 'mul', 'rpar', 'sto', 'up', 'down', 'fact', '8', '9', 'lpar', 'sin', 'cos', 'tan'].includes(k))) return;
    if (ns.fresh && !['left', 'right', 'del', '2nd'].includes(k)) this.ed.clear();
    ns.fresh = false;
    this.homeKey(k, second, wasMulti);
  }
  /** Gleichung nach der gewählten Variablen lösen (HB-Bild 60-289) */
  private nsSolve() {
    const name = this.ns.vars[this.ns.target], [l, r] = this.nsSides(), old = this.env.vars[name];
    this.ed = this.wizEd ?? this.ed;
    try {
      this.env.base = this.mode.base;
      this.env.cmode = this.mode.complex;
      const pl = parse(toTokens(clone(l))), pr = parse(toTokens(clone(r)));
      const val = (e: Editor) => { const v = run(parse(toTokens(clone(e.line))), this.env, this.numMode()).value; if (v.t === 'cx') throw new CalcError('INPUT_REAL'); return numOf(v); };
      const lo = val(this.nsBnd[0]), hi = val(this.nsBnd[1]);
      if (lo > hi) throw new CalcError('BOUNDS');
      // Differenz linke − rechte Seite an der Stelle v; exakt, solange v exakt ist
      const diff = (v: Real): Real => { this.env.vars[name] = v; const a = run(pl, this.env, this.numMode()).value, b = run(pr, this.env, this.numMode()).value; if (a.t === 'cx' || b.t === 'cx') throw new CalcError('DOMAIN'); return sub(a, b); };
      const f = (x: number) => { try { return numOf(diff(realOf(x))); } catch (err) { if (err instanceof CalcError) return NaN; throw err; } };
      if (numOf(old) < lo || numOf(old) > hi) throw new CalcError('BAD_GUESS'); // Startwert außerhalb der Grenzen (HB S. 74)
      const x = solve1(f, numOf(old), lo, hi);
      if (typeof x !== 'number') throw new CalcError(x);
      // Lösung, die ein Bruch mit kleinem Nenner ist und die Gleichung genau erfüllt, wird als Bruch gespeichert (HB-Bild 60-290: 149⁄24)
      let value: Real = realOf(x), exact = false;
      const fr = nearFraction(x);
      if (fr) { try { const cand = div(R.int(fr[0]), R.int(fr[1])); if (isZeroReal(diff(cand))) { value = cand; exact = true; } } catch (err) { if (!(err instanceof CalcError)) throw err; } }
      const d = diff(value);
      this.env.vars[name] = value;
      this.ns.sol = { value, exact: exact && !/^-?\d+$/.test(formatReal(value, this.numMode())), showExact: false, diff: formatReal(R.dec(toDec(d)), this.numMode()) };
      this.ns.step = 'sol';
      this.wiz = null;
      this.screen = 'nsolv';
    } catch (err) {
      this.env.vars[name] = old;
      if (err instanceof CalcError) { this.nsExit(); this.error = { code: err.code }; this.screen = 'error'; return; }
      throw err;
    }
  }

  // ---------- Gleichungssysteme: 2nd tan (HB S. 61–64, Bilder 62-299 … 64-319) ----------
  ss: {
    step: 'menu' | 'edit' | 'info' | 'sol' | 'again'; n: 2 | 3; sel: number; r: number; c: number; /** Markierung steht auf SOLVE */ btn: boolean;
    co: Real[][]; /** 2×2: Vorzeichenfeld zwischen den Summanden steht auf Minus */ sg: boolean[]; kind: 'unique' | 'infinite' | 'none'; vals: Real[]; /** geschlossene Form bei unendlich vielen Lösungen */ texts: string[];
    si: number; dec: boolean[]; again: number;
  } = { step: 'menu', n: 2, sel: 0, r: 0, c: 0, btn: false, co: [], sg: [], kind: 'unique', vals: [], texts: [], si: 0, dec: [], again: 0 };
  /** eingegebene Werte je Größe; sie stehen beim nächsten Aufruf wieder da (IMG_6171) */
  ssKeep: { 2?: { co: Real[][]; sg: boolean[] }; 3?: { co: Real[][]; sg: boolean[] } } = {};
  /** Index des Werts zur markierten Spalte; im 2×2 ist Spalte 1 das Vorzeichenfeld */
  private ssIdx(): number { return this.ss.n === 3 ? this.ss.c : [0, -1, 1, 2][this.ss.c]; }
  /** Wert der markierten Zelle (für die Zeile unten) */
  ssCell(): Real | null { const i = this.ssIdx(); return i < 0 ? null : this.ss.co[this.ss.r][i]; }
  private openSys() {
    if (!this.wizEd) this.wizEd = this.ed;
    this.ed = new Editor();
    this.ss = { step: 'menu', n: 2, sel: 0, r: 0, c: 0, btn: false, co: [], sg: [], kind: 'unique', vals: [], texts: [], si: 0, dec: [], again: 0 };
    this.wiz = null;
    this.screen = 'sys';
  }
  private ssExit() {
    if (this.wizEd) { this.ed = this.wizEd; this.wizEd = null; }
    this.ret = 'home';
    this.screen = 'home';
  }
  /** Eingabe in die markierte Zelle übernehmen; false bei Fehler */
  private ssCommit(): boolean {
    if (this.ed.isEmpty()) return true;
    try {
      this.env.base = this.mode.base;
      this.env.cmode = this.mode.complex;
      const r = run(parse(toTokens(clone(this.ed.line))), this.env, this.numMode());
      if (r.mat || r.vec || r.value.t === 'cx') throw new CalcError('DATA_TYPE');
      const i = this.ssIdx();
      if (i < 0) { this.ed.clear(); return true; }
      // 2×2: ein negativer zweiter Koeffizient steht als „- ( |b|)“ (HB-Bild 62-301)
      if (this.ss.n === 2 && i === 1 && sign(r.value) < 0) { this.ss.sg[this.ss.r] = true; this.ss.co[this.ss.r][1] = sub(R.int(0), r.value); }
      else this.ss.co[this.ss.r][i] = r.value;
      this.ed.clear();
      return true;
    } catch (err) {
      if (err instanceof CalcError) { this.ret = 'sys'; this.error = { code: err.code }; this.screen = 'error'; return false; }
      throw err;
    }
  }
  private ssSolve() {
    const ss = this.ss, res = solveLinear(ss.n === 2 ? ss.co.map((r, i) => [r[0], ss.sg[i] ? sub(R.int(0), r[1]) : r[1], r[2]]) : ss.co), names = ['x', 'y', 'z'].slice(0, ss.n);
    ss.kind = res.kind; ss.si = 0; ss.again = 0; ss.dec = names.map(() => false); ss.vals = []; ss.texts = [];
    if (res.kind === 'unique') {
      // die Lösungen werden automatisch unter x, y, z gespeichert (HB S. 61)
      ss.vals = res.x;
      names.forEach((v, i) => { this.env.vars[v] = res.x[i]; });
      ss.step = 'sol';
      return;
    }
    if (res.kind === 'infinite') {
      // geschlossene Form: x=4-2y-3z, y=y, z=z (HB-Bilder 64-316 … 64-318)
      const fmt = (v: Real) => formatReal(v, this.numMode());
      ss.texts = names.map((v, i) => {
        if (res.free[i]) return v;
        let t = isZeroReal(res.konst[i]) ? '' : fmt(res.konst[i]);
        res.coef[i].forEach((f, k) => {
          if (isZeroReal(f)) return;
          const neg = sign(f) < 0, a = fmt(neg ? sub(R.int(0), f) : f);
          t += (neg ? '-' : t ? '+' : '') + (a === '1' ? '' : a) + names[k];
        });
        return t || '0';
      });
    }
    // keine Lösung: eine Seite mit „NO SOLUTION“ und gleich SOLVE AGAIN / QUIT (IMG_6182)
    if (res.kind === 'none') { ss.step = 'again'; return; }
    ss.step = 'info';
  }
  /** Text der Lösung i: exakt oder, nach ◀▶≈, dezimal */
  ssText(i: number): string {
    const ss = this.ss;
    if (ss.kind !== 'unique') return ss.texts[i];
    return ss.dec[i] ? this.valueText(R.dec(toDec(ss.vals[i]))) : formatReal(ss.vals[i], this.numMode());
  }
  private sysKey(k: Key, second: boolean, wasMulti: { key: Key; idx: number } | null) {
    const ss = this.ss, n = ss.n;
    if (second && k === 'mode') { this.ed.clear(); return this.ssExit(); }
    if (ss.step === 'menu') {
      if (second) return;
      if (k === 'up' || k === 'down') { ss.sel = 1 - ss.sel; return; }
      if (k === '1' || k === '2') ss.sel = Number(k) - 1;
      if (k === 'enter' || k === '1' || k === '2') {
        ss.n = ss.sel === 0 ? 2 : 3;
        // anfangs 0 (HB-Bilder 62-300, 63-308); danach bleiben die Werte je Größe stehen (IMG_6171)
        const keep = this.ssKeep[ss.n] ??= { co: Array.from({ length: ss.n }, () => Array.from({ length: ss.n + 1 }, () => R.int(0))), sg: Array.from({ length: ss.n }, () => false) };
        ss.co = keep.co; ss.sg = keep.sg;
        ss.r = 0; ss.c = 0; ss.btn = false; ss.step = 'edit';
      }
      return;
    }
    if (ss.step === 'edit') {
      if (ss.btn) {
        if (second) return;
        if (k === 'enter') return this.ssSolve();
        if (k === 'up' || k === 'left') { ss.btn = false; ss.r = n - 1; ss.c = 3; }
        return;
      }
      if (second && !['neg', 'sq', 'pow', 'frac', 'lnlog', 'exp', 'pi', 'sin', 'cos', 'tan', '7'].includes(k)) return;
      const typing = !this.ed.isEmpty();
      if (n === 2 && ss.c === 1) {
        // Vorzeichenfeld zwischen den Summanden (IMG_6173–6175): unten steht „Press [+] or [-]“; nur die Tasten + und − wirken,
        // (-) und Ziffern nicht; enter und die Pfeile gehen weiter. [offen: ob + und − gleich zum zweiten Wert springen – nach HB S. 62 ja]
        if (second) return;
        if (k === 'sub' || k === 'add') { ss.sg[ss.r] = k === 'sub'; ss.c = 2; return; }
        if (!['enter', 'up', 'down', 'left', 'right'].includes(k)) return;
      }
      if (!second && k === 'enter') {
        if (!this.ssCommit()) return;
        // enter geht in Leserichtung weiter, nach dem letzten Wert auf SOLVE (HB S. 62: 28/75 enter, dann enter = Lösung)
        if (ss.r === n - 1 && ss.c === 3) ss.btn = true;
        else if (ss.c === 3) { ss.r++; ss.c = 0; } else ss.c++;
        return;
      }
      if (!second && (k === 'up' || k === 'down' || ((k === 'left' || k === 'right') && !typing))) {
        if (!this.ssCommit()) return;
        if (k === 'up') ss.r = Math.max(0, ss.r - 1);
        if (k === 'down') { if (ss.r === n - 1) ss.btn = true; else ss.r++; }
        if (k === 'left') ss.c = Math.max(0, ss.c - 1);
        if (k === 'right') ss.c = Math.min(3, ss.c + 1);
        return;
      }
      if (!second && k === 'clear') { this.ed.clear(); return; }
      if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k)) return;
      return this.homeKey(k, second, wasMulti);
    }
    if (second) return;
    if (ss.step === 'info') {
      // „INFINITE SOLUTIONS“ (HB-Bild 64-315)
      if (k === 'up') { ss.step = 'edit'; ss.btn = true; }
      else if (k === 'down' || k === 'enter') { ss.step = 'sol'; ss.si = 0; }
      return;
    }
    if (ss.step === 'sol') {
      if (k === 'toggle' && ss.kind === 'unique') { ss.dec[ss.si] = !ss.dec[ss.si]; return; }
      if (k === 'down' || k === 'enter') { if (ss.si < n - 1) ss.si++; else { ss.step = 'again'; ss.again = 0; } }
      else if (k === 'up') { if (ss.si > 0) ss.si--; else if (ss.kind === 'infinite') ss.step = 'info'; else { ss.step = 'edit'; ss.btn = true; } }
      return;
    }
    // Seite SOLVE AGAIN / QUIT (HB-Bild 62-306)
    if (k === 'left' || k === 'right') ss.again = 1 - ss.again;
    else if (k === 'up') { if (ss.kind === 'none') { ss.step = 'edit'; ss.btn = true; } else { ss.step = 'sol'; ss.si = n - 1; } }
    else if (k === 'enter') { if (ss.again === 1) this.ssExit(); else this.openSys(); }
  }

  // ---------- Polynom-Löser: 2nd cos (HB S. 60–61, Bilder 60-291 … 61-298) ----------
  ps: { step: 'menu' | 'coef' | 'root' | 'form'; deg: 2 | 3; sel: number; ci: number; fresh: boolean; co: Real[]; roots: Real[]; ri: number; /** Verschiebung einer zu langen Lösung */ sx: number; dec: boolean[]; again: number } =
    { step: 'menu', deg: 2, sel: 0, ci: 0, fresh: false, co: [], roots: [], ri: 0, sx: 0, dec: [], again: 0 };
  private psEds: Editor[] = [];
  private openPoly() {
    if (!this.wizEd) this.wizEd = this.ed;
    this.ps = { step: 'menu', deg: 2, sel: 0, ci: 0, fresh: false, co: [], roots: [], ri: 0, sx: 0, dec: [], again: 0 };
    this.wiz = null;
    this.screen = 'poly';
  }
  private psExit() {
    if (this.wizEd) { this.ed = this.wizEd; this.wizEd = null; }
    this.wiz = null;
    this.ret = 'home';
    this.screen = 'home';
  }
  /** Namen der Koeffizienten */
  get psNames(): string[] { return this.ps.deg === 2 ? ['a', 'b', 'c'] : ['a', 'b', 'c', 'd']; }
  private psCoefPage(i: number) {
    const ps = this.ps;
    ps.step = 'coef'; ps.ci = i; ps.fresh = true;
    this.ed = this.psEds[i];
    this.ed.end();
    this.wiz = null;
    this.screen = 'poly';
  }
  private psStore(): boolean {
    try {
      this.env.base = this.mode.base;
      this.env.cmode = this.mode.complex;
      const v = run(parse(toTokens(clone(this.ed.line))), this.env, this.numMode()).value;
      if (v.t === 'cx') throw new CalcError('INPUT_REAL');
      this.env.vars[this.psNames[this.ps.ci]] = v;
      return true;
    } catch (err) {
      if (err instanceof CalcError) { this.psExit(); this.error = { code: err.code }; this.screen = 'error'; return false; }
      throw err;
    }
  }
  private psSolve() {
    const ps = this.ps;
    try {
      const co = this.psNames.map(n => this.env.vars[n]);
      if (isZeroReal(co[0])) throw new CalcError('HIGHEST_DEG');
      ps.co = co;
      ps.roots = ps.deg === 2 ? quadRoots(co[0], co[1], co[2]) : cubicRoots(co[0], co[1], co[2], co[3]);
      ps.dec = ps.roots.map(() => false);
      ps.ri = 0; ps.sx = 0; ps.step = 'root';
      this.ed = this.wizEd ?? this.ed;
    } catch (err) {
      if (err instanceof CalcError) { this.psExit(); this.error = { code: err.code }; this.screen = 'error'; return; }
      throw err;
    }
  }
  /** Seite STORE (HB-Bild 61-297): je Lösung eine Zeile, darunter die Zeile für f(x)/g(x) */
  /** Auswahl der Seite STORE ausführen: Lösungen in Variablen, Polynom in f(x)/g(x) */
  private psSave(w: Wizard) {
    const ps = this.ps, n = ps.roots.length;
    ps.roots.forEach((v, i) => { const name = w.rows[i].opts[w.rows[i].sel]; if (name !== 'No') this.env.vars[name] = v; });
    const eq = w.rows[n].sel;
    if (eq) this.funcEds[eq - 1].load(regLine(ps.deg === 2 ? 'quad' : 'cubic', ps.co.map(v => (isExact(v) ? formatReal(v, this.numMode()) : fullDec(v)))));
  }
  private psStorePage() {
    const ps = this.ps;
    const rows: WizRow[] = ps.roots.map((_, i) => ({ label: `STORE x${i + 1}:`, lx: 1, opts: ['No', 'x', 'y', 'z', 't'], xs: [77, 103, 121, 137, 153], sel: 0 }));
    rows.push({ label: ps.deg === 2 ? 'QuadEQ→:' : 'CubicEQ→:', lx: 1, opts: ['No', 'f(x)', 'g(x)'], xs: [77, 103, 140], sel: 0 });
    this.wizBack = 'home';
    // Grad 3 (IMG_6163/6164): vier Zeilen, darunter gleich SOLVE AGAIN und QUIT, keine Schaltfläche STORE
    this.wiz = ps.deg === 2 ? { id: 'pstore', title: '', rows, button: 'STORE', buttonDx: -2, focus: 0, cur: 0 }
      : { id: 'pstore', title: '', rows, foot: 'SOLVE A\ue020AIN', footBtn: true, footX: 1, footBlink: true, button: 'QUIT', focus: 0, cur: 0 };
    this.screen = 'wiz';
  }
  private polyKey(k: Key, second: boolean, wasMulti: { key: Key; idx: number } | null) {
    const ps = this.ps;
    if (second && k === 'mode') return this.psExit();
    if (ps.step === 'menu') {
      if (second) return;
      if (k === 'up' || k === 'down') { ps.sel = 1 - ps.sel; return; }
      if (k === '1' || k === '2') ps.sel = Number(k) - 1;
      if (k === 'enter' || k === '1' || k === '2') {
        ps.deg = ps.sel === 0 ? 2 : 3;
        // die Koeffizienten sind die Variablen a, b, c, d (HB S. 60)
        this.psEds = this.psNames.map(v => { const e = new Editor(), val = this.env.vars[v]; e.load(this.toLine(isExact(val) ? formatReal(val, this.numMode()) : fullDec(val))); return e; });
        this.psCoefPage(0);
        // steht a noch auf 0, kommt die Meldung schon beim Öffnen; clear führt zu a= (HB S. 76, Philipp am Gerät 30.12.)
        if (isZeroReal(this.env.vars[this.psNames[0]])) { this.ret = 'poly'; this.error = { code: 'HIGHEST_DEG' }; this.screen = 'error'; }
        return;
      }
      return;
    }
    if (ps.step === 'coef') {
      const last = ps.ci === this.psNames.length - 1;
      if (!second && (k === 'enter' || k === 'down')) {
        if (!this.psStore()) return;
        // enter rechnet, sobald alle Koeffizienten stehen; ▼ in der letzten Zeile ebenfalls [offen]
        return last ? this.psSolve() : this.psCoefPage(ps.ci + 1);
      }
      if (!second && k === 'up') { if (ps.ci > 0) { if (!this.psStore()) return; this.psCoefPage(ps.ci - 1); } else this.openPoly(); return; }
      if (!second && k === 'clear') { this.ed.clear(); ps.fresh = false; return; }
      if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k) || (second && ['0', 'mul', 'rpar', 'xvar', 'sto', 'up', 'down', 'fact', '8', '9', 'lpar', 'sin', 'cos', 'tan'].includes(k))) return;
      if (ps.fresh && !['left', 'right', 'del', '2nd'].includes(k)) this.ed.clear();
      ps.fresh = false;
      this.homeKey(k, second, wasMulti);
      return;
    }
    if (second) return;
    if (ps.step === 'root') {
      if (k === 'left' || k === 'right') {
        // eine zu lange Lösung lässt sich zeichenweise verschieben (IMG_6408, 6409); der Name »x2=« ist 36 Spalten breit
        ps.sx = Math.max(0, Math.min(scrollMax(resultBox(this.psRootText(ps.ri)).w, 37), ps.sx + (k === 'right' ? 12 : -12)));
        return;
      }
      ps.sx = 0;
      if (k === 'toggle') ps.dec[ps.ri] = !ps.dec[ps.ri]; // ◀▶≈ schaltet das Zahlenformat der Lösung um (HB S. 61)
      else if (k === 'down' || k === 'enter') { if (ps.ri < ps.roots.length - 1) ps.ri++; else this.psStorePage(); }
      else if (k === 'up') { if (ps.ri > 0) ps.ri--; else this.psCoefPage(this.psNames.length - 1); }
      return;
    }
    // Seite mit der Scheitelpunktform (nur Grad 2) und SOLVE AGAIN / QUIT
    if (k === 'left' || k === 'right') ps.again = 1 - ps.again;
    else if (k === 'up') this.psStorePage();
    else if (k === 'enter') { if (ps.again === 1) this.psExit(); else this.openPoly(); }
  }
  /** Text einer Lösung: exakt oder, nach ◀▶≈, dezimal */
  psRootText(i: number): string {
    const v = this.ps.roots[i];
    if (!this.ps.dec[i]) return formatReal(v, this.numMode());
    const d = (x: Real) => R.dec(toDec(x));
    return formatReal(v.t === 'cx' ? { t: 'cx', re: d(v.re), im: d(v.im) } : d(v), this.numMode());
  }
  /** Zeilen der Scheitelpunktform a, h, k */
  psForm(): string[] {
    const [a, b, c] = this.ps.co, f = vertexForm(a, b, c), t = (v: Real) => formatReal(v, this.numMode()).replace('-', '⁻').replace('/', '⁄');
    return [`a=${t(a)}`, `h=${t(f.h)}`, `k=${t(f.k)}`];
  }

  // ---------- Ausdruck auswerten: 2nd table (HB S. 66–67, Bilder 67-328 … 67-336) ----------
  /** gespeicherter Ausdruck; bleibt bis zum Reset erhalten (Bild 67-333) */
  exprEd = new Editor();
  /** −1 = Seite „Expr=“, sonst Index der abgefragten Variablen */
  exprStep = -1;
  exprVars: string[] = [];
  private exprVarEds: Editor[] = [];
  private openExpr() {
    // Term der Rechenzeile oder der im Protokoll markierte Ausdruck wird übernommen (HB S. 66)
    if (this.histSel !== null) {
      const [i, side] = this.selectables()[this.histSel], h = this.history[i];
      this.exprEd.load(side === 0 ? h.input : this.toLine(isExact(h.value) ? h.text : fullDec(h.value)));
      this.histSel = null;
    } else if (!this.ed.isEmpty()) { this.exprEd.load(this.ed.line); this.ed.clear(); }
    this.wizEd = this.ed;
    this.exprShow(-1);
    this.exprEd.home(); // Cursor am Anfang [offen: Bild 67-333 zeigt keinen Cursor]
    if (this.exprEd.isEmpty()) this.exprEd.end();
    this.screen = 'expr';
  }
  private exprShow(step: number) {
    this.exprStep = step;
    this.ed = step < 0 ? this.exprEd : this.exprVarEds[step];
    if (step >= 0) this.ed.end();
  }
  private exprExit() {
    if (this.wizEd) { this.ed = this.wizEd; this.wizEd = null; }
    this.screen = 'home';
  }
  private exprKey(k: Key, second: boolean, wasMulti: { key: Key; idx: number } | null) {
    if (second && k === 'mode') return this.exprExit();
    if (!second && (k === 'enter' || k === 'down')) {
      if (this.exprStep < 0) {
        if (this.exprEd.isEmpty()) return;
        // verwendete Variablen in der Reihenfolge ihres ersten Auftretens: bei z+x zuerst z (IMG_5269, Philipp 14.12.)
        const used: string[] = [];
        const walk = (l: Line) => l.forEach(n => { if (is2D(n)) n.k.forEach(walk); else if (n.s.length === 1 && 'xyztabcd'.includes(n.s) && !used.includes(n.s)) used.push(n.s); });
        walk(this.exprEd.line);
        this.exprVars = used;
        this.exprVarEds = this.exprVars.map(v => { const e = new Editor(), val = this.env.vars[v]; e.load(this.toLine(isExact(val) ? formatReal(val, this.numMode()) : fullDec(val))); return e; });
        return this.exprVars.length ? this.exprShow(0) : this.exprRun();
      }
      return this.exprStore(k === 'enter');
    }
    if (!second && k === 'up') { if (this.exprStep >= 0) this.exprShow(this.exprStep - 1); return; }
    if (!second && k === 'clear') { this.ed.clear(); return; }
    if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k) || (second && ['0', 'mul', 'rpar', 'sto', 'up', 'down', 'fact', '8', '9', 'lpar'].includes(k))) return;
    this.homeKey(k, second, wasMulti);
  }
  /** Wert der abgefragten Variablen speichern, dann die nächste Variable oder das Ergebnis */
  private exprStore(run_: boolean) {
    const name = this.exprVars[this.exprStep];
    try {
      this.env.base = this.mode.base;
      this.env.cmode = this.mode.complex;
      this.env.vars[name] = run(parse(toTokens(clone(this.ed.line))), this.env, this.numMode()).value;
    } catch (err) {
      if (err instanceof CalcError) { this.exprExit(); this.error = { code: err.code }; this.screen = 'error'; return; }
      throw err;
    }
    if (this.exprStep < this.exprVars.length - 1) return this.exprShow(this.exprStep + 1);
    if (run_) this.exprRun();
  }
  /** Ausdruck auswerten: Eintrag im Protokoll des Hauptbildschirms (Bild 67-332) */
  private exprRun() {
    const line = clone(this.exprEd.line);
    this.exprExit();
    this.ed.load(line);
    this.enter();
  }

  // ---------- Funktionstabelle (HB S. 51–53, Bilder 42-192 … 42-194, 52-243 … 54-255) ----------
  /** Funktionen f und g; bleiben bis zum Reset erhalten */
  funcEds: Editor[] = [new Editor(), new Editor()];
  /** 0 = Seite f(x), 1 = Seite g(x) */
  funcIdx = 0;
  /** Einstellungen der Tabelle: Start, Schrittweite, Art (false = Auto, true = x = ?) */
  tblEds: Editor[] = [edOf('0'), edOf('1')];
  tblAsk = false;
  /** Tabellenansicht: Startwert und Schrittweite als Zahl, oberste Zeile (Auto) bzw. eingegebene x-Werte (x = ?), markierte Zeile */
  tbl: { start: Real; step: Real; top: number; xs: (Real | null)[]; cur: number; col: number } = { start: R.int(0), step: R.int(1), top: 0, xs: [null, null, null], cur: 0, col: 0 };
  private tblEdit = new Editor();
  /** Wert von f oder g an der Stelle x; die Variable x bleibt unverändert */
  private callFn(name: 'f' | 'g', x: Real): Real {
    const line = this.funcEds[name === 'f' ? 0 : 1].line;
    if (!line.length) throw new CalcError('INVALID_FUNC'); // HB S. 76
    const old = this.env.vars.x;
    try {
      this.env.vars.x = x;
      const v = run(parse(toTokens(clone(line))), this.env, this.numMode()).value;
      if (v.t === 'cx') throw new CalcError('DATA_TYPE');
      return v;
    } finally { this.env.vars.x = old; }
  }
  private openFunc(i: number) {
    if (!this.wizEd) this.wizEd = this.ed;
    this.funcIdx = i;
    this.ed = this.funcEds[i];
    this.ed.home(); // Cursor am Anfang: die Zeile zeigt ihren Beginn (HB-Bild 42-192)
    this.menu = null;
    this.screen = 'func';
  }
  private funcKey(k: Key, second: boolean, wasMulti: { key: Key; idx: number } | null) {
    if (second && k === 'mode') return this.tableExit();
    if (!second && (k === 'enter' || k === 'down')) return this.funcIdx === 0 ? this.openFunc(1) : this.openTset(0);
    if (!second && k === 'up') { if (this.funcIdx === 1) this.openFunc(0); return; }
    if (!second && k === 'clear') { this.ed.clear(); return; }
    if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k) || (second && ['0', 'mul', 'rpar', 'xvar', 'sto', 'up', 'down', 'fact', '8', '9', 'pi', 'lpar'].includes(k))) return;
    this.homeKey(k, second, wasMulti);
  }
  private tableExit() {
    if (this.wizEd) { this.ed = this.wizEd; this.wizEd = null; }
    this.wiz = null;
    this.ret = 'home';
    this.screen = 'home';
  }
  /** Assistent TABLE SETUP (HB-Bild 52-244): Felder Start und Step, Zeile Auto / x = ?, Schaltfläche CALC */
  private openTset(f: number) {
    if (!this.wizEd) this.wizEd = this.ed;
    this.wizBack = 'home';
    if (f < 2) { if (this.ed !== this.tblEds[f]) this.seqFresh = !this.tblEds[f].isEmpty(); this.ed = this.tblEds[f]; }
    const show = (e: Editor) => e.line.map(n => (is2D(n) ? '?' : ({ '~': '⁻', '∗': '*' } as Record<string, string>)[n.s] ?? n.s));
    const sel = this.tblAsk ? 1 : 0, old = this.wiz?.id === 'tset' ? this.wiz : null;
    this.wiz = {
      id: 'tset', title: 'TABLE  SETUP', inline: true, curStart: this.seqFresh,
      fields: [{ label: 'Start=', lx: 1, text: show(this.tblEds[0]) }, { label: 'Step=', lx: 1, text: show(this.tblEds[1]) }],
      rows: [{ label: '', lx: 1, opts: ['Auto', 'x = ?'], xs: [1, 66], sel }], button: 'CALC', focus: f, cur: f === 2 && old && old.focus === 2 ? old.cur : sel,
    };
    this.screen = 'wiz';
  }
  private tsetKey(k: Key, second: boolean) {
    const w = this.wiz!, f = w.focus;
    if (second && k === 'mode') return this.tableExit();
    if (f >= 2) {
      if (second) return;
      const row = w.rows[0];
      if (f === 2) {
        if (k === 'left' || k === 'right') { w.cur = 1 - w.cur; return; }
        if (k === 'enter') { row.sel = w.cur; this.tblAsk = row.sel === 1; return this.openTset(3); }
        if (k === 'down') return this.openTset(3);
        if (k === 'up') return this.openTset(1);
        return;
      }
      if (k === 'up') return this.openTset(2);
      if (k === 'enter') return this.tableRun();
      return;
    }
    if (!second && (k === 'enter' || k === 'down')) return this.openTset(f + 1);
    if (!second && k === 'up') { if (f > 0) this.openTset(f - 1); return; }
    if (!second && k === 'clear') { this.ed.clear(); this.seqFresh = false; return this.openTset(f); }
    if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k) || (second && ['0', 'mul', 'rpar', 'xvar', 'sto', 'up', 'down', 'fact', '8', '9', 'pi', 'lpar'].includes(k))) return;
    if (this.seqFresh && !['left', 'right', 'del', '2nd'].includes(k)) this.ed.clear();
    this.seqFresh = false;
    this.homeKey(k, second, null);
    this.openTset(f);
  }
  /** Tabelle anzeigen (HB-Bilder 53-246, 53-249) */
  private tableRun() {
    try {
      this.env.base = this.mode.base;
      this.env.cmode = this.mode.complex;
      const val = (e: Editor) => { const v = run(parse(toTokens(clone(e.line))), this.env, this.numMode()).value; if (v.t === 'cx') throw new CalcError('INPUT_REAL'); return v; };
      const start = val(this.tblEds[0]), step = val(this.tblEds[1]);
      this.tbl = { start, step, top: 0, xs: [null, null, null], cur: 0, col: 0 };
      this.wiz = null;
      this.tblEdit = new Editor();
      this.ed = this.tblEdit;
      this.screen = 'table';
    } catch (err) {
      this.tableExit();
      if (err instanceof CalcError) { this.error = { code: err.code }; this.screen = 'error'; } else throw err;
    }
  }
  /** x-Wert der Zeile i (0–2) der Ansicht; null = noch nicht eingegeben */
  tableX(i: number): Real | null {
    return this.tblAsk ? this.tbl.xs[i] : add(this.tbl.start, mul(R.int(this.tbl.top + i), this.tbl.step));
  }
  /** Spalten der Ansicht: definierte Funktionen in der Reihenfolge f, g */
  tableCols(): ('f' | 'g')[] { return (['f', 'g'] as const).filter((_, i) => !this.funcEds[i].isEmpty()); }
  /** Zellentext einer Funktion in Zeile i; Fehler bei der Auswertung erscheinen als „Error“ in der Zelle (IMG_5265) */
  tableCell(name: 'f' | 'g', i: number): string {
    const x = this.tableX(i);
    if (x === null) return '';
    try { return this.cellText(R.dec(toDec(this.callFn(name, x)))); } catch (err) { if (err instanceof CalcError) return 'Error'; throw err; }
  }
  private tableKey(k: Key, second: boolean, wasMulti: { key: Key; idx: number } | null) {
    const t = this.tbl;
    if (second && k === 'mode') return this.tableExit();
    if (second) return;
    // clear führt zurück zum Assistenten (HB S. 52, Hinweis); eine begonnene Eingabe wird zuerst gelöscht
    if (k === 'clear') { if (!this.ed.isEmpty()) { this.ed.clear(); return; } return this.openTset(0); }
    // ◀▶ wechseln zwischen der x-Spalte und den Funktionsspalten (IMG_5266); eine begonnene Eingabe hat Vorrang
    if ((k === 'left' || k === 'right') && this.ed.isEmpty()) { t.col = Math.max(0, Math.min(this.tableCols().length, t.col + (k === 'right' ? 1 : -1))); return; }
    if (this.tblAsk && t.col > 0) {
      if (k === 'up' || k === 'down') t.cur = Math.max(0, Math.min(2, t.cur + (k === 'down' ? 1 : -1)));
      return;
    }
    if (this.tblAsk) {
      if (k === 'enter') {
        if (this.ed.isEmpty()) return;
        try {
          const v = run(parse(toTokens(clone(this.ed.line))), this.env, this.numMode()).value;
          if (v.t === 'cx') throw new CalcError('INPUT_REAL');
          t.xs[t.cur] = v;
          this.ed.clear();
          if (t.cur < 2) t.cur++;
        } catch (err) {
          if (err instanceof CalcError) { this.ret = 'table'; this.error = { code: err.code }; this.screen = 'error'; } else throw err;
        }
        return;
      }
      if (k === 'up' || k === 'down') { this.ed.clear(); t.cur = Math.max(0, Math.min(2, t.cur + (k === 'down' ? 1 : -1))); return; }
      if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k)) return;
      return this.homeKey(k, false, wasMulti);
    }
    if (k === 'down') { if (t.cur < 2) t.cur++; else t.top++; return; }
    if (k === 'up') { if (t.cur > 0) t.cur--; else t.top--; return; }
  }

  // ---------- Verteilungen (HB S. 33–34, 42–43; IMG_5231–5245) ----------
  private distName = 'Binomialpdf';
  /** 0 = SINGLE, 1 = LIST, 2 = ALL */
  private distMode = 0;
  private distPg = 0;
  /** Feldinhalte bleiben bis zum Reset erhalten (IMG_5235: 20 und 0.6 stehen beim nächsten Aufruf noch da) */
  distVals: Record<string, Editor> = {};
  private distEd(key: string): Editor {
    if (!this.distVals[key]) {
      // Vorbelegung: IMG_5232 (n=1, p=1, x=0), IMG_5237/5242/5244 (mu=0, sigma=1, Grenzen ∓1E99, area=1), IMG_5245 (mu=1)
      const d: Record<string, string> = { n: '1', p: '1', dx: '0', nx: '', mu: '0', sigma: '1', lower: '~1E99', upper: '1E99', area: '1', pmu: '1' };
      const e = new Editor();
      for (const ch of d[key]) e.type(ch);
      this.distVals[key] = e;
    }
    return this.distVals[key];
  }
  private get distKind(): 'npdf' | 'ncdf' | 'inv' | 'binom' | 'poisson' {
    const n = this.distName;
    return n === 'Normalpdf' ? 'npdf' : n === 'Normalcdf' ? 'ncdf' : n === 'invNormal' ? 'inv' : n.startsWith('Binomial') ? 'binom' : 'poisson';
  }
  /** Feldseiten der gewählten Verteilung: [Beschriftung, Schlüssel] */
  private distPages(): [string, string][][] {
    const MU: [string, string] = ['mean=mu=', 'mu'], SG: [string, string] = ['sigma=', 'sigma'], X: [string, string] = ['x=', 'dx'];
    switch (this.distKind) {
      case 'npdf': return [[['x=', 'nx'], MU, SG]];
      case 'ncdf': return [[MU, SG], [['LOWERBnd=', 'lower'], ['UPPERBnd=', 'upper']]];
      case 'inv': return [[['area=', 'area'], MU, SG]];
      case 'binom': return [[['TRIALS=n=', 'n'], ['p(SUCCESS)=', 'p'], ...(this.distMode === 0 ? [X] : [])]];
      default: return [[['mean=mu=', 'pmu'], ...(this.distMode === 0 ? [X] : [])]];
    }
  }
  private get distHasFirst() { return this.distKind === 'binom' || this.distKind === 'poisson'; }
  private get distToLists() { return this.distHasFirst && this.distMode > 0; }
  private openDist(name: string, keepBack = false) {
    if (!keepBack) this.wizBack = this.ret;
    this.distName = name;
    this.screen = 'wiz';
    if (this.distHasFirst) return this.distFirst(0);
    this.distMode = 0;
    this.distPage(0, 0);
  }
  private distFirst(sel: number) {
    // Poisson kennt kein ALL (HB S. 34)
    const opts = this.distKind === 'binom' ? ['SINLE', 'LIST', 'ALL'] : ['SINLE', 'LIST'];
    this.wiz = { id: 'dist1', title: this.distName, rows: [{ label: 'x:', lx: 1, opts, xs: [23, 80, 120], sel }], more: true, button: '', focus: 0, cur: sel };
  }
  private distTitle() { return this.distHasFirst ? `${this.distName}  ${['SINLE', 'LIST', 'ALL'][this.distMode]}` : this.distName; }
  /** Feldseite pg zeigen, Cursor in Feld f (Anzahl der Felder = Schaltfläche CALC) */
  private distPage(pg: number, f: number) {
    if (!this.wizEd) this.wizEd = this.ed;
    const pages = this.distPages(), fields = pages[pg], last = pg === pages.length - 1, calc = last && !this.distToLists;
    this.distPg = pg;
    if (f < fields.length) {
      const e = this.distEd(fields[f][1]);
      if (this.ed !== e) this.seqFresh = !e.isEmpty();
      this.ed = e;
    }
    const show = (e: Editor) => e.line.map(n => (is2D(n) ? '?' : ({ '~': '⁻', '∗': '*' } as Record<string, string>)[n.s] ?? n.s));
    this.wiz = {
      id: 'dist2', title: this.distTitle(), rows: [], inline: true, more: !calc, curStart: this.seqFresh,
      hint: this.distKind === 'binom' && this.distMode === 2 ? '0≤n≤49' : undefined,
      fields: fields.map(([label, key]) => ({ label, lx: 1, text: show(this.distEd(key)) })), button: calc ? 'CALC' : '', focus: f, cur: 0,
    };
  }
  /** Listenseite (HB-Bild 43-200, IMG_5249) */
  private distLists() {
    this.ed = this.wizEd!; this.wizEd = null;
    const L = (label: string, lx: number, sel: number): WizRow => ({ label, lx, opts: ['L1', 'L2', 'L3'], xs: [71, 95, 119], sel });
    if (this.distMode === 2) {
      // ALL: Leerzeile, Hinweis, darunter die Zielliste mit L1 vorgewählt (IMG_5249)
      this.wiz = { id: 'dist3', title: this.distTitle(), info: 'SAVE  FOR  0≤x≤n', infoTop: 27, rowTop: 40, rows: [L('SAVE  TO:', 1, 0)], button: 'CALC', focus: 0, cur: 0 };
      return;
    }
    const rows = [L('xLIST:', 17, 0), L('SAVE  TO:', 1, 1)];
    this.wiz = { id: 'dist3', title: this.distTitle(), rows, button: 'CALC', focus: 0, cur: rows[0].sel };
  }
  private distKey(k: Key, second: boolean) {
    const f = this.wiz!.focus, pages = this.distPages(), pg = this.distPg, nf = pages[pg].length, calc = !!this.wiz!.button;
    if (!second && (k === 'enter' || k === 'down')) {
      if (f === nf) return k === 'enter' ? this.distSingle() : undefined;
      if (f < nf - 1) return this.distPage(pg, f + 1);
      if (calc) return this.distPage(pg, nf);
      return pg < pages.length - 1 ? this.distPage(pg + 1, 0) : this.distLists();
    }
    if (!second && k === 'up') {
      if (f > 0) return this.distPage(pg, f - 1);
      if (pg > 0) return this.distPage(pg - 1, pages[pg - 1].length - 1);
      if (!this.distHasFirst) return;
      this.ed = this.wizEd!; this.wizEd = null;
      return this.distFirst(this.distMode);
    }
    if (f === nf) return;
    if (!second && k === 'clear') { this.ed.clear(); this.seqFresh = false; return this.distPage(pg, f); }
    if (['mode', 'math', 'data', 'table', 'toggle', 'sto', 'on'].includes(k) || (second && ['0', 'mul', 'rpar', 'xvar', 'sto', 'up', 'down', 'fact', '8', '9', 'pi', 'lpar'].includes(k))) return;
    if (this.seqFresh && !['left', 'right', 'del', '2nd'].includes(k)) this.ed.clear();
    this.seqFresh = false;
    this.homeKey(k, second, null);
    this.distPage(pg, f);
  }
  /** Feldwert als Zahl */
  private distNum(key: string): Real {
    this.env.base = this.mode.base;
    this.env.cmode = this.mode.complex;
    const v = run(parse(toTokens(clone(this.distEd(key).line))), this.env, this.numMode()).value;
    if (v.t === 'cx') throw new CalcError('INPUT_REAL');
    return v;
  }
  private distNN(v: Real): number { const i = asInt(v); if (i === null || i < 0n) throw new CalcError('INPUT_NNINT'); return Number(i); }
  /** Funktion der diskreten Verteilung für ein x */
  private distFn(): (x: number) => number {
    const cdf = this.distName.endsWith('cdf');
    if (this.distKind === 'binom') {
      const n = this.distNN(this.distNum('n')), p = numOf(this.distNum('p'));
      if (p < 0 || p > 1) throw new CalcError('PROBABILITY'); // HB S. 77
      if (this.distMode === 2 && n > 49) throw new CalcError('TRIALS');
      this.distN = n;
      return x => (cdf ? binomCdf(n, p, x) : binomPdf(n, p, x));
    }
    const mu = numOf(this.distNum('pmu'));
    if (mu <= 0) throw new CalcError('MEAN'); // HB S. 77
    return x => (cdf ? poissonCdf(mu, x) : poissonPdf(mu, x));
  }
  private distN = 0;
  /** Einzelwert berechnen und die Ergebnisseite zeigen (IMG_5234, IMG_5243) */
  private distSingle() {
    try {
      let v: number;
      const sigma = () => { const s = numOf(this.distNum('sigma')); if (s <= 0) throw new CalcError('SIGMA'); return s; };
      switch (this.distKind) {
        case 'npdf': { const x = numOf(this.distNum('nx')), mu = numOf(this.distNum('mu')); v = normalPdf(x, mu, sigma()); break; }
        case 'ncdf': {
          const mu = numOf(this.distNum('mu')), s = sigma(), lo = numOf(this.distNum('lower')), up = numOf(this.distNum('upper'));
          if (lo > up) throw new CalcError('BOUNDS');
          v = normalCdf(lo, up, mu, s); break;
        }
        case 'inv': {
          const a = numOf(this.distNum('area')), mu = numOf(this.distNum('mu')), s = sigma();
          if (a < 0 || a > 1) throw new CalcError('AREA');
          v = invNormal(a, mu, s); break;
        }
        default: { const fn = this.distFn(); v = fn(this.distNN(this.distNum('dx'))); }
      }
      const val = realOf(v);
      this.ed = this.wizEd!; this.wizEd = null;
      this.wizValue = val;
      this.wiz = {
        id: 'distR', title: this.distTitle(), info: this.fitInfo('VALUE=' + this.valueText(val).replace('-', '⁻').replace('-', '⁻')), rowTop: 40,
        rows: [{ label: 'STORE:', lx: 1, opts: ['No', 'x', 'y', 'z', 't', 'a', 'b', 'c', 'd'], xs: [53, 77, 93, 107, 121, 135, 151, 165, 179], sel: 0 }],
        foot: 'SOLVE  AGAIN', footBtn: true, button: 'QUIT', focus: 0, cur: 0,
      };
    } catch (err) {
      const back = this.wizBack;
      this.wizExit();
      this.ret = back;
      if (err instanceof CalcError) { this.error = { code: err.code }; this.screen = 'error'; } else throw err;
    }
  }
  /** Ergebniswert in voller Länge; kleine Werte mit Exponent (IMG_5234: 4.230370987868E⁻5) [offen: Grenze] */
  valueText(v: Real): string {
    if (isExact(v)) return formatReal(v, this.numMode());
    const x = numOf(v);
    if (x !== 0 && (Math.abs(x) < 1e-3 || Math.abs(x) >= 1e10)) { const [m, e] = x.toExponential(12).split('e'); return `${Number(m)}E${Number(e)}`; }
    return fullDec(v);
  }
  /** Tasten der Ergebnisseite: Zeile STORE, darunter SOLVE AGAIN und QUIT; ▶ wechselt zwischen beiden, SOLVE AGAIN führt zur ersten Seite (Philipp 14.12., IMG_5248) */
  private distResultKey(k: Key) {
    const w = this.wiz!, row = w.rows[0];
    if (w.focus === 0) {
      if (k === 'left') w.cur = (w.cur + row.opts.length - 1) % row.opts.length;
      if (k === 'right') w.cur = (w.cur + 1) % row.opts.length;
      if (k === 'enter') { row.sel = w.cur; w.focus = 1; }
      if (k === 'down') w.focus = 1;
      if (k === 'up') w.focus = 2;
      return;
    }
    if (k === 'left' || k === 'right') { w.focus = 3 - w.focus; return; }
    if (k === 'up') { w.focus = 0; w.cur = row.sel; return; }
    if (k === 'down') { w.focus = 0; w.cur = row.sel; return; }
    if (k !== 'enter') return;
    const name = row.opts[row.sel];
    if (name !== 'No' && this.wizValue) this.env.vars[name] = this.wizValue;
    if (w.focus === 1) return this.openDist(this.distName, true);
    this.wizExit();
  }
  /** Wahrscheinlichkeiten berechnen und in die Zielliste schreiben (HB-Bild 43-201, IMG_5236) */
  private distRun(from: number, to: number) {
    const mode = this.distMode;
    this.wizExit();
    try {
      const fn = this.distFn();
      const xs = mode === 2 ? Array.from({ length: this.distN + 1 }, (_, i) => i) : this.lists[from].map(v => this.distNN(v));
      if (!xs.length) throw new CalcError('LIST_DIM'); // [offen: Fehlertext bei leerer Liste]
      this.lists[to] = xs.map(x => realOf(fn(x)));
      this.formulas[to] = null;
      // Ergebnis steht im Listen-Bildschirm; Markierung bei LIST auf dem ersten Wert der x-Liste (HB-Bild 43-201), bei ALL auf der Zielliste (IMG_5236)
      if (this.screen !== 'data') this.openData();
      this.dataCur = { c: mode === 2 ? to : from, r: 0 };
      this.dataTop = 0;
      this.recalc();
    } catch (err) {
      if (err instanceof CalcError) { this.error = { code: err.code }; this.screen = 'error'; } else throw err;
    }
  }
  /** Folge berechnen und in die Zielliste schreiben (HB-Bild 50-231) */
  private seqRun() {
    const lines = this.seqEds.map(e => clone(e.line)), target = this.seqTarget, oldX = this.env.vars.x;
    this.wizExit();
    try {
      this.env.base = this.mode.base;
      this.env.cmode = this.mode.complex;
      const val = (l: Line) => { const v = run(parse(toTokens(l)), this.env, this.numMode()).value; if (v.t === 'cx') throw new CalcError('DATA_TYPE'); return v; };
      const start = val(lines[1]), end = val(lines[2]), step = val(lines[3]);
      if (sign(step) === 0) throw new CalcError('STEP0'); // HB S. 78
      const out: Real[] = [];
      for (let x: Real = start; sign(step) > 0 ? cmp(x, end) <= 0 : cmp(x, end) >= 0; x = add(x, step)) {
        if (out.length >= 50) throw new CalcError('LIST_DIM');
        this.env.vars.x = x;
        out.push(val(lines[0]));
      }
      if (!out.length) throw new CalcError('LIST_DIM');
      this.lists[target] = out;
      this.dataCur = { c: target, r: 0 };
      this.dataTop = 0;
      this.recalc();
    } catch (err) {
      if (err instanceof CalcError) { this.error = { code: err.code }; this.screen = 'error'; } else throw err;
    } finally { this.env.vars.x = oldX; }
  }
  private wizDone() {
    const w = this.wiz!;
    if (w.id === 'vdim') {
      const n = w.rows[0].sel + 1, name = `[${this.mx.name}]`, old = this.vecs[name];
      this.vecs[name] = Array.from({ length: n }, (_, i) => old?.[i] ?? R.int(0));
      return this.openMatrix(this.mx.name, false, true);
    }
    if (w.id === 'pstore') {
      // Lösungen in Variablen und das Polynom in f(x)/g(x) speichern (HB-Bild 61-297)
      const ps = this.ps;
      this.psSave(w);
      this.wiz = null;
      ps.step = 'form'; ps.again = 0;
      this.screen = 'poly';
      return;
    }
    if (w.id === 'mdim') {
      // Größe übernehmen: vorhandene Werte bleiben, neue Zellen sind 0 [offen: Verhalten beim Verkleinern]
      const rows = w.rows[0].sel + 1, cols = w.rows[1].sel + 1, name = `[${this.mx.name}]`, old = this.mats[name];
      this.mats[name] = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => old?.[i]?.[j] ?? R.int(0)));
      return this.openMatrix(this.mx.name, false);
    }
    if (w.id === 'dist3') return this.distMode === 1 ? this.distRun(w.rows[0].sel, w.rows[1].sel) : this.distRun(0, w.rows[0].sel);
    if (w.id === 'reg') {
      const d = w.rows[0].sel, e = w.rows[1].sel, f = w.rows[2].sel, eq = w.rows[3].sel, reg = REGS.find(r => r.kind === this.regKind)!;
      this.wizExit();
      try {
        const fr = f === 0 ? null : this.lists[f - 1];
        const res = regression(reg.kind, this.lists[d], this.lists[e], fr);
        // StatVars zeigt danach die Regressionswerte und dahinter die Kennwerte der beiden Listen (HB S. 41) [offen: Reihenfolge am Gerät nicht geprüft]
        const rest = twoVar(this.lists[d], this.lists[e], fr).filter(([k]) => !['§a', '§b', 'r²', 'r', "x'(", "y'("].includes(k));
        this.stat = { title: `${reg.title}:L${d + 1},L${e + 1},${f === 0 ? '1' : 'L' + f}`, items: [...res, ...rest], head: res.length };
        for (const k of STAT_NAMES) delete this.env.vars[k];
        for (const [k, v] of this.stat.items) if (v && v !== 'Error') this.env.vars[k] = v;
        if (eq) this.funcEds[eq - 1].load(regLine(reg.kind, res.filter(([k]) => k.startsWith('§')).map(([, v]) => fullDec(R.dec(toDec(v))))));
        this.openStatVars(res.length);
      } catch (err) {
        if (err instanceof CalcError) { this.error = { code: err.code }; this.screen = 'error'; } else throw err;
      }
      return;
    }
    if (w.id === 'var1' || w.id === 'var2') {
      const two = w.id === 'var2', d = w.rows[0].sel, e = two ? w.rows[1].sel : 0, f = w.rows[two ? 2 : 1].sel;
      this.wizExit();
      try {
        const fr = f === 0 ? null : this.lists[f - 1], fn = f === 0 ? '1' : 'L' + f;
        const items = two ? twoVar(this.lists[d], this.lists[e], fr) : oneVar(this.lists[d], fr);
        this.stat = { title: two ? `2-Var:L${d + 1},L${e + 1},${fn}` : `1-Var:L${d + 1},${fn}`, items };
        for (const k of STAT_NAMES) delete this.env.vars[k];
        for (const [k, v] of items) if (v && v !== 'Error') this.env.vars[k] = v;
        this.openStatVars();
      } catch (err) {
        if (err instanceof CalcError) { this.error = { code: err.code }; this.screen = 'error'; } else throw err;
      }
      return;
    }
    if (w.id === 'sum') {
      // Summe anzeigen und zum Speichern in einer Variablen anbieten (HB-Bild 50-233)
      const sum = this.lists[w.rows[0].sel].reduce((a, v) => add(a, v), R.int(0));
      this.wizValue = sum;
      this.wiz = {
        id: 'sumDone', title: 'SUM LIST', info: this.fitInfo('SUM OF LIST=' + this.cellFull(sum).replace('/', '⁄').replace('-', '⁻')),
        rows: [{ label: 'STORE:', lx: 1, opts: ['No', 'x', 'y', 'z', 't', 'a', 'b', 'c', 'd'], xs: [53, 77, 93, 107, 121, 135, 151, 165, 179], sel: 0 }],
        button: 'DONE', focus: 0, cur: 0,
      };
      return;
    }
    if (w.id === 'sumDone') {
      const v = w.rows[0].opts[w.rows[0].sel];
      if (v !== 'No' && this.wizValue) this.env.vars[v] = this.wizValue;
    } else {
      const from = w.rows[0].sel, to = w.rows[1].sel, up = w.id === 'sortUp';
      this.lists[to] = [...this.lists[from]].sort((a, b) => (up ? cmp(a, b) : cmp(b, a)));
      this.dataCur = { c: to, r: 0 }; // IMG_5196: Markierung auf dem ersten Wert der Zielliste
      this.dataTop = 0;
      this.recalc();
    }
    this.wiz = null;
    this.screen = 'data';
  }
  private wizValue: Real | null = null;
  /** Zeile, die über den Bildrand reicht, endet mit drei Punkten (HB-Bild 43-203) */
  private fitInfo(t: string): string {
    if (drawWords(null, t, 1, 0) <= 192) return t;
    let c = [...t];
    while (c.length && drawWords(null, c.join(''), 1, 0) + 7 > 191) c = c.slice(0, -1);
    return c.join('') + '…';
  }

  // ---------- Listenformeln ----------
  private startFormula() {
    this.dataFormula = true;
    this.ed.clear();
    const f = this.formulas[this.dataCur.c];
    if (f) { this.ed.load(clone(f)); this.ed.cur = { path: [], pos: f.length }; }
  }
  private commitFormula() {
    const c = this.dataCur.c, line = clone(this.ed.line), before = this.formulas[c], old = this.lists[c];
    const name = (n: Line[number]) => (!is2D(n) && /^L[123]$/.test(n.s) ? n.s : '');
    try {
      // eine Formel darf nicht auf ihre eigene Liste verweisen (HB S. 48): Fehler Formula (IMG_5201)
      // … und muss mindestens eine Liste enthalten (HB S. 76)
      if (line.some(n => name(n) === `L${c + 1}`) || (line.length && !line.some(n => name(n)))) throw new CalcError('FORMULA');
      this.formulas[c] = line.length ? line : null;
      this.recalc(true);
      this.dataFormula = false;
      this.ed.clear();
      this.dataCur.r = 0;
      this.dataTop = 0;
    } catch (err) {
      this.formulas[c] = before; this.lists[c] = old;
      if (err instanceof CalcError) { this.error = { code: err.code }; this.screen = 'error'; return; }
      throw err;
    }
  }
  /** Formel-Listen neu berechnen, elementweise über die Länge der verwendeten Listen; ohne strict bleiben Fehler stumm */
  private recalc(strict = false) {
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 3; i++) {
      const f = this.formulas[i];
      if (!f) continue;
      try {
        const refs = [0, 1, 2].filter(j => f.some(n => !is2D(n) && n.s === `L${j + 1}`));
        const lens = refs.map(j => this.lists[j].length);
        if (lens.some(l => l !== lens[0])) throw new CalcError('DIM_MISMATCH');
        const n = refs.length ? lens[0] : 1, out: Real[] = [], toDecimal = f.some(x => !is2D(x) && x.s === '▶f↔d');
        this.env.base = this.mode.base;
        this.env.cmode = this.mode.complex;
        for (let r = 0; r < n; r++) {
          for (const j of refs) this.env.vars[`L${j + 1}`] = this.lists[j][r];
          let v = run(parse(toTokens(f)), this.env, this.numMode()).value;
          if (v.t === 'cx') throw new CalcError('DATA_TYPE');
          if (toDecimal && isExact(v)) v = R.dec(toDec(v)); // L1▶f↔d: Bruch als Dezimalzahl (HB-Bild 49-228)
          out.push(v);
        }
        this.lists[i] = out;
      } catch (err) {
        if (strict || !(err instanceof CalcError)) throw err;
      } finally { for (const j of [1, 2, 3]) delete this.env.vars[`L${j}`]; }
    }
  }

  /** Zellwert, wie ihn der Dateneditor zeigt: einzeilig, höchstens 60 Pixel breit (Ziffer 8, Punkt 4) – IMG_5193: 0.333333 */
  cellText(v: Real): string {
    const t = formatReal(v, this.numMode());
    const width = (u: string) => [...u].reduce((w, ch) => w + (ch === '.' ? 4 : 8), 0);
    if (width(t) <= 60 || !/^-?\d*\.\d+(E-?\d+)?$/.test(t)) return t;
    // Zu lange Dezimalzahl: kürzen. Kleine Werte in Exponentialschreibweise, wenn diese mehr gültige Stellen zeigt;
    // Nullen am Ende der Mantisse entfallen (IMG_5236: 1.1E⁻8, 3.299E⁻7, 4.7E⁻6, 4.23E⁻5; daneben 0.004854 aus HB-Bild 43-201)
    const x = numOf(v);
    let fix = '', pf = 0;
    for (let p = 10; p >= 1; p--) { const u = String(Number(x.toPrecision(p))); if (!u.includes('e') && width(u) <= 60) { fix = u; pf = p; break; } }
    if (Math.abs(x) < 1) for (let q = 10; q > pf; q--) {
      const [m, e] = x.toExponential(q - 1).split('e'), u = `${Number(m)}E${Number(e)}`;
      if (width(u) <= 60) return u;
    }
    return fix || t;
  }
  /** Wert der markierten Zelle in der Bearbeitungszeile: exakt wie gespeichert, Dezimalzahlen in voller Länge (IMG_5193) */
  cellFull(v: Real): string { return isExact(v) ? formatReal(v, this.numMode()) : fullDec(v); }

  /** Rechnet die anstehende Eingabe lange (Integral, Ableitung, Summe, Produkt)? Dann zeigt das Gerät die Sanduhr (IMG_5177, IMG_5181). */
  isSlow(k: Key): boolean {
    if (k !== 'enter' || this.second || this.screen !== 'home') return false;
    const slow = (l: Line): boolean => l.some(n => is2D(n) && (['nderiv', 'fnint', 'nderivT', 'fnintT', 'sum', 'prod'].includes(n.t) || n.k.some(slow)));
    return slow(this.ed.line);
  }
  reset() {
    this.contrast = 0;
    if (this.edHome) { this.ed = this.edHome; this.edHome = null; }
    this.ret = 'home';
    this.lists = [[], [], []];
    this.distVals = {};
    this.nsEq = eqnEditor();
    this.nsBnd = [edOf('~1E99'), edOf('1E99')];
    this.exprEd = new Editor();
    this.funcEds = [new Editor(), new Editor()];
    this.ssKeep = {};
    this.tblEds = [edOf('0'), edOf('1')];
    this.tblAsk = false;
    this.formulas = [null, null, null];
    this.dataFormula = false;
    this.dataCur = { c: 0, r: 0 };
    this.dataTop = 0;
    this.ed.clear();
    this.op = null;
    this.mode = { ...DEFAULT_MODE };
    this.env = this.mkEnv();
    this.history = []; this.histHide = 0;
    this.histSel = null;
    this.screen = 'splash';
  }
}

/** Bei enter bekommt eine gemischte Zahl, die Teil eines längeren Ausdrucks ist, hohe Klammern (HB S. 15, Bild 15-059) */
function autoParens(l: Line): Line {
  const out: Line = [];
  const op = (n?: Line[number]) => !!n && !is2D(n) && ['+', '-', '∗', '/'].includes((n as { s: string }).s);
  l.forEach((n, i) => {
    // Die gemischte Zahl besteht aus den Ziffern davor (ganzzahliger Teil steht im Feld 0 des Elements)
    if (is2D(n) && n.t === 'mixed' && (op(l[i - 1]) || op(l[i + 1]))) out.push(ch('⦅'), n, ch('⦆'));
    else out.push(n);
  });
  return out;
}

/** Dezimalwert in voller Länge (13 Stellen) ohne E-Schreibweise, soweit möglich */
export function fullDec(x: Real): string {
  const v = toDec(x);
  let d = (v.m < 0n ? -v.m : v.m).toString();
  if (v.e < -30 || v.e > 12) return formatReal(R.dec(v), FLOAT);
  if (v.e >= 0) d += '0'.repeat(v.e);
  else {
    d = d.padStart(-v.e + 1, '0');
    d = (d.slice(0, d.length + v.e) + '.' + d.slice(d.length + v.e)).replace(/0+$/, '').replace(/\.$/, '');
  }
  return (v.m < 0n ? '-' : '') + d;
}

/** Ergebnistext → Editorzeile (beim Einfügen aus dem Verlauf) */
export function textToLine(s: string): Line {
  const out: Line = [];
  const m = /^(-?)(.+)\/(\d+)$/.exec(s);
  if (m && !s.includes('E')) {
    const num = m[2].replace(/^\((.*)\)$/, '$1');
    const fr = { t: 'frac' as const, k: [textToLine(num), textToLine(m[3])] };
    if (m[1]) out.push(ch('~'));
    out.push(fr);
    return out;
  }
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '√') {
      let j = i + 1; while (j < s.length && /\d/.test(s[j])) j++;
      out.push({ t: 'sqrt', k: [s.slice(i + 1, j).split('').map(ch)] });
      i = j - 1; continue;
    }
    if (c === '-') { out.push(ch(out.length && !is2D(out[out.length - 1]) && (out[out.length - 1] as { s: string }).s !== 'E' ? '-' : '~')); continue; }
    if (c === '∗') { out.push(ch('∗')); continue; }
    if (/[hbo]/.test(c) && i === s.length - 1 && /^[0-9Ａ-Ｆ]+[hbo]$/.test(s)) { out.push(ch('#' + c)); continue; }
    out.push(ch(c));
  }
  return out;
}

/** Ergebnistext als klassische Eingabezeile: 7/3 → 7⁄3, 4 1/2 → 4␣1⁄2, √2 → √(2) */
export function classicLine(s: string): Line {
  if (/E/.test(s) || /^[0-9Ａ-Ｆ]+[hbo]$/.test(s)) return textToLine(s);
  const out: Line = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '√') {
      let j = i + 1; while (j < s.length && /\d/.test(s[j])) j++;
      out.push(ch('√('), ...s.slice(i + 1, j).split('').map(ch), ch(')'));
      i = j - 1; continue;
    }
    out.push(ch(c === '/' ? '⁄' : c === ' ' ? '␣' : c === '-' ? (out.length ? '-' : '~') : c));
  }
  return out;
}

/** Regressionskoeffizient mit der größten Genauigkeit, die in 12 Zeichen passt (IMG_5214: a=1.6428571429) [offen: Regel aus einem Foto] */
export function coefText(v: Real, width = 12): string {
  const t = formatReal(v, FLOAT);
  if (isExact(v) || /E/.test(t)) return t;
  const full = fullDec(v);
  if (full.length <= width) return full;
  for (let p = 13; p >= 1; p--) { const u = String(Number(Number(full).toPrecision(p))); if (u.length <= width) return u; }
  return t;
}

/** leere Gleichung des numerischen Lösers, Cursor in der linken Seite */
function eqnEditor(): Editor { const e = new Editor(); e.line = [{ t: 'eqn', k: [[], []] }]; e.cur = { path: [[0, 0]], pos: 0 }; return e; }
/** Editor mit vorbelegtem Text */
function edOf(t: string): Editor { const e = new Editor(); for (const c of t) e.type(c); return e; }
/**
 * Regressionsgleichung als Rechenzeile für f(x) oder g(x) (HB S. 40–41, Bild 42-192: f(x)=9.8752598…).
 * [offen: genaue Schreibweise am Gerät, im Handbuch ist nur der Anfang zu sehen]
 */
export function regLine(kind: RegKind, co: string[]): Line {
  const num = (t: string): Line => [...t].map(c => ch(c === '-' ? '~' : c));
  const pow = (e: string): Node => ({ t: 'pow', k: [num(e)] });
  const [a, b, c, d] = co.map(num);
  const X = ch('x'), P = ch('+'), M = ch('∗');
  switch (kind) {
    case 'lin': return [...a, X, P, ...b];
    case 'prop': return [...a, X];
    case 'recip': return [{ t: 'frac', k: [a, [X]] }, P, ...b];
    case 'quad': return [...a, X, pow('2'), P, ...b, X, P, ...c];
    case 'cubic': return [...a, X, pow('3'), P, ...b, X, pow('2'), P, ...c, X, P, ...d];
    case 'ln': return [...a, P, ...b, ch('ln('), X, ch(')')];
    case 'pwr': return [...a, M, X, { t: 'pow', k: [b] }];
    case 'exp': return [...a, M, ...b, { t: 'pow', k: [[X]] }];
    default: return [...a, M, { t: 'expE', k: [[...b, X]] }];
  }
}
