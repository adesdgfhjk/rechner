// App: verbindet Rechenautomat, Pixeldisplay und Tastatur (Spezifikation 04, 4.5)
import '@fontsource/pt-sans-narrow/700.css';
import '@fontsource/tinos/700-italic.css';
import '@fontsource/source-sans-3/500.css';
import '@fontsource/source-sans-3/600.css';
import { Calc, Key } from './machine/calc';
import { render } from './machine/screen';
import { paint } from './lcd/render';
import { ROWS } from './keypad/layout';
import { load, save } from './machine/store';

const calc = new Calc();
load(calc);

const lcd = document.getElementById('lcd') as HTMLCanvasElement;
const st = (id: string) => document.getElementById(id)!;
let blinkOff = false;
let blinkTimer = 0;

function draw() {
  const { fb, status } = render(calc, blinkOff);
  const scr = document.getElementById('screen')!, cs = getComputedStyle(scr);
  paint(lcd, fb, undefined, scr.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
  st('s2nd').style.visibility = status.second ? 'visible' : 'hidden';
  st('sfix').style.visibility = status.fix ? 'visible' : 'hidden';
  st('sbase').textContent = status.base;
  st('snot').textContent = status.notation;
  st('sang').textContent = status.angle;
  st('sup').style.visibility = status.up ? 'visible' : 'hidden';
  st('sdown').style.visibility = status.down ? 'visible' : 'hidden';
  st('smulti').style.visibility = status.multi ? 'visible' : 'hidden';
}

function restartBlink() {
  blinkOff = false;
  clearInterval(blinkTimer);
  blinkTimer = window.setInterval(() => { blinkOff = !blinkOff; draw(); }, 500); // [offen: Blinkrhythmus messen]
}

let saveTimer = 0;
function press(k: Key) {
  calc.press(k);
  restartBlink();
  draw();
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(() => save(calc), 300);
}

// ---------- Tastatur aufbauen ----------
const grid = document.getElementById('keys')!;
ROWS.forEach((row, r) => {
  row.forEach((k, c) => {
    if (!k) return;
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.style.gridRow = String(r + 1);
    cell.style.gridColumn = String(c + 1);
    cell.innerHTML = `<div class="lab">${k.second ?? ''}</div><button class="key ${k.kind}${/^[0-9]$/.test(k.id) || ['dot', 'neg'].includes(k.id) ? ' tall' : ''}" data-k="${k.id}"><span>${k.main}</span></button>`;
    grid.appendChild(cell);
  });
});
// Navigationsfeld: Reihe 1–2, Spalte 4–5
const nav = document.createElement('div');
nav.className = 'nav';
nav.innerHTML = '<div class="pad"><i class="tu"></i><i class="td"></i><i class="tl"></i><i class="tr"></i></div>';
grid.appendChild(nav);

function down(el: HTMLElement) { el.classList.add('down'); setTimeout(() => el.classList.remove('down'), 120); }

grid.addEventListener('pointerdown', ev => {
  const t = ev.target as HTMLElement;
  const pad = t.closest('.pad') as HTMLElement | null;
  if (pad) {
    ev.preventDefault();
    const r = pad.getBoundingClientRect();
    const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
    const k: Key = Math.abs(dx) / r.width > Math.abs(dy) / r.height ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    down(pad);
    press(k);
    return;
  }
  const b = t.closest('button.key') as HTMLElement | null;
  if (!b) return;
  ev.preventDefault();
  down(b);
  press(b.dataset.k as Key);
});
// Doppeltipp-Zoom und Textauswahl verhindern
document.addEventListener('touchend', e => e.preventDefault(), { passive: false });
document.addEventListener('dblclick', e => e.preventDefault());

// Hardware-Tastatur (Mac) für Tests
const KB: Record<string, Key> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Enter: 'enter', Backspace: 'del', Escape: 'clear',
  '+': 'add', '-': 'sub', '*': 'mul', '/': 'div', '.': 'dot', '(': 'lpar', ')': 'rpar', '^': 'pow',
};
addEventListener('keydown', e => {
  const k = /^[0-9]$/.test(e.key) ? (e.key as Key) : KB[e.key];
  if (k) { e.preventDefault(); press(k); }
});

addEventListener('resize', draw);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(calc); });
restartBlink();
draw();
