import { FB, W, H } from './fb';

export interface LcdStyle { bg: string; on: string; ghost: string; dot: number }
export const DEFAULT_STYLE: LcdStyle = { bg: '#b6b9b0', on: '#0d100c', ghost: 'rgba(0,0,0,0.035)', dot: 0.9 };

/** Malt den Pixelpuffer gestochen scharf auf ein Canvas (ganzzahlige Pixelgrößen). */
export function paint(cv: HTMLCanvasElement, fb: FB, st: LcdStyle = DEFAULT_STYLE, availCss?: number) {
  const dpr = window.devicePixelRatio || 1;
  const cssW = availCss ?? (cv.clientWidth || W * 2);
  const s = Math.max(1, Math.floor((cssW * dpr) / W)); // Gerätepixel pro LCD-Pixel
  cv.width = W * s; cv.height = H * s;
  cv.style.height = (H * s) / dpr + 'px';
  cv.style.width = (W * s) / dpr + 'px';
  cv.style.margin = '0 auto';
  const g = cv.getContext('2d')!;
  g.fillStyle = st.bg; g.fillRect(0, 0, cv.width, cv.height);
  const d = Math.max(1, Math.round(s * st.dot)), o = Math.floor((s - d) / 2);
  g.fillStyle = st.ghost;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!fb.px[y * W + x]) g.fillRect(x * s + o, y * s + o, d, d);
  g.fillStyle = st.on;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fb.px[y * W + x]) g.fillRect(x * s + o, y * s + o, d, d);
}
