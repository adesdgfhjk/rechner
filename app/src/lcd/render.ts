import { FB, W, H } from './fb';

export interface LcdStyle { bg: string; on: string; ghost: string; dot: number }
export const DEFAULT_STYLE: LcdStyle = { bg: '#aab39b', on: '#141711', ghost: 'rgba(0,0,0,0.012)', dot: 0.9 };

/** Kontraststufen von −CONTRAST_MAX (blass) bis +CONTRAST_MAX (dunkel); 0 = Grundeinstellung (Spezifikation 02, 2.1) */
export const CONTRAST_MAX = 4;
const mix = (a: number[], b: number[], f: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * f)).join(', ')})`;
/** Farben zu einer Kontraststufe: Pixel, Schatten der nicht gesetzten Pixel, Schrift der Statuszeile (ink) und Deckkraft ihrer
 *  ausgeschalteten Anzeigen (shine). Endstufen nach IMG_6397/6398: ganz dunkel scheinen Pixelfeld und Anzeigen mit etwa 13 % durch,
 *  ganz hell bleibt gut ein Viertel der normalen Deckkraft. */
export function contrastStyle(level: number): LcdStyle & { ink: string; shine: number } {
  const glass = [170, 179, 155], pixel = [20, 23, 17], ink = [42, 43, 40]; // #aab39b, #141711, #2a2b28
  if (level === 0) return { ...DEFAULT_STYLE, ink: '#2a2b28', shine: 0 };
  if (level < 0) {
    const f = 1 + level * 0.18; // −4: noch 28 % Deckkraft
    return { ...DEFAULT_STYLE, on: mix(glass, pixel, f), ghost: `rgba(0,0,0,${(0.012 * f).toFixed(4)})`, ink: mix(glass, ink, f), shine: 0 };
  }
  const shine = +(0.012 + level * 0.03).toFixed(3);
  return { ...DEFAULT_STYLE, on: mix(pixel, [0, 0, 0], level / CONTRAST_MAX), ghost: `rgba(0,0,0,${shine})`, ink: mix(ink, [0, 0, 0], level / CONTRAST_MAX), shine };
}

/** Malt den Pixelpuffer auf ein Canvas, das die verfügbare Breite voll ausnutzt. Pixelkanten liegen immer auf
 *  ganzen Gerätepixeln (gestochen scharf); bei krummem Maßstab sind einzelne LCD-Pixel 1 Gerätepixel breiter. */
/** off/alpha: zweiter Zustand (blinkender Teil ausgeblendet) und Deckkraft des ersten; unterschiedliche Pixel werden überblendet. */
export function paint(cv: HTMLCanvasElement, fb: FB, st: LcdStyle = DEFAULT_STYLE, availCss?: number, off?: FB, alpha = 1) {
  const dpr = window.devicePixelRatio || 1;
  const cssW = availCss ?? (cv.clientWidth || W * 2);
  // abrunden: das Canvas darf nie breiter werden als sein Platz – sonst läuft die Seite über, iOS passt das Fenster an,
  // das löst eine neue Größenmeldung aus und die Anpassung schaukelt sich auf (Philipp 25.12.: Zappeln beim ersten Öffnen)
  const pw = Math.max(W, Math.floor(cssW * dpr)), s = pw / W; // Gerätepixel pro LCD-Pixel (darf krumm sein)
  const ph = Math.round(H * s);
  // Größe nur setzen, wenn sie sich ändert (das Setzen leert das Canvas und stößt eine neue Layoutberechnung an)
  if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; cv.style.width = pw / dpr + 'px'; cv.style.height = ph / dpr + 'px'; }
  cv.style.margin = '0 auto';
  const g = cv.getContext('2d')!;
  g.fillStyle = st.bg; g.fillRect(0, 0, pw, ph);
  const gap = s >= 6 ? 1 : 0; // ab 6 Gerätepixeln je LCD-Pixel ein feiner Spalt wie auf dem Glas
  const ex: number[] = [], ey: number[] = [];
  for (let x = 0; x <= W; x++) ex.push(Math.round(x * s));
  for (let y = 0; y <= H; y++) ey.push(Math.round(y * s));
  // Pixel, die in beiden Zuständen gleich sind, voll oder als Schatten; die übrigen mit der Deckkraft ihres Zustands
  const A = fb.px, B = off ? off.px : fb.px;
  const pass: [string, number, (a: boolean, b: boolean) => boolean][] = [
    // der Schatten liegt unter jedem nicht voll dunklen Pixel – auch unter dem ausgeblendeten Cursor (sonst wirkt die Stelle heller)
    [st.ghost, 1, (a, b) => !(a && b)], [st.on, 1, (a, b) => a && b], [st.on, alpha, (a, b) => a && !b], [st.on, 1 - alpha, (a, b) => !a && b],
  ];
  for (const [color, al, test] of pass) {
    if (al <= 0) continue;
    g.fillStyle = color; g.globalAlpha = al;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if (test(!!A[y * W + x], !!B[y * W + x])) g.fillRect(ex[x], ey[y], ex[x + 1] - ex[x] - gap, ey[y + 1] - ey[y] - gap);
  }
  g.globalAlpha = 1;
}
