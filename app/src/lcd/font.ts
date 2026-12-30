import bigJ from '../font/big.json';
import smallJ from '../font/small.json';
import varJ from '../font/var.json';
import mediumJ from '../font/medium.json';
import { FB } from './fb';

export interface Glyph { t: number; r: string[]; a: number }
export interface Font { name: string; cell: number; h: number; glyphs: Record<string, Glyph> }

export const BIG: Font = { name: 'big', ...(bigJ as any) };
export const SMALL: Font = { name: 'small', ...(smallJ as any) };
export const VAR: Font = { name: 'var', ...(varJ as any) };
/** Mittlere Schrift der Umrechnungs-Untermenüs: 10 Zeilen, Breite je Zeichen */
export const MEDIUM: Font = { name: 'medium', ...(mediumJ as any) };

/** Kleine Schrift: Zeichen mit derselben Form wie ein vorhandenes (Hex-Ziffern, Konstantensymbole c, g, h, ε) */
const SAME: Record<string, string> = { Ａ: 'A', Ｂ: 'B', Ｃ: 'C', Ｄ: 'D', Ｅ: 'E', Ｆ: 'F', '\ue000': 'c', '\ue001': 'g', '\ue002': 'h', '\ue004': 'ε', '\ue006': 'C' };
const SPACE: Glyph = { t: 0, r: [], a: 0 };

/** Zeichen, für die eine Form fehlte (die Tests verlangen, dass die Menge leer bleibt) */
export const MISSING = new Set<string>();
export function glyph(f: Font, ch: string): Glyph {
  if (ch === ' ') return { ...SPACE, a: f.cell };
  const g = f.glyphs[ch];
  if (g) return g;
  if (ch === 'ᶜ') return SPACE; // unsichtbare Kennung der klassischen Eingabe (editor/classic.ts)
  if (f === SMALL) {
    if (SAME[ch]) return glyph(f, SAME[ch]);
    if (MEDIUM.glyphs[ch]) return MEDIUM.glyphs[ch]; // gleiche Höhe
  }
  MISSING.add(f.name + ' ' + ch);
  // Fallback: Zeichen aus der großen Schrift oder Kästchen, damit Lücken sofort auffallen
  if (f !== BIG && BIG.glyphs[ch] && f.h === BIG.h) return BIG.glyphs[ch];
  const box = ['#'.repeat(f.cell - 2)].concat(Array(f.h - 2).fill('#' + '.'.repeat(f.cell - 4) + '#'), ['#'.repeat(f.cell - 2)]);
  return { t: 0, r: box, a: f.cell };
}

export function textWidth(f: Font, s: string) {
  let w = 0;
  for (const ch of s) w += glyph(f, ch).a;
  return w;
}

/** Aufzeichnung gezeichneter Zeichen (nur für das Messwerkzeug) */
export const RECORD: { on: boolean; items: { ch: string; font: string; x: number; top: number }[] } = { on: false, items: [] };

/** Zeichnet Text; (x, top) = linke obere Ecke der Zeichenzelle. Liefert die Breite. */
export function drawText(fb: FB, f: Font, s: string, x: number, top: number, v = 1) {
  let cx = x;
  for (const ch of s) {
    const g = glyph(f, ch);
    if (RECORD.on && fb.w === 192) RECORD.items.push({ ch, font: f.name, x: cx, top });
    g.r.forEach((row, y) => {
      for (let i = 0; i < row.length; i++) if (row[i] === '#') fb.set(cx + i, top + g.t + y, v);
    });
    cx += g.a;
  }
  return cx - x;
}
/** Hat die Schrift dieses Zeichen? */
export const glyphIn = (f: Font, ch: string) => ch === ' ' || ch in f.glyphs;
