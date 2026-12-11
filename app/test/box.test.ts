import { FB } from '../src/lcd/fb';
import { text, frac, sup, cursor, placeholder, row } from '../src/layout/box';

// Maße aus den Gerätefotos (IMG_4864–4871)
describe('Bruch-Layout nach Gerätefotos', () => {
  test('eine Ziffer: Strich 10 px breit, 1 px Abstände, Nenner unter dem Strich', () => {
    const fb = new FB();
    const f = frac(text('8', 'small'), text('5', 'small'), 'big');
    f.draw(fb, 0, 40);
    const barY = 32; // Strich 8 Zeilen über der Grundlinie (HB-Bild 15-059)
    const barRow = fb.ascii(0, barY, 20, 1);
    expect(barRow.indexOf('#')).toBe(2);
    expect(barRow.lastIndexOf('#') - barRow.indexOf('#') + 1).toBe(10);
    expect(fb.ascii(0, barY - 1, 20, 1)).not.toContain('#');   // 1 px frei über dem Strich
    expect(fb.ascii(0, barY + 1, 20, 1)).not.toContain('#');   // 1 px frei darunter
    expect(fb.ascii(0, barY - 2, 20, 1)).toContain('#');       // Zähler-Unterkante
    expect(fb.ascii(0, barY + 2, 20, 1)).toContain('#');       // Nenner-Oberkante
  });
  test('leerer Nenner: Kästchen 10×10, Strich 14 px', () => {
    const fb = new FB();
    frac(text('8', 'small'), placeholder(), 'big').draw(fb, 0, 40);
    const r = fb.ascii(0, 32, 30, 1);
    expect(r.lastIndexOf('#') - r.indexOf('#') + 1).toBe(14);
  });
  test('Cursor neben der 8 im Zähler: Strich 20 px', () => {
    const fb = new FB();
    frac(row([text('8', 'small'), cursor('small')]), text('5', 'small'), 'big').draw(fb, 0, 40);
    const r = fb.ascii(0, 32, 40, 1);
    expect(r.lastIndexOf('#') - r.indexOf('#') + 1).toBe(20);
  });
});

describe('Hochzahl nach Foto x²+2³', () => {
  test('Unterkante der Hochzahl 4 px unter der Oberkante der großen Ziffer', () => {
    const fb = new FB();
    const base = 50;
    row([text('2', 'big'), sup(text('3', 'small'))]).draw(fb, 0, base);
    // große 2: Zeilen base-14 … base-1; Hochzahl endet in Zeile base-11 (= Oberkante + 3)
    let last = -1;
    for (let y = 0; y < base; y++) if (fb.ascii(12, y, 8, 1).includes('#')) last = y;
    expect(last).toBe(base - 11);
  });
});
