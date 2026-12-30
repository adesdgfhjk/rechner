// Editorzeilen und Ergebnisse als MathPrint-Boxen (Spezifikation 01, 1.3–1.5).
import { constOf } from '../eval/consts';
import { SQ_FLAT, INV_FLAT, INV_MAT } from '../editor/classic';
import { FB } from '../lcd/fb';
import { MEDIUM } from '../lcd/font';
import { Box, Ctx, FONT, text, variable, frac, sup, fnSup, row, placeholder, cursor, MID, tallParen, stretchParen } from './box';
import { Line, Node, is2D, Cursor } from '../editor/model';

export type CursorView = { cur: Cursor; blinkOff: boolean; insert: boolean; full?: boolean } | null;

const empty = (w = 0): Box => ({ w, asc: 0, desc: 0, draw: () => {} });
const vline = (fb: FB, x: number, y0: number, y1: number) => { for (let y = y0; y <= y1; y++) fb.set(x, y); };

/**
 * Wurzel (IMG_5062, groß): Überstrich 2 px dick, 1 px Abstand über dem Inhalt, senkrechter Strich 2 px
 * bis 1 px unter die Grundlinie, kleiner Haken unten links, Inhalt beginnt 9 px nach links außen.
 * Klein: verkleinerte Form [offen: Foto].
 */
export function sqrtBox(a: Box, ctx: Ctx, index?: Box): Box {
  const big = ctx === 'big';
  const L = 9, bar = 2, gap = 1, vx = 3, vw = 2;
  const ix = index ? Math.max(0, index.w - 2) : 0;
  const inner = Math.max(a.asc, big ? 14 : 10);
  const asc = inner + gap + bar;
  return {
    w: ix + L + a.w + 3, asc: index ? Math.max(asc, index.asc + (big ? 11 : 4)) : asc, desc: Math.max(a.desc, 1),
    draw: (fb, x, b) => {
      const X = x + ix + 1, top = b - asc; // groß: 1 px Rand links (HB-Bild 09-036)
      fb.fill(X + vx, top, L - vx + a.w, bar);            // Überstrich
      fb.fill(X + vx, top, vw, b - top + 1);              // senkrechter Strich bis unter die Grundlinie
      // Haken (IMG_5062, pixelgenau nach HB-Bild 09-036); in kleiner Schrift dieselbe kräftige Form (HB-Bild 67-332)
      fb.set(X - 1, b - 6);
      fb.fill(X - 1, b - 5, 2, 1);
      fb.fill(X - 1, b - 4, 3, 1);
      fb.fill(X, b - 3, 3, 1);
      fb.fill(X + 1, b - 2, 2, 1);
      fb.set(X + 2, b - 1);
      if (index) index.draw(fb, x, b - (big ? 11 : 4)); // Wurzelexponent: Unterkante 12 Zeilen über der Grundlinie (HB-Bild 18-083)
      a.draw(fb, X + L, b);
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
const SHOW: Record<string, string> = { '*': '∗', '∗': '∗', '-': '−', '~': '⁻', '/': '/', 'E': 'ᴇ', '→': '→', 'nCr': ' nCr ', 'nPr': ' nPr ', '10^(': '\ue012^(', '§a': 'a', '§b': 'b', '§c': 'c', '§d': 'd' }; // nCr/nPr mit Leerzeichen (HB-Bild 44-205)
const SHOW_SMALL: Record<string, string> = { '~': '⁻', '-': '−' }; // Negation klein: 4 px breit, hoch gesetzt (HB-Bild 18-080)
const INV_FN_X = 0, INV_FN_W = 12;
const NDERIV_DW = 22, NDERIV_BAR = 0, NDERIV_GAP = 6;
/** », ε=…« hinter Ableitung und Integral aus dem MATH-Menü: Komma der mittleren Schrift */
const tolLabel = (tol: Box): Box => {
  const c = text(',', 'small', MEDIUM), e = text('ε=', 'small');
  return { w: c.w + e.w + tol.w, asc: 10, desc: 0, draw: (fb, x, b) => { c.draw(fb, x, b); e.draw(fb, x + c.w, b); tol.draw(fb, x + c.w + e.w, b); } };
};
const INVFN = /^(sin|cos|tan|sinh|cosh|tanh)⁻¹\($/;

/** Darstellungsart der Ausdruckszeilen; wird vor dem Zeichnen gesetzt (machine/screen.ts) */
export const STYLE = { classic: false };
// MathPrint zeichnet Klammern in Ausdrücken als eigene Form (unterer Haken eine Spalte weiter rechts; IMG_5175, IMG_5177).
// CLASSIC und alle Texte (Menüs, Meldungen) nutzen die symmetrische Schriftklammer (HB-Bilder 16-067, 44-207).
// MathPrint: Klammern in beiden Schriftgrößen mit eigener Form (klein: HB-Bilder 16-063, 28-136);
// Funktionsnamen in kleiner Schrift haben die Buchstaben der mittleren Schrift (HB-Bild 28-136)
const tx = (s: string, ctx: Ctx): Box => {
  if (STYLE.classic) return text(s, ctx);
  const t = s.replace(/\(/g, '\ue010').replace(/\)/g, '\ue011');
  const m = ctx === 'small' ? /^([a-zA-Z]{2,})(\ue010?)$/.exec(t) : null;
  return m ? row([text(m[1], 'small', MEDIUM), text(m[2], 'small')]) : text(t, ctx);
};

function charBox(s: string, ctx: Ctx): Box {
  if (ctx === 'small' && STYLE.classic) {
    // klassische Zeile in kleiner Schrift (Bearbeitungszeile des Listen-Bildschirms, HB-Bilder 51-238, 51-241):
    // Malzeichen 10 px breit, Geteiltstrich 2 px stark, Variablen als gerade Buchstaben
    if (s === '∗') return text('\ue017', 'small');
    if (s === '/') return text('\ue018', 'small');
    if (/^[a-dtxyz]$/.test(s)) return text(s, 'small');
  }
  if (s === '⦅' || s === '⦆') return tallParen(s === '⦅');
  if (/^#[hbod]$/.test(s)) return text(s[1], ctx); // Kennbuchstabe des Zahlensystems
  if (s === '▶a+bi') return row([text('▶a+b', ctx), variable('i', ctx)]); // i kursiv (HB-Bild 73-351)
  const kc = constOf(s);
  if (kc) return text(kc.sym, ctx); // Konstante: Symbol wie im Menü (IMG_5134)
  // Hex-Ziffern A–F haben eine eigene, fette Form (IMG_5060)
  if (/^[Ａ-Ｆ]$/.test(s)) return text(ctx === 'big' ? s : String.fromCharCode(s.charCodeAt(0) - 0xff21 + 65), ctx);
  if (/^[a-dtxyz]$/.test(s) || s === 'e' || s === 'i') return variable(s, ctx);
  const m = INVFN.exec(s);
  if (m) {
    // ⁻¹ am Funktionsnamen: Minus 4 breit, die kleine 1 direkt dahinter (HB-Bilder 25-117, 26-120, 27-126)
    const one = text('1', 'small');
    const inv: Box = { w: INV_FN_W, asc: 14, desc: 0, draw: (fb, x, b) => { fb.fill(x + INV_FN_X, b - 10, 4, 2); one.draw(fb, x + INV_FN_X + 4, b - 4); } };
    return row([text(m[1], ctx), inv, tx('(', ctx)]);
  }
  if (s === '²') return sup(text('2', 'small'), ctx === 'big' ? 10 : 6);
  if (s === '▶f↔d' && ctx === 'small') return text('\ue016', 'small'); // eigene Buchstabenformen in der Bearbeitungszeile (HB-Bild 49-227)
  if (s === SQ_FLAT) return text('²', 'big'); // CLASSIC: kleine 2 in der Zeile, ohne die Zeile zu erhöhen (HB-Bild 16-067)
  if (s === INV_FLAT) return sup(text('⁻1', 'small'), 4);
  if (s === INV_MAT) {
    // Minuszeichen 4 breit in den Zeilen 5 und 6 der Zeile, die 1 direkt dahinter
    const one = text('1', 'small');
    return { w: 4 + one.w, asc: 14, desc: 0, draw: (fb, x, b) => { fb.fill(x, b - 10, 4, 2); one.draw(fb, x + 4, b - 4); } };
  }
  if (s === '⁻¹') return sup(text('⁻1', 'small'), ctx === 'big' ? 10 : 6);
  return tx((ctx === 'small' ? SHOW_SMALL[s] : undefined) ?? SHOW[s] ?? s, ctx);
}

/** Zeile → Box. cv: Cursor, falls er in dieser Zeile oder darunter liegt. */
export function layoutLine(l: Line, ctx: Ctx, cv: CursorView = null, depth = 0): Box {
  const here = cv && cv.cur.path.length === depth ? cv : null;
  const items: Box[] = [];
  if (l.length === 0) {
    if (depth === 0) return here && !here.blinkOff ? row([cursorBox(ctx, here)]) : empty(here ? 12 : 0);
    return placeholder(!!here, here?.blinkOff, ctx);
  }
  // Klammerpaare, deren Inhalt unter die Zeile reicht (Bruch): beide Klammern so hoch wie der Inhalt (HB-Bilder 20-093, 24-111, IMG_6198)
  const tall = new Map<number, { asc: number; desc: number }>();
  if (ctx === 'big' && !STYLE.classic) {
    const isOpen = (n: Node) => !is2D(n) && n.s.endsWith('(') && n.s !== '⦅', isClose = (n: Node) => !is2D(n) && n.s === ')';
    const stack: number[] = [];
    l.forEach((n, i) => {
      if (isOpen(n)) stack.push(i);
      else if (isClose(n) && stack.length) {
        const j = stack.pop()!, inner = l.slice(j + 1, i).map(m => nodeBox(m, ctx, null, depth));
        const asc = Math.max(0, ...inner.map(b => b.asc)), desc = Math.max(0, ...inner.map(b => b.desc));
        // auch ein Inhalt, der nur nach oben ragt (Exponent), streckt die Klammern (IMG_6198: (x²))
        if (desc > 0 || asc > 14) { tall.set(j, { asc, desc }); tall.set(i, { asc, desc }); }
      }
    });
    // noch offene Klammer: sie wächst sofort mit dem, was bisher hinter ihr steht (Philipp 25.12.: nach „(x“ und x² ist sie gleich höher)
    for (const j of stack) {
      const inner = l.slice(j + 1).map(m => nodeBox(m, ctx, null, depth));
      const asc = Math.max(0, ...inner.map(b => b.asc)), desc = Math.max(0, ...inner.map(b => b.desc));
      if (desc > 0 || asc > 14) tall.set(j, { asc, desc });
    }
  }
  l.forEach((n, i) => {
    const inner = cv && cv.cur.path.length > depth && cv.cur.path[depth][0] === i ? cv : null;
    let b = nodeBox(n, ctx, inner, depth, items[items.length - 1]);
    const t = tall.get(i);
    if (t && !is2D(n)) {
      if (n.s === ')') b = stretchParen(false, t.asc, t.desc);
      else { const head = charBox(n.s, ctx); b = row([{ ...head, w: head.w - 12, draw: (fb, x, bb) => { const off = new FB(head.w, 64); head.draw(off, 0, 40); fb.blit(off, 0, 0, head.w - 12, 64, x, bb - 40); } }, stretchParen(true, t.asc, t.desc)]); }
    }
    if (here && here.cur.pos === i && !is2D(n)) b = withCursor(b, ctx, here);
    if (here && here.cur.pos === i && is2D(n)) items.push(cursorBox(ctx, here));
    items.push(b);
  });
  if (here && here.cur.pos === l.length) items.push(depth > 0 && !here.insert ? mpCursor(ctx, here.blinkOff) : cursorBox(ctx, here));
  return row(items);
}

/** MathPrint-Cursor am Ende eines Feldes: Block mit 2 px Rahmen links/oben/unten und hellem Pfeil ▶ (IMG_5061) */
function mpCursor(ctx: Ctx, blinkOff: boolean): Box {
  const w = ctx === 'big' ? 10 : 8, h = ctx === 'big' ? 14 : 10;
  // große Schrift: Pfeil nach den Handbuch-Bildern 67-331 und 67-334 (pixelgenau), eine Spalte schmaler als vom Foto abgelesen
  const tri = ctx === 'big' ? [1, 2, 3, 4, 5, 5, 4, 3, 2, 1] : [2, 3, 4, 4, 3, 2];
  return {
    w: w + 2, asc: h, desc: 0,
    draw: (fb, x, b) => {
      if (blinkOff) return;
      const top = b - h;
      fb.fill(x, top, w, h);
      tri.forEach((len, j) => { for (let i = 0; i < len; i++) fb.set(x + 2 + i, top + 2 + j, 0); });
    },
  };
}

function cursorBox(ctx: Ctx, cv: NonNullable<CursorView>): Box {
  const c = cursor(ctx, cv.blinkOff);
  if (cv.insert) {
    const h = ctx === 'big' ? 14 : 10, w = ctx === 'big' ? 10 : 6;
    return { w: c.w, asc: h, desc: 0, draw: (fb, x, b) => { if (!cv.blinkOff) fb.fill(x, b - 2, w, 2); } };
  }
  // klassische Zeile in kleiner Schrift: der Block sitzt einen Pixel weiter links (HB-Bilder 49-227, 51-238, 51-241)
  if (ctx === 'small' && STYLE.classic) return { ...c, draw: (fb, x, b) => c.draw(fb, x - 1, b) };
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
    case 'eqn': return row([f(0), text('=', ctx), f(1)]); // HB-Bild 59-281
    case 'mixed': return row([f(0), frac(f(1, small), f(2, small), ctx)]);
    case 'sqrt': return sqrtBox(f(0), ctx);
    case 'root': return sqrtBox(f(1), ctx, f(0, small));
    case 'pow': {
      const e = f(0, small);
      const raise = Math.max(ctx === 'big' ? 10 : 6, (prev?.asc ?? 0) - 4);
      return sup(e, raise);
    }
    // Basis ist die schmale »10« (\ue012), nicht zwei große Ziffern (HB-Bild 28-136)
    case 'exp10': return ctx === 'big'
      ? row([text('\ue028', 'big'), sup(f(0, small), 10), { w: 8, asc: 0, desc: 0, draw: () => {} }]) // hinter dem Exponenten 8 Spalten frei
      : row([text('10', ctx), sup(f(0, small), 6)]);
    // Basis ist das e der Exponentialfunktion (\ue01e), unten 1 Pixel schmaler als das Variablen-e (HB-Bild 28-137)
    case 'expE': return row([ctx === 'big' ? text('\ue01e', 'big') : variable('e', ctx), sup(f(0, small), ctx === 'big' ? 10 : 6)]);
    case 'logb': return row([text('log', ctx), sub(f(0, small)), text('(', ctx), f(1), text(')', ctx)]);
    case 'abs': {
      // Betragsstriche wie zwei Zeichenstellen: 2 px breit, so hoch wie der Inhalt (HB-Bild 73-349)
      const a = f(0), cw = ctx === 'big' ? 12 : 8, off = ctx === 'big' ? 4 : 2;
      return {
        w: a.w + 2 * cw, asc: a.asc, desc: a.desc,
        draw: (fb, x, b) => {
          fb.fill(x + off, b - a.asc, 2, a.asc + a.desc);
          a.draw(fb, x + cw, b);
          fb.fill(x + cw + a.w + off, b - a.asc, 2, a.asc + a.desc);
        },
      };
    }
    case 'nderiv': case 'nderivT': {
      // HB-Bilder 29-139, 30-141: d über dx in der mittleren Schrift (x kursiv), Strich 20 breit; Klammern 20 Zeilen hoch;
      // senkrechter Strich 2 breit, dahinter klein »x=Stelle«
      const body = f(0), at = f(1, small);
      // MATH-Vorlage: dahinter », ε=Toleranz« (HB-Bild 29-139)
      const xEq = row([text('x', 'small', MEDIUM), text('=', small), at, ...(n.t === 'nderivT' ? [tolLabel(f(2, small))] : [])]);
      const pa = Math.max(20, body.asc), pd = body.desc;
      const inner = row([stretchParen(true, pa, pd), body, stretchParen(false, pa, pd)]);
      const dx = text('dx', 'small', MEDIUM), dd = text('d', 'small', MEDIUM);
      const DW = NDERIV_DW;
      return {
        w: DW + inner.w + NDERIV_GAP + xEq.w, asc: Math.max(20, inner.asc), desc: Math.max(inner.desc, 4),
        draw: (fb, x, b) => {
          dd.draw(fb, x + 7, b - 9); fb.fill(x, b - 8, 20, 1); dx.draw(fb, x + 2, b + 4);
          inner.draw(fb, x + DW, b);
          const bx = x + DW + inner.w + NDERIV_BAR;
          fb.fill(bx, b - 14, 2, 18);
          xEq.draw(fb, x + DW + inner.w + NDERIV_GAP, b + 4);
        },
      };
    }
    case 'fnint': case 'fnintT': {
      // HB-Bilder 30-142, 30-143: ∫ 2 px stark, reicht von 10 Zeilen über dem Integranden bis 9 Zeilen unter die Grundlinie;
      // obere Grenze oben bündig, untere unter der Grundlinie; Klammern so hoch wie der Integrand
      const lo = f(0, small), hi = f(1, small), body = f(2);
      const tall = body.asc > 14 || body.desc > 0;
      const tail = row([tall ? stretchParen(true, body.asc, body.desc) : text('\ue010', ctx), body, tall ? stretchParen(false, body.asc, body.desc) : text('\ue011', ctx),
        text('d', ctx), variable('x', ctx), ...(n.t === 'fnintT' ? [tolLabel(f(3, small))] : [])]);
      // steht der Cursor in einer Grenze, ist deren Feld 1 Spalte breiter (HB-Bild 31-147)
      const curIn = (i: number) => (cv && cv.cur.path.length === depth + 1 && cv.cur.path[depth][1] === i ? 1 : 0);
      const lw = Math.max(lo.w + curIn(0), hi.w + curIn(1), 8), H = Math.max(tail.asc, 14) + 10;
      return {
        w: 12 + lw + tail.w + 4, asc: H, desc: Math.max(tail.desc, 10), // hinter dx 4 Spalten frei (HB-Bilder 31-145, 31-146)
        draw: (fb, x, b) => {
          const top = b - H;
          fb.fill(x + 6, top, 2, 1); fb.fill(x + 5, top + 1, 4, 1); fb.fill(x + 7, top + 2, 2, 1);
          fb.fill(x + 4, top + 2, 2, b + 6 - top);
          fb.fill(x + 1, b + 7, 2, 1); fb.fill(x + 1, b + 8, 4, 1); fb.fill(x + 2, b + 9, 2, 1);
          hi.draw(fb, x + 12, top + 10);
          lo.draw(fb, x + 12, b + 10);
          tail.draw(fb, x + 12 + lw, b);
        },
      };
    }
    case 'sum': case 'prod': {
      // Lage aus den Handbuch-Bildern 20-092 und 20-093: unten „x=Start“ (kursives x, eine Zeile höher als die Ziffern, 10 Spalten breit),
      // Zeichen und obere Grenze mittig darüber; die Klammern des Summanden sind so hoch wie sein Inhalt
      const lo = f(0, small), hi = f(1, small), body = f(2);
      const sym = text(n.t === 'sum' ? '\ue02a' : '∏', ctx); // Summenzeichen der Vorlage; das ∑ der Statistikwerte hat doppelte Balken (HB-Bild 40-178)
      const xv = text('\ue01f', 'small'), eq = text('=', small);
      const below: Box = { w: 18 + lo.w, asc: lo.asc, desc: lo.desc, draw: (fb, x, b) => { xv.draw(fb, x, b - 1); eq.draw(fb, x + 10, b - 1); lo.draw(fb, x + 18, b); } };
      const lim = Math.max(sym.w, below.w, hi.w);
      // das Zeichen bleibt an seinem Platz; eine breitere untere Zeile (leeres Feld mit Cursor) wächst nach beiden Seiten (IMG_5063)
      const d = Math.max(-2, 13 - Math.ceil(lim / 2));
      const pa = Math.max(14, body.asc), pd = body.desc;
      const tail = row(pd > 0 ? [stretchParen(true, pa, pd), body, stretchParen(false, pa, pd)] : [tx('(', ctx), body, tx(')', ctx)]);
      return {
        w: d + lim + tail.w, asc: Math.max(tail.asc, sym.asc + hi.asc + 1), desc: Math.max(tail.desc, below.asc + 1),
        draw: (fb, x, b) => {
          hi.draw(fb, x + d + Math.floor((lim - hi.w) / 2), b - sym.asc - 1);
          sym.draw(fb, x + d + 1 + Math.floor((lim - sym.w) / 2), b);
          below.draw(fb, x + d + 2 + Math.floor((lim - below.w) / 2), b + below.asc + 1);
          tail.draw(fb, x + d + lim, b);
        },
      };
    }
  }
}

// ---------- Ergebnisse (Textform aus num/format → Box) ----------
/** Endet ein Ergebnis mit Wurzel oder Bruch, bleiben rechts 2 px mehr frei (HB-Bilder 07-027, 18-080) */
const pad2 = (b: Box): Box => ({ ...b, w: b.w + 2 });
function numPart(s: string, ctx: Ctx): Box {
  // Zahlen, √n, π, +, − in einer Zeile
  const items: Box[] = [];
  if (s.startsWith('-')) { items.push(text('⁻', ctx)); s = s.slice(1); }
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

/** Ergebnistext in klassischer Schreibweise: 7/3 → 7⁄3, 4 1/2 → 4␣1⁄2, √2 → √(2) */
export const classicText = (s: string) => s.replace(/√(\d+)/g, '√($1)').replace(/\//g, '⁄').replace(/ /g, '␣').replace(/-/g, '⁻');

export function resultBox(s: string, classic = false, noPad = false): Box {
  // komplex in Polarform: r∠θ
  if (s.includes('∠')) { const [r, t] = s.split('∠'); return row([resultBox(r), text('∠', 'big'), resultBox(t)]); }
  // komplex kartesisch: a+bi, a-bi, bi, i (i kursiv wie in der Eingabe)
  if (s.endsWith('i')) {
    const body = s.slice(0, -1);
    let k = -1;
    for (let j = body.length - 1; j > 0; j--) if ((body[j] === '+' || body[j] === '-') && body[j - 1] !== 'E') { k = j; break; }
    const parts: Box[] = [];
    const imag = k < 0 ? body : body.slice(k + 1);
    // Der Randabstand einer Wurzel am Ende gehört ans Zeilenende, nicht zwischen die Teile (HB-Bild 67-336)
    if (k >= 0) parts.push(resultBox(body.slice(0, k), false, true), text(body[k] === '+' ? '+' : '-', 'big'));
    if (imag === '-') parts.push(text('⁻', 'big')); else if (imag) parts.push(resultBox(imag, false, true));
    parts.push(variable('i', 'big'));
    return /√\d+$/.test(imag) ? pad2(row(parts)) : row(parts);
  }
  if (/^[0-9Ａ-Ｆ]+[hbo]$/.test(s)) return text(s, 'big'); // Ergebnis im Zahlensystem, z. B. 7Ｆh
  // CLASSIC: alles in einer Zeile – Bruch mit dickem Strich, gemischte Zahl mit ␣ (HB-Bilder 04-013, 04-017, 16-065)
  if (classic && !/E-?\d+$/.test(s)) return text(classicText(s), 'big');
  // E-Schreibweise: Mantisse groß, kleines E, Exponent groß (IMG_4986)
  let m = /^(-?[\d.]+)E(-?\d+)$/.exec(s);
  if (m) return row([text(m[1].replace('-', '⁻'), 'big'), text('ᴇ', 'big'), text(m[2].replace('-', '⁻'), 'big')]);
  m = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s);
  if (m) return pad2(row([...(m[1] ? [text('⁻', 'big')] : []), text(m[2], 'big'), frac(text(m[3], 'small'), text(m[4], 'small'), 'big')]));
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
    const all = neg ? row([text('⁻', 'big'), fr]) : fr;
    return noPad ? all : pad2(all); // vor + und − ohne Randabstand (IMG_6408)
  }
  const nb = numPart(s, 'big');
  return /√\d+$/.test(s) && !noPad ? pad2(nb) : nb;
}

export { MID, FONT };

/** letzte Spalte + 1 vor dem Dreieck ▶ */
export const SCROLL_END = 182;
/** größte Verschiebung eines Ergebnisses, das bei x0 beginnt (in Schritten zu 12 Spalten); 0 = passt ganz */
export function scrollMax(w: number, x0: number): number {
  return x0 + w - 1 <= 192 ? 0 : Math.ceil((x0 + w - 1 - SCROLL_END) / 12) * 12;
}
