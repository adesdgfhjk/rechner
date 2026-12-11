// App: verbindet Rechenautomat, Pixeldisplay und Tastatur (Spezifikation 04, 4.5)
import { Calc, Key } from './machine/calc';
import { render } from './machine/screen';
import { paint } from './lcd/render';
import { KEYS, LABELS, NAV, VIEW } from './keypad/traced';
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

// ---------- Tastatur aufbauen (Lage und Beschriftung vom Gerätefoto abgenommen) ----------
const grid = document.getElementById('keys')!;
{
  const n = NAV, cx = n.x + n.w / 2, cy = n.y + n.h / 2, t = 13;
  const tri = (x: number, y: number, dx: number, dy: number) =>
    `M${x + dx * t} ${y + dy * t}L${x - dx * t * 0.6 + dy * t} ${y - dy * t * 0.6 + dx * t}L${x - dx * t * 0.6 - dy * t} ${y - dy * t * 0.6 - dx * t}Z`;
  const keys = KEYS.map(k =>
    `<g class="key ${k.kind}" data-k="${k.id}"><rect class="sh" x="${k.x}" y="${k.y + 7}" width="${k.w}" height="${k.h}" rx="17"/>` +
    `<g class="cap"><rect x="${k.x}" y="${k.y}" width="${k.w}" height="${k.h}" rx="17"/><path d="${k.d}"/></g></g>`).join('');
  grid.innerHTML =
    `<svg viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><radialGradient id="ng" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#6a737d"/><stop offset="1" stop-color="#4a525b"/></radialGradient></defs>` +
    keys +
    `<g class="pad"><rect class="sh" x="${n.x}" y="${n.y + 7}" width="${n.w}" height="${n.h}" rx="46"/><g class="cap"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="46" fill="url(#ng)"/>` +
    `<path class="arr" d="${tri(cx, n.y + 46, 0, -1)}${tri(cx, n.y + n.h - 46, 0, 1)}${tri(n.x + 48, cy, -1, 0)}${tri(n.x + n.w - 48, cy, 1, 0)}"/></g></g><path class="lab" d="${LABELS}"/></svg>`;
}

function down(el: Element) { el.classList.add('down'); setTimeout(() => el.classList.remove('down'), 120); }

grid.addEventListener('pointerdown', ev => {
  const t = ev.target as Element;
  const pad = t.closest('.pad');
  if (pad) {
    ev.preventDefault();
    const r = pad.getBoundingClientRect();
    const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
    const k: Key = Math.abs(dx) / r.width > Math.abs(dy) / r.height ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    down(pad);
    press(k);
    return;
  }
  const b = t.closest('g.key') as SVGGElement | null;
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
