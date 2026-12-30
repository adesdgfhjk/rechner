import type { Line } from '../editor/model';
// Speichern/Laden des Zustands (Spezifikation 02, 2.8): Beim Öffnen erscheint der letzte Stand.
import { Calc } from './calc';
import { CONTRAST_MAX } from '../lcd/render';
import { Dec } from '../num/dec';
import type { Real } from '../num/real';

const KEY = 'rechner-v2-state';
const VERSION = 1;

function enc(_k: string, v: unknown): unknown {
  if (typeof v === 'bigint') return { $b: v.toString() };
  if (v instanceof Dec) return { $d: [v.m.toString(), v.e] };
  return v;
}
function dec(_k: string, v: any): unknown {
  if (v && typeof v === 'object') {
    if ('$b' in v) return BigInt(v.$b);
    if ('$d' in v) return new Dec(BigInt(v.$d[0]), v.$d[1]);
  }
  return v;
}

export function save(c: Calc) {
  try {
    const s = { v: VERSION, mode: c.mode, vars: c.env.vars, ans: c.env.ans, rng: c.env.rng, history: c.history, hide: c.histHide, line: c.screen === 'data' ? [] : c.ed.line, op: c.op, lists: c.lists, formulas: c.formulas, funcs: c.funcEds.map(e => e.line), expr: c.exprEd.line, mats: c.env.mats ?? {}, vecs: c.env.vecs ?? {}, sys: c.ssKeep, tbl: c.tblEds.map(e => e.line), tblAsk: c.tblAsk, contrast: c.contrast };
    localStorage.setItem(KEY, JSON.stringify(s, enc));
  } catch { /* Speicher voll oder gesperrt: ohne Speichern weiterarbeiten */ }
}

export function load(c: Calc): boolean {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const s = JSON.parse(raw, dec);
    if (s.v !== VERSION) return false;
    c.mode = { ...c.mode, ...s.mode };
    c.env.angle = c.mode.angle;
    c.env.vars = s.vars as Record<string, Real>;
    c.env.ans = s.ans as Real;
    if (s.rng) c.env.rng = s.rng;
    c.history = s.history;
    c.op = s.op ?? null;
    if (Array.isArray(s.lists) && s.lists.length === 3) c.lists = s.lists;
    if (Array.isArray(s.formulas) && s.formulas.length === 3) c.formulas = s.formulas;
    if (Array.isArray(s.funcs) && s.funcs.length === 2) s.funcs.forEach((l: Line, i: number) => c.funcEds[i].load(l));
    if (Array.isArray(s.tbl) && s.tbl.length === 2) s.tbl.forEach((l: Line, i: number) => c.tblEds[i].load(l));
    c.tblAsk = !!s.tblAsk;
    if (Number.isInteger(s.contrast)) c.contrast = Math.max(-CONTRAST_MAX, Math.min(CONTRAST_MAX, s.contrast));
    if (Array.isArray(s.expr)) c.exprEd.load(s.expr);
    if (s.mats && typeof s.mats === 'object') c.env.mats = s.mats;
    if (s.sys && typeof s.sys === 'object') c.ssKeep = s.sys;
    if (typeof s.hide === 'number') c.histHide = Math.min(s.hide, c.history.length);
    if (s.vecs && typeof s.vecs === 'object') c.env.vecs = s.vecs;
    c.ed.load(s.line ?? []);
    c.idle = c.ed.isEmpty() && c.history.length > 0;
    return true;
  } catch { return false; }
}
