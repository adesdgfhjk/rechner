// Zahlensysteme und Boolesche Logik (HB S. 64–66).
// Wortbreite je System = 10 Stellen: BIN 10 Bit, OCT 30 Bit, HEX 40 Bit, Zweierkomplement
// (HB-Bilder 66-325: 11111 xnor 10101 = 1111110101b; 66-326: 2's(FF) = FFFFFFFF01h).
import { CalcError } from '../num/errors';

export type Base = 'dec' | 'hex' | 'bin' | 'oct';
const RADIX = { hex: 16, bin: 2, oct: 8, dec: 10 } as const;
const BITS = { hex: 40n, bin: 10n, oct: 30n, dec: 40n } as const;
export const SUFFIX = { hex: 'h', bin: 'b', oct: 'o', dec: '' } as const;
export const baseOf = (suf: string): Base => ({ h: 'hex', b: 'bin', o: 'oct', d: 'dec' } as const)[suf as 'h'];

/** Ziffernfolge im System lesen; höchstwertiges Bit der Wortbreite = Vorzeichen */
export function parseBase(digits: string, base: Exclude<Base, 'dec'>): bigint {
  const r = RADIX[base], ok = '0123456789ABCDEF'.slice(0, r);
  if (!digits || [...digits].some(c => !ok.includes(c))) throw new CalcError('SYNTAX');
  if (digits.replace(/^0+/, '').length > 10) throw new CalcError('OVERFLOW');
  let v = 0n;
  for (const c of digits) v = v * BigInt(r) + BigInt(ok.indexOf(c));
  const w = BITS[base];
  if (v >= 1n << w) throw new CalcError('OVERFLOW');
  return v >= 1n << (w - 1n) ? v - (1n << w) : v;
}
/** Ganze Zahl im System anzeigen: Ziffern (A–F als eigene breite Zeichen) + Kennbuchstabe */
export function formatBase(n: bigint, base: Exclude<Base, 'dec'>): string {
  const w = BITS[base];
  if (n >= 1n << (w - 1n) || n < -(1n << (w - 1n))) throw new CalcError('OVERFLOW');
  const u = n < 0n ? n + (1n << w) : n;
  return u.toString(RADIX[base]).toUpperCase().replace(/[A-F]/g, c => String.fromCharCode(0xff21 + c.charCodeAt(0) - 65)) + SUFFIX[base];
}
export function logic(op: 'and' | 'or' | 'xor' | 'xnor' | 'nand', a: bigint, b: bigint): bigint {
  switch (op) {
    case 'and': return a & b;
    case 'or': return a | b;
    case 'xor': return a ^ b;
    case 'xnor': return ~(a ^ b);
    case 'nand': return ~(a & b);
  }
}
