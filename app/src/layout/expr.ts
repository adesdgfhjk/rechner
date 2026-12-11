// Editorzeilen und Ergebnisse als MathPrint-Boxen (Spezifikation 01, 1.3–1.5).
import { FB } from '../lcd/fb';
import { Box, Ctx, FONT, text, variable, frac, sup, fnSup, row, placeholder, cursor, MID } from './box';
import { Line, Node, is2D, Cursor } from '../editor/model';

export type CursorView = { cur: Cursor; blinkOff: boolean; insert: boolean; full?: boolean } | null;

const empty = (w = 0): Box => ({ w, asc: 0, desc: 0, draw: () => {} });
const vline = (fb: FB, x: number, y0: number, y1: number) => { for (let y = y0; y <= y1; y++) fb.set(x, y); };

/** Wurzel: Haken links, Überstrich 1 px über dem Inhalt (Fotos √8, √(10/10)) */
export function sqrtBox(a: Box, ctx: Ctx, index?: Box): Box {
  const hook = ctx === 'big' ? 8 : 6;
  const ix = index ? Math.max(0, index.w - hook + 3) : 0;
  const asc = Math.max(a.asc, ctx === 'big' ? 12 : 8) + 2;
  const desc = Math.max(a.desc, 0);
  return {
    w: ix + hook + a.w + 1, asc: index ? Math.max(asc, index.asc + 5) : asc, desc,
    draw: (fb, x, b) => {
      const X = x + ix, y0 = b - asc, y1 = b + desc - 1;
      fb.fill(X + hook - 2, y0, a.w + 3, 1);
      const h = y1 - y0;
      for (let y = y0; y <= y1; y++) {
        const xx = X + hook - 2 - Math.round(((hook - 5) * (y - y0)) / Math.max(1, h));
        fb.set(xx, y); fb.set(xx - 1, y);
      }
      // kleiner Aufstrich links
      const t = y1 - (ctx === 'big' ? 6 : 4);
      fb.set(X, t); fb.set(X, t + 1); fb.set(X + 1, t + 1); fb.set(X + 1, t + 2); fb.set(X + 2, t + 2);
      if (ctx === 'big') { fb.set(X + 2, t + 3); fb.set(X + 2, t + 4); fb.set(X + 3, t + 4); fb.set(X + 3, t + 5); }
      if (index) index.draw(fb, x, t - 1);
      a.draw(fb, X + hook, b);
    },
  };
}

/** Tiefgestellt (logBASE-Basis, |x=…): Unterkante 3 px unter der Grundlinie (IMG_5010) */
export function sub(a: Box, drop = 3): Box {
  return { w: a.w, asc: Math.max(0, a.asc - drop), desc: drop + a.desc, draw: (fb, x, b) => a.draw(fb, x, b + drop) };
}

function stack(top: Box, bottom: Box, gap: number): { w: number; draw: (fb: FB, x: number, b: number) => void } {
  const w = Math.max(top.w, bottom.w);
  return { w, draw: (fb, x, b) => { top.draw(fb, x, b - gap); bottom.draw(fb, x, b + bottom.asc + 2); } };
}

// Darstellung der Zeichen-Knoten
const SHOW: Record<string, string> = { '*': '∗', '∗': '∗', '-': '−', '~': '⁻', '/': '/', 'E': 'ᴇ', '→': '→' };
const SHOW_SMALL: Record<string, string> = { '~': '-', '-': '−' };
const INVFN = /^(sin|cos|tan|sinh|cosh|tanh)⁻¹\($/;

function charBox(s: string, ctx: Ctx): Box {
  if (/^[a-dtxyz]$/.test(s) || s === 'e' || s === 'i') return variable(s, ctx);
  const m = INVFN.exec(s);
  if (m) return row([text(m[1], ctx), fnSup(text('⁻1', 'small')), text('(', ctx)]);
  if (s === '²') return sup(text('2', 'small'), ctx === 'big' ? 10 : 6);
  if (s === '⁻¹') return sup(text('⁻1', 'small'), ctx === 'big' ? 10 : 6);
  return text((ctx === 'small' ? SHOW_SMALL[s] : undefined) ?? SHOW[s] ?? s, ctx);
}

/** Zeile → Box. cv: Cursor, falls er in dieser Zeile oder darunter liegt. */
export function layoutLine(l: Line, ctx: Ctx, cv: CursorView = null, depth = 0): Box {
  const here = cv && cv.cur.path.length === depth ? cv : null;
  const items: Box[] = [];
  if (l.length === 0) {
    if (depth === 0) return here && !here.blinkOff ? row([cursorBox(ctx, here)]) : empty(here ? 12 : 0);
    return placeholder(!!here, here?.blinkOff);
  }
  l.forEach((n, i) => {
    const inner = cv && cv.cur.path.length > depth && cv.cur.path[depth][0] === i ? cv : null;
    let b = nodeBox(n, ctx, inner, depth, items[items.length - 1]);
    if (here && here.cur.pos === i && !is2D(n)) b = withCursor(b, ctx, here);
    if (here && here.cur.pos === i && is2D(n)) items.push(cursorBox(ctx, here));
    items.push(b);
  });
  if (here && here.cur.pos === l.length) items.push(depth > 0 && !here.insert ? mpCursor(ctx, here.blinkOff) : cursorBox(ctx, here));
  return row(items);
}

/** MathPrint-Cursor am Ende eines Feldes: gefüllter Block mit hellem Pfeil ▶ (HB S. 2, IMG_0483) */
function mpCursor(ctx: Ctx, blinkOff: boolean): Box {
  const w = ctx === 'big' ? 10 : 8, h = ctx === 'big' ? 14 : 10;
  return {
    w: w + 2, asc: h, desc: 0,
    draw: (fb, x, b) => {
      if (blinkOff) return;
      const top = b - h;
      fb.fill(x, top, w, h);
      const n = h - 2, half = n / 2;
      for (let j = 0; j < n; j++) {
        const len = Math.round(half - Math.abs(j + 0.5 - half)) ; // Dreieck, Spitze rechts
        for (let i = 0; i < len; i++) fb.set(x + 1 + i, top + 1 + j, 0);
      }
    },
  };
}

function cursorBox(ctx: Ctx, cv: NonNullable<CursorView>): Box {
  const c = cursor(ctx, cv.blinkOff);
  if (cv.insert) {
    const h = ctx === 'big' ? 14 : 10, w = ctx === 'big' ? 10 : 6;
    return { w: c.w, asc: h, desc: 0, draw: (fb, x, b) => { if (!cv.blinkOff) fb.fill(x, b - 2, w, 2); } };
  }
  return c;
}
/** Überschreib-Cursor über einem Zeichen: im Blink-An der Block, sonst das Zeichen; im Einfügemodus Unterstrich davor */
function withCursor(b: Box, ctx: Ctx, cv: NonNullable<CursorView>): Box {
  if (cv.insert) {
    const w = ctx === 'big' ? 10 : 6;
    return { ...b, draw: (fb, x, base) => { b.draw(fb, x, base); if (!cv.blinkOff) { fb.fill(x - 1, base - 2, w, 2); } } };
  }
  const h = ctx === 'big' ? 14 : 10, w = ctx === 'big' ? 10 : 8;
  return { ...b, draw: (fb, x, base) => { if (cv.blinkOff) b.draw(fb, x, base); else fb.fill(x, base - h, Math.min(w, b.w), h); } };
}

function field(n: { k: Line[] }, i: number, ctx: Ctx, cv: CursorView, depth: number): Box {
  const c = cv && cv.cur.path[depth][1] === i ? cv : null;
  return layoutLine(n.k[i], ctx, c, depth + 1);
}

function nodeBox(n: Node, ctx: Ctx, cv: CursorView, depth: number, prev?: Box): Box {
  if (!is2D(n)) return charBox(n.s, ctx);
  const f = (i: number, c: Ctx = ctx) => field(n, i, c, cv, depth);
  const small: Ctx = 'small';
  switch (n.t) {
    case 'frac': return frac(f(0, small), f(1, small), ctx);
    case 'mixed': return row([f(0), frac(f(1, small), f(2, small), ctx)]);
    case 'sqrt': return sqrtBox(f(0), ctx);
    case 'root': return sqrtBox(f(1), ctx, f(0, small));
    case 'pow': {
      const e = f(0, small);
      const raise = Math.max(ctx === 'big' ? 10 : 6, (prev?.asc ?? 0) - 4);
      return sup(e, raise);
    }
    case 'exp10': return row([text('10', ctx), sup(f(0, small), ctx === 'big' ? 10 : 6)]);
    case 'expE': return row([variable('e', ctx), sup(f(0, small), ctx === 'big' ? 10 : 6)]);
    case 'logb': return row([text('log', ctx), sub(f(0, small)), text('(', ctx), f(1), text(')', ctx)]);
    case 'abs': {
      const a = f(0);
      return { w: a.w + 6, asc: a.asc + 1, desc: a.desc + 1, draw: (fb, x, b) => { vline(fb, x + 1, b - a.asc - 1, b + a.desc); a.draw(fb, x + 3, b); vline(fb, x + a.w + 4, b - a.asc - 1, b + a.desc); } };
    }
    case 'nderiv': {
      const d = frac(text('d', small), text('dx', small), ctx);
      const body = f(0), at = f(1, small);
      const xEq = row([variable('x', small), text('=', small), at]);
      const inner = row([text('(', ctx), body, text(')', ctx)]);
      return {
        w: d.w + inner.w + 3 + xEq.w, asc: Math.max(d.asc, inner.asc), desc: Math.max(d.desc, inner.desc, 4),
        draw: (fb, x, b) => {
          d.draw(fb, x, b); inner.draw(fb, x + d.w, b);
          const bx = x + d.w + inner.w + 1;
          vline(fb, bx, b - Math.max(inner.asc, 14), b + 3);
          xEq.draw(fb, bx + 2, b + 4);
        },
      };
    }
    case 'fnint': {
      const lo = f(0, small), hi = f(1, small), body = f(2);
      const tail = row([text('(', ctx), body, text(')', ctx), text('d', ctx), variable('x', ctx)]);
      const lw = Math.max(lo.w, hi.w);
      return {
        w: 6 + lw + 1 + tail.w, asc: Math.max(tail.asc, 20), desc: Math.max(tail.desc, 6),
        draw: (fb, x, b) => {
          // Integralzeichen über die Zeilenhöhe
          const y0 = b - 19, y1 = b + 5;
          fb.fill(x + 3, y0, 2, 1); fb.set(x + 5, y0 + 1);
          vline(fb, x + 2, y0 + 1, y1 - 1); vline(fb, x + 3, y0 + 1, y1 - 1);
          fb.fill(x, y1, 2, 1); fb.set(x, y1 - 1);
          hi.draw(fb, x + 6, b - 9);
          lo.draw(fb, x + 6, b + 5);
          tail.draw(fb, x + 6 + lw + 1, b);
        },
      };
    }
    case 'sum': case 'prod': {
      const lo = f(0, small), hi = f(1, small), body = f(2);
      const sym = text(n.t === 'sum' ? '∑' : '∏', ctx);
      const below = row([variable('x', small), text('=', small), lo]);
      const lim = Math.max(sym.w, below.w, hi.w);
      const tail = row([text('(', ctx), body, text(')', ctx)]);
      return {
        w: lim + tail.w, asc: Math.max(tail.asc, sym.asc + hi.asc + 1), desc: Math.max(tail.desc, below.asc + 2),
        draw: (fb, x, b) => {
          hi.draw(fb, x + Math.floor((lim - hi.w) / 2), b - sym.asc - 1);
          sym.draw(fb, x + Math.floor((lim - sym.w) / 2), b);
          below.draw(fb, x + Math.floor((lim - below.w) / 2), b + below.asc + 1);
          tail.draw(fb, x + lim, b);
        },
      };
    }
  }
}

// ---------- Ergebnisse (Textform aus num/format → Box) ----------
function numPart(s: string, ctx: Ctx): Box {
  // Zahlen, √n, π, +, − in einer Zeile
  const items: Box[] = [];
  if (s.startsWith('-')) { items.push(text(ctx === 'big' ? '⁻' : '-', ctx)); s = s.slice(1); }
  const re = /(\d+(?:\.\d+)?)|√(\d+)|(π)|([+\-])|(∗)|\^(\d+)|([°′″])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m[1]) items.push(text(m[1], ctx));
    else if (m[2]) items.push(sqrtBox(text(m[2], ctx), ctx));
    else if (m[3]) items.push(text('π', ctx));
    else if (m[4]) items.push(text(m[4] === '-' ? '−' : '+', ctx));
    else if (m[5]) items.push(text('∗', ctx));
    else if (m[6]) items.push(sup(text(m[6], 'small'), ctx === 'big' ? 10 : 6));
    else if (m[7]) items.push(text(m[7], ctx));
  }
  return row(items);
}

export function resultBox(s: string): Box {
  // E-Schreibweise: Mantisse groß, kleines E, Exponent groß (IMG_4986)
  let m = /^(-?[\d.]+)E(-?\d+)$/.exec(s);
  if (m) return row([text(m[1].replace('-', '⁻'), 'big'), text('ᴇ', 'big'), text(m[2].replace('-', '⁻'), 'big')]);
  m = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s);
  if (m) return row([...(m[1] ? [text('⁻', 'big')] : []), text(m[2], 'big'), frac(text(m[3], 'small'), text(m[4], 'small'), 'big')]);
  // Bruch auf oberster Ebene
  let depth = 0, slash = -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++; else if (s[i] === ')') depth--; else if (s[i] === '/' && depth === 0) slash = i;
  }
  if (slash > 0) {
    let num = s.slice(0, slash), neg = false;
    const den = s.slice(slash + 1);
    if (num.startsWith('-') && !num.slice(1).match(/[+\-]/)) { neg = true; num = num.slice(1); }
    if (num.startsWith('(') && num.endsWith(')')) num = num.slice(1, -1);
    const fr = frac(numPart(num, 'small'), numPart(den, 'small'), 'big');
    return neg ? row([text('⁻', 'big'), fr]) : fr;
  }
  return numPart(s, 'big');
}

export { MID, FONT };
