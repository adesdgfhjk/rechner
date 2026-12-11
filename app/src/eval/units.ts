// Umrechnungen (HB S. 69–71). Faktor = Wert der linken Einheit in der rechten.
// Belegt durch Handbuchbeispiele (°F▶°C, km/h▶m/s, kWh▶J) und am Gerät (IMG_5136–5139: cal = 4.1868 J, hp, pc, LitYr).
import { Real, R, q, Q, add, sub, mul, div, toDec } from '../num/real';

const dq = (s: string): Q => {
  const [m, e = '0'] = s.split('E'); const [i, f = ''] = m.split('.');
  let n = BigInt(i + f), d = 10n ** BigInt(f.length);
  const ex = Number(e); if (ex >= 0) n *= 10n ** BigInt(ex); else d *= 10n ** BigInt(-ex);
  return q(n, d);
};
export const GROUPS: { title: string; menu: string; pairs: [string, string, string][] }[] = [
  { menu: 'English-Metric', title: 'English-Metric', pairs: [['in', 'cm', '2.54'], ['ft', 'm', '0.3048'], ['yd', 'm', '0.9144'], ['mile', 'km', '1.609344'],
    ['acre', 'm²', '4046.8564224'], ['gal US', 'L', '3.785411784'], ['gal UK', 'L', '4.54609'], ['oz', 'gm', '28.349523125'], ['lb', 'kg', '0.45359237']] },
  { menu: 'Temperature', title: 'Temperature', pairs: [['°F', '°C', ''], ['°C', 'K', '']] },
  { menu: 'Speed, Length', title: 'Speed, Length', pairs: [['km/h', 'm/s', ''], ['LitYr', 'm', '9.4607304725808E15'], ['pc', 'm', '3.085677581491E16'], ['Ang', 'm', '1E-10']] },
  { menu: 'Pressure', title: 'Pressure', pairs: [['atm', 'Pa', '101325'], ['mmHg', 'Pa', '133.322387415']] },
  { menu: 'Power, Energy', title: 'Power, Energy', pairs: [['J', 'kWh', ''], ['J', 'cal', ''], ['hp', 'kW', '0.745699871582']] },
];
/** Einträge eines Untermenüs in Anzeige-Reihenfolge: links hin, rechts zurück */
export const gridItems = (g: number): string[] => GROUPS[g].pairs.flatMap(([a, b]) => [`${a}▶${b}`, `${b}▶${a}`]);
/** Anzeige im Untermenü: K steht eingerückt um die Breite des Gradzeichens (HB-Bild 71-341) */
export const gridShow = (s: string) => s.replace(/^K▶/, '\u2007K▶');

const SPECIAL: Record<string, (x: Real) => Real> = {
  '°F▶°C': x => div(mul(sub(x, R.int(32)), R.int(5)), R.int(9)),
  '°C▶°F': x => add(div(mul(x, R.int(9)), R.int(5)), R.int(32)),
  '°C▶K': x => add(x, R.q(dq('273.15'))),
  'K▶°C': x => sub(x, R.q(dq('273.15'))),
  'km/h▶m/s': x => div(mul(x, R.int(5)), R.int(18)),
  'm/s▶km/h': x => div(mul(x, R.int(18)), R.int(5)),
  'J▶kWh': x => div(x, R.int(3600000)),
  'kWh▶J': x => mul(x, R.int(3600000)),
  'J▶cal': x => div(x, R.q(dq('4.1868'))),
  'cal▶J': x => mul(x, R.q(dq('4.1868'))),
};
const TABLE: Record<string, (x: Real) => Real> = { ...SPECIAL };
for (const g of GROUPS) for (const [a, b, f] of g.pairs) if (f) {
  TABLE[`${a}▶${b}`] = x => mul(x, R.q(dq(f)));
  TABLE[`${b}▶${a}`] = x => div(x, R.q(dq(f)));
}
export const isUnit = (label: string) => label in TABLE;
/** Ergebnis ist immer dezimal (HB-Bild 71-344: 16.66666667) */
export function convert(label: string, x: Real): Real { return R.dec(toDec(TABLE[label](x))); }
