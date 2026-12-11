import { Calc, Key } from '../src/machine/calc';
import { render } from '../src/machine/screen';
import { writeFileSync, mkdirSync } from 'fs';
function keys(c: Calc, seq: string) { for (const t of seq.trim().split(/\s+/).filter(Boolean)) { if (/^\d+$/.test(t) && t.length > 1) for (const d of t) c.press(d as Key); else c.press(t as Key); } }
const S: Record<string, string> = {
  hist: 'frac 1 down 2 right add frac 1 down 3 right enter 2nd sq 8 enter',
  e45: 'exp 45 right enter up up',
  long: '1 add 1 add 1 add 1 add 1 add 1 add 1 add 1 add 1 add 1 enter 1 add 1 add 1 add 1 add 1 add 1 add 1 add 1 enter 1 add 1 add 1 add 1 add 1 add 1 add 1 enter',
  edit: '7 sq add 2 pow 3',
  frac: 'frac 8 down',
  tmpl: 'lnlog lnlog lnlog',
  deriv: '2nd lnlog',
  integ: '5 exp 8 right 2nd exp 0 dot 0 0 0 1 right 2 dot 0 0 0 1 right 5 right',
  pows: '1 pow 2 pow 3 pow 4 pow 5',
  pclr: '1 pow 2 pow 3 pow 4 pow 5 clear clear',
  mode: 'mode',
  mode2: 'mode down down down down',
  math: 'math',
  err: '1 div 0 enter',
  splash: '2nd 0 2',
  sin15: 'sin 15 rpar enter',
  root: '8 2nd pow 48394333583 enter',
};
test('snap', () => {
  mkdirSync('/tmp/snap', { recursive: true });
  for (const [n, seq] of Object.entries(S)) { const c = new Calc(); keys(c, seq); const { fb, status } = render(c, false); writeFileSync(`/tmp/snap/${n}.txt`, JSON.stringify(status) + '\n' + fb.ascii()); }
});
