// Ausgabeformate (Spezifikation 03, 3.2). Ergebnis ist eine Textform; die Pixeldarstellung macht layout/.
import { Dec, p10 } from './dec';
import { Real, Q, gcd, toDec } from './real';


export type NumMode = { notation: 'normal' | 'sci' | 'eng'; fix: number | null };
export const DEFAULT_MODE: NumMode = { notation: 'normal', fix: null };

const DIGITS = 10; // Anzeigestellen (HB S. 3)
/** Größter Nenner, der als Bruch angezeigt wird. Vorlage 1/1000 bleibt Bruch (IMG_5052), 1/1001 und 1/9999 werden dezimal (IMG_5058, IMG_5055) */
export const FRAC_DEN_MAX = 1000n;

/** Rundet |v| auf n Nachkommastellen (halbe weg von null). Liefert [ganzzahlige Ziffern, Exponent]. */
function roundAt(v: Dec, decimals: number): Dec {
  // Wert auf 10^-decimals runden
  const e = -decimals;
  if (v.e >= e) return v;
  const k = e - v.e;
  const div = p10(k);
  const a = v.m < 0n ? -v.m : v.m;
  let qq = a / div;
  if (2n * (a % div) >= div) qq += 1n;
  return new Dec(v.m < 0n ? -qq : qq, e);
}

function plain(v: Dec, decimals: number, keepZeros: boolean): string {
  const r = roundAt(v, decimals);
  const neg = r.m < 0n;
  let digits = (neg ? -r.m : r.m).toString();
  let s: string;
  if (r.e >= 0) s = digits + '0'.repeat(r.e) + (keepZeros && decimals > 0 ? '.' + '0'.repeat(decimals) : '');
  else {
    const fd = -r.e;
    digits = digits.padStart(fd + 1, '0');
    let ip = digits.slice(0, digits.length - fd), fp = digits.slice(digits.length - fd);
    if (keepZeros) fp = fp.padEnd(decimals, '0'); else fp = fp.replace(/0+$/, '');
    s = ip + (fp ? '.' + fp : '');
  }
  if (/^[0.]*$/.test(s)) return keepZeros ? s : '0';
  return (neg ? '-' : '') + s;
}

function sciParts(v: Dec, sig: number, eng: boolean): [Dec, number] {
  let E = v.mag();
  if (eng) E = Math.floor(E / 3) * 3;
  let mant = new Dec(v.m, v.e - E);
  const intDigits = mant.mag() + 1;
  mant = roundAt(mant, Math.max(0, sig - intDigits));
  // Übertrag (9.99… → 10)
  if (mant.mag() >= (eng ? 3 : 1)) {
    E += eng ? 3 : 1;
    mant = new Dec(v.m, v.e - E);
    mant = roundAt(mant, Math.max(0, sig - (mant.mag() + 1)));
  }
  return [mant, E];
}

export function formatDec(v: Dec, mode: NumMode = DEFAULT_MODE): string {
  // Null in SCI/ENG: 0ᴇ0 (HB-Bild 12-053)
  if (v.isZero()) return (mode.fix !== null ? plain(v, mode.fix, true) : '0') + (mode.notation === 'normal' ? '' : 'E0');
  if (mode.notation === 'normal') {
    const E = v.mag();
    if (mode.fix !== null) {
      if (E < 10) {
        const s = plain(v, mode.fix, true);
        if (!/^-?0\.0*$/.test(s) || v.isZero()) return s;
      }
      const [m, e] = sciParts(v, DIGITS, false);
      return plain(m, mode.fix, true) + 'E' + e;
    }
    // Gleitkomma: höchstens 10 Ziffernstellen einschließlich führender 0 (IMG_4987, IMG_4988).
    // Positionsschreibweise für 1E-9 ≤ |x| < 1E10, sonst E-Schreibweise (IMG_5024–5029)
    if (E < 10 && E >= -9) {
      const decimals = DIGITS - (E >= 0 ? E + 1 : 1);
      const s = plain(v, decimals, false);
      if (s.replace('-', '').split('.')[0].length <= DIGITS) return s;
    }
  }
  const eng = mode.notation === 'eng';
  const [m, e] = sciParts(v, DIGITS, eng);
  const ms = mode.fix !== null ? plain(m, mode.fix, true) : plain(m, 20, false);
  return ms + 'E' + e;
}

function qstr(a: Q): string { return a.d === 1n ? `${a.n}` : `${a.n}/${a.d}`; }
const lcm = (a: bigint, b: bigint) => (a / gcd(a, b)) * b;

/** Textform eines Ergebnisses. */
/** Komplexe Zahl in kartesischer Form a+bi (HB-Bilder 73-347, 73-352): Teile wie reelle Ergebnisse, ±1·i ohne 1 */
export function formatRect(re: Real, im: Real, mode: NumMode = DEFAULT_MODE): string {
  const a = formatReal(re, mode), b = formatReal(im, mode);
  const bi = b === '1' ? 'i' : b === '-1' ? '-i' : b + 'i';
  if (a === '0') return bi;
  return a + (bi.startsWith('-') ? '' : '+') + bi;
}
export function formatReal(x: Real, mode: NumMode = DEFAULT_MODE): string {
  if (x.t === 'cx') return formatRect(x.re, x.im, mode);
  if (tooBigForFraction(x)) return formatDec(toDec(x), mode);
  // Ganze Zahlen folgen SCI/ENG/FIX (196ᴇ3, 0ᴇ0: HB-Bilder 12-051, 12-053); Brüche bleiben Brüche (HB-Bild 17-076)
  if (x.t === 'q' && x.q.d === 1n && (mode.notation !== 'normal' || mode.fix !== null)) return formatDec(toDec(x), mode);
  return formatExact(x, mode);
}
function tooBigForFraction(x: Real): boolean {
  // Ganzzahlen und Zähler mit mehr als 10 Stellen erscheinen dezimal (12345678901 → 1.23456789E10, IMG_5025)
  if (x.t === 'q') return x.q.d > FRAC_DEN_MAX || (x.q.n < 0n ? -x.q.n : x.q.n) >= 10n ** 10n;
  if (x.t === 'p') return x.c.d > FRAC_DEN_MAX;
  if (x.t === 'r') { let L = 1n; for (const t of x.terms) L = lcm(L, t.c.d); return L > FRAC_DEN_MAX; }
  return false;
}
/** Exakte Textform ohne Größenprüfung (auch als Vergleichsschlüssel). */
export function formatExact(x: Real, mode: NumMode = DEFAULT_MODE): string {
  switch (x.t) {
    case 'cx': return formatRect(x.re, x.im, mode);
    case 'q': return qstr(x.q);
    case 'd': return formatDec(x.v, mode);
    case 'p': {
      const n = x.c.n, d = x.c.d;
      const c = n === 1n ? '' : n === -1n ? '-' : `${n}`;
      return d === 1n ? `${c}π` : `${c}π/${d}`;
    }
    case 'r': {
      let L = 1n;
      for (const t of x.terms) L = lcm(L, t.c.d);
      // Reihenfolge: rationaler Teil zuerst, dann Radikanden absteigend (√6−√2, IMG_5035) [offen: weitere Fälle]
      const ordered = [...x.terms].sort((a, b) => (a.r === 1n ? -1 : b.r === 1n ? 1 : a.r > b.r ? -1 : 1));
      const parts = ordered.map(t => {
        const a = (t.c.n * L) / t.c.d;
        if (t.r === 1n) return `${a}`;
        const c = a === 1n ? '' : a === -1n ? '-' : `${a}`;
        return `${c}√${t.r}`;
      });
      let num = parts[0];
      for (const p of parts.slice(1)) num += p.startsWith('-') ? p : '+' + p;
      if (L === 1n) return num;
      return parts.length > 1 ? `(${num})/${L}` : `${num}/${L}`;
    }
  }
}

/** ▶n/d◀▶Un/d: gemischte Zahl "4 1/2" */
export function formatMixed(x: Real): string {
  if (x.t !== 'q' || x.q.d === 1n) return formatReal(x);
  const n = x.q.n, d = x.q.d;
  const a = n < 0n ? -n : n;
  const w = a / d, r = a % d;
  if (w === 0n) return formatReal(x);
  return `${n < 0n ? '-' : ''}${w} ${r}/${d}`;
}

/** ▶DMS: 1°30′0″ (Grad in Dezimal) */
export function formatDMS(x: Real): string {
  let v = toDec(x, 20);
  const neg = v.sign() < 0;
  if (neg) v = v.neg();
  const deg = v.trunc();
  const minF = Dec.mul(Dec.sub(v, deg, 20), Dec.fromInt(60), 20);
  const min = minF.trunc();
  let sec = Dec.mul(Dec.sub(minF, min, 20), Dec.fromInt(60), 20);
  let secS = formatDec(sec.round(10));
  let d = deg.toBigInt(), m = min.toBigInt();
  if (secS === '60') { secS = '0'; m += 1n; }
  if (m === 60n) { m = 0n; d += 1n; }
  return `${neg ? '-' : ''}${d}°${m}′${secS}″`;
}
