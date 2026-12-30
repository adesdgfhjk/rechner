// Bildschirmaufbau aus dem Zustand (Spezifikation 01).
import { FB, W, H } from '../lcd/fb';
import { BIG, SMALL, textWidth, drawText } from '../lcd/font';
import { Box, row, text, variable } from '../layout/box';
import { layoutLine, resultBox, classicText, STYLE, scrollMax, SCROLL_END } from '../layout/expr';
import { drawMenu, drawMode, drawGrid, drawWizard, drawWords } from '../layout/screens';
import { formatReal } from '../num/format';
import { R, toDec, type Real } from '../num/real';
import { GROUPS, gridShow } from '../eval/units';
import { Calc, MODE_ROWS, textToLine, fullDec } from './calc';
import { ERR_TEXT } from '../num/errors';

export type Status = {
  second: boolean; fix: boolean; base: '' | 'H' | 'B' | 'O'; notation: '' | 'SCI' | 'ENG';
  angle: 'DEG' | 'RAD' | 'GRAD'; up: boolean; down: boolean; multi: boolean; lists: boolean;
};

// Eingabe und Ergebnis in einer Zeile nur mit mindestens zwei Zeichen Abstand: 13 + 1 Zeichen gleiche Zeile (IMG_5043),
// 4 + 11 Zeichen (rand, HB-Bild 44-209) und 15 + 1 Zeichen nächste Zeile
const GAP = 24;

type Row = { left?: Box; right?: Box; leftSel?: boolean; rightSel?: boolean; edit?: boolean; cursorX?: number; cont?: boolean }; // cont: Ergebniszeile, gehört zur Zeile darüber

/** Zeichnet eine Box beschnitten auf die Displaybreite; liefert Höhe. */
/**
 * Maße einer Zeile (HB-Bilder 09-036, 15-062, 18-080; IMG_5065): Die Eingabe steht oben in der Zeile.
 * Das Ergebnis steht mit seiner Unterkante auf der Unterkante der Eingabe; ist es höher als die Eingabe,
 * beginnt es oben und ragt nach unten über.
 */
function metrics(r: Row) {
  const asc = r.left ? Math.max(r.left.asc, 14) : 0, desc = r.left?.desc ?? 0;
  const inBottom = r.left ? 1 + asc + desc : 0;
  let rBottom = 0;
  if (r.right) rBottom = Math.max(inBottom, 1 + Math.max(r.right.asc, r.left ? 0 : 14) + r.right.desc);
  return { asc, desc, h: Math.max(inBottom, rBottom) + 1, rBase: r.right ? rBottom - r.right.desc : 0 };
}

/**
 * Ergebnis hinter einem festen Namen (»x2=«), bei Bedarf seitlich verschoben (IMG_6408, 6409): je Druck 12 Spalten,
 * rechts ▶, solange etwas folgt; links überdeckt ◀ ein Feld von 10 × 14 Bildpunkten, darüber und darunter bleiben Reste stehen.
 */
function drawScrolled(fb: FB, b: Box, x0: number, base: number, sx: number) {
  const max = scrollMax(b.w, x0);
  if (!max) { b.draw(fb, x0, base); return; }
  sx = Math.min(sx, max);
  const off = new FB(b.w + 24, 64);
  b.draw(off, 0, 40);
  fb.blit(off, sx, 0, (sx < max ? SCROLL_END : W) - x0, 64, x0, base - 40);
  const TRI = [1, 2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 1];
  if (sx > 0) {
    for (let y = base - 14; y < base; y++) for (let x = x0; x < x0 + 10; x++) fb.set(x, y, 0);
    TRI.forEach((n, i) => fb.fill(x0 + 10 - n, base - 13 + i, n, 1));
  }
  if (sx < max) TRI.forEach((n, i) => fb.fill(183, base - 13 + i, n, 1));
}

function drawRow(fb: FB, r: Row, top: number) {
  const { asc, h, rBase } = metrics(r);
  const base = top + 1 + asc;
  if (r.left) {
    const b = r.left;
    if (b.w - 1 <= W) { // 16 Zeichen passen ganz (HB-Bild 66-325), der Zeichenabstand rechts darf überstehen
      b.draw(fb, 1, base);
      if (r.leftSel) fb.invert(0, top, b.w + 1, h);
    } else {
      // zu breit: Ausschnitt mit Pfeilen ◀ ▶ (IMG_5036, IMG_5040–5041)
      const off = new FB(b.w + 24, h);
      b.draw(off, 0, 1 + asc);
      const view = W - 12;
      let sx = 0;
      if (r.edit && r.cursorX !== undefined) sx = Math.max(0, Math.min(b.w - view + 12, r.cursorX - view + 14));
      const leftArrow = sx > 0;
      const dx = leftArrow ? 12 : 1;
      const avail = W - dx - (sx + (W - dx) < b.w ? 12 : 0);
      fb.blit(off, sx, 0, avail, h, dx, top);
      if (leftArrow) drawText(fb, BIG, '◀', 0, base - 14);
      if (sx + avail < b.w) drawText(fb, BIG, '▶', W - 11, base - 14);
      if (r.leftSel) fb.invert(0, top, W, h);
    }
  }
  if (r.right) {
    const x = W - r.right.w + 1; // letzte Pixelspalte des Ergebnisses = Spalte 190 (HB-Bilder, z. B. 08-029)
    r.right.draw(fb, x, top + rBase);
    if (r.rightSel) fb.invert(x - 1, top, r.right.w + 1, h);
  }
  return h;
}

/** x-Position des Cursors in der Editorzeile (für das seitliche Scrollen) */
function cursorX(c: Calc): number {
  const l = c.ed.line;
  const upTo = l.slice(0, c.ed.cur.path.length ? c.ed.cur.path[0][0] + 1 : c.ed.cur.pos);
  return layoutLine(upTo, 'big').w;
}

/** Polynom im Menü des Polynom-Lösers: Buchstaben gerade, x kursiv, Exponent klein und hochgestellt (HB-Bild 60-291) */
function polyBox(t: string): Box {
  return row([...t].map(ch => (ch === 'x' ? variable('x', 'big') : text(ch, 'big'))));
}
export function render(c: Calc, blinkOff: boolean): { fb: FB; status: Status } {
  const fb = new FB();
  const m = c.mode;
  STYLE.classic = c.classic;
  const status: Status = {
    second: c.second, fix: m.fix !== null, base: ({ dec: '', hex: 'H', bin: 'B', oct: 'O' } as const)[m.base],
    notation: ({ normal: '', sci: 'SCI', eng: 'ENG' } as const)[m.notation],
    angle: ({ deg: 'DEG', rad: 'RAD', grad: 'GRAD' } as const)[m.angle],
    up: false, down: false, multi: c.multiActive, lists: c.screen === 'data',
  };
  if (c.off) return { fb, status: { second: false, fix: false, base: '', notation: '', angle: '' as Status['angle'], up: false, down: false, multi: false, lists: false } };
  if (c.screen === 'wiz' && c.wiz) { drawWizard(fb, c.wiz, blinkOff); return { fb, status }; }
  if (c.screen === 'data') {
    // Dateneditor (01, 1.15; HB-Bilder 49-223 … 51-241, IMG_5189–5192)
    STYLE.classic = true;
    const X = [0, 65, 130]; // Spaltenanfänge; Trennlinien in Spalte 63 und 128
    for (let y = 0; y < 50; y++) { fb.set(63, y); fb.set(128, y); }
    fb.fill(0, 50, W, 1);
    for (let col = 0; col < 3; col++) {
      const L = c.lists[col];
      for (let i = 0; i < 4; i++) {
        const r = c.dataTop + i, top = 1 + 12 * i;
        if (r > L.length || r > 49) break;
        if (r < L.length) drawText(fb, SMALL, classicText(c.cellText(L[r])), X[col] + 1, top);
        else for (let d = 0; d < 7; d++) fb.fill(X[col] + 1 + 8 * d, top + 4, 6, 2);
        // Markierung: Zelle mit Wert 61 px breit (HB-Bild 49-228), leere Endzelle 56 px (49-223)
        if (col === c.dataCur.c && r === c.dataCur.r && !c.dataFormula) fb.invert(X[col], top - 1, r < L.length ? 61 : 56, 12);
      }
      // Formel bearbeiten: die ganze Spalte ist dunkel (HB-Bild 49-225)
      if (c.dataFormula && col === c.dataCur.c) fb.invert(X[col], 0, 61, 48);
    }
    const cur = c.dataCur, L = c.lists[cur.c], name = `L${cur.c + 1}(${cur.r + 1})=`;
    if (c.dataFormula) {
      // Schloss, Listenname, Formel (HB-Bilder 49-225, 49-227)
      drawText(fb, SMALL, '\ue015', 1, 53);
      drawText(fb, SMALL, `L${c.dataCur.c + 1}=`, 12, 53);
      const b = layoutLine(c.ed.line, 'small', { cur: c.ed.cur, blinkOff, insert: c.ed.insert });
      b.draw(fb, 36, 53 + b.asc);
      return { fb, status };
    }
    // Zellname: L in voller Zeichenbreite, die folgenden Zeichen im 7er-Raster (HB-Bilder 49-223, 50-236)
    let x = 9;
    drawText(fb, SMALL, 'L', 1, 53);
    // die Klammern des Zellnamens sind kräftiger als die der kleinen Schrift
    for (const ch of name.slice(1)) { drawText(fb, SMALL, ch === '(' ? '\ue013' : ch === ')' ? '\ue014' : ch, x, 53); x += 7; }
    x += 1;
    if (c.formulas[cur.c] && c.ed.isEmpty()) fb.invert(0, 52, 44, 12); // Liste mit Formel: Zellname invertiert, solange nichts getippt ist (HB-Bilder 49-228, 51-241)
    if (!c.ed.isEmpty()) {
      const b = layoutLine(c.ed.line, 'small', { cur: c.ed.cur, blinkOff, insert: c.ed.insert });
      b.draw(fb, x, 53 + b.asc);
    } else if (cur.r < L.length) {
      // Wert, der über den Bildrand reicht, endet mit drei Punkten (IMG_5236)
      let t = [...classicText(c.dataDec ? fullDec(L[cur.r]) : c.cellFull(L[cur.r]))];
      if (textWidth(SMALL, t.join('')) > W - x) { while (t.length && textWidth(SMALL, t.join('')) + 7 > W - x) t = t.slice(0, -1); t.push('…'); }
      drawText(fb, SMALL, t.join(''), x, 53);
    }
    return { fb, status };
  }
  if (c.screen === 'func' || c.screen === 'expr' || c.screen === 'nsolv') {
    const ex = c.screen === 'expr', ns = c.screen === 'nsolv' ? c.ns : null;
    // Funktion eingeben (HB-Bilder 52-243, 54-253): „f(x)=“ und die Rechenzeile in großer Schrift, Pfeile rechts
    // die Klammern von „f(x)“ sind die geraden der Textschrift, nicht die schiefen der Rechenzeile
    // Ausdruck auswerten (HB-Bilder 67-328 … 67-335): „Expr=“ bzw. „x=“ davor, gleiche Zeile und Pfeile
    // Numerischer Löser (HB-Bilder 59-281 … 60-290): Gleichung ohne Vorsatz; Variablen- und Lösungsseite mit Titelzeile
    const keep = STYLE.classic; if (!ex && !ns) STYLE.classic = true;
    // „Expr=“ ist reiner Text (gerades x), die Variablennamen stehen wie in der Rechenzeile
    const preText = ns ? (ns.step === 'eq' ? '' : ns.vars[ns.step === 'sol' ? ns.target : ns.vi] + '=') : ex ? c.exprVars[c.exprStep] + '=' : c.funcIdx === 0 ? 'f(x)=' : 'g(x)=';
    const pre = ex && c.exprStep < 0 ? text('Expr=', 'big') : preText ? layoutLine(textToLine(preText), 'big') : text('', 'big');
    STYLE.classic = keep;
    if (ex && c.exprStep < 0 && c.ed.isEmpty()) drawText(fb, BIG, 'Enter Expression', 1, 33);
    let top = 0, b: Box;
    if (ns && ns.step === 'again') {
      // nach der Lösung: SOLVE AGAIN und QUIT in der dritten Zeile; die gewählte Schaltfläche pulsiert (IMG_6159; Lage wie HB-Bild 62-306)
      fb.invert(0, 0, drawWords(fb, 'NUMERIC SOLVER', 1, 1), 12);
      const aw = drawWords(fb, 'SOLVE A\ue020AIN', 1, 27), qw = drawWords(null, 'QUIT', 0, 0), qx = 193 - qw;
      drawWords(fb, 'QUIT', qx, 27);
      if (!blinkOff) { if (ns.again === 1) fb.invert(qx - 1, 25, qw, 13); else fb.invert(0, 25, aw, 13); } // wie HB-Bild 62-306
      const arrowUp = ['..##..', '.####.', '######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'];
      arrowUp.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') fb.set(185 + i, 1 + y); });
      return { fb, status };
    }
    if (ns && ns.step !== 'eq') {
      const title = ns.step === 'var' ? 'EDIT VARIABLE IF NEEDED' : 'NUMERIC SOLVER SOLUTION';
      fb.invert(0, 0, drawWords(fb, title, 1, 1), 12);
      top = ns.step === 'sol' ? 22 : 12; // die Lösung steht in der Bildmitte (HB-Bild 60-289)
    }
    if (ns && ns.step === 'eq') {
      const eq = c.ed.line[0] as { k: unknown[][] };
      if (!eq.k[0].length && !eq.k[1].length) { drawText(fb, BIG, 'Enter equation', 1, 33); drawText(fb, BIG, 'to solve.', 1, 49); }
    }
    if (ns && ns.step === 'sol') {
      // Lösung: Dezimalzahl mit 13 Stellen oder, nach ◀▶≈, der Bruch; darunter LEFT-RIGHT
      const sol = ns.sol!;
      b = sol.showExact ? layoutLine(textToLine(formatReal(sol.value, c.numMode())), 'big') : resultBox(c.valueText(R.dec(toDec(sol.value))));
      drawWords(fb, 'LEFT-RI\ue020HT=' + sol.diff.replace('-', '⁻'), 1, 53);
    } else b = layoutLine(c.ed.line, 'big', { cur: c.ed.cur, blinkOff, insert: c.ed.insert });
    // die Gleichung beginnt eine Spalte weiter rechts als die anderen Zeilen (HB-Bild 59-281)
    // Lösungsseite: die Grundlinie bleibt fest, ein Bruch ragt nach oben und unten darüber hinaus (HB-Bild 60-290)
    const asc = Math.max(pre.asc, b.asc), base = ns?.step === 'sol' ? 37 : top + 1 + asc, x0 = (ns?.step === 'eq' ? 2 : 1) + pre.w;
    pre.draw(fb, 1, base);
    const view = 176 - x0; // rechts bleiben der Marker ▶ und die Pfeilspalte frei (HB-Bild 42-192)
    if (ns?.step === 'sol') {
      // Die Lösung reicht bis an den Bildrand (HB-Bild 60-289). Ist sie länger, endet sie nach ganzen Zeichen
      // und rechts steht ein Dreieck (IMG_6158: x=⁻1.4142135623▸; Lage wie HB-Bild 62-303)
      if (x0 + b.w - 1 <= 192) b.draw(fb, x0, base);
      else {
        const off = new FB(b.w + 24, 64);
        b.draw(off, 0, 40);
        const view = Math.floor((181 - x0) / 12) * 12;
        fb.blit(off, 0, 0, view, 64, x0, base - 40);
        [1, 2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 1].forEach((n, i) => fb.fill(183, base - 13 + i, n, 1));
      }
    } else if (x0 + b.w - 1 <= 184) b.draw(fb, x0, base);
    else {
      const h = asc + Math.max(pre.desc, b.desc) + 2, off = new FB(b.w + 24, h);
      b.draw(off, 0, 1 + asc);
      const sx = Math.max(0, Math.min(b.w - view, cursorX(c) - view + 14));
      fb.blit(off, sx, 0, view, h, x0, top);
      // links abgeschnitten: gespiegeltes Dreieck direkt hinter „f(x)=“ (IMG_5267) [offen: genaue Pixel]
      if (sx > 0) {
        for (let y = base - 17; y <= base - 4; y++) for (let x = x0; x < x0 + 9; x++) fb.set(x, y, 0);
        [1, 2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 1].forEach((n, i) => fb.fill(x0 + 7 - n, base - 16 + i, n, 1));
      }
      // Marker: Dreieck, 12 Zeilen, beginnt zwei Zeilen über den Ziffern
      if (sx + view < b.w) {
        for (let y = base - 17; y <= base - 4; y++) for (let x = 173; x < 182; x++) fb.set(x, y, 0); // freigestellter Bereich reicht zwei Zeilen unter das Dreieck
        [1, 2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 1].forEach((n, i) => fb.fill(175, base - 16 + i, n, 1));
      }
    }
    const arrow = ['..##..', '.####.', '######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'];
    const upArrow = !(ex && c.exprStep < 0) && !(ns && ns.step === 'eq'); // die Seiten „Expr=“ und Gleichung haben nur den Pfeil nach unten
    arrow.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') { if (upArrow) fb.set(185 + i, 1 + y); fb.set(185 + i, 62 - y); } });
    return { fb, status };
  }
  if (c.screen === 'poly') {
    // Polynom-Löser (HB-Bilder 60-291 … 61-298)
    const ps = c.ps, arrow = ['..##..', '.####.', '######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'];
    const arrows = (up: boolean, down: boolean) => arrow.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') { if (up) fb.set(185 + i, 1 + y); if (down) fb.set(185 + i, 62 - y); } });
    const EQ = ps.deg === 2 ? 'ax²+bx+c=0' : 'ax³+bx²+cx+d=0';
    if (ps.step === 'menu') {
      drawMenu(fb, ['POLY SOLVER'], 0, ['ax²+bx+c=0', 'ax³+bx²+cx+d=0'].map(polyBox), ps.sel);
      return { fb, status };
    }
    if (ps.step === 'coef') {
      const pre = layoutLine(textToLine(c.psNames[ps.ci] + '='), 'big');
      const b = layoutLine(c.ed.line, 'big', { cur: c.ed.cur, blinkOff, insert: c.ed.insert });
      const base = 12 + Math.max(pre.asc, b.asc);
      pre.draw(fb, 1, base); b.draw(fb, 1 + pre.w, base);
      arrows(true, true);
      return { fb, status };
    }
    if (ps.step === 'root') {
      fb.invert(0, 0, drawWords(fb, EQ, 1, 1), 12);
      const pre = row([variable('x', 'big'), text(String(ps.ri + 1) + '=', 'big')]);
      pre.draw(fb, 1, 39);
      drawScrolled(fb, resultBox(c.psRootText(ps.ri)), 1 + pre.w, 39, ps.sx);
      arrows(true, true);
      return { fb, status };
    }
    // Scheitelpunktform (nur Grad 2), darunter SOLVE AGAIN und QUIT
    fb.invert(0, 0, drawWords(fb, ps.deg === 2 ? 'FORM:  a(x-h)²+k=0' : EQ, 1, 1), 12);
    if (ps.deg === 2) c.psForm().forEach((t, i) => drawWords(fb, t, 1, 14 + 13 * i));
    const aw = drawWords(fb, 'SOLVE A\ue020AIN', 1, 53), qw = drawWords(null, 'QUIT', 0, 0), qx = 193 - qw;
    drawWords(fb, 'QUIT', qx, 53);
    // die gewählte Schaltfläche pulsiert (Philipp 25.12. zum numerischen Löser); im Handbuch-Bild 61-298 ist sie gerade dunkel
    if (!blinkOff) { if (ps.again === 1) fb.invert(qx - 1, 52, qw, 12); else fb.invert(0, 52, aw, 12); }
    arrows(true, false);
    return { fb, status };
  }
  if (c.screen === 'sys') {
    // Gleichungssysteme (HB-Bilder 62-299 … 64-319)
    const ss = c.ss, n = ss.n, arrow = ['..##..', '.####.', '######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'];
    const arrows = (up: boolean, down: boolean) => arrow.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') { if (up) fb.set(185 + i, 1 + y); if (down) fb.set(185 + i, 62 - y); } });
    if (ss.step === 'menu') {
      drawMenu(fb, ['SYSTEM SOLVER'], 0, ['2x2 Linear EQs', '3x3 Linear Sys'], ss.sel);
      return { fb, status };
    }
    if (ss.step === 'edit') {
      STYLE.classic = true;
      const cell = (v: Real) => classicText(c.cellText(v));
      if (n === 2) {
        // zwei Zeilen „( a)x + ( b)y= c“; ein negativer zweiter Koeffizient steht als „- ( |b|)“ (HB-Bild 62-301)
        ss.co.forEach((r, i) => {
          const top = 1 + 12 * i, minus = ss.sg[i], t0 = cell(r[0]), t1 = cell(r[1]), t2 = cell(r[2]);
          // kräftige Klammern, breites x und eigenes y (Formen aus 62-300)
          drawText(fb, SMALL, '\ue013', 0, top); drawText(fb, SMALL, t0, 50 - textWidth(SMALL, t0), top); drawText(fb, SMALL, '\ue014', 49, top);
          drawText(fb, SMALL, '\ue026', 56, top); drawText(fb, SMALL, minus ? '-' : '+', 68, top);
          drawText(fb, SMALL, '\ue013', 77, top); drawText(fb, SMALL, t1, 127 - textWidth(SMALL, t1), top); drawText(fb, SMALL, '\ue014', 126, top);
          drawText(fb, SMALL, '\ue027', 133, top); drawText(fb, SMALL, '=', 141, top); drawText(fb, SMALL, t2, 192 - textWidth(SMALL, t2), top);
          // Markierung: Klammerpaar samt Wert (62-300); rechte Seite vom Gleichheitszeichen bis zum Rand (IMG_6168); Vorzeichenfeld 8 Spalten (IMG_6173)
          if (!ss.btn && i === ss.r) { const [hx, hw] = [[0, 55], [67, 8], [77, 55], [148, 44]][ss.c]; fb.invert(hx, top - 1, hw, 12); }
        });
      } else {
        // erweiterte Matrix: Klammern, gepunktete Trennlinien, durchgezogene Linie vor der rechten Seite (HB-Bild 63-308)
        fb.fill(0, 0, 1, 38); fb.set(1, 0); fb.set(1, 37);
        fb.fill(191, 0, 1, 38); fb.set(190, 0); fb.set(190, 37);
        for (let y = 0; y < 38; y++) { if (y % 4 < 2) { fb.set(48, y); fb.set(96, y); } fb.set(144, y); }
        ss.co.forEach((r, i) => r.forEach((v, j) => {
          const t = cell(v), top = 1 + 12 * i, edge = j === 3 ? 191 : 47 + 48 * j;
          drawText(fb, SMALL, t, edge - textWidth(SMALL, t), top);
          // die Markierung endet an der letzten Spalte der Ziffer (63-308: 3…45, Ziffer bis 45); in der vierten Spalte also 147…189, die Klammer bleibt frei
          if (!ss.btn && i === ss.r && j === ss.c) fb.invert(j === 3 ? 147 : 3 + 48 * j, top - 1, 43, 12); // bestätigt durch IMG_6172
        }));
      }
      const bw = drawWords(null, 'SOLVE', 0, 0), bx = 193 - bw;
      drawWords(fb, 'SOLVE', bx, 39);
      if (ss.btn) fb.invert(bx - 1, 38, bw, 12);
      fb.fill(0, 51, 191, 1);
      // unten der Wert der markierten Zelle oder die laufende Eingabe; auf SOLVE bleibt die Zeile leer (62-301)
      if (!ss.btn) {
        if (!c.ed.isEmpty()) { const b = layoutLine(c.ed.line, 'small', { cur: c.ed.cur, blinkOff, insert: c.ed.insert }); b.draw(fb, 1, 53 + b.asc); }
        else { const v = c.ssCell(); if (v) drawText(fb, SMALL, classicText(c.cellFull(v)), 1, 53); else drawWords(fb, 'Press [+] or [-]', 1, 53); } // Hinweis im Vorzeichenfeld (IMG_6173)
      }
      return { fb, status };
    }
    if (ss.step === 'info') {
      // ohne Titel (HB-Bild 64-315)
      drawWords(fb, 'INFINITE SOLUTIONS', 21, 14);
      arrows(true, true);
      return { fb, status };
    }
    if (ss.step === 'again' && ss.kind === 'none') {
      // keine Lösung (IMG_6182): „NO SOLUTION“ ohne Titel, unten SOLVE AGAIN und QUIT, nur der Pfeil nach oben [Spalte 62 aus dem Foto, ±1]
      drawWords(fb, 'NO SOLUTION', 62, 14);
      const aw = drawWords(fb, 'SOLVE A\ue020AIN', 1, 53), qw = drawWords(null, 'QUIT', 0, 0), qx = 193 - qw;
      drawWords(fb, 'QUIT', qx, 53);
      if (!blinkOff) { if (ss.again === 1) fb.invert(qx - 1, 52, qw, 12); else fb.invert(0, 52, aw, 12); }
      arrows(true, false);
      return { fb, status };
    }
    fb.invert(0, 0, drawWords(fb, 'LINEAR SYSTEM SOLUTION', 1, 1), 12);
    if (ss.step === 'again') {
      const aw = drawWords(fb, 'SOLVE A\ue020AIN', 1, 27), qw = drawWords(null, 'QUIT', 0, 0), qx = 193 - qw;
      drawWords(fb, 'QUIT', qx, 27);
      if (!blinkOff) { if (ss.again === 1) fb.invert(qx - 1, 25, qw, 13); else fb.invert(0, 25, aw, 13); } // 13 Zeilen hoch (62-306)
      arrows(true, false);
      return { fb, status };
    }
    // Lösung: Name, Gleichheitszeichen, Wert; zu lange Dezimalzahlen enden mit einem Dreieck (HB-Bild 62-303)
    const name = ['x', 'y', 'z'][ss.si], pre = row([variable(name, 'big'), text('=', 'big')]);
    const b = ss.kind === 'unique' ? resultBox(c.ssText(ss.si)) : layoutLine(textToLine(c.ssText(ss.si)), 'big');
    const base = 37, x0 = 1 + pre.w;
    pre.draw(fb, 1, base);
    if (x0 + b.w - 1 <= 182) b.draw(fb, x0, base);
    else {
      const off = new FB(b.w + 24, 64);
      b.draw(off, 0, 40);
      fb.blit(off, 0, 0, Math.floor((181 - x0) / 12) * 12, 64, x0, base - 40);
      [1, 2, 3, 4, 5, 6, 6, 5, 4, 3, 2, 1].forEach((k, i) => fb.fill(183, base - 13 + i, k, 1));
    }
    arrows(true, true);
    return { fb, status };
  }
  if (c.screen === 'matrix') {
    // Matrix eingeben oder Ergebnis ansehen (HB-Bilder 56-259, 56-263, 56-265)
    STYLE.classic = true;
    // Beim Bearbeiten endet die Klammer eine Zeile früher und die Trennlinie liegt eine Zeile tiefer als beim Ergebnis (56-259 gegen 56-263)
    const m = c.mxMat(), rows = m.length, cols = m[0].length, x = c.mx, bx = 2 + 63 * cols, bh = 13 * rows - (x.view ? 1 : 2), rule = x.view ? 50 : 51;
    fb.fill(0, 0, 1, bh); fb.set(1, 0); fb.set(1, bh - 1);
    fb.fill(bx, 0, 1, bh); fb.set(bx - 1, 0); fb.set(bx - 1, bh - 1);
    m.forEach((row, i) => row.forEach((v, j) => {
      const t = classicText(c.cellText(v)), top = 1 + 13 * i;
      drawText(fb, SMALL, t, 62 + 63 * j - textWidth(SMALL, t), top);
      if (i === x.r && j === x.c) fb.invert(6 + 63 * j, top - 1, 55, 12);
    }));
    fb.fill(0, rule, W, 1);
    // unten: Name(Zeile,Spalte)=Wert; bei Ergebnissen ist der Name dunkel hinterlegt (nicht änderbar)
    const LX = x.name === 'Ans' ? [1, 9, 17] : [1], nx = x.name === 'Ans' ? 23 : 8;
    // Vektornamen haben eigene Buchstabenformen und laufen proportional (58-271: u2=, 58-273: v2=)
    const VN: Record<string, [string, number]> = { u: ['\ue023', 11], v: ['\ue024', 9], w: ['\ue025', 13] }; // w nach Nahaufnahme IMG_6154
    if (x.vec && VN[x.name]) drawText(fb, SMALL, VN[x.name][0], 1, 53);
    else [...x.name].forEach((l, i) => drawText(fb, SMALL, l, LX[i], 53));
    let eq: number;
    if (x.vec) {
      // Vektor: Name, Index, Gleichheitszeichen (HB-Bilder 58-271, 58-275)
      const ix = VN[x.name] ? VN[x.name][1] : 24;
      drawText(fb, SMALL, String(x.c + 1), ix, 53);
      eq = ix + 8;
      drawText(fb, SMALL, '=', eq, 53);
    } else {
      eq = nx + 34;
      drawText(fb, SMALL, '\ue013', nx, 53); drawText(fb, SMALL, String(x.r + 1), nx + 7, 53); drawText(fb, SMALL, '\ue021', nx + 15, 53);
      drawText(fb, SMALL, String(x.c + 1), nx + 20, 53); drawText(fb, SMALL, '\ue014', nx + 27, 53); drawText(fb, SMALL, '=', eq, 53);
    }
    if (x.view) fb.invert(0, 52, eq + 7, 12);
    const vx = eq + 8;
    if (!c.ed.isEmpty()) { const b = layoutLine(c.ed.line, 'small', { cur: c.ed.cur, blinkOff, insert: c.ed.insert }); b.draw(fb, vx, 53 + b.asc); }
    else drawText(fb, SMALL, classicText(c.dataDec ? fullDec(m[x.r][x.c]) : c.cellFull(m[x.r][x.c])), vx, 53);
    return { fb, status };
  }
  if (c.screen === 'table') {
    // Wertetabelle (HB-Bilder 53-246, 54-255): Kopfzeile, drei Zeilen, unten der markierte x-Wert
    STYLE.classic = true;
    for (let y = 0; y < 50; y++) { fb.set(63, y); fb.set(128, y); }
    fb.fill(0, 50, W, 1);
    drawText(fb, SMALL, '', 25, 1);
    const cols = c.tableCols();
    // Kopf der zweiten und dritten Spalte: Buchstabe, kräftige Klammern, kursives x (Positionen aus 54-255)
    const HEAD = { f: ['f', 81, 87, 94, 103], g: ['', 141, 148, 155, 164] } as const;
    cols.forEach((name, ci) => {
      const h = HEAD[ci === 0 ? 'f' : 'g'], dx = ci === 0 ? 0 : 0;
      drawText(fb, SMALL, name === 'f' ? 'f' : '', (h[1] as number) + dx, 1);
      drawText(fb, SMALL, '', h[2] as number, 1); drawText(fb, SMALL, '', h[3] as number, 1); drawText(fb, SMALL, '', h[4] as number, 1);
    });
    for (let i = 0; i < 3; i++) {
      const top = 13 + 12 * i, x = c.tableX(i);
      if (x !== null) drawText(fb, SMALL, classicText(c.cellText(x)), 1, top);
      cols.forEach((name, ci) => drawText(fb, SMALL, classicText(c.tableCell(name, i)), (ci === 0 ? 65 : 130) + 1, top));
      if (i === c.tbl.cur) fb.invert(c.tbl.col === 0 ? 0 : c.tbl.col === 1 ? 65 : 130, top - 1, 60, 12);
    }
    const cx = c.tableX(c.tbl.cur);
    if (c.tbl.col > 0) {
      // Markierung auf einem Funktionswert: unten „f(x)=Wert“ (IMG_5266) [offen: genaue Pixel]
      const name = cols[c.tbl.col - 1];
      drawText(fb, SMALL, name === 'f' ? 'f' : '', 1, 53);
      drawText(fb, SMALL, '', 7, 53); drawText(fb, SMALL, '', 14, 53); drawText(fb, SMALL, '', 23, 53);
      drawText(fb, SMALL, classicText('=' + c.tableCell(name, c.tbl.cur)), 31, 53);
      return { fb, status };
    }
    drawText(fb, SMALL, '', 1, 53);
    drawText(fb, SMALL, '=', 11, 53);
    if (!c.ed.isEmpty() || (c.tblAsk && cx === null)) {
      const b = layoutLine(c.ed.line, 'small', { cur: c.ed.cur, blinkOff, insert: c.ed.insert });
      b.draw(fb, 19, 53 + b.asc);
    } else if (cx !== null) drawText(fb, SMALL, classicText(c.cellFull(cx)), 19, 53);
    return { fb, status };
  }
  if (c.screen === 'splash') {
    // Startbildschirm nach Reset, neutrale Zeilen (01, 1.7)
    // drei große Zeilen, die vierte in kleiner Schrift wie am Gerät (IMG_5176)
    ['MEMORY CLEARED', 'RECHNER v2', 'v2.0.0'].forEach((s, i) => {
      const w = textWidth(BIG, s);
      drawText(fb, BIG, s, Math.floor((W - w) / 2), 1 + i * 16);
    });
    const last = '(C)2026 P.B.';
    drawText(fb, SMALL, last, Math.floor((W - textWidth(SMALL, last)) / 2), 52);
    return { fb, status };
  }
  if (c.screen === 'error') {
    const w = textWidth(BIG, 'Error');
    const x = Math.floor((W - w) / 2);
    drawText(fb, BIG, 'Error', x, 1);
    fb.invert(x - 1, 0, w + 1, 16);
    const lines = ERR_TEXT[c.error!.code];
    const first = lines.length === 1 ? 2 : 1;
    lines.forEach((s, i) => {
      const lw = textWidth(BIG, s);
      drawText(fb, BIG, s, Math.floor((W - lw) / 2), 1 + (first + i) * 16);
    });
    return { fb, status };
  }
  if (c.screen === 'mode') {
    const vals = c.modeValues();
    const page = c.modeCur.r < 4 ? 0 : 1;
    const rows = MODE_ROWS.slice(page * 4, page * 4 + 4).map((opts, i) => ({ opts, val: vals[page * 4 + i] }));
    drawMode(fb, rows, { r: c.modeCur.r - page * 4, c: c.modeCur.c }, blinkOff, page);
    return { fb, status };
  }
  if (c.screen === 'msg' && c.msg) {
    // Zeile 1 oben, die weiteren Zeilen ab Zeile 24 (HB-Bild 46-214)
    // dreizeilige Hinweise stehen in den Zeilen 9, 25, 41 (IMG_5209)
    c.msg.forEach((t, i) => drawText(fb, BIG, t, Math.floor((W - textWidth(BIG, t)) / 2) + 1, i === 0 && !c.msgMid ? 1 : 9 + 16 * i)); // zentriert
    return { fb, status };
  }
  if (c.screen === 'setop') {
    // op= und dahinter die Operation; leer: Hinweistext (HB-Bilder 46-212, 46-213)
    const b = layoutLine(c.ed.line, 'big', { cur: c.ed.cur, blinkOff, insert: c.ed.insert });
    const base = 1 + Math.max(b.asc, 14);
    drawText(fb, BIG, 'op=', 1, base - 14);
    b.draw(fb, 37, base);
    if (c.ed.isEmpty()) { drawText(fb, BIG, 'Enter operation.', 1, 33); drawText(fb, BIG, 'Set op:[enter]', 1, 49); }
    for (let y = 0; y < 10; y++) fb.fill(y < 6 ? 187 : y < 8 ? 185 : y === 8 ? 186 : 187, 53 + y, y < 6 ? 2 : y < 8 ? 6 : y === 8 ? 4 : 2, 1);
    return { fb, status };
  }
  if (c.screen === 'grid' && c.grid) {
    drawGrid(fb, GROUPS[c.grid.g].title, c.grid.items.map(gridShow), c.grid.sel);
    return { fb, status };
  }
  if (c.screen === 'menu' && c.menu) {
    const mn = c.menu;
    // recall: Variablenname kursiv, Wert wie ein Ergebnis gesetzt (kleines E)
    const items: (string | Box)[] = mn.id !== 'recall' ? mn.items[mn.tab]
      : mn.items[0].map(s => row([variable(s[0], 'big'), text('=', 'big'), resultBox(s.slice(2))]));
    drawMenu(fb, mn.tabs, mn.tab, items, mn.sel, mn.top, mn.tabX);
    // in Menüs leuchten die Pfeile der Statuszeile nicht – weitere Einträge zeigt das ↓ in der dritten Zeile (22 Handbuch-Bilder, z. B. 22-101, 37-154)
    return { fb, status };
  }

  // Hauptbildschirm: Verlauf + Editorzeile
  const rows: Row[] = [];
  const sel = c.histSel !== null ? c.selectables()[c.histSel] : null;
  let selRow = -1;
  c.history.forEach((h, i) => {
    if (i < c.histHide) return; // nach clear ausgeblendet
    const inp = layoutLine(h.input, 'big');
    let res = resultBox(c.displayText(h), c.classic);
    // gespeicherte Operation: Zähler n=… in kleiner Schrift, 11 px vor dem Ergebnis (HB-Bilder 46-215, 47-221)
    if (h.n) {
      const lab = text(`n=${h.n}`, 'small'), r0 = res;
      res = { w: lab.w + 11 + r0.w, asc: r0.asc, desc: r0.desc, draw: (f, x, base) => { lab.draw(f, x, base); r0.draw(f, x + lab.w + 11, base); } };
    }
    const ls = !!sel && sel[0] === i && sel[1] === 0, rs = !!sel && sel[0] === i && sel[1] === 1;
    if (inp.w + GAP + res.w <= W) { if (ls || rs) selRow = rows.length; rows.push({ left: inp, right: res, leftSel: ls, rightSel: rs }); }
    else {
      if (ls) selRow = rows.length;
      rows.push({ left: inp, leftSel: ls });
      if (rs) selRow = rows.length;
      rows.push({ right: res, rightSel: rs, cont: true });
    }
  });
  const showCursor = c.histSel === null && !(c.idle && c.ed.isEmpty());
  const editBox = layoutLine(c.ed.line, 'big', showCursor ? { cur: c.ed.cur, blinkOff, insert: c.ed.insert } : null);
  if (showCursor || !c.ed.isEmpty() || c.history.length <= c.histHide) rows.push({ left: editBox, edit: true, cursorX: cursorX(c) });

  // Höhen bestimmen und so scrollen, dass Editorzeile bzw. Auswahl sichtbar ist
  const heights = rows.map(r => metrics(r).h);
  const tops: number[] = [];
  let y = 0;
  for (const h of heights) { tops.push(y); y += h; }
  const focus = selRow >= 0 ? selRow : rows.length - 1;
  let scroll = Math.max(0, tops[focus] + heights[focus] - H);
  if (selRow >= 0 && tops[selRow] < scroll) scroll = tops[selRow];
  // Passt die Zeile direkt über der untersten nicht mehr ganz ins Bild, steht die unterste allein oben am Rand
  // (Gerät IMG_6240: hohe Eingabe nach ▲ ▲ enter; HB-Bilder 31-147, 31-148). Sonst unten bündig, Angeschnittenes wird gezeichnet (IMG_6235).
  const first = rows[focus]?.cont ? focus - 1 : focus; // erste Zeile des untersten Eintrags
  const prev = first > 0 ? (rows[first - 1].cont ? first - 2 : first - 1) : -1; // erste Zeile des Eintrags darüber
  if (c.histSel === null && scroll > 0 && prev >= 0 && tops[prev] < scroll && heights.slice(first).reduce((a, b) => a + b, 0) <= H) scroll = tops[first];
  rows.forEach((r, i) => { if (tops[i] - scroll + heights[i] > 0 && tops[i] - scroll < H) drawRow(fb, r, tops[i] - scroll); });
  // Ist der Verlauf nach oben weggeschoben, bleibt die oberste Pixelzeile leer (HB-Bilder 26-123, 27-128, 27-129)
  if (scroll > 0) fb.fill(0, 0, W, 1, 0);
  status.up = c.history.length > 0;
  status.down = c.histSel !== null || (c.history.length > c.histHide && !(showCursor || !c.ed.isEmpty()));
  return { fb, status };
}
