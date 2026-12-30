// Zufällige Tastenfolgen: kein Absturz auf irgendeinem Bildschirm, kein Zeichen ohne Form (Kästchen)
import { Calc, Key } from '../src/machine/calc';
import { render } from '../src/machine/screen';
import { MISSING } from '../src/lcd/font';

const KEYS = ('0 1 2 3 4 5 6 7 8 9 dot neg ee add sub mul div sq pow frac lpar rpar sto left right up down del enter mode math data table toggle '
  + '2nd 2nd 2nd enter down right xvar sin cos tan lnlog exp pi fact enter enter down right clear').split(' ') as Key[];

test('1500 zufällige Tastenfolgen zu je 60 Tasten', () => {
  let s = 7;
  const next = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const bad: string[] = [];
  for (let i = 0; i < 1500; i++) {
    const c = new Calc(), seq: string[] = [];
    try {
      for (let j = 0; j < 60; j++) { const k = KEYS[Math.floor(next() * KEYS.length)]; seq.push(k); c.press(k); render(c, true); }
    } catch (e) { bad.push(`${(e as Error).message} <- ${seq.join(' ')}`); }
  }
  expect(bad).toEqual([]);
  expect([...MISSING]).toEqual([]);
}, 60000);
test('falsch geschriebene Zahlen sind Syntaxfehler', () => {
  for (const q of ['1 dot 2 dot 3', '1 ee dot 5', '1 ee ee 5', 'dot']) {
    const c = new Calc();
    for (const k of q.split(' ')) c.press(k as Key);
    c.press('enter'); expect(c.error?.code).toBe('SYNTAX');
  }
});
