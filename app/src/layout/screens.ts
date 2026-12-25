// Bildschirmaufbau aus Bausteinen: Menüs, Mode-Menü, Rechenzeilen.
import { FB, W } from '../lcd/fb';
import { BIG, SMALL, MEDIUM, textWidth, drawText, glyphIn } from '../lcd/font';
import { Box } from './box';

/** Markierung wie am Gerät: 1 px Rand oben/unten/links, rechts 1 px nach der letzten Spalte */
function mark(fb: FB, x: number, top: number, w: number, h: number) { fb.invert(x - 1, top, w, h); }

/** Normales Menü: 16 px pro Zeile, große Schrift, Überschrift(en) oben */
export function drawMenu(fb: FB, tabs: string[], tab: number, items: (string | Box)[], sel: number, topIdx = 0, tabX?: (number | null)[]) {
  let x = 1;
  tabs.forEach((t, j) => {
    const w = textWidth(BIG, t);
    // tabX: abweichende Position eines Reiters, solange er gewählt ist (EDIT im Matrixmenü: 55-256 gegen 56-260)
    const tx = j === tab && tabX?.[j] != null ? tabX[j]! : x;
    drawText(fb, BIG, t, tx, 1);
    if (j === tab) mark(fb, tx, 0, w, 16);
    x += w + BIG.cell;
  });
  const vis = 3;
  for (let k = 0; k < vis && topIdx + k < items.length; k++) {
    const j = topIdx + k, top = 16 * (k + 1);
    const more = k === vis - 1 && j < items.length - 1, less = k === 0 && topIdx > 0;
    // ab dem 10. Eintrag bleibt die Stelle der Nummer leer (IMG_4841)
    const lab = `${j < 9 ? j + 1 : ' '}${more ? '↓' : less ? '↑' : ':'}`;
    const lw = drawText(fb, BIG, lab, 1, top + 1);
    if (j === sel) mark(fb, 1, top, lw, 16);
    const it = items[j];
    // Matrix- und Vektornamen in eckigen Klammern stehen zwei Spalten weiter links (HB-Bild 55-256)
    if (typeof it === 'string') drawText(fb, BIG, it, 1 + lw - (it.startsWith('[') ? 2 : 0), top + 1); else it.draw(fb, 1 + lw, top + 15);
  }
}

/** Mode-Menü: kleine Schrift, 13 px pro Zeile, gewählte Option schwarz hinterlegt */
const GAP = 8;
export function drawMode(fb: FB, rows: { opts: string[]; val: number }[], cur: { r: number; c: number }, blinkOff = false, page = 0) {
  rows.forEach((r, ri) => {
    const top = 1 + ri * 13;
    let x = 1; // Handbuch-Bild 22-100: erste Spalte der Buchstaben ist Spalte 1
    r.opts.forEach((o, ci) => {
      // Großbuchstaben und Ziffern in mittlerer Schrift (G in der Form der Assistenten), a+bi und r∠θ in kleiner Schrift;
      // Wörter 8 Spalten auseinander, vor Ziffern 6 (Handbuch-Bilder 22-100, 23-106)
      const med = /^[A-Z0-9]+$/.test(o);
      const w = med ? drawWords(fb, o.replace(/G/g, '\ue020'), x, top) : (drawText(fb, SMALL, o, x, top), textWidth(SMALL, o));
      const isCur = cur.r === ri && cur.c === ci;
      const on = r.val === ci;
      // Cursor blinkt: voller schwarzer Block ↔ normaler Zustand (Philipp 11.12., IMG_5014/5015)
      if (isCur && !blinkOff) fb.fill(x - 1, top - 1, w, 12);
      else if (on) mark(fb, x, top - 1, w, 12);
      x += w + (/^\d$/.test(r.opts[ci + 1] ?? '') ? 6 : GAP);
    });
  });
  // Seite 1: ↓ unten rechts, Seite 2: ↑ oben rechts (IMG_5021); Pfeilform und Lage wie in den Assistenten (22-100)
  const arrow = ['..##..', '.####.', '######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'];
  arrow.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') fb.set(185 + i, page === 0 ? 62 - y : 1 + y); });
}

/** Rechenzeile: Box auf Grundlinie setzen. Liefert benötigte Höhe. */
export function drawLine(fb: FB, b: Box, top: number, right = false) {
  const base = top + 1 + b.asc;
  b.draw(fb, right ? W - b.w : 1, base);
  return b.asc + b.desc + 2;
}

/**
 * Untermenü der Umrechnungen: Titel invertiert, darunter zwei Spalten in mittlerer Schrift, 4 Zeilen je Seite
 * (HB-Bilder 71-341/343/345, IMG_5128–5131). Markierung: 9 px links vom Text bis 1 px nach dem Text.
 */
export function drawGrid(fb: FB, title: string, items: string[], sel: number) {
  const tw = textWidth(MEDIUM, title);
  drawText(fb, MEDIUM, title, 1, 1);
  fb.invert(0, 0, tw, 12);
  const page = Math.floor((sel >> 1) / 4), rows = Math.ceil(items.length / 2);
  for (let r = page * 4; r < Math.min(rows, page * 4 + 4); r++) {
    for (let c = 0; c < 2; c++) {
      const i = r * 2 + c;
      if (i >= items.length) continue;
      const x = c === 0 ? 9 : 119, top = 12 + 12 * (r - page * 4);
      const w = drawText(fb, MEDIUM, items[i], x, top + 1);
      if (i === sel) fb.invert(x - 9, top, w + 8, 12);
    }
  }
  const up = ['..##..', '.####.', '######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'];
  up.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') fb.set(185 + i, 1 + y); });
  if (rows > page * 4 + 4) up.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') fb.set(185 + i, 58 - y); });
}

/** Text in mittlerer Schrift; ohne Bildpuffer nur die Breite */
export function drawWords(fb: FB | null, s: string, x: number, top: number): number {
  // Zeichen, die der mittleren Schrift fehlen, kommen aus der kleinen [offen]
  let cx = x;
  for (const ch of s) { const f = glyphIn(MEDIUM, ch) ? MEDIUM : SMALL; cx += fb ? drawText(fb, f, ch, cx, top) : textWidth(f, ch); }
  return cx - x;
}

export type WizRow = { label: string; lx: number; opts: string[]; xs: number[]; sel: number };
/** Eingabefeld eines Assistenten: Beschriftung ab lx, Inhalt als Zeichenfolge ab x = 73 */
export type WizField = { label: string; lx: number; text: string[] };
export type Wizard = { id: string; title: string; rows: WizRow[]; info?: string; foot?: string; more?: boolean; fields?: WizField[]; /** Feldseite mit Titel: Inhalt direkt hinter der Beschriftung, Cursor 8 breit (HB-Bild 43-199) */ inline?: boolean; /** Cursor steht als Block auf dem ersten Zeichen des Feldes (IMG_5235) */ curStart?: boolean; /** invertierter Hinweis unten links (IMG_5235: 0≤n≤49) */ hint?: string; /** Zeile der ersten Auswahlzeile, falls nicht direkt unter Titel/Info */ rowTop?: number; /** Zeile des Infotexts, falls nicht direkt unter dem Titel (IMG_5249) */ infoTop?: number; /** Fußzeile ist eine zweite Schaltfläche (IMG_5234: SOLVE AGAIN) */ footBtn?: boolean; /** Fußzeile beginnt bei dieser Spalte */ footX?: number; /** gewählte Schaltfläche der Fußzeile pulsiert */ footBlink?: boolean; button: string; /** Schaltfläche ohne Rand oben und links (HB-Bild 55-258) */ tightButton?: boolean; /** erste Feldzeile, falls über den Feldern noch eine Textzeile steht (HB-Bild 60-288) */ fieldTop?: number; /** Schaltfläche um so viele Spalten verschoben (HB-Bild 58-270: −1) */ buttonDx?: number; focus: number; cur: number };

/**
 * Assistent des Dateneditors: Titel invertiert, Auswahlzeilen, Schaltfläche rechts unten.
 * Gewählte Option: Feld von x−1 bis hinter den Text, Zeilen oben−1 bis oben+10, invertiert.
 * Die Option unter dem Cursor blinkt als voller Block. Schaltfläche invertiert, wenn der Cursor darauf steht
 * (HB-Bilder 50-232, 50-233; IMG_5195).
 */
export function drawWizard(fb: FB, w: Wizard, blinkOff: boolean) {
  const arrow = ['..##..', '.####.', '######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'];
  if (w.fields) {
    // Seite mit Eingabefeldern (HB-Bild 50-230): Zeilen ab 1, 14, 27, 40; Inhalt ab x = 73
    if (w.title) fb.invert(0, 0, drawWords(fb, w.title, 1, 1), 12);
    if (w.info) drawWords(fb, w.info, 1, 14);
    w.fields.forEach((f, i) => {
      const top = (w.fieldTop ?? (w.title ? 14 : 1)) + 13 * i;
      const lw = drawWords(fb, f.label, f.lx, top);
      let x = w.inline ? f.lx + lw : 73;
      for (const ch of f.text) for (const c of ch) x += drawText(fb, glyphIn(MEDIUM, c) ? MEDIUM : SMALL, c, x, top); // Zeichen, die der mittleren Schrift fehlen, aus der kleinen [offen]
      if (i === w.focus && !blinkOff) fb.fill(w.inline ? (w.curStart ? f.lx + lw : x) - 1 : x, top, w.inline ? 8 : 6, 10);
    });
    arrow.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') fb.set(185 + i, 1 + y); });
    if (w.more) arrow.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') fb.set(185 + i, 62 - y); });
    if (w.hint) fb.invert(0, 52, drawWords(fb, w.hint, 1, 53), 12);
    // Auswahlzeilen unter den Feldern (TABLE SETUP, HB-Bild 52-244); der Fokus zählt nach den Feldern weiter
    const nf = w.fields.length;
    w.rows.forEach((r, ri) => {
      const top = (w.title ? 14 : 1) + 13 * (nf + ri);
      drawWords(fb, r.label, r.lx, top);
      r.opts.forEach((o, oi) => {
        const ow = drawWords(fb, o, r.xs[oi], top);
        if (oi === r.sel) fb.invert(r.xs[oi] - 1, top - 1, ow, 12);
        if (nf + ri === w.focus && oi === w.cur && !blinkOff) fb.fill(r.xs[oi] - 1, top - 1, ow, 12);
      });
    });
    if (!w.button) return;
    const bw0 = drawWords(null, w.button, 0, 0), bx0 = 193 - bw0;
    drawWords(fb, w.button, bx0, 53);
    if (w.focus === w.fields.length + w.rows.length) fb.invert(bx0 - 1, 52, bw0, 12);
    return;
  }
  const tw = drawWords(fb, w.title, 1, 1);
  fb.invert(0, 0, tw, 12);
  if (w.foot) { const fw = drawWords(fb, w.foot, w.footX ?? (w.title ? 1 : 2), 53); if (w.footBtn && w.focus === w.rows.length && !(w.footBlink && blinkOff)) fb.invert(0, 52, fw, 12); } // Formelzeile der Regression beginnt bei x = 2 (HB-Bild 41-184)
  if (w.more) arrow.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') fb.set(185 + i, 62 - y); }); // Textbreite enthält schon den Abstand nach dem letzten Zeichen
  const up = ['..##..', '.####.', '######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'];
  up.forEach((row, y) => { for (let i = 0; i < 6; i++) if (row[i] === '#') fb.set(185 + i, 1 + y); });
  let top = w.title ? 14 : 1; // ohne Titel beginnen die Zeilen ganz oben (Regression, HB-Bild 41-184)
  if (w.info) { drawWords(fb, w.info, 1, w.infoTop ?? top); top += 13; }
  if (w.rowTop) top = w.rowTop;
  w.rows.forEach((r, ri) => {
    drawWords(fb, r.label, r.lx, top);
    r.opts.forEach((o, oi) => {
      const ow = drawWords(fb, o, r.xs[oi], top);
      if (oi === r.sel) fb.invert(r.xs[oi] - 1, top - 1, ow, 12);
      if (ri === w.focus && oi === w.cur && !blinkOff) fb.fill(r.xs[oi] - 1, top - 1, ow, 12);
    });
    top += 13;
  });
  if (!w.button) return;
  const bw = drawWords(null, w.button, 0, 0), bx = 193 - bw + (w.buttonDx ?? 0);
  drawWords(fb, w.button, bx, 53);
  if (w.focus === w.rows.length + (w.footBtn ? 1 : 0) && !(w.footBlink && blinkOff)) { if (w.tightButton) fb.invert(bx, 53, bw - 1, 11); else fb.invert(bx - 1, 52, bw, 12); }
}

