// MathPrint-Layout: jedes Element ist eine Box mit Breite, Ober- und Unterlänge.
// Alle Maße in LCD-Pixeln. Die Regeln stammen aus den Fotos des Geräts.
import { FB } from '../lcd/fb';
import { BIG, SMALL, VAR, Font, textWidth, drawText } from '../lcd/font';

export type Ctx = 'big' | 'small';
export const FONT: Record<Ctx, Font> = { big: BIG, small: SMALL };
/** Höhe der Bruchstrich-Linie über der Grundlinie */
export const MID: Record<Ctx, number> = { big: 7, small: 5 };

export interface Box { w: number; asc: number; desc: number; draw(fb: FB, x: number, base: number): void }

export const text = (s: string, ctx: Ctx, font?: Font): Box => {
  const f = font ?? FONT[ctx];
  return { w: textWidth(f, s), asc: f.h, desc: 0, draw: (fb, x, b) => { drawText(fb, f, s, x, b - f.h); } };
};
/** Variable x, y, e, i: in der großen Zeile die kursiven Sonderformen */
export const variable = (s: string, ctx: Ctx): Box => text(s, ctx, ctx === 'big' && VAR.glyphs[s] ? VAR : undefined);

export const row = (items: Box[]): Box => ({
  w: items.reduce((a, b) => a + b.w, 0),
  asc: Math.max(0, ...items.map(b => b.asc)),
  desc: Math.max(0, ...items.map(b => b.desc)),
  draw: (fb, x, b) => { let cx = x; for (const it of items) { it.draw(fb, cx, b); cx += it.w; } },
});

/** Leeres Eingabefeld aus 2×2-Blöcken, Mitte frei. Klein 10×10 (3 Reihen), groß 10×14 (4 Reihen) (IMG_5063/5064); aktiv = voll */
export const placeholder = (active = false, blinkOff = false, ctx: Ctx = 'small'): Box => {
  const h = ctx === 'big' ? 14 : 10;
  const rows = ctx === 'big' ? [0, 4, 8, 12] : [0, 4, 8];
  return {
    w: 12, asc: h, desc: 0,
    draw: (fb, x, b) => {
      const top = b - h;
      if (active && !blinkOff) { fb.fill(x, top, 10, h); return; }
      rows.forEach((dy, ri) => {
        const edge = ri === 0 || ri === rows.length - 1;
        for (const dx of [0, 4, 8]) if (edge || dx !== 4) fb.fill(x + dx, top + dy, 2, 2);
      });
    },
  };
};

/** Cursor-Block: groß 10×14, klein 8×10 */
export const cursor = (ctx: Ctx, blinkOff = false): Box => ctx === 'big'
  ? { w: 12, asc: 14, desc: 0, draw: (fb, x, b) => { if (!blinkOff) fb.fill(x, b - 14, 10, 14); } }
  : { w: 10, asc: 10, desc: 0, draw: (fb, x, b) => { if (!blinkOff) fb.fill(x, b - 10, 8, 10); } };

/**
 * Bruch: Zähler, 1 px frei, 1 px Strich, 1 px frei, Nenner.
 * Strich = breiteste Zeile (ohne Zeichenabstand) + 2 px auf jeder Seite.
 * Zähler und Nenner werden mittig darüber/darunter gesetzt.
 */
export const frac = (num: Box, den: Box, ctx: Ctx): Box => {
  const ink = (b: Box) => b.w - 2;
  const inkW = Math.max(ink(num), ink(den));
  const bar = inkW + 4, ML = 2, MR = 4, mid = MID[ctx];
  return {
    w: ML + bar + MR,
    asc: mid + 1 + num.desc + num.asc,
    desc: Math.max(0, den.asc + den.desc + 2 - mid),
    draw: (fb, x, b) => {
      const barY = b - mid;
      fb.fill(x + ML, barY, bar, 1);
      num.draw(fb, x + ML + 2 + Math.floor((inkW - ink(num)) / 2), barY - 1 - num.desc);
      den.draw(fb, x + ML + 2 + Math.floor((inkW - ink(den)) / 2), barY + 2 + den.asc);
    },
  };
};

/** Hochzahl: kleine Schrift, Unterkante 10 px über der Grundlinie (x², 2³) */
export const sup = (exp: Box, raise = 10): Box => ({
  w: exp.w, asc: raise + exp.asc, desc: 0,
  draw: (fb, x, b) => exp.draw(fb, x, b - raise),
});
/** Hochgestelltes ⁻¹ bei Funktionsnamen (sin⁻¹): oben bündig mit der großen Schrift */
export const fnSup = (exp: Box): Box => ({ ...sup(exp, 4), w: exp.w + 3 });
