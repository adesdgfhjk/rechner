// App: verbindet Rechenautomat, Pixeldisplay und Tastatur (Spezifikation 04, 4.5)
import { Calc, Key } from './machine/calc';
import { render } from './machine/screen';
import { contrastStyle, paint } from './lcd/render';
import { KEYS, LABELS, NAV, VIEW } from './keypad/traced';
import { load, save } from './machine/store';

// als Home-Bildschirm-App gestartet: Mindestabstand unter der Statusleiste (siehe index.html)
if ((navigator as unknown as { standalone?: boolean }).standalone || matchMedia('(display-mode: standalone)').matches) document.documentElement.classList.add('standalone');
// iPhone/iPad als Home-Bildschirm-App: Größe einmal fest aus der Bildschirmgröße des Geräts berechnen. Beim ersten Start meldet iOS
// einige Sekunden lang wechselnde Fenstermaße; hängt das Layout daran, zappelt es und bleibt am Ende zu klein (Philipp 25.12.).
// screen.width/height ändern sich nicht, also hängt danach nichts mehr an Fenstermaßen.
const fixedApp = (navigator as unknown as { standalone?: boolean }).standalone === true;
let fixedKey = '';
let sawTopInset = false;
/** oberer Sicherheitsabstand, wie ihn das iPhone meldet (0, wenn die Statusleiste nicht über der Seite liegt) */
function topInset() {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top,0px)';
  document.documentElement.appendChild(d);
  const v = parseFloat(getComputedStyle(d).paddingTop) || 0;
  d.remove();
  return v;
}
declare const __BUILD__: string;
// Messprotokoll für die Größenfindung der Home-Bildschirm-App; Anzeige: fünfmal schnell auf das Display tippen
const T0 = performance.now();
const diag: string[] = [];
const note = (what: string) => { if (diag.length < 40) diag.push(`${Math.round(performance.now() - T0)} ms  ${what}  Fenster ${innerWidth}x${innerHeight}`); };
const SIZE_KEY = 'rechner-v2-fenster';
/** gemeldete nutzbare lange Fensterseite in CSS-Pixeln */
function measureLong() {
  const sh = Math.max(screen.width, screen.height);
  // Das Fenster der Home-Bildschirm-App ist auf Philipps iPhone (iOS 27.4 Beta, wie für iOS 26 gemeldet: WebKit 301108) 812 statt
  // 874 pt hoch. Deshalb zählt die gemeldete Fensterhöhe, nicht die Bildschirmhöhe (IMG_6214 … IMG_6221).
  const win = Math.max(innerWidth, innerHeight);
  if (topInset() > 0) sawTopInset = true;
  return win > sh * 0.6 && win <= sh ? win : sh;
}
/** feste Maße setzen */
function applyFixed(long: number) {
  const sw = Math.min(screen.width, screen.height), sh = Math.max(screen.width, screen.height);
  fixedKey = long + '/' + sawTopInset;
  const tall = sh / sw > 2; // Geräte ohne Home-Taste
  let st: number, sb: number;
  if (sawTopInset) {
    // alte Installation mit durchscheinender Statusleiste: die Seite beginnt unter der Statusleiste; ist das Fenster zu kurz,
    // endet es schon über dem Home-Balken und braucht unten keinen Rand
    st = tall ? 54 : 20; sb = sh - long >= 30 ? 0 : tall ? 34 : 0;
  } else {
    // undurchsichtige Statusleiste (seit 25.12.): die Seite beginnt unter der Leiste und reicht bis zum unteren Bildschirmrand
    st = 0; sb = tall ? 34 : 0;
  }
  const root = document.documentElement.style;
  root.setProperty('--sw', sw + 'px'); root.setProperty('--sh', long + 'px');
  root.setProperty('--st', st + 'px'); root.setProperty('--sb', sb + 'px');
  root.setProperty('--vh', long + 'px');
  root.setProperty('--u', Math.min(sw / 100, (long - st - sb) / 199) + 'px');
}
let pendingKey = '';
/**
 * Nachmessen. Ein abweichender Wert wird erst übernommen, wenn zwei Messungen nacheinander ihn zeigen – das iPhone meldet beim
 * Öffnen kurz die volle Bildschirmhöhe, bevor der richtige Wert kommt. Ein bestätigter Wert wird gemerkt.
 */
function recheckFixed() {
  const long = measureLong(), key = long + '/' + sawTopInset;
  if (key === fixedKey) {
    pendingKey = '';
    note(`bestätigt ${long}`);
    try { localStorage.setItem(SIZE_KEY, JSON.stringify({ sw: screen.width, sh: screen.height, long, inset: sawTopInset })); } catch { /* ohne Speicher geht es auch */ }
    return false;
  }
  if (key !== pendingKey) { pendingKey = key; note(`abweichend ${long}, warte auf Bestätigung`); return false; }
  pendingKey = '';
  note(`übernehme ${long}`);
  applyFixed(long);
  return true;
}
if (fixedApp) {
  // Start: mit der beim letzten Mal bestätigten Größe beginnen. Ohne sie rechnete die App beim Öffnen kurz mit der vollen
  // Bildschirmhöhe und sprang nach einem Sekundenbruchteil auf die richtige Größe (Philipp 25.12.: »zu arg reingezoomt«).
  let start = measureLong();
  try {
    const m = JSON.parse(localStorage.getItem(SIZE_KEY) ?? 'null');
    if (m && m.sw === screen.width && m.sh === screen.height && typeof m.long === 'number') { start = m.long; if (m.inset) sawTopInset = true; }
  } catch { /* ohne Speicher geht es auch */ }
  note(`Start: gemerkt ${localStorage.getItem(SIZE_KEY) ?? 'nichts'}, gemessen ${measureLong()}, nehme ${start}, Abstand oben ${topInset()}`);
  applyFixed(start);
  document.documentElement.classList.add('fixed');
  const recheck = () => { if (recheckFixed()) { lastSize = ''; fit(); } };
  for (const t of [300, 600, 1000, 2500, 5000]) window.setTimeout(recheck, t);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { window.setTimeout(recheck, 300); window.setTimeout(recheck, 600); } });
}
const calc = new Calc();
load(calc);

const lcd = document.getElementById('lcd') as HTMLCanvasElement;
const st = (id: string) => document.getElementById(id)!;
// Blinken (Philipp 25.12., am Gerät gestoppt): zehnmal Aufleuchten in 9,5 s → Periode 1,056 s; danach etwa 0,3 s weg.
// In der App wirkte das zu schnell und zu hart: Periode 5 % länger, Erscheinen kurz eingeblendet, Ausgehen weich (Philipp 25.12.).
const BLINK_PERIOD = 1038, // im Vergleich mit dem Gerät (Philipp 25.12.): 1,045 s ganz wenig zu langsam, 1,024 s ein kleines bisschen zu schnell; gestoppt waren 1,056 s
   BLINK_GAP = 300, BLINK_ON = BLINK_PERIOD - BLINK_GAP, BLINK_IN = 110, BLINK_OUT = 240;
const smooth = (f: number) => f * f * (3 - 2 * f);
let blinkStart = 0;
let blinkTimer = 0;
let lastAlpha = -1;
/** Deckkraft des blinkenden Teils: 1 = voll sichtbar, 0 = weg */
function blinkAlpha(now: number): number {
  if (now < blinkStart) return 0;
  const t = (now - blinkStart) % BLINK_PERIOD;
  if (t >= BLINK_ON) return 0;
  if (t < BLINK_IN) return smooth(t / BLINK_IN);
  if (t <= BLINK_ON - BLINK_OUT) return 1;
  return smooth((BLINK_ON - t) / BLINK_OUT);
}

function draw() {
  const alpha = Math.round(blinkAlpha(performance.now()) * 12) / 12;
  lastAlpha = alpha;
  // beide Zustände zeichnen; wo sie sich unterscheiden, wird überblendet
  const { fb, status } = render(calc, false);
  const off = alpha < 1 ? render(calc, true).fb : undefined;
  const scr = document.getElementById('screen')!, cs = getComputedStyle(scr);
  const look = contrastStyle(calc.contrast);
  scr.style.setProperty('--ink', look.ink);
  paint(lcd, fb, look, scr.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), off, alpha);
  st('s2nd').style.visibility = status.second ? 'visible' : 'hidden';
  st('sfix').style.visibility = status.fix ? 'visible' : 'hidden';
  // feste Felder der Statuszeile: nur ein- und ausschalten
  const lit = new Set<string>([status.base, status.notation, status.angle]);
  document.querySelectorAll<HTMLElement>('#status .seg').forEach(e => { e.style.visibility = e.dataset.seg!.split(' ').some(n => lit.has(n)) ? 'visible' : 'hidden'; });
  st('sup').style.visibility = status.up ? 'visible' : 'hidden';
  st('sdown').style.visibility = status.down ? 'visible' : 'hidden';
  st('smulti').style.visibility = status.multi ? 'visible' : 'hidden';
  // Dateneditor: Spaltenköpfe L1 L2 L3 statt 2ND-Anzeige links (IMG_5189)
  document.querySelectorAll<HTMLElement>('#status .lst').forEach(e => { e.style.visibility = status.lists ? 'visible' : 'hidden'; });
}

/** delay: so lange bleibt der blinkende Teil zunächst weg (nach clear 0,5 s – Philipp 25.12.) */
function restartBlink(delay = 0) {
  blinkStart = performance.now() + delay;
  clearInterval(blinkTimer);
  // etwa 25 Bilder je Sekunde; neu gezeichnet wird nur, wenn sich die Deckkraft ändert
  blinkTimer = window.setInterval(() => {
    if (document.hidden) return;
    const a = Math.round(blinkAlpha(performance.now()) * 12) / 12;
    if (a !== lastAlpha) draw();
  }, 25);
}

let saveTimer = 0;
// Sanduhr: bei lang dauernden Rechnungen erst das Symbol zeichnen, dann rechnen (IMG_5177, IMG_5181)
let pending: Key | null = null;
function flush() {
  if (pending === null) return;
  const k = pending; pending = null;
  st('sbusy').style.visibility = 'hidden';
  run(k);
}
// Einschalten dauert einen Moment (Philipp 25.12.) – auch der Reset mit on + clear aus dem ausgeschalteten Zustand
const ON_DELAY = 400; // erst 0,5 s, dann 0,4 s gewünscht (Philipp 25.12.)
let onTimer = 0;
function press(k: Key) {
  if (calc.off) {
    if (k === 'on' && !onTimer) onTimer = window.setTimeout(() => { onTimer = 0; run('on'); }, ON_DELAY);
    return;
  }
  flush();
  if (!calc.isSlow(k)) return run(k);
  pending = k;
  st('sbusy').style.visibility = 'visible';
  requestAnimationFrame(() => requestAnimationFrame(flush));
}
// on + clear gleichzeitig: Reset ohne Rückfrage, ausgelöst beim Loslassen (Philipp 13.12., IMG_5176)
const held = new Map<number, string>();
let combo = false;
function release(id: number) {
  if (!held.delete(id) || !combo) return;
  const ids = [...held.values()];
  if (ids.includes('on') || ids.includes('clear')) return;
  combo = false;
  const doReset = () => { calc.off = false; calc.reset(); restartBlink(); draw(); save(calc); };
  if (calc.off) { clearTimeout(onTimer); onTimer = 0; window.setTimeout(doReset, ON_DELAY); } else doReset();
}
addEventListener('pointerup', e => release(e.pointerId));
addEventListener('pointercancel', e => release(e.pointerId));
function run(k: Key) {
  const second = calc.second;
  calc.press(k);
  restartBlink(k === 'clear' && !second ? 500 : 0);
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
  // Tastenumriss mit Eckradien [oben links, oben rechts, unten rechts, unten links].
  // Der Ziffernblock ist an seinen vier Außenecken stärker verrundet (7, 9, (−), 0) – IMG_5080/5081.
  const BIG: Record<string, number> = { '7': 0, '9': 1, neg: 2, '0': 3 };
  const face = (k: { id: string; kind: string; x: number; y: number; w: number; h: number }) => {
    const r = Array(4).fill(k.kind === 'digit' ? 14 : 17);
    if (k.id in BIG) r[BIG[k.id]] = 30;
    const { x, y, w, h } = k;
    return `M${x + r[0]} ${y}H${x + w - r[1]}A${r[1]} ${r[1]} 0 0 1 ${x + w} ${y + r[1]}V${y + h - r[2]}A${r[2]} ${r[2]} 0 0 1 ${x + w - r[2]} ${y + h}` +
      `H${x + r[3]}A${r[3]} ${r[3]} 0 0 1 ${x} ${y + h - r[3]}V${y + r[0]}A${r[0]} ${r[0]} 0 0 1 ${x + r[0]} ${y}Z`;
  };
  const keys = KEYS.map(k =>
    `<g class="key ${k.kind}" data-k="${k.id}">` +
    `<g class="cap"><path class="face" d="${face(k)}"/><path d="${k.d}"/><path class="pr" d="${face(k)}"/></g></g>`).join('');
  // Schatten als eigene, weichgezeichnete Ebene unter allen Tasten (SVG-Filter – CSS-Filter wirken in Safari nicht auf SVG-Teile)
  const navD = `M${n.x + 46} ${n.y}H${n.x + n.w - 46}a46 46 0 0 1 46 46V${n.y + n.h - 46}a46 46 0 0 1 -46 46H${n.x + 46}a46 46 0 0 1 -46 -46V${n.y + 46}a46 46 0 0 1 46 -46Z`;
  const shadows = `<g class="shadows" filter="url(#soft)" transform="translate(0 8)">${KEYS.map(k => `<path d="${face(k)}"/>`).join('')}<path d="${navD}"/></g>`;
  grid.innerHTML =
    `<svg viewBox="${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}" xmlns="http://www.w3.org/2000/svg">` +
    `<defs><radialGradient id="ng" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#626b75"/><stop offset="1" stop-color="#515a64"/></radialGradient>` +
    `<filter id="soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="5"/></filter></defs>` + shadows +
    keys +
    `<g class="pad"><g class="cap"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="46"/><path class="pr" d="${navD}"/>` +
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
  held.set(ev.pointerId, b.dataset.k!);
  const ids = [...held.values()];
  if (ids.includes('on') && ids.includes('clear')) combo = true;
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

document.getElementById('dev')!.classList.add('ready');
note('sichtbar');
window.addEventListener('resize', () => note('resize'));
{
  let taps: number[] = [];
  document.getElementById('screen')!.addEventListener('pointerdown', () => {
    const now = performance.now();
    taps = taps.filter(t => now - t < 2000); taps.push(now);
    if (taps.length < 5) return;
    taps = [];
    const st = document.documentElement.style;
    const box = document.createElement('pre');
    box.style.cssText = 'position:fixed;left:0;right:0;bottom:0;margin:0;padding:10px;z-index:9;background:#fff;color:#000;font:10px/1.35 ui-monospace,Menlo,monospace;white-space:pre-wrap;max-height:70%;overflow:auto';
    box.textContent = [`Stand ${__BUILD__}`, `Bildschirm ${screen.width}x${screen.height}, Home-Bildschirm-App: ${fixedApp}`,
      `u ${st.getPropertyValue('--u')}, oben ${st.getPropertyValue('--st')}, unten ${st.getPropertyValue('--sb')}, Höhe ${st.getPropertyValue('--sh')}`,
      `Offline-Speicher: ${navigator.serviceWorker?.controller ? 'aktiv' : 'nicht aktiv'}`,
      `gemerkt ${localStorage.getItem(SIZE_KEY)}`, ...diag, '(antippen schließt)'].join('\n');
    box.addEventListener('pointerdown', e => { e.stopPropagation(); box.remove(); });
    document.body.appendChild(box);
  });
}
// Kein Querformat (Philipp 25.12.): quer gehalten wird die Seite um 90° zurückgedreht, der Rechner bleibt hochkant.
// Neu gezeichnet wird nur, wenn sich die Fenstergröße wirklich geändert hat – sonst schaukelt sich die Größenanpassung auf.
let lastSize = '';
function fit() {
  // Querlage aus dem Lagesensor, nicht aus der Fenstergröße: die Fenstergröße ändert sich durch das Zurückdrehen selbst
  // und ist beim ersten Start als Home-Bildschirm-App kurz unzuverlässig
  const ang = (screen.orientation?.angle ?? (window as unknown as { orientation?: number }).orientation ?? 0) as number;
  const land = (ang === 90 || ang === 270 || ang === -90) && matchMedia('(pointer: coarse)').matches;
  document.documentElement.classList.toggle('land', land);
  document.documentElement.style.setProperty('--rot', ang === 270 || ang === -90 ? '90deg' : '-90deg');
  const size = `${innerWidth}x${innerHeight}${land ? 'L' : ''}`;
  if (size === lastSize) return;
  lastSize = size;
  requestAnimationFrame(draw);
}
// Größenmeldungen sammeln: höchstens eine Anpassung je 150 ms
let fitTimer = 0;
// als Home-Bildschirm-App: erst wenn die Fenstermaße 400 ms lang ruhig sind, die festen Maße einmal nachziehen
const fitSoon = () => {
  clearTimeout(fitTimer);
  if (!fixedApp) { fitTimer = window.setTimeout(fit, 150); return; }
  // Home-Bildschirm-App: erst wenn die Fenstermaße ruhig sind, zweimal nachmessen (ein neuer Wert braucht zwei gleiche Messungen)
  const again = () => { if (recheckFixed()) lastSize = ''; fit(); };
  fitTimer = window.setTimeout(() => { again(); fitTimer = window.setTimeout(again, 300); }, 400);
};
addEventListener('resize', fitSoon);
addEventListener('orientationchange', fitSoon);
fit();
document.addEventListener('visibilitychange', () => { if (document.hidden) save(calc); });
restartBlink();
draw();
// Offline-Speicher (Spezifikation 06, 6.4): Die App öffnet aus dem Speicher; eine neue Version wird nebenbei geladen und gilt ab dem
// nächsten Öffnen. updateViaCache 'none': die Versionsprüfung geht immer ins Netz.
if ('serviceWorker' in navigator && isSecureContext) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => { /* kein Netz */ }); });
  }).catch(() => { /* ohne Offline-Speicher läuft die App normal weiter */ });
}
