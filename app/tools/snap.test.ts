import { Calc, Key } from '../src/machine/calc';
import { render } from '../src/machine/screen';
import { RECORD } from '../src/lcd/font';
import { writeFileSync, mkdirSync } from 'fs';
function keys(c: Calc, seq: string) { for (const t of seq.trim().split(/\s+/).filter(Boolean)) { if (/^\d+$/.test(t) && t.length > 1) for (const d of t) c.press(d as Key); else c.press(t as Key); } }
const S: Record<string, string> = {
  r5059: '1234567890 enter',
  r5060: '2nd 1 2nd 2 2nd 3 2nd 4 2nd 5 2nd 6',
  r5061: 'frac 3 down 4',
  r5062: '2nd sq 25 right enter',
  r5063: 'math 5',
  r5064: '2nd exp',
  r5065: 'sin 30 enter',
  r5066: 'math',
  r5067: 'math down down down down down',
  r5068: 'math down down down down down down down',
  r5069: 'math right',
  r5070: 'math right down down down down down',
  r5071: 'math right down down down down down down down',
  r5072: 'math right right',
  r5073: 'math right right down down down down down',
  r5074: 'math left',
  r5075: 'math left down down down',
  r5128: '2nd 8 1',
  r5129: '2nd 8 1 down down down down',
  r5130: '2nd 8 1 down down down down down down down down',
  r5131: '2nd 8 4',
  r5109: '2nd sq 8 right enter toggle',
};
test('snap', () => {
  mkdirSync('/tmp/snap', { recursive: true });
  for (const [n, seq] of Object.entries(S)) { const c = new Calc(); keys(c, seq); RECORD.on = true; RECORD.items = []; const { fb, status } = render(c, false); RECORD.on = false; writeFileSync(`/tmp/snap/${n}.txt`, JSON.stringify(status) + '\n' + fb.ascii()); writeFileSync(`/tmp/snap/${n}.chars.json`, JSON.stringify(RECORD.items)); }
});
