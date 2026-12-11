// Virtueller LCD-Bildschirm: exakt 192×64 Pixel wie am TI-30X Pro MathPrint.
export const W = 192, H = 64;

export class FB {
  px = new Uint8Array(W * H);
  clear() { this.px.fill(0); }
  set(x: number, y: number, v = 1) {
    if (x >= 0 && x < W && y >= 0 && y < H) this.px[y * W + x] = v;
  }
  get(x: number, y: number) {
    return x >= 0 && x < W && y >= 0 && y < H ? this.px[y * W + x] : 0;
  }
  fill(x: number, y: number, w: number, h: number, v = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, v);
  }
  invert(x: number, y: number, w: number, h: number) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const X = x + i, Y = y + j;
      if (X >= 0 && X < W && Y >= 0 && Y < H) this.px[Y * W + X] ^= 1;
    }
  }
  /** ASCII-Abbild eines Ausschnitts – für Tests und Vergleiche. */
  ascii(x = 0, y = 0, w = W, h = H) {
    const out: string[] = [];
    for (let j = 0; j < h; j++) {
      let s = '';
      for (let i = 0; i < w; i++) s += this.get(x + i, y + j) ? '#' : '.';
      out.push(s);
    }
    return out.join('\n');
  }
}
