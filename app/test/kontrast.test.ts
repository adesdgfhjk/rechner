// Kontrast mit 2nd + und 2nd − (Spezifikation 02, 2.1; HB S. 1)
import { describe, expect, test } from 'vitest';
import { Calc, Key } from '../src/machine/calc';
import { load, save } from '../src/machine/store';
import { CONTRAST_MAX, contrastStyle, DEFAULT_STYLE } from '../src/lcd/render';

const keys = (c: Calc, s: string) => { for (const k of s.split(' ')) c.press(k as Key); return c; };
const lum = (rgb: string) => rgb.match(/\d+/g)!.slice(0, 3).reduce((a, b) => a + +b, 0);

describe('Kontrast', () => {
  test('2nd + dunkler, 2nd − heller, je Druck eine Stufe', () => {
    const c = keys(new Calc(), '2nd add');
    expect(c.contrast).toBe(1);
    expect(c.second).toBe(false);
    expect(keys(c, '2nd sub 2nd sub').contrast).toBe(-1);
  });
  test('ohne neues 2nd wird + normal eingegeben', () => {
    const c = keys(new Calc(), '5 2nd add add 3 enter');
    expect(c.contrast).toBe(1);
    expect(c.history.length).toBe(1);
    expect(c.history[0]).toEqual(keys(new Calc(), '5 add 3 enter').history[0]);
  });
  test('an den Enden ist Schluss', () => {
    const c = new Calc();
    for (let i = 0; i < 12; i++) keys(c, '2nd add');
    expect(c.contrast).toBe(CONTRAST_MAX);
    for (let i = 0; i < 20; i++) keys(c, '2nd sub');
    expect(c.contrast).toBe(-CONTRAST_MAX);
  });
  test.each(['5 add', 'mode', 'math', 'data', '1 div 0 enter', '5 enter', 'table'])('Bildschirm bleibt unverändert: %s', seq => {
    const c = keys(new Calc(), seq), screen = c.screen, line = JSON.stringify(c.ed.line);
    keys(c, '2nd add');
    expect([c.contrast, c.screen, JSON.stringify(c.ed.line)]).toEqual([1, screen, line]);
  });
  test('wird gespeichert; alter Speicherstand ohne Kontrast lädt mit Stufe 0', () => {
    const mem: Record<string, string> = {};
    (globalThis as any).localStorage = { getItem: (k: string) => mem[k] ?? null, setItem: (k: string, v: string) => { mem[k] = v; } };
    try {
      save(keys(new Calc(), '2nd sub 2nd sub'));
      const c = new Calc();
      expect(load(c)).toBe(true);
      expect(c.contrast).toBe(-2);
      const key = Object.keys(mem)[0], old = JSON.parse(mem[key]); delete old.contrast; mem[key] = JSON.stringify(old);
      const d = new Calc();
      expect(load(d)).toBe(true);
      expect(d.contrast).toBe(0);
    } finally { delete (globalThis as any).localStorage; }
  });
  test('Reset stellt den Kontrast zurück (Philipp 30.12.)', () => { const c = keys(new Calc(), '2nd add'); keys(c, '2nd 0 2'); expect(c.contrast).toBe(0); });
  test('Stufe 0 sieht aus wie bisher, jede Stufe ist dunkler als die vorige', () => {
    expect(contrastStyle(0)).toEqual({ ...DEFAULT_STYLE, ink: '#2a2b28', shine: 0 });
    const l = [-4, -3, -2, -1, 1, 2, 3, 4].map(n => lum(contrastStyle(n).on));
    for (let i = 1; i < l.length; i++) expect(l[i]).toBeLessThan(l[i - 1]);
  });
  test('ausgeschaltete Anzeigen scheinen nur bei erhöhtem Kontrast durch, höchstens 13 % (IMG_6397)', () => {
    expect([-4, -1, 0].map(n => contrastStyle(n).shine)).toEqual([0, 0, 0]);
    expect(contrastStyle(1).shine).toBeGreaterThan(0);
    expect(contrastStyle(4).shine).toBeCloseTo(0.132, 3);
  });
});
