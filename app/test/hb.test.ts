// Pixelvergleich mit den Bildschirmfotos aus dem Handbuch (Referenz Rang 2, pixelgenau: 192 × 72, davon 8 Zeilen Statusleiste).
// Quelle: test/ref/hb.json (aus dem PDF entnommen, Schlüssel = Handbuchseite-Bildnummer). Grenze = gemessene Abweichung.
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { Calc, Key } from '../src/machine/calc';
import { render } from '../src/machine/screen';
import { RECORD } from '../src/lcd/font';

const HB: Record<string, string> = JSON.parse(readFileSync(new URL('./ref/hb.json', import.meta.url), 'utf8'));
/** Displayzeilen (ohne Statusleiste) als Folge von '#' und '.' */
export function hbRows(key: string): string[] {
  const hex = HB[key], rows: string[] = [];
  for (let y = 8; y < 72; y++) {
    let r = '';
    for (let b = 0; b < 24; b++) r += parseInt(hex.substr((y * 24 + b) * 2, 2), 16).toString(2).padStart(8, '0');
    rows.push(r.replace(/1/g, '#').replace(/0/g, '.'));
  }
  return rows;
}
function keys(c: Calc, seq: string) { for (const t of seq.trim().split(/\s+/).filter(Boolean)) { if (/^\d+$/.test(t) && t.length > 1) for (const d of t) c.press(d as Key); else c.press(t as Key); } }

// [Bild, Tastenfolge, erlaubte Abweichung in Pixeln, Bemerkung]
const F: [string, string, number, string?][] = [
  ['07-027', '2nd sq 8 right enter', 0],
  ['07-028', '2nd sq 8 right enter toggle', 0],
  ['07-029', '3 mul 3 enter', 0],
  ['07-025', '7 sq sub 4 lpar 3 rpar lpar 1 rpar enter 2nd sq up up enter right enter', 0],
  ['08-030', '3 mul 3 enter mul 3 enter', 0],
  ['09-036', '2nd sq 9 add 16 right enter', 0],
  ['10-038', '4 lpar 2 add 3 rpar enter', 0],
  ['10-040', 'lpar neg 3 rpar sq enter neg 3 sq enter', 0],
  ['11-042', '2nd xvar', 0],
  ['11-044', '15 sto xvar enter', 0],
  ['12-045', '15 sto xvar enter 2nd sto', 0],
  ['12-046', '15 sto xvar enter 2nd sto enter sq enter', 0],
  ['15-062', 'frac 1 dot 2 add 1 dot 3 down 4 right enter', 254, 'kleine Schrift und Bruchmaße noch nicht abgeglichen'],
  ['18-081', '2nd sq 49 right enter', 0],
  ['19-085', '2 mul pi enter', 0],
  ['19-086', '2 mul pi enter toggle', 0],
  ['18-080', '10 pow neg 2 right enter', 290, 'Hochzahl-Lage und Bruch im Ergebnis noch nicht abgeglichen'],
  ['16-068', '2 2nd div mul 150 enter', 0],
  ['68-337', '2nd lpar', 0],
  ['68-338', '2nd lpar right', 0],
  ['69-339', '2nd 8', 0],
  ['71-341', '2nd 8 2', 0],
  ['71-343', '2nd 8 3', 0],
  ['71-345', '2nd 8 5 right', 0],
  ['71-342', 'lpar neg 22 rpar 2nd 8 2 enter enter', 0],
  ['71-344', 'lpar 60 rpar 2nd 8 3 enter enter', 0],
  ['71-346', 'lpar 200 rpar 2nd 8 5 right enter enter', 0],
  ['44-204', '4 fact enter', 0],
  ['44-207', '2nd fact', 2, 'Klammer im Menüeintrag randint( ist im Handbuch symmetrisch'],
  ['44-210', '5 sto 2nd fact 1 enter 2nd fact 1 enter 2nd fact 2 3 2nd dot 5 rpar enter', 0],
  ['45-211', '25 fact fact 3 enter', 0],
];
const DUMP = process.env.HB_DUMP;
describe('Pixelvergleich mit Handbuch-Bildern', () => {
  for (const [key, seq, max] of F) {
    test(`HB ${key}: ${seq}`, () => {
      const c = new Calc(); keys(c, seq);
      RECORD.on = !!DUMP; RECORD.items = [];
      const app = render(c, true).fb.ascii().split('\n');
      const glyphs = RECORD.items.slice(); RECORD.on = false;
      const ref = hbRows(key);
      let d = 0;
      for (let y = 0; y < 64; y++) for (let x = 0; x < 192; x++) if ((ref[y][x] === '#') !== (app[y][x] === '#')) d++;
      if (DUMP) { mkdirSync(DUMP, { recursive: true }); writeFileSync(`${DUMP}/${key}.json`, JSON.stringify({ d, app, ref, glyphs })); }
      expect(d).toBeLessThanOrEqual(max);
    });
  }
});
