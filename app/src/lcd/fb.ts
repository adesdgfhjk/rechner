// Virtueller LCD-Bildschirm: exakt 192×64 Pixel wie am TI-30X Pro MathPrint.
export const W = 192, H = 64;

export class FB {
  px: Uint8Array;
  constructor(readonly w = W, readonly h = H) { this.px = new Uint8Array(w * h); }
  clear() { this.px.fill(0); }
  set(x: number, y: number, v = 1) {
    if (x >= 0 && x < this.w && y >= 0 && y < this.h) this.px[y * this.w + x] = v;
  }
  get(x: number, y: number) {
    return x >= 0 && x < this.w && y >= 0 && y < this.h ? this.px[y * this.w + x] : 0;
  }
  /** Kopiert einen Ausschnitt aus src nach (dx, dy). */
  blit(src: FB, sx: number, sy: number, w: number, h: number, dx: number, dy: number) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (src.get(sx + i, sy + j)) this.set(dx + i, dy + j, 1);
  }
  fill(x: number, y: number, w: number, h: number, v = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, v);
  }
  invert(x: number, y: number, w: number, h: number) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = x + i, Y = y + j;
      if (X >= 0 && X < this.w && Y >= 0 && Y < this.h) this.px[Y * this.w + X] ^= 1;
    }
  }
  /** ASCII-Abbild eines Ausschnitts – für Tests und Vergleiche. */
  ascii(x = 0, y = 0, w = this.w, h = this.h) {
    const out: string[] = [];
    for (let j = 0; j < h; j++) {
      let s = '';
      for (let i = 0; i < w; i++) s += this.get(x + i, y + j) ? '#' : '.';
      out.push(s);
    }
    return out.join('\n');
  }
}
