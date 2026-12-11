// Bildschirmaufbau aus Bausteinen: Menüs, Mode-Menü, Rechenzeilen.
import { FB, W } from '../lcd/fb';
import { BIG, SMALL, MEDIUM, textWidth, drawText } from '../lcd/font';
import { Box } from './box';

/** Markierung wie am Gerät: 1 px Rand oben/unten/links, rechts 1 px nach der letzten Spalte */
function mark(fb: FB, x: number, top: number, w: number, h: number) { fb.invert(x - 1, top, w, h); }

/** Normales Menü: 16 px pro Zeile, große Schrift, Überschrift(en) oben */
export function drawMenu(fb: FB, tabs: string[], tab: number, items: (string | Box)[], sel: number, topIdx = 0) {
  let x = 1;
  tabs.forEach((t, j) => {
    const w = textWidth(BIG, t);
    drawText(fb, BIG, t, x, 1);
    if (j === tab) mark(fb, x, 0, w, 16);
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
    if (typeof it === 'string') drawText(fb, BIG, it, 1 + lw, top + 1); else it.draw(fb, 1 + lw, top + 15);
  }
}

/** Mode-Menü: kleine Schrift, 13 px pro Zeile, gewählte Option schwarz hinterlegt */
export function drawMode(fb: FB, rows: { opts: string[]; val: number }[], cur: { r: number; c: number }, blinkOff = false, page = 0) {
  rows.forEach((r, ri) => {
    const top = 1 + ri * 13;
    let x = 2;
    r.opts.forEach((o, ci) => {
      const w = textWidth(SMALL, o);
      drawText(fb, SMALL, o, x, top);
      const isCur = cur.r === ri && cur.c === ci;
      const on = r.val === ci;
      // Cursor blinkt: voller schwarzer Block ↔ normaler Zustand (Philipp 11.12., IMG_5014/5015)
      if (isCur && !blinkOff) fb.fill(x - 1, top - 1, w, 12);
      else if (on) mark(fb, x, top - 1, w, 12);
      x += w + SMALL.cell - (/^\d$/.test(o) ? 2 : 0);
    });
  });
  // Seite 1: ↓ unten rechts, Seite 2: ↑ oben rechts (IMG_5021)
  if (page === 0) drawText(fb, BIG, '↓', W - 11, 49); else drawText(fb, BIG, '↑', W - 11, 1);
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
