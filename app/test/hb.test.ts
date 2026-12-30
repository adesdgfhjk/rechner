// Pixelvergleich mit den Bildschirmfotos aus dem Handbuch (Referenz Rang 2, pixelgenau: 192 × 72, davon 8 Zeilen Statusleiste).
// Quelle: test/ref/hb.json (aus dem PDF entnommen, Schlüssel = Handbuchseite-Bildnummer). Grenze = gemessene Abweichung.
import { appendFileSync, readFileSync, writeFileSync, mkdirSync } from 'fs';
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
  // Modus CLASSIC (HB S. 4–5, 16)
  ['04-013', 'mode down down down down down right enter clear 1 frac 8 enter toggle', 0],
  ['04-017', 'mode down down down down down right enter clear 4 2nd 7 5 frac 9 enter', 0],
  ['04-019', 'mode down down down down down right enter clear 2 pow 5 enter', 0],
  ['05-023', 'mode down down down down down right enter clear 3 2nd pow 64 enter', 0],
  ['16-064', 'mode down down down down down right enter clear 3 frac 4 add 1 2nd 7 7 frac 12 enter', 0],
  ['16-065', 'mode down down down down down right enter clear 9 frac 2 math 1 enter', 0],
  ['16-066', 'mode down down down down down right enter clear 4 2nd 7 1 frac 2 2nd toggle enter', 0],
  ['16-067', 'mode down down down down down right enter clear lpar 2 sq sub 1 rpar frac lpar 2 sq add 1 rpar enter', 0],
  // Dateneditor (HB S. 49–50)
  ['49-223', 'data data 4 1 frac 4 down 2 frac 4 down 3 frac 4 down 4 frac 4 enter', 0],
  ['50-236', 'data data 4 8 down neg 1 down 4 down right', 0],
  // Statistik (HB S. 36–37)
  ['37-154', 'data data 4 45 down 55 down 55 down 55 enter 2nd mode 2nd data', 0],
  ['37-155', 'data data 4 45 down 55 down 55 down 55 enter 2nd mode 2nd data 2 down down', 0],
  ['37-156', 'data data 4 45 down 55 down 55 down 55 enter 2nd mode 2nd data 2 down down enter', 0],
  ['37-157', 'data data 4 45 down 55 down 55 down 55 enter 2nd mode 2nd data 2 down down enter 2 enter', 0],
  ['37-158', 'data data 4 45 down 55 down 55 down 55 enter 2nd mode 2nd data 2 down down enter 2 enter mul 2 enter', 0],
  ['37-162', 'data data 4 45 down 55 down right 30 down 25 enter 2nd mode 2nd data 3 down down down', 0],
  ['37-163', 'data data 4 45 down 55 down right 30 down 25 enter 2nd mode 2nd data 3 down down down enter up up up up up up', 0],
  ['41-183', 'data data 4 1 down 2 down 3 down 4 down 5 down right 5 down 8 down 11 down 14 down 17 enter 2nd mode 2nd data down down down', 0],
  ['41-184', 'data data 4 1 down 2 down 3 down 4 down 5 down right 5 down 8 down 11 down 14 down 17 enter 2nd mode 2nd data 4 down down down', 0],
  ['41-185', 'data data 4 1 down 2 down 3 down 4 down 5 down right 5 down 8 down 11 down 14 down 17 enter 2nd mode 2nd data 4 down down down down enter', 0],
  ['41-188', 'data data 4 0 down 1 down 2 down 3 down 4 down right 10 down 14 down 23 down 35 down 48 enter 2nd mode 2nd data up up', 0],
  ['41-189', 'data data 4 0 down 1 down 2 down 3 down 4 down right 10 down 14 down 23 down 35 down 48 enter 2nd mode 2nd data up up enter down down down right enter', 0],
  ['41-190', 'data data 4 0 down 1 down 2 down 3 down 4 down right 10 down 14 down 23 down 35 down 48 enter 2nd mode 2nd data up up enter down down down right enter enter', 0],
  ['42-191', 'data data 4 0 down 1 down 2 down 3 down 4 down right 10 down 14 down 23 down 35 down 48 enter 2nd mode 2nd data up up enter down down down right enter enter clear 2nd data 1 down down down down down down down down', 0],
  // Verteilungen (HB S. 42–43)
  ['42-196', 'data data 4 3 down 6 down 9 enter', 0],
  ['42-197', 'data data 4 3 down 6 down 9 enter 2nd data right down down down', 0],
  ['43-198', 'data data 4 3 down 6 down 9 enter 2nd data right down down down enter right', 0],
  ['43-199', 'data data 4 3 down 6 down 9 enter 2nd data right down down down enter right enter 20 down 0 dot 6', 0, 'cursor'],
  ['43-200', 'data data 4 3 down 6 down 9 enter 2nd data right down down down enter right enter 20 down 0 dot 6 enter down down', 0],
  ['43-201', 'data data 4 3 down 6 down 9 enter 2nd data right down down down enter right enter 20 down 0 dot 6 enter down down enter', 150, 'Gerät zeigt 4.23E⁻5 ohne Null am Ende (IMG_5236), das Handbuch 4.230E⁻5 – Gerät geht vor'],
  ['43-202', 'data data 4 3 down 6 down 9 enter 2nd data right down down down enter right enter 20 down 0 dot 6 enter down down enter data left 4 right enter', 0],
  ['43-203', 'data data 4 3 down 6 down 9 enter 2nd data right down down down enter right enter 20 down 0 dot 6 enter down down enter data left 4 right enter enter right right right right enter', 0],
  // Funktionstabelle (HB S. 51–53)
  ['52-243', 'table 1 clear xvar lpar 36 sub xvar rpar', 0, 'cursor'],
  ['52-244', 'table 1 clear xvar lpar 36 sub xvar rpar enter clear enter', 0],
  ['52-245', 'table 1 clear xvar lpar 36 sub xvar rpar enter clear enter 15 down 3 down down', 0],
  ['53-246', 'table 1 clear xvar lpar 36 sub xvar rpar enter clear enter 15 down 3 down down enter', 0],
  ['53-247', 'table 1 clear 3600 sub 450 xvar', 0, 'cursor'],
  ['53-248', 'table 1 clear 3600 sub 450 xvar enter clear enter 0 down 1 down right enter', 0],
  ['53-249', 'table 1 clear 3600 sub 450 xvar enter clear enter 0 down 1 down right enter enter 2 enter 7 enter 8 enter', 0],
  ['53-250', 'table down', 0],
  ['53-251', 'table 1 clear 3600 sub 450 xvar 2nd mode table 2 8 rpar enter', 0],
  ['54-252', 'table 1 clear neg 2 xvar add 5', 0, 'cursor'],
  ['54-253', 'table 1 clear neg 2 xvar add 5 enter clear xvar sub 4', 0, 'cursor'],
  ['54-254', 'table 1 clear neg 2 xvar add 5 enter clear xvar sub 4 enter 2 enter 1 enter enter', 0],
  ['54-255', 'table 1 clear neg 2 xvar add 5 enter clear xvar sub 4 enter 2 enter 1 enter enter enter down', 0],
  ['42-192', 'data data 4 0 down 1 down 2 down 3 down 4 down right 10 down 14 down 23 down 35 down 48 enter 2nd mode 2nd data up up enter down down down right enter enter 2nd mode table 1', 0],
  ['42-193', 'data data 4 0 down 1 down 2 down 3 down 4 down right 10 down 14 down 23 down 35 down 48 enter 2nd mode 2nd data up up enter down down down right enter enter 2nd mode table 1 enter enter', 0],
  ['42-194', 'data data 4 0 down 1 down 2 down 3 down 4 down right 10 down 14 down 23 down 35 down 48 enter 2nd mode 2nd data up up enter down down down right enter enter 2nd mode table 1 enter enter down down down enter', 0],
  // Ausdruck auswerten (HB S. 66–67)
  ['67-328', '2nd table clear', 0, 'cursor'],
  ['67-329', '2nd table clear 2 xvar add xvar xvar xvar', 0, 'cursor'],
  ['67-330', '2nd table clear 2 xvar add xvar xvar xvar enter clear 1 frac 4 right', 0, 'cursor'],
  ['67-331', '2nd table clear 2 xvar add xvar xvar xvar enter clear 1 frac 4 enter clear 2nd sq 27', 0, 'cursor'],
  ['67-332', '2nd table clear 2 xvar add xvar xvar xvar enter clear 1 frac 4 enter clear 2nd sq 27 enter', 0],
  ['67-333', '2nd table clear 2 xvar add xvar xvar xvar enter clear 1 frac 4 enter clear 2nd sq 27 enter 2nd table', 0],
  ['67-334', '2nd table clear 2 xvar add xvar xvar xvar enter clear 1 frac 4 enter clear 2nd sq 27 enter 2nd table enter clear 2nd sq 40', 0, 'cursor'],
  ['67-335', '2nd table clear 2 xvar add xvar xvar xvar enter clear 1 frac 4 enter clear 2nd sq 27 enter 2nd table enter clear 2nd sq 40 enter clear 2nd sq 45 right pi pi pi', 0, 'cursor'],
  // Zwischen 67-332 und 67-336 liegen im Handbuch ein geleertes Protokoll und der Modus a+bi (sonst wäre √45·i nicht darstellbar)
  ['67-336', '2nd table clear 2 xvar add xvar xvar xvar enter clear 1 frac 4 enter clear 2nd sq 27 enter clear mode down down down right enter 2nd mode 2nd table enter clear 2nd sq 40 enter clear 2nd sq 45 right pi pi pi enter', 0],
  // Matrizen (HB S. 54–56)
  ['55-256', '2nd math left', 40, 'Handbuch zeigt „3↓“, das Gerät „3:“ mit drei Einträgen (IMG_6147) – Gerät geht vor'],
  ['55-257', '2nd math left enter', 0],
  ['55-258', '2nd math left enter right enter right enter', 0],
  ['56-259', '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter', 0],
  ['56-260', '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter 2nd mode 2nd math right', 0],
  ['56-261', '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter 2nd mode 2nd math right enter 2nd math enter rpar enter', 0],
  ['56-263', '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter 2nd mode 2nd math enter 2nd math right down enter enter', 0],
  ['56-264', '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter 2nd mode 5 enter clear 2nd math enter 2nd math right down down enter', 0, 'cursor'],
  ['56-265', '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter 2nd mode 2nd math enter 2nd math right down down enter enter', 0],
  ['56-266', '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter 2nd mode 2nd math right up', 0],
  ['56-267', '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter 2nd mode 5 enter clear 2nd math right up enter 2nd math enter rpar', 0, 'cursor'],
  ['56-268', '2nd math left enter right enter right enter enter 1 enter 2 enter 3 enter 4 enter 2nd mode 2nd math right up enter 2nd math enter rpar enter', 0],
  // Vektoren (HB S. 56–59)
  ['58-269', '2nd ee left', 40, 'Handbuch zeigt „3↓“, das Gerät bei Matrizen „3:“ (IMG_6147) – bei Vektoren ebenso angenommen'],
  ['58-270', '2nd ee left enter right enter', 0],
  ['58-271', '2nd ee left enter right enter enter 1 frac 2 enter 8 enter', 0],
  ['58-272', '2nd ee left enter right enter enter 1 frac 2 enter 8 enter 2nd ee left down enter right enter', 0],
  ['58-273', '2nd ee left enter right enter enter 1 frac 2 enter 8 enter 2nd ee left down enter right enter enter 2 enter 3 enter', 0],
  ['58-274', '2nd ee left enter right enter enter 1 frac 2 enter 8 enter 2nd ee left down enter right enter enter 2 enter 3 enter 2nd mode 5 enter clear 2nd ee enter add 2nd ee down enter', 0, 'cursor'],
  ['58-275', '2nd ee left enter right enter enter 1 frac 2 enter 8 enter 2nd ee left down enter right enter enter 2 enter 3 enter 2nd mode 2nd ee enter add 2nd ee down enter enter', 0],
  ['58-276', '2nd ee left enter right enter enter 1 frac 2 enter 8 enter 2nd ee left down enter right enter enter 2 enter 3 enter 2nd mode 5 enter clear 2nd ee right enter', 0, 'cursor'],
  ['58-277', '2nd ee left enter right enter enter 1 frac 2 enter 8 enter 2nd ee left down enter right enter enter 2 enter 3 enter 2nd mode 5 enter clear 2nd ee right enter 2nd ee enter 2nd dot 2nd ee down enter', 0, 'cursor'],
  ['58-278', '2nd ee left enter right enter enter 1 frac 2 enter 8 enter 2nd ee left down enter right enter enter 2 enter 3 enter 2nd mode 2nd ee right enter 2nd ee enter 2nd dot 2nd ee down enter rpar enter dot 5 mul 2 add 8 mul 3 enter', 0],
  ['59-279', '2nd ee left enter right enter enter 1 frac 2 enter 8 enter 2nd ee left down enter right enter enter 2 enter 3 enter 2nd mode 2nd ee right down down enter 2nd ee down enter rpar enter', 0],
  ['59-280', '2nd ee left enter right enter enter 1 frac 2 enter 8 enter 2nd ee left down enter right enter enter 2 enter 3 enter 2nd mode 2nd ee right down down enter 2nd ee down enter rpar enter 2nd sq 2 sq add 3 sq right enter', 0],
  // Numerischer Gleichungslöser (HB S. 59–60)
  ['59-281', '2nd sin', 0],
  ['59-282', '2nd sin 1 frac 2 right xvar sq sub 5 xvar xvar xvar xvar xvar right right', 0, 'cursor'],
  ['59-283', '2nd sin 1 frac 2 right xvar sq sub 5 xvar xvar xvar xvar xvar right right 6 xvar sub xvar xvar xvar xvar xvar xvar', 0, 'cursor'],
  ['59-284', '2nd sin 1 frac 2 right xvar sq sub 5 xvar xvar xvar xvar xvar right right 6 xvar sub xvar xvar xvar xvar xvar xvar enter 1 frac 2 right', 0],
  ['59-285', '2nd sin 1 frac 2 right xvar sq sub 5 xvar xvar xvar xvar xvar right right 6 xvar sub xvar xvar xvar xvar xvar xvar enter 1 frac 2 right enter 2 frac 3 right', 0, 'cursor'],
  ['60-286', '2nd sin 1 frac 2 right xvar sq sub 5 xvar xvar xvar xvar xvar right right 6 xvar sub xvar xvar xvar xvar xvar xvar enter 1 frac 2 right enter 2 frac 3 right enter 1 frac 4 right', 0, 'cursor'],
  ['60-287', '2nd sin 1 frac 2 right xvar sq sub 5 xvar xvar xvar xvar xvar right right 6 xvar sub xvar xvar xvar xvar xvar xvar enter 1 frac 2 right enter 2 frac 3 right enter 1 frac 4 right enter right right', 0],
  ['60-288', '2nd sin 1 frac 2 right xvar sq sub 5 xvar xvar xvar xvar xvar right right 6 xvar sub xvar xvar xvar xvar xvar xvar enter 1 frac 2 right enter 2 frac 3 right enter 1 frac 4 right enter right right enter down down', 0],
  ['60-289', '2nd sin 1 frac 2 right xvar sq sub 5 xvar xvar xvar xvar xvar right right 6 xvar sub xvar xvar xvar xvar xvar xvar enter 1 frac 2 right enter 2 frac 3 right enter 1 frac 4 right enter right right enter down down enter', 0],
  ['60-290', '2nd sin 1 frac 2 right xvar sq sub 5 xvar xvar xvar xvar xvar right right 6 xvar sub xvar xvar xvar xvar xvar xvar enter 1 frac 2 right enter 2 frac 3 right enter 1 frac 4 right enter right right enter down down enter toggle', 0],
  // Polynom-Löser (HB S. 60–61)
  ['60-291', '2nd cos', 0],
  ['61-292', '2nd cos enter clear 1', 0, 'cursor'],
  ['61-293', '2nd cos enter clear 1 down neg 2', 0, 'cursor'],
  ['61-294', '2nd cos enter clear 1 down neg 2 down 2', 0, 'cursor'],
  ['61-295', '2nd cos enter clear 1 down neg 2 down 2 enter', 0],
  ['61-296', '2nd cos enter clear 1 down neg 2 down 2 enter down', 0],
  ['61-297', '2nd cos enter clear 1 down neg 2 down 2 enter down down down down down', 0],
  ['61-298', '2nd cos enter clear 1 down neg 2 down 2 enter down down down down down enter', 0, 'cursor'],
  ['49-224', 'data data right', 0],
  ['50-234', 'data data up', 0],
  ['50-235', 'data data right up', 0],
  ['49-225', 'data data 4 1 frac 4 down 2 frac 4 down 3 frac 4 down 4 frac 4 enter right data right 1', 0],
  ['49-226', 'data data 4 1 frac 4 down 2 frac 4 down 3 frac 4 down 4 frac 4 enter right data right 1 data', 0],
  ['49-227', 'data data 4 1 frac 4 down 2 frac 4 down 3 frac 4 down 4 frac 4 enter right data right 1 data 1 2nd toggle', 0, 'cursor'],
  ['49-228', 'data data 4 1 frac 4 down 2 frac 4 down 3 frac 4 down 4 frac 4 enter right data right 1 data 1 2nd toggle enter', 0],
  ['50-231', 'data data 4 1 frac 4 down 2 frac 4 down 3 frac 4 down 4 frac 4 enter right data right 1 data 1 2nd toggle enter data left 3 right right enter pi xvar enter 1 enter 4 enter 1 enter enter', 0],
  ['51-237', 'data data 4 data right 5 8 down neg 1 down 4 down right data right 1', 0],
  ['51-238', 'data data 4 data right 5 8 down neg 1 down 4 down right data right 1 9 div 5 mul data 1 add 32', 0, 'cursor'],
  ['51-239', 'data data 4 data right 5 8 down neg 1 down 4 down right data right 1 9 div 5 mul data 1 add 32 enter', 0],
  ['51-240', 'data data 4 data right 5 8 down neg 1 down 4 down right data right 1 9 div 5 mul data 1 add 32 enter left down down down 21 enter', 0],
  ['51-241', 'data data 4 data right 5 8 down neg 1 down 4 down right data right 1 9 div 5 mul data 1 add 32 enter left down down down 21 enter up right enter 2nd right sto xvar xvar xvar', 0, 'cursor'],
  ['51-242', 'data data 4 data right 5 8 down neg 1 down 4 down right data right 1 9 div 5 mul data 1 add 32 enter left down down down 21 enter up right enter 2nd right sto xvar xvar xvar enter 2nd sto down down', 0],
  ['49-229', 'data data left 3 right right enter up', 0],
  ['50-230', 'data data left 3 right right enter pi xvar enter 1 enter 4 enter 1 enter', 0],
  ['50-232', 'data data 4 1 frac 4 down 2 frac 4 down 3 frac 4 down 4 frac 4 enter data left 4 enter', 0],
  ['50-233', 'data data 4 1 frac 4 down 2 frac 4 down 3 frac 4 down 4 frac 4 enter data left 4 enter enter right right right enter', 0],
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
  ['15-059', 'frac 3 down 4 right add 1 2nd 7 7 down 12 right enter', 0],
  ['15-060', '9 frac 2 right math 1 enter', 0],
  ['15-061', '4 2nd 7 1 down 2 right 2nd toggle enter', 0],
  ['18-079', '5 sq add 4 pow 2 add 1 right enter', 0],
  ['18-082', '2nd sq 3 sq add 2 pow 4 right right enter', 0],
  ['18-083', '6 2nd pow 64 right enter', 0],
  ['19-087', 'pi mul 12 sq enter toggle', 0],
  ['15-062', 'frac 1 dot 2 add 1 dot 3 down 4 right enter', 0],
  ['18-081', '2nd sq 49 right enter', 0],
  ['19-085', '2 mul pi enter', 0],
  ['19-086', '2 mul pi enter toggle', 0],
  ['18-080', '10 pow neg 2 right enter', 0],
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
  ['16-069', '3 2nd div mul 5000 enter', 0],
  ['17-070', '3 2nd div mul 5000 enter add 2 dot 3 2nd div mul 7300 enter', 0],
  ['17-071', '3 2nd div mul 5000 enter add 2 dot 3 2nd div mul 7300 enter mul 280 enter', 0],
  ['17-072', '2 ee 5 enter', 0],
  ['18-084', '3 enter 2nd frac enter', 0],
  ['08-031', '3 mul 3 enter mul 3 enter 3 2nd pow 2nd neg enter', 0],
  ['08-033', '2 pow 3 pow 2 enter', 0],
  ['09-034', '60 add 5 mul neg 12 enter', 0],
  ['09-035', '1 add neg 8 add 12 enter', 0],
  ['10-039', '2nd sq 3 sq add 4 sq right enter', 0],
  ['12-047', '15 sto xvar enter 2nd sto enter sq enter sto xvar xvar', 0],
  ['12-048', '15 sto xvar enter 2nd sto enter sq enter sto xvar xvar enter', 0],
  ['44-205', '4 fact enter 52 fact fact 5 enter', 0],
  ['44-206', '4 fact enter 52 fact fact 5 enter 8 fact fact fact 3 enter', 0],
  ['12-051', 'mode down right right enter clear 350 mul 560 sto xvar enter', 0],
  ['12-052', 'mode down right right enter clear 350 mul 560 sto xvar enter 340 mul 610 sto xvar xvar enter', 0],
  ['12-053', 'mode down right right enter clear 350 mul 560 sto xvar enter 340 mul 610 sto xvar xvar enter 2nd sto', 0],
  ['13-054', 'mode down right right enter clear 350 mul 560 sto xvar enter 340 mul 610 sto xvar xvar enter clear clear 150 mul 2nd sto enter enter', 0],
  ['46-212', '2nd mul', 0],
  ['46-213', '2nd mul mul 2 add 3', 0],
  ['46-214', '2nd mul mul 2 add 3 enter', 0],
  ['46-215', '2nd mul mul 2 add 3 enter clear 4 2nd rpar', 0],
  ['46-216', '2nd mul mul 2 add 3 enter clear 4 2nd rpar 2nd rpar', 0],
  ['47-217', '2nd mul mul 2 add 3 enter clear 4 2nd rpar 2nd rpar 2nd rpar', 0],
  ['47-218', '2nd mul mul 2 add 3 enter clear 2nd mul clear sq', 0],
  ['47-219', '2nd mul sq enter clear 5 2nd rpar 20 2nd rpar', 0],
  ['47-220', '2nd mul add 35', 0, 'cursor'],
  ['47-221', '2nd mul add 35 enter clear 0 2nd rpar 2nd rpar 2nd rpar 2nd rpar', 0],
  ['47-222', '2nd mul add 35 enter clear 0 2nd rpar 2nd rpar 2nd rpar 2nd rpar 2nd rpar 2nd rpar 2nd rpar 2nd rpar', 0],
  // Phase 8: Mathematische Funktionen und Winkel (HB S. 19–23)
  ['20-088', '9 frac 2 right math 1 enter', 0],
  ['20-089', 'math 2 6 2nd dot 9 rpar enter', 0],
  ['20-090', 'math 3 18 2nd dot 33 rpar enter', 0],
  ['20-091', '253 math 4 enter', 0],
  ['20-092', 'math 5 1 right 4 right xvar mul 2 right enter', 0],
  ['20-093', 'mode down right enter clear math 6 1 right 5 right 1 frac xvar right right enter', 0],
  ['21-094', 'math right 1 neg 2nd sq 5 right right enter', 0],
  ['21-095', 'math right 2 1 dot 245 2nd dot 1 rpar enter math right 2 1 dot 255 2nd dot 1 rpar enter', 0],
  ['21-096', '4 dot 9 sto xvar enter math right 3 xvar rpar enter math right 4 xvar rpar enter', 0],
  ['22-097', 'math right 5 neg 5 dot 6 rpar enter', 0],
  ['22-098', 'math right 6 4 2nd dot neg 5 rpar enter math right 7 dot 6 2nd dot dot 7 rpar enter', 0],
  ['22-099', 'math right 8 17 2nd dot 12 rpar enter math right 8 17 2nd dot 16 rpar enter', 0],
  ['22-100', 'mode right enter', 0],
  ['22-101', 'mode right enter clear math right right', 0],
  ['23-102', 'mode right enter clear sin 30 math right right 1 rpar enter', 0],
  ['23-103', 'mode right enter clear sin 30 math right right 1 rpar enter mode enter', 0],
  ['23-104', 'mode right enter clear sin 30 math right right 1 rpar enter mode enter clear 2 pi math right right 4 enter', 0],
  ['23-105', 'mode right enter clear sin 30 math right right 1 rpar enter mode enter clear 2 pi math right right 4 enter 1 dot 5 math right right 6 enter', 0],
  ['23-106', 'mode down down right right right enter', 0],
  ['23-107', 'mode down down right right right enter clear math right right', 0],
  ['23-108', 'mode down down right right right enter clear 12 math right right 1 31 math right right 2 45 math right right 3 add 26 math right right 1 54 math right right 2 38 math right right 3 enter', 0],
  ['23-109', 'mode down down right right right enter clear 12 math right right 1 31 math right right 2 45 math right right 3 add 26 math right right 1 54 math right right 2 38 math right right 3 enter 2nd neg math right right 6 enter', 0],
  ['24-110', 'mode down down right right right enter clear sin 30 rpar enter', 0],
  ['24-111', 'mode down down right right right enter clear sin 30 rpar enter mode right enter clear sin pi frac 6 right rpar enter', 0],
  ['24-112', 'mode down down right right right enter clear sin 30 math right right 1 rpar enter sin pi frac 6 right math right right 4 rpar enter', 0],
  // Gleichungssysteme (HB S. 61–64)
  ['62-299', '2nd tan', 0],
  ['62-300', '2nd tan enter', 0],
  ['62-301', '2nd tan enter 1 frac 3 enter enter 2 frac 3 enter 37 frac 90 enter 2 frac 5 enter sub 1 frac 5 enter 28 frac 75 enter', 0],
  ['62-302', '2nd tan enter 1 frac 3 enter enter 2 frac 3 enter 37 frac 90 enter 2 frac 5 enter sub 1 frac 5 enter 28 frac 75 enter enter', 0],
  ['62-303', '2nd tan enter 1 frac 3 enter enter 2 frac 3 enter 37 frac 90 enter 2 frac 5 enter sub 1 frac 5 enter 28 frac 75 enter enter toggle', 0],
  ['62-304', '2nd tan enter 1 frac 3 enter enter 2 frac 3 enter 37 frac 90 enter 2 frac 5 enter sub 1 frac 5 enter 28 frac 75 enter enter toggle enter', 0],
  ['62-305', '2nd tan enter 1 frac 3 enter enter 2 frac 3 enter 37 frac 90 enter 2 frac 5 enter sub 1 frac 5 enter 28 frac 75 enter enter toggle enter toggle', 0],
  ['62-306', '2nd tan enter 1 frac 3 enter enter 2 frac 3 enter 37 frac 90 enter 2 frac 5 enter sub 1 frac 5 enter 28 frac 75 enter enter enter enter', 0, 'cursor'],
  ['63-307', '2nd tan down', 0],
  ['63-308', '2nd tan 2', 0],
  ['63-309', '2nd tan 2 5 enter neg 2 enter 3 enter neg 9 enter 4 enter 3 enter 5 enter 4 enter 2 enter 4 enter neg 2 enter 14 enter', 0],
  ['63-310', '2nd tan 2 5 enter neg 2 enter 3 enter neg 9 enter 4 enter 3 enter 5 enter 4 enter 2 enter 4 enter neg 2 enter 14 enter enter', 0],
  ['63-311', '2nd tan 2 5 enter neg 2 enter 3 enter neg 9 enter 4 enter 3 enter 5 enter 4 enter 2 enter 4 enter neg 2 enter 14 enter enter enter', 0],
  ['63-312', '2nd tan 2 5 enter neg 2 enter 3 enter neg 9 enter 4 enter 3 enter 5 enter 4 enter 2 enter 4 enter neg 2 enter 14 enter enter enter enter', 0],
  ['63-313', '2nd tan 2 5 enter neg 2 enter 3 enter neg 9 enter 4 enter 3 enter 5 enter 4 enter 2 enter 4 enter neg 2 enter 14 enter enter enter enter enter', 0, 'cursor'],
  ['64-314', '2nd tan 2 1 enter 2 enter 3 enter 4 enter 2 enter 4 enter 6 enter 8 enter 3 enter 6 enter 9 enter 12 enter', 0],
  ['64-315', '2nd tan 2 1 enter 2 enter 3 enter 4 enter 2 enter 4 enter 6 enter 8 enter 3 enter 6 enter 9 enter 12 enter enter', 0],
  ['64-316', '2nd tan 2 1 enter 2 enter 3 enter 4 enter 2 enter 4 enter 6 enter 8 enter 3 enter 6 enter 9 enter 12 enter enter enter', 0],
  ['64-317', '2nd tan 2 1 enter 2 enter 3 enter 4 enter 2 enter 4 enter 6 enter 8 enter 3 enter 6 enter 9 enter 12 enter enter enter enter', 0],
  ['64-318', '2nd tan 2 1 enter 2 enter 3 enter 4 enter 2 enter 4 enter 6 enter 8 enter 3 enter 6 enter 9 enter 12 enter enter enter enter enter', 0],
  ['64-319', '2nd tan 2 1 enter 2 enter 3 enter 4 enter 2 enter 4 enter 6 enter 8 enter 3 enter 6 enter 9 enter 12 enter enter enter enter enter enter', 0, 'cursor'],
  ['65-320', '127 2nd 9 1 enter', 0],
  ['65-321', '2nd 6 2nd 6 2nd 9 right 1 2nd 9 2 enter', 0],
  ['65-322', '10000000 2nd 9 right 2 2nd 9 4 enter', 0],
  ['65-323', '10000000 2nd 9 right 2 2nd 9 4 enter up enter enter', 0],
  ['66-324', 'mode down down down down right right enter clear 1111 2nd 9 left 1 1010 enter 1111 2nd 9 left 2 1010 enter', 0],
  ['66-325', 'mode down down down down right right enter clear 11111 2nd 9 left 3 10101 enter 11111 2nd 9 left 4 10101 enter', 0],
  ['66-326', 'mode down down down down right enter clear 2nd 9 left 6 2nd 6 2nd 6 rpar enter 2nd 9 left 5 2nd neg rpar enter', 0],
  ['66-327', '192 2nd 9 left 7 48 enter', 0],
  ['73-347', 'mode right enter clear 5 2nd pi 1 frac pi down 2 right enter', 0],
  ['73-348', 'mode right enter clear 2nd pi 2 3 add 4 pi pi pi rpar enter', 0],
  ['73-349', 'mode right enter clear 2nd pi 3 lpar 3 add 4 pi pi pi rpar enter', 0],
  ['73-350', 'mode right enter clear 3 add 4 pi pi pi 2nd pi 4 enter', 0],
  ['73-351', 'mode right enter clear 5 2nd pi 1 frac 3 pi down 2 right 2nd pi 5 enter', 0],
  ['73-352', 'mode right enter clear 2nd pi 6 5 sub 6 pi pi pi rpar enter', 0],
  ['73-353', 'mode right enter clear 2nd pi 7 5 sub 6 pi pi pi rpar enter', 0],
  ['44-204', '4 fact enter', 0],
  ['44-207', '2nd fact', 0],
  ['44-210', '5 sto 2nd fact 1 enter 2nd fact 1 enter 2nd fact 2 3 2nd dot 5 rpar enter', 0],
  ['45-211', '25 fact fact 3 enter', 0],
  ['25-113', 'mode down down right right enter', 0],
  ['25-114', 'mode down down right right enter clear math left 1 5 2nd dot 30 rpar enter math left 2 5 2nd dot 30 rpar enter', 0],
  ['25-116', 'mode enter clear tan 45 rpar enter', 0],
  ['25-117', 'mode enter clear tan 45 rpar enter clear tan tan 1 rpar enter', 0],
  ['25-118', 'mode enter clear tan 45 rpar enter clear tan tan 1 rpar enter clear 5 mul cos 60 rpar enter', 0],
  ['26-119', 'mode right enter clear tan pi frac 4 right rpar enter', 0],
  ['26-120', 'mode right enter clear tan pi frac 4 right rpar enter clear tan tan 1 rpar enter', 0],
  ['26-121', 'mode right enter clear tan pi frac 4 right rpar enter clear tan tan 1 rpar enter toggle', 0],
  ['26-122', 'mode right enter clear 5 mul cos pi frac 4 right rpar enter', 0],
  ['26-125', 'mode enter down down right right enter', 0],
  ['27-126', 'mode enter down down right right enter clear tan tan 7 frac 3 right rpar enter', 0],
  ['27-127', 'mode enter down down right right enter clear tan tan 7 frac 3 right rpar enter 90 sub 2nd neg enter', 0],
  ['27-128', 'mode enter down down right right enter clear tan tan 7 frac 3 right rpar enter 90 sub 2nd neg enter 2nd sq 3 sq add 7 sq enter', 0],
  ['27-129', 'mode enter down down right right enter clear tan tan 7 frac 3 right rpar enter 90 sub 2nd neg enter 2nd sq 3 sq add 7 sq enter toggle', 0],
  ['27-130', 'mode enter down down right right enter clear tan tan 7 frac 3 right rpar enter 90 sub 2nd neg enter 2nd sq 3 sq add 7 sq enter toggle mode enter down down right right enter', 0],
  ['27-131', 'mode down down enter', 0],
  ['27-132', 'mode down down enter clear sin sin sin 5 rpar add 2 enter', 0],
  ['27-133', 'mode down down enter clear sin sin sin 5 rpar add 2 enter up up enter 2nd left sin sin sin sin enter', 0],
  ['28-134', 'lnlog lnlog 1 rpar enter', 0],
  ['28-135', 'lnlog lnlog 1 rpar enter lnlog 5 rpar mul 2 enter', 0],
  ['28-136', 'clear exp exp lnlog lnlog 2 rpar enter lnlog lnlog exp exp 5 right rpar enter', 0],
  ['28-137', 'clear exp dot 5 enter', 0],
  ['16-063', 'frac neg 5 add 2nd sq 5 sq sub 4 lpar 1 rpar lpar 6 rpar down 2 lpar 1 rpar enter', 0],
  ['29-139', 'math 7 xvar sq add 5 xvar right right neg 1 right 1 ee neg 5 enter', 0],
  ['29-140', 'mode down down down down down right enter clear 2nd lnlog xvar sq add 5 xvar 2nd dot xvar 2nd dot neg 1 rpar enter', 0],
  ['30-143', 'mode enter clear math 8 0 right 3 right xvar pow 5 enter', 0],
  ['30-141', '2nd lnlog xvar sq sub 4 xvar right right 2 enter', 0],
  ['31-144', 'mode down down down down down right enter clear 2nd exp xvar pow 5 2nd dot xvar 2nd dot 0 2nd dot 3 rpar enter', 0],
  ['31-145', '1 enter clear 2nd exp neg 2 right 0 right neg xvar sq add 4 right toggle', 0, 'cursor'], // ▲ leuchtet: im Handbuch steht eine frühere Rechnung im Verlauf
  ['31-146', '2nd exp neg 2 right 0 right neg xvar sq add 4 right toggle enter', 0],
  ['31-147', '1 enter clear 2nd exp neg 2 right 0 right neg xvar sq add 4 right toggle enter up up enter 2nd left right 0 del right 2', 0, 'cursor'],
  ['31-148', '2nd exp neg 2 right 0 right neg xvar sq add 4 right toggle enter up up enter 2nd left right 0 del right 2 enter', 0],
  ['03-008', 'mode', 0],
  ['03-009', 'mode down down down down', 0],
  ['04-010', 'mode down right enter clear 12345 enter', 0],
  ['04-011', 'mode down right enter down down down down right enter clear 12345 enter', 0],
  ['04-012', '1 frac 8 enter toggle', 0],
  ['04-014', 'mode down down right right right enter clear 2 pi enter toggle', 0],
  ['04-016', '4 2nd 7 5 down 9 enter', 0],
  ['04-018', '2 pow 5 enter', 0],
  ['05-020', '2nd sq 2 enter toggle', 0],
  ['05-022', '3 2nd pow 64 enter', 0],
  ['06-024', '7 sq sub 4 lpar 3 rpar lpar 1 rpar enter', 0],
  ['04-015', 'mode down down right right right enter down down down right enter clear 2 pi toggle enter', 0],
  ['05-021', 'mode down down down down down right enter clear 2nd sq 2 rpar toggle enter', 0],
  ['07-026', '7 sq sub 4 lpar 3 rpar lpar 1 rpar enter 2nd sq up up enter right enter toggle', 0],
  ['09-037', '4 mul lpar 2 add 3 rpar enter', 0],
  ['12-049', '15 sto xvar enter 2nd sto enter sq enter sto xvar xvar enter xvar xvar', 0],
  ['12-050', '15 sto xvar enter 2nd sto enter sq enter sto xvar xvar enter xvar xvar enter div 4 enter', 0],
  ['08-032', 'mode down down down down down right enter clear 2 pow 3 pow 2 enter', 0],
  ['13-055', 'mode down right right enter clear 350 mul 560 sto xvar enter 340 mul 610 sto xvar xvar enter clear clear 150 mul 2nd sto enter enter clear 210 mul 2nd sto enter enter', 0],
  ['13-056', 'mode down right right enter clear 350 mul 560 sto xvar enter 340 mul 610 sto xvar xvar enter clear clear 150 mul 2nd sto enter enter clear 210 mul 2nd sto enter enter clear 150 mul xvar xvar enter', 0],
  ['13-057', 'mode down right right enter clear 350 mul 560 sto xvar enter 340 mul 610 sto xvar xvar enter clear clear 150 mul 2nd sto enter enter clear 210 mul 2nd sto enter enter clear 150 mul xvar xvar enter 210 mul xvar xvar enter', 0],
  ['17-073', '2 ee 5 enter mode down right enter', 0],
  ['17-074', '2 ee 5 enter mode down right enter clear enter', 0],
  ['17-075', '2 ee 5 enter mode down right enter clear enter clear 4 ee 2 mul 6 ee neg 1 enter', 0],
  ['17-077', '2 ee 5 enter mode down right enter clear enter clear lpar 5 mul 10 pow 3 right rpar div lpar 2 mul 10 pow 4 right rpar enter', 0],
  ['18-078', '2 ee 5 enter mode down right enter clear enter clear 5 ee 3 div 2 ee 4 enter', 0],
  ['17-076', '2 ee 5 enter mode down right enter clear enter clear frac 5 ee 3 down 2 ee 4 enter 2nd neg 2nd toggle enter', 0],
  ['11-041', '1 enter clear', 0, 'cursor'], // ▲ leuchtet: im Handbuch steht eine frühere Rechnung im Verlauf
  ['11-043', '1 enter clear 15 sto xvar', 0],
  ['36-152', 'data data down down down', 0],
  ['36-153', 'data data 4 45 down 55 down 55 down 55 enter', 0],
  ['37-159', 'data data down down down', 0],
  ['37-160', 'data data 4 45 down 55 down right 30 down 25 down', 0],
  ['37-161', 'data data 4 45 down 55 down right 30 down 25 down 2nd mode 2nd data', 0],
  ['38-164', 'data data 4 45 down 55 down right 30 down 25 enter 2nd mode 2nd data 3 down down down enter up up up up up up enter 45 rpar enter', 0],
  ['38-165', 'data data down down down', 0],
  ['38-166', 'data data 4 data right down down down down', 0],
  ['38-167', 'data data 4 data right 5 12 down 13 down 10 down 11 down right 1 down dot 5 down 1 down dot 5 enter', 0],
  ['38-168', 'data data 4 data right 5 12 down 13 down 10 down 11 down right 1 down dot 5 down 1 down dot 5 enter 2nd data', 0],
  ['38-169', 'data data 4 data right 5 12 down 13 down 10 down 11 down right 1 down dot 5 down 1 down dot 5 enter 2nd data 2 down right right enter', 0],
  ['39-170', 'data data 4 data right 5 12 down 13 down 10 down 11 down right 1 down dot 5 down 1 down dot 5 enter 2nd data 2 down right right enter enter', 0],
  ['39-171', 'data data 4 data right 5 12 down 13 down 10 down 11 down right 1 down dot 5 down 1 down dot 5 enter 2nd data 2 down right right enter enter data down down down 15 enter', 0],
  ['39-172', 'data data 4 data right 5 12 down 13 down 10 down 11 down right 1 down dot 5 down 1 down dot 5 enter 2nd data 2 down right right enter enter data down down down 15 enter 2nd data 2 down right right enter enter', 0],
  ['39-173', 'data data down down down', 0],
  ['40-174', 'data data 4 33 down 49 down 65 down 79 down right 5 dot 3 down 14 dot 45 down 20 dot 21 down 38 dot 45 enter', 0],
  ['40-175', 'data data 4 33 down 49 down 65 down 79 down right 5 dot 3 down 14 dot 45 down 20 dot 21 down 38 dot 45 enter 2nd mode 2nd data', 0],
  ['40-176', 'data data 4 33 down 49 down 65 down 79 down right 5 dot 3 down 14 dot 45 down 20 dot 21 down 38 dot 45 enter 2nd mode 2nd data 3 down down down', 0],
  ['40-177', 'data data 4 33 down 49 down 65 down 79 down right 5 dot 3 down 14 dot 45 down 20 dot 21 down 38 dot 45 enter 2nd mode 2nd data 3 down down down enter', 0],
  ['40-181', 'data data down down down', 0],
  ['40-178', 'data data 4 33 down 49 down 65 down 79 down right 5 dot 3 down 14 dot 45 down 20 dot 21 down 38 dot 45 enter 2nd mode 2nd data 3 down down down enter down down down down down down down down down down down down down', 120], // letzte Ziffer von a und b: das Handbuch schneidet die Zahl am Bildrand ab, das Gerät rundet auf die Zeilenbreite (IMG_5221: a=1.6428571429)
  ['40-179', 'data data 4 33 down 49 down 65 down 79 down right 5 dot 3 down 14 dot 45 down 20 dot 21 down 38 dot 45 enter 2nd mode 2nd data 3 down down down enter down down down down down down down down down down down down down down down down down', 40], // letzte Ziffer von r wie bei 40-178
  ['40-180', 'data data 4 33 down 49 down 65 down 79 down right 5 dot 3 down 14 dot 45 down 20 dot 21 down 38 dot 45 enter 2nd mode 2nd data 3 down down down enter down down down down down down down down down down down down down down down down down enter 55 rpar enter', 0],
  ['40-182', 'data data 4 1 down 2 down 3 down 4 down 5 down right 5 down 8 down 11 down 14 down 17 enter', 0],
  ['41-186', 'data data 4', 0],
  ['41-187', 'data data 4 0 down 1 down 2 down 3 down 4 down right 10 down 14 down 23 down 35 down 48 enter', 0],
  ['42-195', 'data data down down down', 0],
  ['69-340', '2nd 8 down down down down', 0],
  ['44-208', '4 fact enter 52 fact fact 5 enter 8 fact fact fact 3 enter 5 sto 2nd fact 1 enter', 0],
  ['44-209', '4 fact enter 52 fact fact 5 enter 8 fact fact fact 3 enter 5 sto 2nd fact 1 enter 2nd fact 1 enter', 0],
];
const DUMP = process.env.HB_DUMP;
describe('Pixelvergleich mit Handbuch-Bildern', () => {
  for (const [key, seq, max, note] of F) {
    test(`HB ${key}: ${seq}`, () => {
      const c = new Calc(); keys(c, seq);
      RECORD.on = !!DUMP; RECORD.items = [];
      const app = render(c, note !== 'cursor').fb.ascii().split('\n'); // 'cursor': Bild zeigt den Cursor
      const glyphs = RECORD.items.slice(); RECORD.on = false;
      const ref = hbRows(key);
      let d = 0;
      for (let y = 0; y < 64; y++) for (let x = 0; x < 192; x++) if ((ref[y][x] === '#') !== (app[y][x] === '#')) d++;
      if (DUMP) { mkdirSync(DUMP, { recursive: true }); writeFileSync(`${DUMP}/${key}.json`, JSON.stringify({ d, app, ref, glyphs })); }
      expect(d).toBeLessThanOrEqual(max);
    });
  }
});

// ---------- Statuszeile ----------
// Die Handbuch-Bilder zeigen über der Pixelfläche acht Zeilen mit den Statusanzeigen. Hier wird für jedes geprüfte Bild
// verglichen, welche Anzeigen leuchten (Spaltenbereiche aus den Bildern; einzelne Bilder sind um bis zu 2 Spalten versetzt).
function hbStatus(key: string) {
  const h = HB[key], cols: boolean[] = Array(192).fill(false);
  for (let y = 0; y < 8; y++) for (let b = 0; b < 24; b++) {
    const v = parseInt(h.slice((y * 24 + b) * 2, (y * 24 + b) * 2 + 2), 16);
    for (let i = 0; i < 8; i++) if (v & (128 >> i)) cols[b * 8 + i] = true;
  }
  const any = (a: number, b: number) => cols.slice(a, b + 1).some(Boolean);
  const first = (a: number, b: number) => { for (let x = a; x <= b; x++) if (cols[x]) return x; return -1; };
  const ang = first(96, 130), not = first(73, 97); // ab Spalte 73: davor endet die Marke L2 (63–71)
  return {
    lists: any(0, 8), fix: any(26, 38), base: any(40, 45) ? 'H' : any(45, 50) ? 'B' : any(50, 56) ? 'O' : '',
    notation: not < 0 ? '' : not < 82 ? 'SCI' : 'ENG',
    // DEG beginnt bei Spalte 98–102, RAD bei 114–116; GRAD (G + RAD) begänne bei 107–111
    angle: ang < 0 ? '' : ang <= 104 ? 'DEG' : ang <= 112 ? 'GRAD' : 'RAD',
    up: any(172, 180), down: any(181, 187), multi: any(188, 191),
  };
}
// [offen] nach enter zeigt 30-143 nur ▲ und 29-140 gar keinen Pfeil, die Nachbarbilder 29-139 und 30-141 im gleichen Zustand ▲ und ▼; Gerät fragen
const STATUS_OPEN = new Set(['30-143', '29-140']);
describe('Statuszeile wie in den Handbuch-Bildern', () => {
  for (const [key, seq, , note] of F) {
    if (STATUS_OPEN.has(key)) continue;
    test(`Status ${key}`, () => {
      const c = new Calc(); keys(c, seq);
      const st = render(c, note !== 'cursor').status, want = hbStatus(key);
      const got = { lists: st.lists, fix: st.fix, base: st.base, notation: st.notation, angle: st.angle, up: st.up, down: st.down, multi: st.multi };
      if (process.env.ST_DUMP && JSON.stringify(got) !== JSON.stringify(want)) appendFileSync(process.env.ST_DUMP, key + ' ' + c.screen + ' ' + Object.keys(want).filter(k => (got as Record<string, unknown>)[k] !== (want as Record<string, unknown>)[k]).map(k => `${k}: soll ${(want as Record<string, unknown>)[k]} ist ${(got as Record<string, unknown>)[k]}`).join(', ') + '\n');
      expect(got).toEqual(want);
    });
  }
});
