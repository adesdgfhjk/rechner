// Tastenraster nach Spezifikation 04, 4.1 (Foto IMG_4995)
import type { Key } from '../machine/calc';

export type KeyDef = { id: Key; main: string; second?: string; kind: 'fn' | 'digit' | 'op' | 'second' | 'clear' };

// HTML-Beschriftungen; □ = Platzhalterkästchen
const BX = '<span class="bx"></span>';
export const ROWS: (KeyDef | null)[][] = [
  [{ id: '2nd', main: '2nd', kind: 'second' }, { id: 'mode', main: 'mode', second: 'quit', kind: 'fn' }, { id: 'del', main: 'delete', second: 'insert', kind: 'fn' }, null, null],
  [{ id: 'lnlog', main: 'ln log', second: `<i>d</i>/<i>dx</i>${BX}`, kind: 'fn' }, { id: 'math', main: 'math', second: 'matrix', kind: 'fn' }, { id: 'data', main: 'data', second: 'stat-reg/distr', kind: 'fn' }, null, null],
  [{ id: 'exp', main: `e<sup>${BX}</sup>10<sup>${BX}</sup>`, second: `∫${BX}${BX}<i>dx</i>`, kind: 'fn' }, { id: 'ee', main: 'EE', second: 'vector', kind: 'fn' }, { id: 'fact', main: '<span class="fact">!<span class="st"><span>nCr</span><span>nPr</span></span></span>', second: 'random', kind: 'fn' }, { id: 'table', main: 'table', second: 'expr-eval', kind: 'fn' }, { id: 'clear', main: 'clear', kind: 'clear' }],
  [{ id: 'pi', main: '<i>π</i><span class="st sm"><i>e</i><i>i</i></span>', second: 'complex', kind: 'fn' }, { id: 'sin', main: '<span class="st"><span>sin</span><span>sin<sup>-1</sup></span></span>', second: 'num-solv', kind: 'fn' }, { id: 'cos', main: '<span class="st"><span>cos</span><span>cos<sup>-1</sup></span></span>', second: 'poly-solv', kind: 'fn' }, { id: 'tan', main: '<span class="st"><span>tan</span><span>tan<sup>-1</sup></span></span>', second: 'sys-solv', kind: 'fn' }, { id: 'div', main: '÷', second: '%', kind: 'op' }],
  [{ id: 'pow', main: `<i>x</i><sup>${BX}</sup>`, second: `<sup>${BX}</sup>√‾`, kind: 'fn' }, { id: 'frac', main: `<span class="fr">${BX}<span class="bar"></span>${BX}</span>`, second: `<span class="fr sm">1<span class="bar"></span>${BX}</span>`, kind: 'fn' }, { id: 'lpar', main: '(', second: 'constants', kind: 'fn' }, { id: 'rpar', main: ')', second: 'op', kind: 'fn' }, { id: 'mul', main: '×', second: 'set op', kind: 'op' }],
  [{ id: 'sq', main: '<i>x</i><sup>2</sup>', second: '√‾', kind: 'fn' }, { id: '7', main: '7', second: `${BX}<span class="fr sm">${BX}<span class="bar"></span>${BX}</span>`, kind: 'digit' }, { id: '8', main: '8', second: 'convert', kind: 'digit' }, { id: '9', main: '9', second: 'base n', kind: 'digit' }, { id: 'sub', main: '−', second: '<span class="tri l"></span><span class="ct"></span>', kind: 'op' }],
  [{ id: 'xvar', main: '<i>x</i><span class="st sm"><i>yzt</i><i>abcd</i></span>', second: 'clear var', kind: 'fn' }, { id: '4', main: '4', second: 'D', kind: 'digit' }, { id: '5', main: '5', second: 'E', kind: 'digit' }, { id: '6', main: '6', second: 'F', kind: 'digit' }, { id: 'add', main: '+', second: '<span class="ct"></span><span class="tri r"></span>', kind: 'op' }],
  [{ id: 'sto', main: 'sto→', second: 'recall', kind: 'fn' }, { id: '1', main: '1', second: 'A', kind: 'digit' }, { id: '2', main: '2', second: 'B', kind: 'digit' }, { id: '3', main: '3', second: 'C', kind: 'digit' }, { id: 'toggle', main: '◀▶≈', second: 'f◀▶d', kind: 'op' }],
  [{ id: 'on', main: 'on', second: 'off', kind: 'fn' }, { id: '0', main: '0', second: 'reset', kind: 'digit' }, { id: 'dot', main: '.', second: ',', kind: 'digit' }, { id: 'neg', main: '(−)', second: 'answer', kind: 'digit' }, { id: 'enter', main: 'enter', kind: 'op' }],
];
