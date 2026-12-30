// Testkatalog über Tastenfolgen (Spezifikation 05), Ausgabe wie auf dem Display
import { Calc, Key } from '../src/machine/calc';
import { render } from '../src/machine/screen';
import { ERR_TEXT } from '../src/num/errors';
import { BIG, textWidth } from '../src/lcd/font';

/** Tastenfolge: Leerzeichen-getrennt; Ziffernfolgen werden zerlegt; 2nd als "2nd" */
function keys(c: Calc, seq: string) {
  for (const t of seq.trim().split(/\s+/)) {
    if (/^\d+$/.test(t) && t.length > 1) for (const d of t) c.press(d as Key);
    else c.press(t as Key);
  }
}
const last = (c: Calc) => c.displayText(c.history[c.history.length - 1]);
function calc(seq: string, setup?: (c: Calc) => void) { const c = new Calc(); setup?.(c); keys(c, seq); return c; }
const c2 = (seq: string) => last(calc(seq));

const cases: [string, string, string][] = [
  ['G01', 'frac 1 down 2 right add frac 1 down 3 right enter', '5/6'],
  ['G02', '2nd sq 8 enter', '2√2'],
  ['G03', 'frac 3 down 4 right add 1 2nd 7 7 down 12 right enter', '7/3'],
  ['G04', '9 frac 2 right math 1 enter', '4 1/2'],
  ['G05', 'frac 1 dot 2 add 1 dot 3 down 4 right enter', '0.625'],
  ['G06', '2 2nd div mul 150 enter', '3'],
  ['G09', '2 pow 3 pow 2 enter', '512'],
  ['G10', '3 sq sq enter', '81'],
  ['G11', 'neg 3 sq enter', '-9'],
  ['G12', '10 pow neg 2 enter', '1/100'],
  ['G13', '6 2nd pow 64 enter', '2'],
  ['P01', 'pi mul 12 sq enter', '144π'],
  ['T02', 'tan tan 1 rpar enter', '45'],
  ['T02b', '5 mul cos 60 rpar enter', '5/2'],
  ['L01', 'lnlog lnlog 1 rpar enter', '0'],
  ['L03', 'lnlog lnlog lnlog 7 right 8 enter', '1.068621561'],
  ['L02', 'exp exp 2 right enter', '100'],
  ['E45', 'exp 45 right enter', '3.493427106E19'],
  ['D1', '1 dot 5 math right right 6 enter', '1°30′0″'],
  ['M03', '253 math 4 enter', '11∗23'],
  ['N06', 'math right 8 17 2nd dot 12 rpar enter', '5'],
  ['ANS', '3 enter add 4 enter', '7'],
  ['DIV', '1 div 3 enter', '0.333333333'],
  ['REC', '2nd frac', ''],
];
describe('Tastenfolgen', () => {
  for (const [id, seq, want] of cases.filter(c => c[2])) test(`${id}: ${seq}`, () => expect(last(calc(seq))).toBe(want));

  test('Operator auf leerer Zeile setzt ans davor, auch ohne Verlauf', () => {
    for (const k of ['sq', 'add', 'mul', 'pow', 'fact'] as Key[]) expect(calc(k).ed.line[0]).toEqual({ t: 'c', s: 'ans' });
    expect(last(calc('sq enter'))).toBe('0');
    expect(last(calc('5 enter clear clear sq enter'))).toBe('25');
  });
  test('recall fügt den Wert ein, unabhängig von der Notation', () => {
    expect(last(calc('15 sto xvar enter 2nd sto enter sq enter'))).toBe('225');
    const c = calc('350 mul 560 sto xvar enter mode down right right enter clear 150 mul 2nd sto enter');
    expect(c.ed.line.map(n => (n as { s: string }).s).join('')).toBe('150∗196000');
  });
  test('rand mit Startwert wie im Handbuch S. 44', () => {
    const c = calc('5 sto 2nd fact 1 enter 2nd fact 1 enter');
    expect(last(c)).toBe('0.000093165');
    keys(c, '2nd fact 2 3 2nd dot 5 rpar enter');
    expect(last(c)).toBe('5');
  });
  test('Umwandlungstaste legt eine Zeile „Ergebnis↔“ an', () => {
    const c = calc('2nd sq 8 right enter toggle');
    expect(c.history.length).toBe(2);
    expect(last(c)).toBe('2.828427125');
    c.press('toggle');
    expect(c.history.length).toBe(3); // jeder Druck eine neue Zeile (IMG_5110)
    expect(c.history[2].input.map(n => (n as { s: string }).s).join('')).toBe('2.828427124746↔');
    expect(last(c)).toBe('2√2');
  });
  test('Umrechnungen wie im Handbuch S. 71', () => {
    expect(last(calc('lpar neg 22 rpar 2nd 8 2 enter enter'))).toBe('-30');
    expect(last(calc('lpar 60 rpar 2nd 8 3 enter enter'))).toBe('16.66666667');
    expect(last(calc('lpar 200 rpar 2nd 8 5 right enter enter'))).toBe('720000000');
    expect(last(calc('1 2nd 8 1 enter enter'))).toBe('2.54');
    expect(last(calc('1 2nd 8 4 right enter enter'))).toBe('0.000009869');
    const c = calc('2nd 8 1 down down down down'); // zweite Seite
    expect(c.grid!.sel).toBe(8);
    c.press('clear'); expect(c.screen).toBe('menu');
  });
  test('Konstanten wie am Gerät (IMG_5134/5135)', () => {
    expect(last(calc('2nd lpar 1 enter'))).toBe('299792458');
    expect(last(calc('2nd lpar 6 enter'))).toBe('9.10938356E-31');
    expect(last(calc('2nd lpar 1 2nd lpar 6 enter'))).toBe('2.730924488E-22');
    expect(last(calc('2nd lpar up enter enter'))).toBe('8987551787'); // letzter Eintrag: Cc
    expect(last(calc('1 2nd 8 5 down right enter enter'))).toBe('4.1868');
    expect(last(calc('1 2nd 8 5 down down enter enter'))).toBe('0.745699872');
    expect(last(calc('1 2nd 8 3 down down enter enter'))).toBe('3.085677581E16');
    expect(last(calc('1 2nd 8 3 down enter enter'))).toBe('9.460730473E15');
  });
  test('gespeicherte Operation (HB S. 46–47)', () => {
    const c = calc('2nd rpar');
    expect(c.screen).toBe('error'); expect(c.error?.code).toBe('OP_UNDEFINED'); // IMG_5169: Titel Error
    keys(c, 'clear 2nd mul mul 2 add 3 enter');
    expect(c.screen).toBe('msg');
    keys(c, 'clear 4 2nd rpar 2nd rpar 2nd rpar');
    expect(last(c)).toBe('53'); expect(c.history[2].n).toBe(3);
    keys(c, '7 enter 2nd rpar');            // nach einer normalen Rechnung beginnt n wieder bei 1
    expect(last(c)).toBe('17'); expect(c.history[4].n).toBe(1);
    keys(c, '2nd mul clear 2nd mode 2nd rpar'); // clear im Bildschirm op= löscht die Operation
    expect(c.screen).toBe('error');
  });
  test('Zahlensysteme und Logik (HB S. 64–66)', () => {
    const HEX = 'mode down down down down right enter clear ', BIN = 'mode down down down down right right enter clear ';
    expect(last(calc('127 2nd 9 1 enter'))).toBe('7Ｆh');
    expect(last(calc('255 2nd 9 2 enter'))).toBe('11111111b');
    expect(last(calc('neg 1 2nd 9 2 enter'))).toBe('1111111111b');           // Zweierkomplement, 10 Bit
    expect(calc('512 2nd 9 2 enter').error?.code).toBe('OVERFLOW');          // passt nicht in 10 Bit
    expect(last(calc('neg 1 2nd 9 4 enter'))).toBe('7777777777o');           // 30 Bit
    expect(calc('2nd 6 enter').error?.code).toBe('SYNTAX');                  // Hex-Ziffer ohne h im Modus DEC
    expect(last(calc('2nd 6 2nd 9 right 1 add 1 enter'))).toBe('16');        // Fh+1
    expect(last(calc(HEX + '2nd 6 2nd 6 add 1 enter'))).toBe('100h');
    expect(last(calc(HEX + '2nd 6 2nd 6 2nd 9 3 enter'))).toBe('255');       // ▶Dec
    expect(calc(BIN + '12 enter').error?.code).toBe('SYNTAX');               // 2 ist keine Binärziffer
    expect(last(calc(BIN + '10 2nd 9 right 3 enter'))).toBe('1010b');        // 10d im Modus BIN
    expect(last(calc('6 2nd 9 left 1 3 add 1 enter'))).toBe('4');            // and bindet schwächer als +
    expect(calc('1 dot 5 2nd 9 left 1 3 enter').error?.code).toBe('DOMAIN');                // IMG_5144
  });
  test('komplexe Zahlen (HB S. 71–73)', () => {
    const I = 'pi pi pi ';
    expect(last(calc(`lpar 1 add 2 ${I}rpar lpar 3 sub 4 ${I}rpar enter`))).toBe('11+2i');
    expect(last(calc(`lpar 1 add ${I}rpar div lpar 1 sub ${I}rpar enter`))).toBe('i');
    expect(last(calc(`${I}sq enter`))).toBe('-1');                       // reelles Ergebnis ohne i
    expect(last(calc(`1 div ${I}enter`))).toBe('-i');
    expect(last(calc(`lpar 1 add ${I}rpar pow 3 right enter`))).toBe('-2+2i');
    expect(last(calc(`2nd pi 8 5 sub 6 ${I}rpar enter`))).toBe('-6');     // imag(
    expect(calc(`sin ${I}rpar enter`).error?.code).toBe('DATA_TYPE');     // HB S. 76: sin(i)
    expect(calc('2nd sq neg 4 right enter').error?.code).toBe('DOMAIN'); // Modus REAL
    const RECT = 'mode down down down right enter clear ', POLAR = 'mode down down down right right enter clear ';
    expect(last(calc(RECT + '2nd sq neg 4 right enter'))).toBe('2i');
    expect(last(calc(POLAR + `3 add 4 ${I}enter`))).toBe('5∠53.13010235'); // Winkel im Modus DEG
    const RAD = 'mode right enter clear ';
    expect(last(calc(RAD + POLAR + `${I}enter`))).toBe('1∠π/2');          // IMG_6412
    expect(last(calc(RAD + POLAR + `1 sub ${I}enter`))).toBe('√2∠-π/4');
    expect(last(calc(RAD + POLAR + `3 add 4 ${I}enter`))).toBe('5∠0.927295218'); // HB-Bild 73-350
    expect(last(calc(POLAR + `3 add 4 ${I}2nd pi 5 enter`))).toBe('3+4i');  // ▶a+bi
    expect(last(calc(`lpar 1 add ${I}rpar div 2 enter`))).toBe('0.5+0.5i');   // IMG_5175: dezimal, kein Bruch
    expect(last(calc(RECT + '2nd sq neg 2 right enter'))).toBe('√2i'); // Wurzeln bleiben stehen (HB-Bild 67-336, IMG_5268)
    expect(calc('512 2nd 9 2 enter').error?.code).toBe('OVERFLOW');          // IMG_5171
    const m = calc('2nd pi');                                                 // IMG_5172–5174
    expect(m.menu!.tabs).toEqual(['COMPLEX']);
    expect(m.menu!.items[0]).toEqual(['∠', 'polar angle', 'magnitude', '▶r∠θ', '▶a+bi', 'conjugate', 'real', 'imaginary']);
    keys(m, 'down down down down down'); expect([m.menu!.sel, m.menu!.top]).toEqual([5, 3]);
    keys(m, 'down down'); expect([m.menu!.sel, m.menu!.top]).toEqual([7, 5]);
    const c = calc(`3 add 4 ${I}sto xvar enter clear xvar mul 2 enter`);
    expect(last(c)).toBe('6+8i');
  });
  test('Modus CLASSIC (HB S. 4–5, 14–16, 19, 28–30)', () => {
    const CL = 'mode down down down down down right enter clear ';
    expect(last(calc(CL + '2 pow 3 pow 2 enter'))).toBe('64');                 // von links nach rechts (HB S. 8)
    expect(last(calc('2 pow 3 pow 2 enter'))).toBe('512');                     // MathPrint: von rechts nach links
    expect(last(calc(CL + '3 frac 4 add 1 2nd 7 7 frac 12 enter'))).toBe('7/3');
    expect(last(calc(CL + '9 frac 2 math 1 enter'))).toBe('4 1/2');
    expect(last(calc(CL + 'lpar 2 sq sub 1 rpar frac lpar 2 sq add 1 rpar enter'))).toBe('3/5');
    expect(last(calc(CL + '3 2nd pow 64 enter'))).toBe('4');
    expect(last(calc(CL + '2nd sq 16 rpar enter'))).toBe('4');
    expect(last(calc(CL + 'exp 0 rpar enter'))).toBe('1');                     // e^(
    expect(last(calc(CL + 'exp exp 3 rpar enter'))).toBe('1000');              // 10^(
    expect(last(calc(CL + 'lnlog lnlog lnlog 8 2nd dot 2 rpar enter'))).toBe('3'); // logBASE(Wert,Basis)
    expect(last(calc(CL + 'math 5 xvar 2nd dot xvar 2nd dot 1 2nd dot 4 rpar enter'))).toBe('10');  // sum(x,x,1,4)
    expect(last(calc(CL + 'math 6 xvar 2nd dot xvar 2nd dot 1 2nd dot 4 rpar enter'))).toBe('24');  // prod(x,x,1,4)
    expect(last(calc(CL + '2nd exp xvar sq 2nd dot xvar 2nd dot 0 2nd dot 3 rpar enter'))).toBe('9'); // fnInt(x²,x,0,3)
    expect(last(calc(CL + '2nd lnlog xvar sq 2nd dot xvar 2nd dot 3 rpar enter'))).toBe('6');         // nDeriv(x²,x,3)
    expect(last(calc(CL + '2 pi enter'))).toBe('2π');                           // IMG_5182
    expect(last(calc(CL + '2nd sq 2 rpar enter'))).toBe('√2');                 // IMG_5183, Anzeige √(2)
    expect(last(calc(CL + '5 2nd frac enter'))).toBe('1/5');                   // IMG_5184: 5⁻¹
    expect(calc('1 frac 2 enter ' + CL).history.length).toBe(0);               // IMG_5185: Moduswechsel leert den Bildschirm
    expect(calc(CL + '2nd 7 enter').error?.code).toBe('SYNTAX');
    const c = calc(CL + '1 frac 8 enter toggle');
    expect(c.history.length).toBe(2); expect(c.displayText(c.history[1])).toBe('0.125');
  });
  test('Dateneditor: Eingabe, Bewegen, Löschen, Menü CLR (HB S. 47–50, IMG_5189–5192)', () => {
    const c = calc('data');
    expect(c.screen).toBe('data'); expect(c.dataCur).toEqual({ c: 0, r: 0 });
    keys(c, '1 enter 2 enter 3 enter');
    expect(c.lists[0].map(v => c.cellText(v))).toEqual(['1', '2', '3']); expect(c.dataCur.r).toBe(3);   // IMG_5190
    keys(c, 'up up'); expect(c.dataCur.r).toBe(1);                                                       // IMG_5191
    keys(c, 'del'); expect(c.lists[0].map(v => c.cellText(v))).toEqual(['1', '3']); expect(c.dataCur.r).toBe(1); // IMG_5192
    keys(c, '7 enter'); expect(c.lists[0].map(v => c.cellText(v))).toEqual(['1', '7']);                 // überschreibt die markierte Zelle
    keys(c, 'right 1 frac 4 down 2 sq enter'); expect(c.lists[1].map(v => c.cellText(v))).toEqual(['1/4', '4']);
    keys(c, 'right 1 div 3 enter'); expect(c.cellText(c.lists[2][0])).toBe('0.333333'); expect(c.cellFull(c.lists[2][0])).toBe('0.3333333333333'); // IMG_5193
    keys(c, '2nd up'); expect(c.dataCur.r).toBe(0); keys(c, '2nd down'); expect(c.dataCur.r).toBe(1);
    keys(c, '1 div 0 enter'); expect(c.error?.code).toBe('DIV0'); keys(c, 'clear'); expect(c.screen).toBe('data');
    keys(c, 'clear data 2'); expect(c.lists.map(l => l.length)).toEqual([2, 0, 1]);                     // Clear L2
    keys(c, 'data 4'); expect(c.lists.map(l => l.length)).toEqual([0, 0, 0]);                           // Clear ALL
    keys(c, '5 2nd mode'); expect(c.screen).toBe('home'); expect(c.ed.isEmpty()).toBe(true);
    keys(c, '2 add 3 enter'); expect(last(c)).toBe('5');
  });
  test('Dateneditor: Sortieren und Summe (HB S. 49–50, IMG_5195/5196)', () => {
    const c = calc('data data 4 3 enter 1 enter 2 enter data left 1');
    expect(c.screen).toBe('wiz'); expect(c.wiz!.title).toBe('SORT SMALL-LARGE');
    expect(c.wiz!.rows.map(r => r.sel)).toEqual([0, 1]);                         // Quelle L1, Ziel L2 (IMG_5195)
    keys(c, 'enter enter enter');
    expect(c.screen).toBe('data'); expect(c.dataCur).toEqual({ c: 1, r: 0 });   // IMG_5196
    expect(c.lists[0].map(v => c.cellText(v))).toEqual(['3', '1', '2']);
    expect(c.lists[1].map(v => c.cellText(v))).toEqual(['1', '2', '3']);
    keys(c, 'data left 2'); expect(c.wiz!.title).toBe('SORT LARGE-SMALL'); expect(c.wiz!.rows.map(r => r.sel)).toEqual([0, 1]); // IMG_5198: Vorbelegung L1 → L2, obwohl L2 markiert ist
    keys(c, 'enter right enter enter');                                          // Ziel auf L3 stellen
    expect(c.lists[2].map(v => c.cellText(v))).toEqual(['3', '2', '1']);
    keys(c, 'data left 4 enter enter');                                          // Summe von L1 (Vorbelegung)
    expect(c.wiz!.info).toBe('SUM OF LIST=6');
    keys(c, 'right right right enter enter');                                    // in z speichern
    expect(c.screen).toBe('data');
    keys(c, '2nd mode xvar xvar xvar enter'); expect(last(c)).toBe('6');
    const d = calc('data 1 enter data left 1 clear'); expect(d.screen).toBe('wiz');  // clear tut im Assistenten nichts (Philipp 13.12.)
    keys(d, '2nd mode'); expect(d.screen).toBe('home');                               // quit verlässt auch den Listen-Bildschirm (IMG_6396)
  });
  test('Dateneditor: Folge füllen (HB S. 49–50, Bilder 49-229 … 50-231)', () => {
    const c = calc('data data left 3 right right enter pi xvar enter 1 enter 4 enter 1 enter enter');
    expect(c.screen).toBe('data'); expect(c.dataCur).toEqual({ c: 2, r: 0 });
    expect(c.lists[2].map(v => c.cellText(v))).toEqual(['π', '2π', '3π', '4π']);
    keys(c, 'data left 3 enter xvar sq enter 1 enter 9 enter 2 enter enter');   // x² für x = 1, 3, 5, 7, 9 nach L1
    expect(c.lists[0].map(v => c.cellText(v))).toEqual(['1', '9', '25', '49', '81']);
    keys(c, 'data left 3 enter xvar enter 1 enter 99 enter 1 enter enter');     // mehr als 50 Werte
    expect(c.error?.code).toBe('LIST_DIM'); keys(c, 'clear'); expect(c.screen).toBe('data');   // IMG_5200
    keys(c, 'data left 3 enter'); expect(c.wiz!.fields!.map(f => f.text.join(''))).toEqual(['', '0', '1', '1']); // Vorbelegung (IMG_5199)
    keys(c, 'xvar add 1 enter enter enter enter enter');                         // x+1 für x = 0, 1 mit den vorbelegten Werten
    expect(c.lists[0].map(v => c.cellText(v))).toEqual(['1', '2']);
    keys(c, '7 enter'); expect(c.cellText(c.lists[0][0])).toBe('7');             // Bearbeitungszeile arbeitet danach wieder normal
  });
  test('Dateneditor: Listenformeln (HB S. 48–51, Bilder 49-225 … 51-241)', () => {
    const c = calc('data data 4 data right 5 8 down neg 1 down 4 down right data right 1 9 div 5 mul data 1 add 32 enter');
    expect(c.lists[1].map(v => c.cellText(v))).toEqual(['46.4', '30.2', '39.2']);      // L2 = 9/5∗L1+32
    keys(c, 'left down down down 21 enter');                                           // neuer Wert in L1 → L2 rechnet nach
    expect(c.lists[1].map(v => c.cellText(v))).toEqual(['46.4', '30.2', '39.2', '69.8']);
    keys(c, 'up right enter 2nd right sto xvar xvar xvar enter');                      // 69.8 → z
    expect(c.lists[1].length).toBe(4);                                                 // die Formel-Liste bleibt unverändert
    keys(c, 'data right 1 data 2 enter'); expect(c.error?.code).toBe('FORMULA');       // L2 = L2: Zirkelverweis (IMG_5201)
    keys(c, 'clear clear 2nd mode'); expect(c.screen).toBe('home');
    keys(c, 'xvar xvar xvar enter'); expect(last(c)).toBe('69.8');
    keys(c, 'data'); expect(c.screen).toBe('data');
    keys(c, 'right right 2nd sto 3 enter'); expect(c.cellText(c.lists[2][0])).toBe('69.8'); // recall z in die Bearbeitungszeile, dann in L3
    keys(c, '1 frac 4 enter up toggle'); expect(c.dataDec).toBe(true);    // ◀▶≈ auf der Zelle
    keys(c, 'toggle'); expect(c.cellText(c.lists[2][1])).toBe('1/4');
    keys(c, 'data right 3 left 2nd up 7 enter'); expect(c.formulas[1]).toBe(null);      // Clear L2 Frmla: Werte bleiben, Zelle wieder frei
    expect(c.cellText(c.lists[1][0])).toBe('7');
  });
  test('Statistik mit einer Liste (HB S. 35–37, IMG_5202–5206)', () => {
    const c = calc('data data 4 1 enter 2 enter 4 enter 7 enter 2nd mode 2nd data 2 down down enter');
    expect(c.screen).toBe('menu'); expect(c.menu!.tabs).toEqual(['1-Var:L1,1']);
    expect(c.menu!.items[0]).toEqual(['n=4', '\ue019=3.5', 'Sx=2.645751311', 'σx=2.291287847', '∑x=14', '∑x²=70', 'minX=1', 'Q1=1.5', 'Med=3', 'Q3=5.5', 'maxX=7']);
    keys(c, '3 mul 2 enter'); expect(last(c)).toBe('5.291502622');                // Sx∗2
    keys(c, '2nd data 1 down down down down down down down enter enter'); expect(last(c)).toBe('1.5'); // StatVars → Q1
    const d = calc('data data 4 45 enter 55 enter right 1 enter 3 enter 2nd mode 2nd data 2 enter right right enter enter'); // Häufigkeiten aus L2
    expect(d.menu!.tabs).toEqual(['1-Var:L1,L2']); expect(d.menu!.items[0].slice(0, 2)).toEqual(['n=4', '\ue019=52.5']);
    const e = calc('2nd data 2 down down enter'); expect(e.error?.code).toBe('STATISTICS');   // leere Liste (IMG_5210)
    const f = calc('2nd data 1'); expect(f.screen).toBe('msg'); expect(f.msg).toEqual(['Calculate', '1-Var,2-Var Stat', 'or a regression.']); // IMG_5209
  });
  test('Statistik mit zwei Listen (HB S. 37–38, IMG_5211–5217)', () => {
    const c = calc('data data 4 1 enter 2 enter 4 enter right 3 enter 5 enter 8 enter 2nd mode 2nd data 3 down down down enter');
    expect(c.menu!.tabs).toEqual(['2-Var:L1,L2,1']);
    expect(c.menu!.items[0]).toEqual(['n=3', '\ue019=2.3333333333', 'Sx=1.527525232', 'σx=1.247219129', '\ue01a=5.3333333333', 'Sy=2.516611478', 'σy=2.054804668',
      '∑x=7', '∑x²=21', '∑y=16', '∑y²=98', '∑xy=45', 'a=1.6428571429', 'b=1.5', 'r²=0.994360902' /* die letzte Ziffer liegt am Gerät hinter dem Bildrand */, 'r=0.997176465', "x'(", "y'(", 'minX=1', 'maxX=4', 'minY=3', 'maxY=8']);
    keys(c, 'up up up up up enter 4 rpar enter'); expect(last(c)).toBe('8.071428571');   // y'(4) = a∗4+b
    keys(c, '2nd data 1 up up up up up up enter 8 rpar enter'); expect(last(c)).toBe('3.956521739'); // x'(8)
    keys(c, '2nd data 1 down down down down down down down down down down down down enter mul 14 enter'); expect(last(c)).toBe('23'); // a∗14: a ist intern genau 23/14
  });
  test('Matrizen (HB S. 54–56, IMG_5271–5275)', () => {
    // [A] = 1 2 / 3 4 anlegen: EDIT, Größe 2×2, Werte in Leserichtung
    const A = '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter 2nd mode ';
    const txt = (c: ReturnType<typeof calc>) => c.mxMat().map(r => r.map(v => c.cellText(v)).join(' ')).join(' / ');
    const c = calc(A);
    expect(c.screen).toBe('home');
    expect(c.mats['[A]']!.map(r => r.map(v => c.cellText(v)).join(' ')).join(' / ')).toBe('1 2 / 3 4');
    // NAMES zeigt die Größe (IMG_5272)
    keys(c, '2nd math'); expect(c.menu!.items[0].slice(0, 3)).toEqual(['[A] 2\ue0222', '[B]', '[C]']);
    // [A] enter: Ergebnis im Matrix-Bildschirm als Ans (IMG_5274); Pfeile bewegen die Markierung, Eingabe ist gesperrt
    keys(c, '1 enter'); expect(c.screen).toBe('matrix'); expect(c.mx).toEqual({ name: 'Ans', r: 0, c: 0, view: true, vec: false }); expect(txt(c)).toBe('1 2 / 3 4');
    keys(c, 'down right 9 enter'); expect(c.mx.r).toBe(1); expect(c.mx.c).toBe(1); expect(txt(c)).toBe('1 2 / 3 4');
    keys(c, '2nd mode'); expect(c.screen).toBe('home'); expect(last(c)).toBe('[Ans]'); // Protokolleintrag (IMG_6151)
    keys(c, '2nd math'); expect(c.menu!.items[0][3]).toBe('[Ans] 2\ue0222'); expect(c.menu!.items[2][0]).toBe('[A] 2\ue0222'); keys(c, '2nd mode'); // IMG_6152, IMG_6147
    // Determinante, Transponierte, Inverse, rref (Bilder 56-261 … 56-268)
    keys(c, '2nd math right 1 2nd math 1 rpar enter'); expect(last(c)).toBe('-2');
    keys(c, '2nd math 1 2nd math right 2 enter'); expect(txt(c)).toBe('1 3 / 2 4');
    keys(c, '2nd mode 2nd math 1 2nd math right 3 enter'); expect(txt(c)).toBe('-2 1 / 3/2 -1/2');
    keys(c, '2nd mode 2nd math right 5 2nd math 1 rpar enter'); expect(txt(c)).toBe('1 0 / 0 1');
    // Rechnen: 2[A]+[A][I2], [A]², [Ans]
    keys(c, '2nd mode 2 2nd math 1 add 2nd math 1 2nd math 5 enter'); expect(txt(c)).toBe('3 6 / 9 12');
    keys(c, '2nd mode 2nd math 4 sub 2nd math 1 enter'); expect(txt(c)).toBe('2 4 / 6 8');
    keys(c, '2nd mode 2nd math 1 sq enter'); expect(txt(c)).toBe('7 10 / 15 22');
    keys(c, '2nd mode');
    // Fehler: falsche Größe (IMG_5275), nicht definierte Matrix, singuläre Matrix, Matrix in einer Zahlenfunktion
    const err = (seq: string) => { const e = calc(A + seq); return e.error?.code; };
    expect(err('2nd math 1 add 2nd math 6 enter')).toBe('DIM_MISMATCH');
    expect(err('2nd math 2 enter')).toBe('UNDEFINED');
    expect(err('lpar 2nd math 1 sub 2nd math 1 rpar 2nd math right 3 enter')).toBe('SINGULAR');
    expect(err('sin 2nd math 1 rpar enter')).toBe('DATA_TYPE');
    expect(err('2nd math 1 div 2 enter')).toBe('DATA_TYPE');
    // Größe ändern: vorhandene Werte bleiben, neue Zellen sind 0; die Größenseite zeigt die aktuelle Größe
    keys(c, '2nd math left 1'); expect(c.wiz!.rows.map(r => r.sel)).toEqual([1, 1]);
    keys(c, 'right enter enter enter'); expect(c.mx.view).toBe(false); expect(txt(c)).toBe('1 2 / 3 4 / 0 0');
    // ◀▶ in der Zeile, ▲ zurück in Leserichtung; Brucheingabe
    keys(c, 'right'); expect(c.mx.c).toBe(1); keys(c, 'down'); expect([c.mx.r, c.mx.c]).toEqual([1, 1]); keys(c, 'up'); expect([c.mx.r, c.mx.c]).toEqual([0, 1]); // Pfeile in ihre Richtung (IMG_6150)
    keys(c, '1 frac 4 enter'); expect(txt(c)).toBe('1 1/4 / 3 4 / 0 0'); expect([c.mx.r, c.mx.c]).toEqual([1, 0]); // enter: Leserichtung (IMG_6153)
    // Reset löscht die Matrizen
    keys(c, '2nd mode 2nd 0 2 2nd math'); expect(c.menu!.items[0][0]).toBe('[A]');
  });
  test('Vektoren (HB S. 56–59)', () => {
    // [u] = [1/2 8], [v] = [2 3]; das Menü lässt sich direkt aus dem Vektor-Bildschirm öffnen
    const UV = '2nd ee left enter right enter enter 1 frac 2 enter 8 enter 2nd ee left down enter right enter enter 2 enter 3 enter 2nd mode ';
    const txt = (c: ReturnType<typeof calc>) => c.mxMat().map(r => r.map(v => c.cellText(v)).join(' ')).join(' / ');
    const c = calc(UV);
    expect(c.vecs['[u]']!.map(v => c.cellText(v))).toEqual(['1/2', '8']);
    // [u]+[v] (Bild 58-275): Ergebnis als Ans im Vektor-Bildschirm, Protokolleintrag [Ans]
    keys(c, '2nd ee 1 add 2nd ee 2 enter'); expect(c.screen).toBe('matrix'); expect(c.mx.vec).toBe(true); expect(txt(c)).toBe('5/2 11');
    keys(c, '2nd mode'); expect(last(c)).toBe('[Ans]');
    // DotP und norm (Bilder 58-278, 59-279)
    keys(c, '2nd ee right 1 2nd ee 1 2nd dot 2nd ee 2 rpar enter'); expect(last(c)).toBe('25');
    keys(c, '2nd ee right 3 2nd ee 2 rpar enter'); expect(last(c)).toBe('√13');
    // Zahl × Vektor, Vektor − Vektor, [Ans] weiterverwenden
    keys(c, '2 2nd ee 2 sub 2nd ee 1 enter'); expect(txt(c)).toBe('7/2 -2');
    keys(c, '2nd mode 2nd ee 4 add 2nd ee 2 enter'); expect(txt(c)).toBe('11/2 1');
    // Kreuzprodukt zweier zweidimensionaler Vektoren: z-Komponente 1/2·3 − 8·2
    keys(c, '2nd mode 2nd ee right 2 2nd ee 1 2nd dot 2nd ee 2 rpar enter'); expect(txt(c)).toBe('0 0 -29/2');
    keys(c, '2nd mode');
    // Matrix × Vektor: Vektor als Spalte
    keys(c, '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter 2nd mode 2nd math 1 2nd ee 2 enter');
    expect(c.mx.vec).toBe(true); expect(txt(c)).toBe('8 18');
    keys(c, '2nd mode');
    // Fehler: verschiedene Dimension, Vektor mal Vektor, nicht definiert
    const err = (seq: string) => calc(UV + seq).error?.code;
    expect(err('2nd ee left 3 right right enter enter 2nd mode 2nd ee 1 add 2nd ee 3 enter')).toBe('DIM_MISMATCH');
    expect(err('2nd ee 1 mul 2nd ee 2 enter')).toBe('DATA_TYPE');
    expect(err('2nd ee 3 enter')).toBe('UNDEFINED');
    expect(err('2nd ee left 3 right right enter enter 2nd mode 2nd ee right 2 2nd ee 1 2nd dot 2nd ee 3 rpar enter')).toBe('INVALID_DIM'); // IMG_6156
    // Menü zeigt die Dimension (IMG_6155)
    keys(c, '2nd ee'); expect(c.menu!.items[0][0]).toBe('[u] dim=2');
  });
  test('Numerischer Gleichungslöser: 2nd sin (HB S. 59–60)', () => {
    // ½x²−5a = 6x−b mit x = 1/2, a = 2/3, Startwert b = 1/4: b = 149/24 (Bilder 60-289, 60-290)
    const E = '2nd sin 1 frac 2 right xvar sq sub 5 xvar xvar xvar xvar xvar right right 6 xvar sub xvar xvar xvar xvar xvar xvar ';
    const c = calc(E + 'enter 1 frac 2 right enter 2 frac 3 right enter 1 frac 4 right enter');
    expect(c.wiz!.id).toBe('nsel'); expect(c.wiz!.rows[0].opts).toEqual(['x', 'a', 'b']); // Reihenfolge des Auftretens
    keys(c, 'right right enter'); expect(c.wiz!.id).toBe('nbnd'); expect(c.wiz!.fields!.map(f => f.label + f.text.join(''))).toEqual(['LOWER=⁻1E99', 'UPPER=1E99']);
    keys(c, 'down down enter');
    expect(c.screen).toBe('nsolv'); expect(c.ns.step).toBe('sol'); expect(c.ns.sol!.diff).toBe('0'); expect(c.ns.sol!.exact).toBe(true);
    expect(c.valueText(c.ns.sol!.value)).toBe('149/24');
    keys(c, 'toggle'); expect(c.ns.sol!.showExact).toBe(true);
    // die Variablen behalten ihre Werte, auch die Lösung
    keys(c, '2nd mode xvar xvar xvar xvar xvar xvar enter'); expect(last(c)).toBe('149/24');
    keys(c, 'xvar enter'); expect(last(c)).toBe('1/2');
    // die Gleichung bleibt gespeichert; clear leert sie
    keys(c, '2nd sin enter'); expect(c.ns.step).toBe('var'); expect(c.ns.vars).toEqual(['x', 'a', 'b']);
    keys(c, 'up clear enter'); expect(c.error!.code).toBe('INVALID_EQ'); keys(c, 'clear'); expect(c.screen).toBe('nsolv'); expect(c.ns.step).toBe('eq'); // linke Seite leer (HB S. 76)
    expect((c.nsEq.line[0] as { k: unknown[][] }).k.map(k => k.length)).toEqual([0, 4]); // clear leert nur die Seite mit dem Cursor
    keys(c, '2nd mode'); expect(c.screen).toBe('home');
    // x² = 2: Startwert 1 → positive Lösung; mit Grenzen [−10, 0] die negative
    const Q = '2nd sin xvar sq right 2 enter ';
    const p = calc(Q + '1 enter enter down down enter');
    expect(c.valueText.call(p, p.ns.sol!.value)).toBe('1.414213562373'); expect(p.ns.sol!.exact).toBe(false);
    const n = calc(Q + 'neg 3 enter enter neg 10 enter 0 enter enter'); // der Startwert muss in den Grenzen liegen (HB S. 74)
    expect(n.valueText(n.ns.sol!.value)).toBe('-1.414213562373');
    // nach der Lösung: SOLVE AGAIN / QUIT (IMG_6159)
    keys(n, 'enter'); expect(n.ns.step).toBe('again'); keys(n, 'up'); expect(n.ns.step).toBe('sol');
    keys(n, 'enter enter'); expect(n.ns.step).toBe('eq'); expect(n.screen).toBe('nsolv');
    keys(p, 'enter right enter'); expect(p.screen).toBe('home');
    // Startwert −5 führt zur negativen Lösung (IMG_6158)
    const m5 = calc(Q + 'neg 5 enter enter enter enter enter'); expect(m5.valueText(m5.ns.sol!.value)).toBe('-1.414213562373');
    // keine Lösung: x² = −1; Grenzen vertauscht
    expect(calc('2nd sin xvar sq right neg 1 enter 1 enter enter down down enter').error!.code).toBe('NO_SOLUTION');
    expect(calc(Q + '1 enter enter 5 enter 0 enter enter').error!.code).toBe('BOUNDS');
    // der Cursor lässt sich nicht aus der Gleichung bewegen, die Gleichung nicht löschen
    const g = calc('2nd sin left left del del right right right right'); expect(g.nsEq.line.length).toBe(1); expect(g.nsEq.cur.path.length).toBe(1);
  });
  test('Fehlermeldungen des Handbuchs (HB S. 74–78)', () => {
    const err = (s: string) => calc(s).error?.code;
    // Gleichungslöser: ohne Variable, Startwert außerhalb der Grenzen, Polstelle
    expect(err('2nd sin 1 right 2 enter')).toBe('INVALID_EQ');
    const q = calc('2nd sin 1 right 2 enter 2nd mode'); expect(q.screen).toBe('home'); expect(q.ed.isEmpty()).toBe(true);
    expect(err('2nd sin xvar sq right 2 enter 9 enter enter 0 enter 5 enter enter')).toBe('BAD_GUESS');
    expect(err('2nd sin 1 div xvar right right 0 enter 0 enter enter down down enter')).toBe('MAX_ITER'); // IMG_6411; der erste ▶ schließt nur die Taste x ab
    expect(err('2nd sin 1 div xvar right right 0 enter 1 enter enter neg 1 enter 2 enter enter')).not.toBe(undefined);
    // Listenformel ohne Listennamen
    expect(err('data data right 1 5 enter')).toBe('FORMULA');
    // Verteilungen, Häufigkeiten, Folge
    expect(err('2nd data right 4 enter 5 enter 2 enter 1 enter enter')).toBe('PROBABILITY');
    expect(err('2nd data right 6 enter 0 enter 3 enter enter')).toBe('MEAN');
    expect(err('data 5 enter 6 enter right neg 1 enter 2 enter 2nd mode 2nd data 2 enter right right enter enter')).toBe('FREQUENCY');
    expect(err('data data left 3 enter xvar enter 1 enter 5 enter 0 enter enter')).toBe('STEP0');
    // Apps, die es nur im Modus DEC gibt
    const HEX = 'mode down down down down right enter clear ';
    for (const s of ['table', 'data', '2nd table', '2nd 8', '2nd data', '2nd sin', '2nd cos', '2nd tan', '2nd math', '2nd ee']) expect(err(HEX + s)).toBe('CHANGE_MODE');
    const h = calc(HEX + '1 2 data clear'); expect(h.screen).toBe('home'); expect(h.ed.line.length).toBe(2); // Eingabe bleibt
    expect(err(HEX + 'math')).toBe(undefined); expect(err('data')).toBe(undefined);
    for (const l of Object.values(ERR_TEXT)) for (const t of l) expect(textWidth(BIG, t)).toBeLessThanOrEqual(192);
  });
  test('Polynom-Löser: lange komplexe Lösung mit Bruch, seitlich verschiebbar (IMG_6408, 6409)', () => {
    const c = calc('2nd cos 2 clear 1 enter 0 enter 0 enter neg 1 enter');
    expect(c.ps.roots.map((_, i) => c.psRootText(i))).toEqual(['1', '-1/2+0.866025404i', '-1/2-0.866025404i']);
    keys(c, 'right'); expect(c.ps.sx).toBe(0);           // x1=1 passt ganz
    keys(c, 'down right'); expect(c.ps.sx).toBe(12);
    keys(c, 'left left'); expect(c.ps.sx).toBe(0);
    keys(c, 'right right right right right right right'); const max = c.ps.sx; keys(c, 'right'); expect(c.ps.sx).toBe(max);
    keys(c, 'down'); expect(c.ps.sx).toBe(0);
  });
  test('◂▸≈ in einer Matrix-Zelle: Dezimalzahl nur unten (Philipp 30.12.)', () => {
    const c = calc('2nd math left enter down down enter 1 frac 3 enter toggle');
    expect(c.dataDec).toBe(true); expect(c.cellFull(c.mxMat()[0][0])).toBe('1/3');
    keys(c, 'enter'); expect(c.dataDec).toBe(false);
  });
  test('Wert in einer Formel-Liste überschreiben: Zelle neu, Formel weg (IMG_6405)', () => {
    const c = calc('data data 4 1 enter 2 enter right data right 1 data 1 add 1 enter enter 9 enter');
    expect(c.lists[1].map(v => c.cellText(v))).toEqual(['9', '3']);
    expect(c.formulas[1]).toBe(null); expect(c.dataCur).toEqual({ c: 1, r: 1 });
  });
  test('◂▸≈ im Listen-Bildschirm: Dezimalzahl nur in der untersten Zeile (IMG_6404)', () => {
    const c = calc('data data 4 1 frac 3 enter up toggle');
    expect(c.dataDec).toBe(true); expect(c.cellText(c.lists[0][0])).toBe('1/3');
    keys(c, 'toggle'); expect(c.dataDec).toBe(false);
    keys(c, 'toggle enter'); expect(c.dataDec).toBe(false); expect(c.ed.line.map(n => (n as { s: string }).s).join('')).toBe('1⁄3');
  });
  test('Polynom-Löser: 2nd cos (HB S. 60–61)', () => {
    const roots = (c: ReturnType<typeof calc>) => c.ps.roots.map((_, i) => c.psRootText(i));
    // x²−2x+2 = 0: 1+i und 1−i (Bilder 61-295, 61-296); Scheitelpunktform a=1, h=1, k=1 (Bild 61-298)
    const c = calc('2nd cos enter clear 1 down neg 2 down 2 enter');
    expect(c.ps.step).toBe('root'); expect(roots(c)).toEqual(['1+i', '1-i']);
    keys(c, 'down down'); expect(c.wiz!.id).toBe('pstore'); expect(c.wiz!.rows.map(r => r.label)).toEqual(['STORE x1:', 'STORE x2:', 'QuadEQ→:']);
    // x1 nach z, Polynom nach f(x) speichern
    keys(c, 'right right right enter down right enter enter'); expect(c.ps.step).toBe('form'); expect(c.psForm()).toEqual(['a=1', 'h=1', 'k=1']);
    expect(c.funcEds[0].isEmpty()).toBe(false);
    keys(c, 'right enter'); expect(c.screen).toBe('home');
    keys(c, 'table 2 3 rpar enter'); expect(last(c)).toBe('5'); // f(3) = 9 − 6 + 2
    // die Koeffizienten sind die Variablen a, b, c: beim nächsten Aufruf stehen sie da
    keys(c, '2nd cos 1'); expect(c.ed.line.map(n => (n as { s: string }).s).join('')).toBe('1');
    keys(c, 'enter'); expect(c.ed.line.map(n => (n as { s: string }).s).join('')).toBe('~2');
    // reelle Lösungen: x²−5x+6 → 3 und 2; x²−2 → √2 und −√2; ◀▶≈ schaltet um
    expect(roots(calc('2nd cos 1 clear 1 enter neg 5 enter 6 enter'))).toEqual(['3', '2']);
    const w = calc('2nd cos 1 clear 1 enter 0 enter neg 2 enter'); expect(roots(w)).toEqual(['√2', '-√2']);
    keys(w, 'toggle'); expect(w.psRootText(0)).toBe('1.414213562');
    // Grad 3: x³−6x²+11x−6 → 1, 2, 3 (exakt); x³−2 → eine reelle, zwei komplexe Lösungen
    const k = calc('2nd cos 2 clear 1 enter neg 6 enter 11 enter neg 6 enter'); expect(roots(k)).toEqual(['3', '2', '1']); // Reihenfolge wie am Gerät (IMG_6160–6162)
    // Grad 3: Seite STORE mit vier Zeilen, darunter SOLVE AGAIN und QUIT statt der Schaltfläche STORE (IMG_6163, IMG_6164)
    keys(k, 'down down down'); expect(k.wiz!.rows.map(r => r.label)).toEqual(['STORE x1:', 'STORE x2:', 'STORE x3:', 'CubicEQ→:']); expect(k.wiz!.button).toBe('QUIT');
    keys(k, 'right enter down down down'); expect(k.wiz!.focus).toBe(4); // x1 → x gewählt, ▼ bis SOLVE AGAIN
    keys(k, 'right'); expect(k.wiz!.focus).toBe(5); keys(k, 'enter'); expect(k.screen).toBe('home');
    keys(k, 'xvar enter'); expect(last(k)).toBe('3');
    const k2 = calc('2nd cos 2 clear 1 enter 0 enter 0 enter neg 2 enter'); expect(k2.psRootText(0)).toBe('1.25992105'); expect(k2.ps.roots.slice(1).every(v => v.t === 'cx')).toBe(true);
    // a = 0: Fehler (HB S. 69)
    expect(calc('2nd cos 1 clear 0 enter 1 enter 1 enter').error!.code).toBe('HIGHEST_DEG');
    // SOLVE AGAIN führt zum Menü zurück, ▲ von der ersten Lösung zum letzten Koeffizienten
    const a = calc('2nd cos 1 clear 1 enter 0 enter neg 4 enter up'); expect(a.ps.step).toBe('coef'); expect(a.ps.ci).toBe(2);
    keys(a, 'enter down down down down down enter enter'); expect(a.ps.step).toBe('menu');
  });
  test('Klammern wachsen mit dem Inhalt (IMG_6198, Philipp 25.12.)', () => {
    // Höhe der öffnenden Klammer = Zahl der Zeilen, in denen ihre gerade Kante (Spalte 3) gesetzt ist
    const height = (seq: string) => render(calc(seq), true).fb.ascii().split('\n').filter(r => r[3] === '#').length;
    expect(height('lpar xvar')).toBe(height('lpar')); // normal hoch
    expect(height('lpar xvar sq')).toBeGreaterThan(height('lpar xvar')); // sofort höher, noch ohne schließende Klammer
    expect(height('lpar xvar sq rpar')).toBe(height('lpar xvar sq'));
  });
  test('clear räumt nur den Bildschirm, der Verlauf bleibt (IMG_6213)', () => {
    const c = calc('5 enter clear');
    expect(c.history.length).toBe(1); expect(c.histHide).toBe(1);
    const r = render(c, true); expect(r.fb.ascii().includes('#')).toBe(false); expect(r.status.up).toBe(true); // leerer Bildschirm, ▲ leuchtet
    keys(c, 'up'); expect(c.histHide).toBe(0); expect(render(c, true).fb.ascii().includes('#')).toBe(true); // ▲ holt den Verlauf zurück
    const d = calc('5 enter clear 7 enter'); expect(last(d)).toBe('7'); expect(d.histHide).toBe(1); // neue Rechnung erscheint, die alte bleibt ausgeblendet
  });
  test('◂▸≈ auf leerer Eingabezeile setzt nur das Zeichen; enter danach: Fehler Syntax (IMG_6224, IMG_6236)', () => {
    const c = calc('5 mul cos 45 rpar enter clear toggle');
    expect(c.history.length).toBe(1); expect(c.ed.line.length).toBe(1); expect(render(c, true).status.up).toBe(true);
    keys(c, 'enter'); expect(c.screen).toBe('error'); expect(c.error?.code).toBe('SYNTAX'); expect(c.history.length).toBe(1);
    const d = calc('2nd sq 8 enter toggle'); expect(d.history.length).toBe(2); // direkt nach dem Ergebnis: sofort
  });
  test('◂▸≈ in einer angefangenen Eingabe: Zeichen einfügen, Ergebnis in der anderen Darstellung (HB-Bilder 31-145, 31-146)', () => {
    expect(last(calc('2nd exp neg 2 right 0 right neg xvar sq add 4 right toggle enter'))).toBe('16/3');
    expect(last(calc('1 frac 4 right toggle enter'))).toBe('0.25');
    expect(last(calc('0 dot 75 toggle enter'))).toBe('3/4');
  });
  test('MATH 7/8: Ableitung und Integral mit Toleranzfeld; leer = 1ᴇ⁻5 im Protokoll (HB-Bilder 29-139, 30-143)', () => {
    const c = calc('math 8 0 right 3 right xvar pow 5 enter');
    expect(last(c)).toBe('121.5');
    const n = c.history[0].input[0] as { t: string; k: unknown[][] };
    expect(n.t).toBe('fnintT'); expect(n.k[3].length).toBe(4);
    expect(last(calc('math 7 xvar sq add 5 xvar right right neg 1 right 1 ee neg 5 enter'))).toBe('3');
  });
  test('Integral im Bogenmaß: ∫ x·sin(x) von 0 bis π zeigt π, in der nächsten Zeile (IMG_6241)', () => {
    const c = calc('mode right enter clear 2nd exp 0 right pi right right xvar sin xvar rpar right enter');
    expect(last(c)).toBe('π');
    const a = render(c, true).fb.ascii().split('\n');
    expect(a.slice(0, 36).every(r => !r.slice(170).includes('#'))).toBe(true); // rechts neben dem Integral steht nichts
    expect(a.slice(38, 52).some(r => r.slice(176).includes('#'))).toBe(true); // π steht darunter rechts
  });
  test('Integral im Bogenmaß: ∫ sin(x) von 0 bis π ergibt 2 (IMG_6239)', () => {
    expect(last(calc('mode right enter clear 2nd exp 0 right pi right right sin xvar rpar right enter'))).toBe('2');
  });
  test('Ausschalten: 2nd on (off)', () => {
    const c = calc('1 add 1 enter 5 2nd on');
    expect(c.off).toBe(true);
    const r = render(c, false); expect(r.fb.ascii().includes('#')).toBe(false); expect(r.status.angle).toBe('');
    keys(c, '7 enter'); expect(c.off).toBe(true); // nur on wirkt
    keys(c, 'on'); expect(c.off).toBe(false); expect(c.screen).toBe('home'); expect(last(c)).toBe('2'); // Verlauf bleibt
  });
  test('Gleichungssysteme: 2nd tan (HB S. 61–64)', () => {
    // 2×2 mit Brüchen: x = 149/150, y = 3/25; die Lösungen stehen danach in x und y
    // Tastenfolge des Handbuchs (S. 62): nach dem ersten Wert steht die Markierung auf dem Vorzeichen, enter geht weiter; − im Vorzeichenfeld setzt Minus
    const c = calc('2nd tan enter 1 frac 3 enter');
    expect(c.ss.c).toBe(1); // Vorzeichenfeld (Philipp 25.12.)
    // im Vorzeichenfeld wirken nur + und − (IMG_6173–6175: „Press [+] or [-]“); (-) und Ziffern tun nichts
    keys(c, 'neg 1'); expect(c.ss.c).toBe(1); expect(c.ss.sg[0]).toBe(false);
    { const t = calc('2nd tan 1 1 enter sub'); expect(t.ss.sg[0]).toBe(true); expect(t.ss.c).toBe(2); } // − setzt das Minus und springt zum zweiten Wert (IMG_6177)
    keys(c, 'enter 2 frac 3 enter 37 frac 90 enter 2 frac 5 enter sub 1 frac 5 enter 28 frac 75 enter');
    expect(c.ss.sg).toEqual([false, true]);
    expect(c.ss.btn).toBe(true);
    keys(c, 'enter'); expect(c.ss.step).toBe('sol'); expect(c.ssText(0)).toBe('149/150');
    keys(c, 'toggle'); expect(c.ssText(0)).toBe('0.9933333333333');
    keys(c, 'enter'); expect(c.ssText(1)).toBe('3/25');
    keys(c, 'enter'); expect(c.ss.step).toBe('again');
    keys(c, 'right enter'); expect(c.screen).toBe('home');
    keys(c, 'xvar xvar enter'); expect(last(c)).toBe('3/25');
    // 3×3: 0, 3, −1
    const d = calc('2nd tan 2 5 enter neg 2 enter 3 enter neg 9 enter 4 enter 3 enter 5 enter 4 enter 2 enter 4 enter neg 2 enter 14 enter enter');
    expect([0, 1, 2].map(i => d.ssText(i))).toEqual(['0', '3', '-1']);
    // ▲ von der ersten Lösung zurück zur Eingabe (auf SOLVE), Werte bleiben; Pfeile bewegen die Markierung
    keys(d, 'up'); expect(d.ss.step).toBe('edit'); expect(d.ss.btn).toBe(true);
    keys(d, 'up'); expect([d.ss.r, d.ss.c]).toEqual([2, 3]);
    keys(d, 'left up'); expect([d.ss.r, d.ss.c]).toEqual([1, 2]);
    // Markierung in der vierten Spalte lässt die rechte Klammer unberührt (Pixelfehler oben rechts, Philipp 25.12.)
    const m = render(calc('2nd tan 2 right right right'), false).fb.ascii().split('\n');
    expect(m[0].slice(186)).toBe('######'); expect(m[1].slice(189)).toBe('#.#'); expect(m[0].slice(144, 148)).toBe('#..#');
    // unendlich viele Lösungen in geschlossener Form (HB-Bilder 64-315 … 64-318)
    const u = calc('2nd tan 2 1 enter 2 enter 3 enter 4 enter 2 enter 4 enter 6 enter 8 enter 3 enter 6 enter 9 enter 12 enter enter');
    expect(u.ss.step).toBe('info'); expect(u.ss.kind).toBe('infinite');
    keys(u, 'enter'); expect([0, 1, 2].map(i => u.ssText(i))).toEqual(['4-2y-3z', 'y', 'z']);
    // Rang 2: x+z=1, y−z=2 → x=1−z, y=2+z, z=z
    const v = calc('2nd tan 2 1 enter 0 enter 1 enter 1 enter 0 enter 1 enter neg 1 enter 2 enter 0 enter 0 enter 0 enter 0 enter enter enter');
    expect([0, 1, 2].map(i => v.ssText(i))).toEqual(['1-z', '2+z', 'z']);
    // keine Lösung: x+y=1, x+y=2
    const k = calc('2nd tan 1 1 enter enter 1 enter 1 enter 1 enter enter 1 enter 2 enter enter');
    expect(k.ss.kind).toBe('none'); expect(k.ss.step).toBe('again'); // NO SOLUTION mit SOLVE AGAIN / QUIT auf einer Seite (IMG_6182)
    // SOLVE AGAIN führt zum Menü
    keys(k, 'enter'); expect(k.ss.step).toBe('menu');
    // die Werte stehen beim nächsten Aufruf wieder da (IMG_6171); das 3×3 hat eigene Werte
    keys(k, '1'); expect(k.cellFull(k.ss.co[1][2])).toBe('2');
    keys(k, '2nd mode 2nd tan 2'); expect(k.cellFull(k.ss.co[0][0])).toBe('0');
    // eine direkt getippte negative Zahl im zweiten Wert wird zu „- ( |b|)“
    const g = calc('2nd tan 1 1 enter enter neg 3 enter'); expect(g.ss.sg[0]).toBe(true); expect(g.cellFull(g.ss.co[0][1])).toBe('3');
  });
  test('Ausdruck auswerten: 2nd table (HB S. 66–67)', () => {
    // 2x+z mit x = 1/4 und z = √27 (Bild 67-332); die Variablen behalten die Werte
    const c = calc('2nd table clear 2 xvar add xvar xvar xvar enter clear 1 frac 4 enter clear 2nd sq 27 enter');
    expect(c.screen).toBe('home'); expect(last(c)).toBe('(1+6√3)/2');
    keys(c, 'xvar enter'); expect(last(c)).toBe('1/4');
    // erneuter Aufruf: Ausdruck steht noch da, die Abfragen zeigen die gespeicherten Werte; enter übernimmt sie
    keys(c, '2nd table'); expect(c.screen).toBe('expr'); expect(c.exprStep).toBe(-1);
    keys(c, 'enter'); expect(c.exprVars).toEqual(['x', 'z']); expect(c.ed.line.length).toBe(1); // Bruch 1/4
    keys(c, 'enter up'); expect(c.exprStep).toBe(0); // ▲ zurück zur ersten Variablen
    keys(c, 'enter enter'); expect(last(c)).toBe('(1+6√3)/2');
    // Abfrage in der Reihenfolge des Auftretens (IMG_5269)
    expect(calc('2nd table xvar xvar xvar add xvar enter').exprVars).toEqual(['z', 'x']);
    // Term der Rechenzeile wird übernommen; ohne Variablen sofort das Ergebnis
    const d = calc('3 mul 4 2nd table'); expect(d.screen).toBe('expr'); expect(d.exprEd.line.length).toBe(3);
    keys(d, 'enter'); expect(d.screen).toBe('home'); expect(last(d)).toBe('12');
    // im Protokoll markierter Ausdruck wird übernommen
    const h = calc('5 add 1 enter 7 enter up up up up 2nd table'); expect(h.exprEd.line.map(n => (n as { s: string }).s).join('')).toBe('5+1');
    // leerer Ausdruck: enter bleibt auf der Seite; quit führt zum Hauptbildschirm
    const q = calc('2nd table enter'); expect(q.screen).toBe('expr');
    keys(q, '2nd mode'); expect(q.screen).toBe('home');
    // Fehler bei der Eingabe eines Werts
    expect(calc('2nd table xvar enter clear 1 div 0 enter').error!.code).toBe('DIV0');
  });
  test('Funktionstabelle (HB S. 51–53)', () => {
    // f(x) = 3600 − 450x; f(8) auf dem Hauptbildschirm (Bild 53-251)
    const c = calc('table 1 clear 3600 sub 450 xvar 2nd mode table 2 8 rpar enter');
    expect(last(c)).toBe('0');
    keys(c, '5 sto xvar enter table 2 2 rpar enter'); expect(last(c)).toBe('2700');
    keys(c, 'xvar enter'); expect(last(c)).toBe('5'); // die Variable x bleibt unverändert
    // g nicht definiert: Fehler
    expect(calc('table 3 1 rpar enter').error!.code).toBe('INVALID_FUNC');
    // Auto: Start 15, Schritt 3; ▼ und ▲ rollen die Tabelle
    const t = calc('table 1 clear xvar lpar 36 sub xvar rpar enter clear enter 15 down 3 down down enter');
    expect(t.screen).toBe('table');
    const rows = () => [0, 1, 2].map(i => `${t.cellText(t.tableX(i)!)}|${t.tableCell('f', i)}`);
    expect(rows()).toEqual(['15|315', '18|324', '21|315']);
    keys(t, 'down down down'); expect(rows()).toEqual(['18|324', '21|315', '24|288']); expect(t.tbl.cur).toBe(2);
    keys(t, 'up up up up up'); expect(rows()).toEqual(['9|243', '12|288', '15|315']);
    // clear führt zum Assistenten; die Werte stehen noch da
    keys(t, 'clear'); expect(t.wiz!.id).toBe('tset'); expect(t.wiz!.fields!.map(f => f.label + f.text.join(''))).toEqual(['Start=15', 'Step=3']);
    // x = ? wählen: Werte von Hand
    keys(t, 'down down right enter enter'); expect(t.screen).toBe('table'); expect(t.tableX(0)).toBe(null);
    keys(t, '2 enter 7 enter 8 enter'); expect(rows()).toEqual(['2|68', '7|203', '8|224']); expect(t.tbl.cur).toBe(2);
    keys(t, '10 enter'); expect(rows()[2]).toBe('10|260'); // dritte Zeile überschreiben
    // ▶ setzt die Markierung auf den Funktionswert, nicht weiter (IMG_5266)
    keys(t, 'right'); expect(t.tbl.col).toBe(1); keys(t, 'right'); expect(t.tbl.col).toBe(1);
    keys(t, 'up 5 enter'); expect(rows()[1]).toBe('7|203'); // dort ist keine Eingabe möglich
    keys(t, 'left'); expect(t.tbl.col).toBe(0);
    keys(t, '2nd mode'); expect(t.screen).toBe('home');
    // Division durch null in einer Zeile
    const e = calc('table 1 clear 1 div xvar enter clear enter enter enter enter enter');
    expect(e.screen).toBe('table'); expect(e.tableCell('f', 0)).toBe('Error'); expect(e.tableCell('f', 1)).toBe('1');
    // Regression in f(x) speichern, f auswerten
    const r = calc('data data 4 1 enter 2 enter 4 enter right 3 enter 5 enter 8 enter 2nd mode 2nd data 4 down down down right enter enter 2nd mode table 2 14 rpar enter');
    expect(last(r)).toBe('24.5');
    expect(r.funcEds[0].line.map(n => (n as { s: string }).s).join('')).toBe('1.642857142857x+1.5'); // volle Stellenzahl (IMG_5267)
  });
  test('Verteilungen (HB S. 33–34, 42–43; IMG_5231–5245)', () => {
    const D = 'data data 4 3 enter 6 enter 9 enter 2nd mode 2nd data right ';
    const c = calc(D + '4 right enter 20 enter 0 dot 6 enter down down enter');
    expect(c.screen).toBe('data');
    expect(c.lists[1].map(v => c.cellText(v))).toEqual(['4.23E-5', '0.004854', '0.070995']); // Gerät lässt die Null am Ende weg (IMG_5236), HB-Bild 43-201 zeigt 4.230E-5
    expect(c.dataCur).toEqual({ c: 0, r: 0 });
    // ALL: 20 Versuche, p = 0.6, nach L1 (IMG_5236); die Felder behalten ihre Werte (IMG_5235)
    keys(c, '2nd data right 4 right right enter');
    expect(c.wiz!.fields!.map(f => f.text.join(''))).toEqual(['20', '0.6']);
    expect(c.wiz!.hint).toBe('0≤n≤49'); expect(c.wiz!.curStart).toBe(true);
    keys(c, 'enter enter'); expect(c.wiz!.info).toBe('SAVE  FOR  0≤x≤n'); expect(c.wiz!.rows[0].sel).toBe(0); // IMG_5249
    keys(c, 'enter enter');
    expect(c.lists[0].slice(0, 4).map(v => c.cellText(v))).toEqual(['1.1E-8', '3.299E-7', '4.7E-6', '4.23E-5']);
    expect(c.lists[0].length).toBe(21); expect(c.dataCur).toEqual({ c: 0, r: 0 });
    // SINGLE: Vorbelegung n=1, p=1, x=0 (IMG_5232); Ergebnisseite (IMG_5234)
    const s = calc('2nd data right 4 enter');
    expect(s.wiz!.title).toBe('Binomialpdf  SINLE');
    expect(s.wiz!.fields!.map(f => f.label + f.text.join(''))).toEqual(['TRIALS=n=1', 'p(SUCCESS)=1', 'x=0']);
    keys(s, '20 enter 0 dot 6 enter 3 enter');
    expect(s.wiz!.focus).toBe(3); expect(s.wiz!.button).toBe('CALC');
    keys(s, 'enter');
    expect(s.wiz!.id).toBe('distR'); expect(s.wiz!.info).toBe('VALUE=4.230370987868E⁻5');
    // Wert in t speichern, QUIT
    keys(s, 'right right right right enter right enter');
    expect(s.screen).toBe('home');
    keys(s, 'xvar xvar xvar xvar enter'); expect(last(s)).toBe('0.000042304');
    // SOLVE AGAIN führt zurück zur ersten Seite
    const again = calc('2nd data right 4 enter enter enter enter enter down enter');
    expect(again.wiz!.id).toBe('dist1');
    // Normalcdf: zwei Seiten, Vorbelegung ∓1E99 (IMG_5240, IMG_5242), Ergebnis 1 (IMG_5243)
    const n = calc('2nd data right 2');
    expect(n.wiz!.fields!.map(f => f.label + f.text.join(''))).toEqual(['mean=mu=0', 'sigma=1']);
    keys(n, 'enter enter');
    expect(n.wiz!.fields!.map(f => f.label + f.text.join(''))).toEqual(['LOWERBnd=⁻1E99', 'UPPERBnd=1E99']);
    keys(n, 'enter enter enter'); expect(n.wiz!.info).toBe('VALUE=1');
    const n2 = calc('2nd data right 2 enter enter neg 1 dot 96 enter 1 dot 96 enter enter'); expect(n2.wiz!.info).toBe('VALUE=0.9500042097036');
    // Normalpdf: x leer (IMG_5237); invNormal: area=1 (IMG_5244)
    const np = calc('2nd data right 1');
    expect(np.wiz!.fields!.map(f => f.label + f.text.join(''))).toEqual(['x=', 'mean=mu=0', 'sigma=1']);
    keys(np, '0 enter enter enter enter'); expect(np.wiz!.info).toBe('VALUE=0.3989422804014');
    const iv = calc('2nd data right 3');
    expect(iv.wiz!.fields!.map(f => f.label + f.text.join(''))).toEqual(['area=1', 'mean=mu=0', 'sigma=1']);
    keys(iv, '0 dot 975 enter enter enter enter'); expect(iv.wiz!.info).toBe('VALUE=1.95996398454');
    expect(calc('2nd data right 3 2 enter enter enter enter').error!.code).toBe('AREA');
    expect(calc('2nd data right 1 0 enter enter 0 enter enter').error!.code).toBe('SIGMA');
    expect(calc('2nd data right 2 enter enter 1 enter 0 enter enter').error!.code).toBe('BOUNDS');
    // Poisson: nur SINGLE und LIST; mu=1 (IMG_5245)
    const po = calc('2nd data right 6');
    expect(po.wiz!.rows[0].opts.length).toBe(2);
    keys(po, 'enter'); expect(po.wiz!.fields!.map(f => f.label + f.text.join(''))).toEqual(['mean=mu=1', 'x=0']);
    keys(po, '2 enter 3 enter enter'); expect(po.wiz!.info).toBe('VALUE=0.1804470443155');
    // Fehler: Versuche keine ganze Zahl; bei ALL mehr als 49 Versuche (HB S. 68, 70)
    expect(calc(D + '4 right enter 2 dot 5 enter 0 dot 5 enter down down enter').error!.code).toBe('INPUT_NNINT');
    expect(calc(D + '4 right right enter 50 enter 0 dot 5 enter down enter').error!.code).toBe('TRIALS');
    // zurück mit ▲: von den Feldern zur ersten Seite, Auswahl bleibt
    const b = calc(D + '4 right enter up');
    expect(b.wiz!.id).toBe('dist1'); expect(b.wiz!.rows[0].sel).toBe(1);
  });
  test('Regressionen (HB S. 32–33, 40–41, IMG_5220–5222)', () => {
    const D = 'data data 4 1 enter 2 enter 4 enter right 3 enter 5 enter 8 enter 2nd mode ';
    const c = calc(D + '2nd data 4 down down down down enter');
    expect(c.menu!.tabs).toEqual(['a\ue01d+b:L1,L2,1']);
    expect(c.menu!.items[0]).toEqual(['a=1.6428571429', 'b=1.5', 'r²=0.994360902', 'r=0.997176465']); // IMG_5221, IMG_5222
    keys(c, 'clear 2nd data 1'); expect(c.menu!.items[0].slice(0, 9)).toEqual(['a=1.6428571429', 'b=1.5', 'r²=0.994360902', 'r=0.997176465', 'n=3', '\ue019=2.3333333333', 'Sx=1.527525232', 'σx=1.247219129', '\ue01a=5.3333333333']); // ȳ an 9. Stelle (HB S. 41)
    // Beispiel 2 des Handbuchs: ExpReg für {0,1,2,3,4} und {10,14,23,35,48} (Bild 41-190)
    const e = calc('data data 4 0 enter 1 enter 2 enter 3 enter 4 enter right 10 enter 14 enter 23 enter 35 enter 48 enter 2nd mode 2nd data up up enter down down down down enter');
    expect(e.menu!.tabs).toEqual(['ab^\ue01d:L1,L2,1']);
    expect(e.menu!.items[0]).toEqual(['a=9.8752598923', 'b=1.4998307325', 'r²=0.994802811', 'r=0.9973980206']);
    const run = (n: string) => calc(D + '2nd data ' + n + ' down down down down enter').menu!.items[0];
    expect(run('5')).toEqual(['a=2.1428571429']);                                  // PropReg: Σxy/Σx² = 45/21
    expect(run('7').slice(0, 3)).toEqual(['a=⁻0.166666667', 'b=2.5', 'c=0.6666666667']); // Parabel durch die drei Punkte
    expect(run('6')).toEqual(['a=⁻6.285714286', 'b=9', 'r²=0.909774436', 'r=⁻0.953820966']); // RecipReg (IMG_5226, IMG_5227)
    expect(run('9').slice(0, 2).map(t => t.slice(0, 9))).toEqual(['a=2.83333', 'b=3.60673']); // LnReg: unabhängig nachgerechnet
  });
  test('Überschreiben ist Standard, 2nd delete fügt ein', () => {
    const c = calc('1 2 3 left left 9 enter');
    expect(last(c)).toBe('193');
    const d = calc('1 2 3 left left 2nd del 9 enter');
    expect(last(d)).toBe('1923');
  });
  test('eine Cursorbewegung beendet das Einfügen (IMG_6390)', () => {
    const c = calc('1 2 3 4 left left 2nd del 9');
    expect(c.ed.insert).toBe(true);
    keys(c, 'right'); expect(c.ed.insert).toBe(false);
    keys(c, '8 enter'); expect(last(c)).toBe('12938');
  });
  test('◂▸≈ direkt nach einem Dezimalergebnis: neue Zeile mit dem Bruch (IMG_6392)', () => {
    const c = calc('1 div 8 enter toggle');
    expect(c.history.map(h => c.displayText(h))).toEqual(['0.125', '1/8']);
    expect(c.history[1].input).toEqual(calc('0 dot 1 2 5 toggle').ed.line);
    keys(c, 'toggle'); expect(c.history.length).toBe(3); expect(c.displayText(c.history[2])).toBe('0.125');
    const d = calc('1 div 1 0 0 1 enter toggle'); // ohne passenden Bruch: neue Zeile mit derselben Zahl (Philipp 30.12.)
    expect(d.history.map(h => d.displayText(h))).toEqual(['0.000999001', '0.000999001']);
    expect(calc('1 div 9 9 9 enter toggle').history.length).toBe(2);
  });
  test('2nd quit aus Seite 2 der Folge: Hauptbildschirm, Verlauf bleibt', () => {
    const c = calc('5 enter clear data data left 3 enter 2nd mode');
    expect(c.screen).toBe('home'); expect(c.ed.isEmpty()).toBe(true); expect(c.history.length).toBe(1);
    keys(c, '7 enter'); expect(last(c)).toBe('7');
  });
  test('Mehrfachtaste x: x y z t …', () => {
    const c = calc('7 sto xvar enter xvar xvar');
    expect(c.ed.line).toEqual([{ t: 'c', s: 'y' }]);
  });
  test('Fehler Division by 0 und Rückkehr mit clear', () => {
    const c = calc('1 div 0 enter');
    expect(c.screen).toBe('error');
    expect(c.error?.code).toBe('DIV0');
    c.press('clear');
    expect(c.screen).toBe('home');
  });
  test('Mode RADIAN wirkt auf Rechnung', () => {
    const c = calc('mode right enter clear tan tan 1 rpar enter');
    expect(c.mode.angle).toBe('rad');
    expect(last(c)).toBe('π/4');
  });
  test('Verlauf: ▲ wählt Ergebnis, enter fügt ein', () => {
    const c = calc('frac 1 down 2 right add frac 1 down 3 right enter up enter mul 6 enter');
    expect(last(c)).toBe('5');
  });
  test('Kehrwert-Vorlage mit ans (IMG_5022)', () => {
    const c = calc('4 enter 2nd frac enter');
    expect(last(c)).toBe('1/4');
  });
  test('Nach enter kein Cursor, bis getippt wird; leerer Speicher: Cursor', () => {
    const c = calc('5 enter');
    expect(c.idle).toBe(true);
    c.press('7');
    expect(c.idle).toBe(false);
    expect(new Calc().idle).toBe(false);
  });
  test('clear im Exponenten: Feld leeren, dann alle Exponenten weg (Philipp 11.12.)', () => {
    const P = (k: any[]) => ({ t: 'pow', k: [k] });
    const C = (s: string) => ({ t: 'c', s });
    const c = calc('1 pow 2 pow 3 pow 4 pow 5 clear');
    expect(c.ed.line).toEqual([C('1'), P([C('2'), P([C('3'), P([C('4'), P([])])])])]);
    c.press('clear');
    expect(c.ed.line).toEqual([C('1')]);
    expect(c.ed.cur).toEqual({ path: [], pos: 1 });
  });
  test('1/1001 mit Bruchvorlage ist dezimal (IMG_5058)', () => {
    expect(c2('frac 1 down 1001 right enter')).toBe('0.000999001');
  });
  test('2nd 1 liefert A (Hinweis Philipp)', () => {
    const c = calc('2nd 1 2nd 6');
    expect(c.ed.line).toEqual([{ t: 'c', s: 'Ａ' }, { t: 'c', s: 'Ｆ' }]);
  });
  test('Reset zeigt Startbildschirm', () => {
    const c = calc('5 enter 2nd 0 2');
    expect(c.screen).toBe('splash');
    expect(c.history.length).toBe(0);
  });
  test('Rendern ohne Fehler (alle Bildschirme)', () => {
    for (const seq of ['', 'frac 1 down 2 right add 1 enter', 'mode', 'math', '1 div 0 enter', '2nd 0 2', '2nd sq 8 enter up',
      '1 add 1 add 1 add 1 add 1 add 1 add 1 add 1 add 1 add 1', 'exp 2 right add lnlog lnlog lnlog 3 right lpar 4']) {
      const c = calc(seq);
      for (const b of [false, true]) expect(() => render(c, b)).not.toThrow();
    }
  });
});
