// Rechenkern der Verteilungen (HB S. 33–34). Vergleichswerte mit hoher Genauigkeit unabhängig berechnet.
import { test, expect, describe } from 'vitest';
import { binomPdf, binomCdf, poissonPdf, poissonCdf, normalPdf, normalCdf, invNormal } from '../src/eval/stats';

const close = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThanOrEqual(1e-13 * Math.max(1, Math.abs(b)) + 1e-300);
describe('Verteilungen', () => {
  test('Binomial', () => {
    close(binomPdf(20, 0.6, 3), 0.0000423037098786816); // HB S. 42
    close(binomPdf(20, 0.6, 6), 0.0048543507085787136);
    close(binomPdf(20, 0.6, 9), 0.0709948791129636864);
    close(binomCdf(20, 0.6, 9), 0.12752124614721536);
    close(binomCdf(5, 0.5, 5), 1);
    expect(binomPdf(5, 0, 0)).toBe(1); expect(binomPdf(5, 1, 5)).toBe(1); expect(binomPdf(5, 0.3, 6)).toBe(0);
  });
  test('Poisson', () => {
    close(poissonPdf(2, 3), 0.18044704431548356);
    close(poissonCdf(2, 3), 0.857123460498547);
    close(poissonPdf(1, 0), 0.36787944117144233);
  });
  test('Normal', () => {
    close(normalPdf(0), 0.3989422804014327);
    close(normalPdf(12, 10, 2), 0.12098536225957168);
    close(normalCdf(-1.96, 1.96), 0.950004209703559);
    close(normalCdf(-1e99, 1e99), 1);
    close(normalCdf(2, 1e99), 0.022750131948179195);
    expect(Math.abs(normalCdf(-1e99, -6) / 9.865876450376981e-10 - 1)).toBeLessThan(1e-9); // Randbereich: relative Genauigkeit
    close(normalCdf(90, 110, 100, 10), 0.6826894921370859);
    close(invNormal(0.975), 1.959963984540054);
    close(invNormal(0.5), 0);
    close(invNormal(0.001), -3.090232306167813);
    close(invNormal(0.9, 100, 15), 119.22327348316901);
  });
});
