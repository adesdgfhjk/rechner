import { FB } from './lcd/fb';
import { paint } from './lcd/render';
import { text, variable, frac, sup, fnSup, cursor, placeholder, row } from './layout/box';
import { drawMenu, drawMode, drawLine } from './layout/screens';

const out = document.getElementById('out')!;
function show(cap: string, f: (fb: FB) => void) {
  const fb = new FB(); f(fb);
  const d = document.createElement('div'); d.className = 'scr';
  const cv = document.createElement('canvas'); d.appendChild(cv); out.appendChild(d);
  const c = document.createElement('div'); c.className = 'cap'; c.textContent = cap; out.appendChild(c);
  requestAnimationFrame(() => paint(cv, fb));
  addEventListener('resize', () => paint(cv, fb));
}

show('8/5 × 8 mit Cursor (Foto IMG_4871)', fb => {
  drawLine(fb, row([frac(text('8', 'small'), text('5', 'small'), 'big'), text('×8', 'big'), cursor('big')]), 0);
});
show('x² + 2³ mit Cursor (Foto 07:19)', fb => {
  drawLine(fb, row([variable('x', 'big'), sup(text('2', 'small')), text('+2', 'big'), sup(text('3', 'small')), cursor('big')]), 0);
});
show('8 über leerem Kästchen, Cursor im Zähler, sin⁻¹(', fb => {
  drawLine(fb, row([frac(text('8', 'small'), placeholder(), 'big'), frac(row([text('8', 'small'), cursor('small')]), text('5', 'small'), 'big')]), 0);
  drawLine(fb, row([text('sin', 'big'), fnSup(text('⁻1', 'small')), text('(', 'big'), cursor('big')]), 34);
});
show('Mode-Menü (Foto IMG_4877)', fb => drawMode(fb, [
  { opts: ['DEGREE', 'RADIAN', 'GRADIAN'], val: 0 },
  { opts: ['NORMAL', 'SCI', 'ENG'], val: 0 },
  { opts: ['FLOAT', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], val: 0 },
  { opts: ['REAL', 'a+bi', 'r∠θ'], val: 0 },
], { r: 1, c: 0 }));
show('RESET-Menü (Foto IMG_4887)', fb => drawMenu(fb, ['RESET'], 0, ['No', 'Yes'], 0));
show('MATH-Menü', fb => drawMenu(fb, ['MATH', 'NUM', 'DMS', 'R↔P'], 0, ['▶n/d↔Un/d', 'lcm(', 'gcd(', '▶Pfactor'], 0));
