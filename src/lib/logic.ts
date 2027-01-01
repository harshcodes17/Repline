import type { Exercise, Muscle } from './exercises';
export type SetEntry = { w: number; r: number };
export type Session = { id: string; ts: number; name: string; minutes: number; ex: { id: string; sets: SetEntry[] }[] };
export type Find = (id: string) => Exercise;

/* ---- dates, always in the phone's local time ---- */
export const dayStart = (t: number | Date) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d; };
export const addDays = (t: number | Date, n: number) => { const d = new Date(t); d.setDate(d.getDate() + n); return d; };
/** 0 is Monday. */
export const weekday = (t: number | Date) => (new Date(t).getDay() + 6) % 7;
export const weekStart = (t: number | Date) => addDays(dayStart(t), -weekday(t));
export const monthStart = (t: number | Date, back = 0) => { const d = new Date(t); return new Date(d.getFullYear(), d.getMonth() - back, 1); };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const fmtDay = (t: number | Date) => { const d = new Date(t); return `${d.getDate()} ${MON[d.getMonth()]}`; };
export const fmtFull = (t: number | Date) => `${WD[weekday(t)]}, ${fmtDay(t)}`;
export const fmtMonth = (t: number | Date) => { const d = new Date(t); return `${MONL[d.getMonth()]} ${d.getFullYear()}`; };
export const isoDay = (t: number) => { const d = new Date(t), p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/* ---- sets and records ---- */
/** A set beats another with more weight, or the same weight and more reps (or seconds). */
export const beats = (a: SetEntry, b?: SetEntry | null) => !b || a.w > b.w || (a.w === b.w && a.r > b.r);
export const topSet = (s: SetEntry[]) => s.reduce<SetEntry | null>((m, x) => (beats(x, m) ? x : m), null);
export const setLabel = (x: Exercise, s: SetEntry) =>
  x.type === 'hold' ? `${s.r} s${s.w ? ` +${s.w} kg` : ''}` : x.type === 'body' ? (s.w ? `+${s.w} kg × ${s.r}` : `${s.r} reps`) : `${s.w} kg × ${s.r}`;

export const byDate = (l: Session[]) => [...l].sort((a, b) => a.ts - b.ts);
export type PR = { ts: number; sessionId: string; id: string; set: SetEntry; prev: SetEntry };
/** The first log of an exercise sets the baseline. It is not a record. */
export function records(sessions: Session[]) {
  const best: Record<string, SetEntry> = {}, list: PR[] = [];
  for (const s of byDate(sessions)) for (const e of s.ex) {
    const t = topSet(e.sets);
    if (!t || !beats(t, best[e.id])) continue;
    if (best[e.id]) list.push({ ts: s.ts, sessionId: s.id, id: e.id, set: t, prev: best[e.id] });
    best[e.id] = t;
  }
  return { best, list: list.reverse() };
}
export function lastLog(sessions: Session[], id: string) {
  for (const s of byDate(sessions).reverse()) { const e = s.ex.find((x) => x.id === id); if (e) return { ts: s.ts, sets: e.sets }; }
  return null;
}
export const history = (sessions: Session[], id: string) =>
  byDate(sessions).flatMap((s) => s.ex.filter((e) => e.id === id && e.sets.length).map((e) => ({ ts: s.ts, sets: e.sets, top: topSet(e.sets)! })));

/* ---- reports ---- */
export const between = (l: Session[], a: Date, b: Date) => l.filter((s) => s.ts >= +a && s.ts < +b);
export const countSets = (l: Session[]) => l.reduce((n, s) => n + s.ex.reduce((m, e) => m + e.sets.length, 0), 0);
/** Weight x reps. Body weight is not counted and holds are skipped. */
export const volume = (l: Session[], find: Find) =>
  Math.round(l.reduce((n, s) => n + s.ex.reduce((m, e) => m + (find(e.id).type === 'hold' ? 0 : e.sets.reduce((k, z) => k + z.w * z.r, 0)), 0), 0));
export const byMuscle = (l: Session[], find: Find) => {
  const o: Partial<Record<Muscle, number>> = {};
  for (const s of l) for (const e of s.ex) { const m = find(e.id).muscle; o[m] = (o[m] ?? 0) + e.sets.length; }
  return (Object.entries(o) as [Muscle, number][]).sort((a, b) => b[1] - a[1]);
};
export const fmtKg = (n: number): [string, string] => (n >= 10000 ? [(n / 1000).toFixed(1), 't'] : [String(n).replace(/\B(?=(\d{3})+$)/g, ','), 'kg']);
export const compare = (a: number, b: number, w: string) => (a === b ? `same as ${w}` : `${a > b ? '+' : '−'}${Math.abs(a - b)} vs ${w}`);
/** Plain facts from the log. The app reports and never gives training instructions. */
export function facts(sessions: Session[], find: Find, now: number) {
  const ids = [...new Set(sessions.flatMap((s) => s.ex.map((e) => e.id)))], out: { weeks: number; text: string }[] = [];
  for (const id of ids) {
    const x = find(id), h = history(sessions, id), z = h[h.length - 1];
    if (x.type === 'hold' || h.length < 4 || !z.top.w || now - z.ts > 21 * 864e5) continue;
    let j = h.length - 1;
    while (j > 0 && h[j - 1].top.w === z.top.w) j--;
    const weeks = Math.round((z.ts - h[j].ts) / (7 * 864e5));
    if (weeks >= 3) out.push({ weeks, text: `${x.name}: top weight has been ${z.top.w} kg for ${weeks} weeks` });
  }
  return out.sort((a, b) => b.weeks - a.weeks).slice(0, 3).map((f) => f.text);
}
const cell = (v: string | number) => {
  const s = String(v).replace(/"/g, '""');
  return `"${/^[=+\-@\t\r]/.test(s) ? `'${s}` : s}"`; // stop spreadsheets running names as formulas
};
export const toCsv = (l: Session[], find: Find) =>
  ['date,workout,exercise,set,weight_kg,reps,seconds', ...byDate(l).flatMap((s) => s.ex.flatMap((e) => e.sets.map((z, k) => {
    const x = find(e.id), h = x.type === 'hold';
    return [cell(isoDay(s.ts)), cell(s.name), cell(x.name), k + 1, z.w, h ? '' : z.r, h ? z.r : ''].join(',');
  })))].join('\n');
