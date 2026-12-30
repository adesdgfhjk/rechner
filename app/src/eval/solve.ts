// Numerischer Gleichungslöser (HB S. 59–60): Nullstelle von f im Intervall [lo, hi], Start bei guess.
// Gerechnet wird mit Gleitkommazahlen; das Verfahren des Geräts ist nicht dokumentiert.

/** Gründe, aus denen keine Lösung gefunden wird (Fehlertexte HB S. 77–78) */
export type SolveFail = 'NO_SOLUTION' | 'SINGULARITY' | 'MAX_ITER';
/** liefert die Nullstelle oder den Grund, warum keine gefunden wurde. f darf NaN liefern (nicht definiert). */
export function solve1(f: (x: number) => number, guess: number, lo: number, hi: number): number | SolveFail {
  const ok = (y: number) => Number.isFinite(y);
  const clamp = (x: number) => Math.min(hi, Math.max(lo, x));
  let x0 = clamp(ok(guess) ? guess : 0), y0 = f(x0);
  if (y0 === 0) return x0;
  if (!ok(y0)) {
    // am Startwert nicht definiert (1/x = 0 ab x = 0): knapp daneben beginnen; ohne Lösung meldet das Gerät „Max iterations reached.“ (IMG_6411)
    for (const h of [1e-3, -1e-3]) {
      const x = clamp(x0 + Math.max(Math.abs(x0), 1) * h);
      if (ok(f(x))) { const r = solve1(f, x, lo, hi); return typeof r === 'number' ? r : 'MAX_ITER'; }
    }
    return 'SINGULARITY';
  }
  // 1. Sekantenverfahren vom Startwert aus
  let x1 = clamp(x0 + Math.max(Math.abs(x0), 1) * 1e-3), y1 = f(x1);
  if (x1 === x0) { x1 = clamp(x0 - Math.max(Math.abs(x0), 1) * 1e-3); y1 = f(x1); }
  let a = x0, ya = y0, b = x1, yb = y1;
  for (let i = 0; i < 80 && ok(ya) && ok(yb); i++) {
    if (yb === 0) return b;
    if (ya * yb < 0) break; // Vorzeichenwechsel: weiter mit dem sicheren Verfahren
    if (yb === ya) break;
    const c = clamp(b - yb * (b - a) / (yb - ya));
    if (c === b) return Math.abs(yb) <= 1e-9 * (1 + Math.abs(b)) ? b : 'NO_SOLUTION';
    a = b; ya = yb; b = c; yb = f(c);
  }
  if (ok(ya) && ok(yb) && ya * yb > 0) {
    // 2. kein Vorzeichenwechsel: vom Startwert aus in wachsenden Schritten suchen
    let found = false, step = Math.max(Math.abs(x0), 1) * 0.1;
    for (let i = 0; i < 200 && !found; i++, step *= 1.6) {
      for (const s of [step, -step]) {
        const x = clamp(x0 + s), y = f(x);
        if (ok(y) && ok(y0) && y * y0 <= 0) { a = x0; ya = y0; b = x; yb = y; found = true; break; }
      }
      if (x0 + step > hi && x0 - step < lo) break;
    }
    if (!found) return 'NO_SOLUTION';
  }
  if (!ok(ya) || !ok(yb)) return 'SINGULARITY';
  // Vorzeichenwechsel an einer Polstelle (1/x): die Werte wachsen zur Stelle hin, statt gegen 0 zu gehen
  const y00 = Math.max(Math.abs(ya), Math.abs(yb));
  // 3. Bisektion mit Sekantenschritten (Regula falsi, Illinois-Variante)
  let side = 0;
  for (let i = 0; i < 400; i++) {
    if (ya === 0) return a;
    if (yb === 0) return b;
    let c = (a * yb - b * ya) / (yb - ya);
    if (!(c > Math.min(a, b) && c < Math.max(a, b))) c = (a + b) / 2;
    const yc = f(c);
    if (!ok(yc)) { c = (a + b) / 2; }
    const y = ok(yc) ? yc : f(c);
    if (!ok(y)) return 'SINGULARITY';
    if (y === 0 || Math.abs(b - a) <= 4e-16 * Math.max(1, Math.abs(c))) return Math.abs(y) > 10 * y00 ? 'SINGULARITY' : c;
    if (y * yb > 0) { b = c; yb = y; if (side === -1) ya /= 2; side = -1; }
    else { a = c; ya = y; if (side === 1) yb /= 2; side = 1; }
  }
  return Math.abs(b - a) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)) ? (a + b) / 2 : 'MAX_ITER';
}

/** Bruch p/q nahe x mit kleinem Nenner (Kettenbruch), oder null */
export function nearFraction(x: number, maxDen = 1e6): [number, number] | null {
  if (!Number.isFinite(x)) return null;
  const neg = x < 0; let v = Math.abs(x);
  let p0 = 0, q0 = 1, p1 = 1, q1 = 0;
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(v), p2 = a * p1 + p0, q2 = a * q1 + q0;
    if (q2 > maxDen || !Number.isSafeInteger(p2)) break;
    p0 = p1; q0 = q1; p1 = p2; q1 = q2;
    if (Math.abs(p1 / q1 - Math.abs(x)) <= 1e-13 * Math.max(1, Math.abs(x))) return [neg ? -p1 : p1, q1];
    const fr = v - a;
    if (fr < 1e-15) break;
    v = 1 / fr;
  }
  return null;
}
