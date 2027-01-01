import { randomUUID } from 'expo-crypto';
import { useMemo } from 'react';
import { create } from 'zustand';
import { findEx, type Exercise } from './exercises';
import { beats, dayStart, lastLog, records, topSet, weekday, type Session, type SetEntry } from './logic';
import { restDay, type Goal, type PlanDay } from './plans';
import { storage } from './storage';

export type LiveSet = SetEntry & { ok?: boolean };
export type Live = { name: string; t0: number; i: number; ex: { id: string; sets: LiveSet[]; cur?: number }[] };
type Settings = { name: string; goal: Goal; rest: number; onboarded: boolean };
type State = {
  ready: boolean; settings: Settings; plan: PlanDay[]; custom: Exercise[]; sessions: Session[]; live: Live | null; restEnd: number;
  load: () => void; setSettings: (s: Partial<Settings>) => void; setPlan: (p: PlanDay[]) => void; editDay: (i: number, f: (d: PlanDay) => PlanDay) => void;
  saveCustom: (x: Exercise) => void; removeCustom: (id: string) => void;
  start: (day?: PlanDay) => void; editLive: (f: (l: Live) => void) => void; addToLive: (id: string) => void; logSet: (k: number) => SetEntry | null;
  setRestEnd: (t: number) => void; discard: () => void; finish: () => Session | null;
  addSession: (s: Session) => void; removeSession: (id: string) => void; wipe: () => void;
};
const fresh = () => ({ settings: { name: '', goal: 'both' as Goal, rest: 90, onboarded: false }, plan: Array.from({ length: 7 }, restDay), custom: [] as Exercise[], sessions: [] as Session[], live: null as Live | null, restEnd: 0 });
const read = <T,>(k: string, d: T): T => { try { const v = storage.get(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const write = (k: string, v: unknown) => storage.set(k, JSON.stringify(v));
/** Each workout is stored under its own key, so saving one never rewrites the others. */
const SK = 'session:';

export const useStore = create<State>((set, get) => ({
  ready: false, ...fresh(),
  load: () => {
    const f = fresh(), keys = storage.keys();
    set({
      ready: true, settings: { ...f.settings, ...read('settings', {}) }, plan: read('plan', f.plan), custom: read('custom', f.custom), live: read('live', null),
      sessions: keys.filter((k) => k.startsWith(SK)).map((k) => read<Session | null>(k, null)).filter((s): s is Session => !!s),
    });
  },
  setSettings: (s) => { const settings = { ...get().settings, ...s }; write('settings', settings); set({ settings }); },
  setPlan: (plan) => { write('plan', plan); set({ plan }); },
  editDay: (i, f) => get().setPlan(get().plan.map((d, k) => (k === i ? f(d) : d))),
  saveCustom: (x) => { const c = get().custom, custom = c.some((e) => e.id === x.id) ? c.map((e) => (e.id === x.id ? x : e)) : [...c, x]; write('custom', custom); set({ custom }); },
  removeCustom: (id) => {
    const x = get().custom.find((e) => e.id === id);
    if (!x) return;
    get().saveCustom({ ...x, gone: true });
    get().setPlan(get().plan.map((d) => ({ ...d, items: d.items.filter((e) => e.id !== id) })));
  },
  start: (day) => {
    const live: Live = { name: day?.name ?? 'Extra workout', t0: Date.now(), i: 0, ex: (day?.items ?? []).map((e) => prefill(e.id, e.sets, e.reps)) };
    write('live', live); set({ live, restEnd: 0 });
  },
  editLive: (f) => { const l = get().live; if (!l) return; const live = structuredCloneSafe(l); f(live); write('live', live); set({ live }); },
  addToLive: (id) => get().editLive((l) => { l.ex.push(prefill(id, 3, findEx(id, get().custom).type === 'hold' ? 20 : 10)); l.i = l.ex.length - 1; }),
  logSet: (k) => {
    const l = get().live, e = l?.ex[l.i], s = e?.sets[k];
    if (!l || !e || !s) return null;
    const was = s.ok, best = records(get().sessions).best[e.id], prior = topSet(l.ex.filter((z) => z.id === e.id).flatMap((z) => z.sets.filter((q) => q.ok && q !== s)));
    get().editLive((n) => {
      const t = n.ex[n.i]; t.sets[k].ok = true; t.cur = undefined;
      const next = t.sets[k + 1];
      if (!was && next && !next.ok && s.w > next.w) next.w = s.w;
    });
    if (!was) set({ restEnd: Date.now() + get().settings.rest * 1000 });
    return best && beats(s, best) && beats(s, prior) ? { w: s.w, r: s.r } : null;
  },
  setRestEnd: (restEnd) => set({ restEnd }),
  discard: () => { storage.remove('live'); set({ live: null, restEnd: 0 }); },
  finish: () => {
    const l = get().live;
    if (!l) return null;
    const ex = l.ex.map((e) => ({ id: e.id, sets: e.sets.filter((s) => s.ok).map(({ w, r }) => ({ w, r })) })).filter((e) => e.sets.length);
    if (!ex.length) return null;
    const now = Date.now(), s: Session = { id: randomUUID(), ts: now, name: l.name, minutes: Math.max(1, Math.round((now - l.t0) / 6e4)), ex };
    get().addSession(s); get().discard();
    return s;
  },
  addSession: (s) => { write(SK + s.id, s); set({ sessions: [...get().sessions, s] }); },
  removeSession: (id) => { storage.remove(SK + id); set({ sessions: get().sessions.filter((s) => s.id !== id) }); },
  wipe: () => { storage.keys().forEach(storage.remove); set({ ...fresh() }); },
}));
function prefill(id: string, n: number, reps: number) {
  const st = useStore.getState(), last = lastLog(st.sessions, id), x = findEx(id, st.custom);
  return { id, sets: Array.from({ length: n }, (_, k): LiveSet => { const p = last && (last.sets[k] ?? last.sets[last.sets.length - 1]); return p ? { w: p.w, r: p.r } : { w: x.type === 'weight' ? 20 : 0, r: reps }; }) };
}
/** Plain data only, so JSON is enough and works on every JS engine. */
const structuredCloneSafe = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export const useFind = () => { const custom = useStore((s) => s.custom); return useMemo(() => (id: string) => findEx(id, custom), [custom]); };
export const useRecords = () => { const s = useStore((st) => st.sessions); return useMemo(() => records(s), [s]); };
export const todayIndex = () => weekday(Date.now());
export const didToday = (l: Session[]) => l.some((s) => +dayStart(s.ts) === +dayStart(Date.now()));

/* ---- short messages with optional undo ---- */
type Toast = { id: number; text: string; undo?: () => void } | null;
export const useToast = create<{ toast: Toast; show: (text: string, undo?: () => void) => void; hide: () => void }>((set) => ({
  toast: null, show: (text, undo) => set({ toast: { id: Date.now(), text, undo } }), hide: () => set({ toast: null }),
}));
export const toast = (t: string, undo?: () => void) => useToast.getState().show(t, undo);
