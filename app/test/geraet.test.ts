// Golden-Test gegen die Geräte-Fotos IMG_5059–5075: aus dem Foto vermessene 192×64-Raster (tools/extract.py)
// Grenze = Pixelabweichung bei der Vermessung + 15 als Schutz gegen Rückschritte (neu vermessen 11.12. nach Abgleich mit den Handbuch-Bildern)
import { readFileSync } from 'fs';
import { Calc, Key } from '../src/machine/calc';
import { render } from '../src/machine/screen';
function keys(c: Calc, seq: string) { for (const t of seq.trim().split(/\s+/).filter(Boolean)) { if (/^\d+$/.test(t) && t.length > 1) for (const d of t) c.press(d as Key); else c.press(t as Key); } }
const F: [string, string, number][] = [
  ['5059', '1234567890 enter', 16],
  ['5060', '2nd 1 2nd 2 2nd 3 2nd 4 2nd 5 2nd 6', 155],
  ['5061', 'frac 3 down 4', 16],
  ['5062', '2nd sq 25 right enter', 16],
  ['5063', 'math 5', 180], // Lage von Zeichen, „x=“ und Klammern jetzt nach den Handbuch-Bildern 20-092/20-093 (pixelgenau); das Foto weicht dabei um eine Zeile bzw. Spalte ab
  ['5064', '2nd exp', 330], // Integralvorlage jetzt nach den Handbuch-Bildern 30-142/30-143 (pixelgenau); das Foto liegt wie bei IMG_5063 eine Zeile tiefer und eine Spalte weiter rechts
  ['5065', 'sin 30 enter', 25],
  ['5066', 'math', 185],
  ['5067', 'math down down down down down', 142],
  ['5068', 'math down down down down down down down', 91],
  ['5069', 'math right', 78],
  ['5070', 'math right down down down down down', 65],
  ['5071', 'math right down down down down down down down', 90],
  ['5072', 'math right right', 78],
  ['5073', 'math right right down down down down down', 65],
  ['5074', 'math left', 83],
  ['5075', 'math left down down down', 173],
];
describe('Pixelvergleich mit Geräte-Fotos', () => {
  for (const [n, seq, max] of F) {
    test(`IMG_${n}`, () => {
      const c = new Calc(); keys(c, seq);
      const app = render(c, false).fb.ascii().split('\n');
      const dev = readFileSync(new URL(`./ref/IMG_${n}.txt`, import.meta.url), 'utf8').split('\n').filter(Boolean);
      let d = 0;
      for (let y = 0; y < Math.min(dev.length, app.length); y++) for (let x = 0; x < 192; x++) if ((dev[y][x] === '#') !== (app[y][x] === '#')) d++;
      expect(d).toBeLessThanOrEqual(max);
    });
  }
});
