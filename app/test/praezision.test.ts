// Spezifikation 03, 3.5: Funktionen auf 13 Stellen gegen Referenz (mpmath, 50 Stellen)
import { Dec } from '../src/num/dec';
import * as T from '../src/num/transc';
import ref from './ref_values.json';
const D = (s: string) => (s.startsWith('-') ? Dec.parse(s.slice(1)).neg() : Dec.parse(s));
const F: Record<string, (x: Dec) => Dec> = { sin: x => T.sin(x), cos: x => T.cos(x), atan: x => T.atan(x), exp: x => T.exp(x), ln: x => T.ln(x), sqrt: x => T.sqrt(x) };
test.each(ref as [string, string, string][])('%s(%s)', (f, x, want) => {
  expect(F[f](D(x)).toString()).toBe(D(want).round(13).toString());
});
