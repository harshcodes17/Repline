import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { C, F } from '../components/theme';
import { ask, B, Btn, Dim, H1, H2, Icon, IconBtn, NumField, P, Pill, Row, Screen, Stage } from '../components/ui';
import { clock, lastLog, setLabel } from '../lib/logic';
import { toast, useFind, useRecords, useStore } from '../lib/store';
import { useNow } from '../lib/useNow';
const buzz = (ok = false) => { if (Platform.OS !== 'web') void (ok ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.impactAsync()); };
const Elapsed = ({ t0 }: { t0: number }) => <Dim>{clock(Math.max(0, Math.floor((useNow(1000) - t0) / 1000)))} elapsed</Dim>;
function Rest() {
  const end = useStore((s) => s.restEnd), set = useStore((s) => s.setRestEnd), now = useNow(250), left = Math.ceil((end - now) / 1000);
  useEffect(() => { if (end && now >= end) { set(0); if (now - end < 2000) { buzz(true); toast('Rest over. Next set.'); } } }, [end, now, set]);
  if (!end || left <= 0) return null;
  const b = (t: string, f: () => void) => <Pressable accessibilityRole="button" onPress={f} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 12, backgroundColor: '#17140022' }}><Text style={{ fontFamily: F.semi, fontSize: 16, color: C.on }}>{t}</Text></Pressable>;
  return <Row style={{ backgroundColor: C.y, borderRadius: 18, padding: 8, paddingLeft: 18, marginBottom: 8 }}><Text accessibilityLabel={`Rest, ${left} seconds left`} style={{ flex: 1, fontFamily: F.head, fontSize: 30, color: C.on, fontVariant: ['tabular-nums'] }}>Rest {clock(left)}</Text>{b('+15 s', () => set(end + 15000))}{b('Skip', () => set(0))}</Row>;
}
/** Keeps the screen on during a workout. Phones only. */
const Awake = () => { useKeepAwake(); return null; };
export default function Workout() {
  const { live: L, sessions, editLive, logSet, finish, discard } = useStore(), find = useFind(), { best } = useRecords();
  if (!L) return <Redirect href="/" />;
  const home = () => (router.canGoBack() ? router.back() : router.replace('/')), add = () => router.push({ pathname: '/pick', params: { target: 'live' } });
  const drop = () => ask('Discard this workout?', 'Sets you logged in it will be lost.', 'Discard', () => { home(); discard(); });
  const done = L.ex.reduce((n, e) => n + e.sets.filter((s) => s.ok).length, 0), open = L.ex.reduce((n, e) => n + e.sets.filter((s) => !s.ok).length, 0);
  const end = () => { const go = () => { const s = finish(); if (s) { buzz(true); router.replace({ pathname: '/session/[id]', params: { id: s.id, done: '1' } }); } }; if (!done) return toast('Log at least one set first, or discard the workout'); if (open) ask('Finish now?', `${open} planned ${open === 1 ? 'set is' : 'sets are'} not logged and won't be saved.`, 'Finish', go, false); else go(); };
  const e = L.ex[L.i];
  const top = <Row>{Platform.OS !== 'web' ? <Awake /> : null}<IconBtn n="down" label="Minimise workout" onPress={home} /><View style={{ flex: 1 }}><B lines={1}>{L.name}</B><Elapsed t0={L.t0} /></View><Pill on onPress={end}>Finish</Pill></Row>;
  if (!e) return <Screen>{top}<H1 style={{ marginTop: 20 }}>Add your first exercise</H1><Btn style={{ marginTop: 16 }} onPress={add}>Add exercise</Btn><Btn kind="red" style={{ marginTop: 10 }} onPress={drop}>Discard workout</Btn></Screen>;
  const x = find(e.id), prev = lastLog(sessions, e.id), k = e.cur ?? e.sets.findIndex((s) => !s.ok), s = e.sets[k], hold = x.type === 'hold';
  const put = (f: 'w' | 'r', n: number) => editLive((l) => { l.ex[l.i].sets[k][f] = Math.max(0, Math.round(n * 100) / 100); });
  const log = () => { if (!s.r) return toast(hold ? 'Enter the seconds held' : 'Enter at least 1 rep'); const pr = logSet(k); buzz(!!pr); if (pr) toast(`New record: ${x.name}, ${setLabel(x, pr)}`); };
  const step = (f: 'w' | 'r', unit: string, label: string, by: number) => <View style={{ flex: 1, backgroundColor: C.up, borderRadius: 18, padding: 10, alignItems: 'stretch' }}><NumField key={`${L.i}-${k}-${f}`} label={label} value={s[f]} decimal={f === 'w'} onChange={(n) => put(f, n)} style={{ fontFamily: F.head, fontSize: 44, color: C.ink, textAlign: 'center', minHeight: 56, padding: 0 }} /><Dim style={{ textAlign: 'center', marginBottom: 6 }}>{unit}</Dim>
    <Row style={{ gap: 8 }}>{[-1, 1].map((d) => <Pressable key={d} accessibilityRole="button" accessibilityLabel={`${d > 0 ? 'More' : 'Less'} ${label.toLowerCase()}`} onPress={() => put(f, s[f] + d * by)} style={({ pressed }) => ({ flex: 1, minHeight: 50, borderRadius: 12, backgroundColor: pressed ? '#4a4a4f' : C.line, alignItems: 'center', justifyContent: 'center' })}><Text style={{ color: C.ink, fontSize: 26, fontFamily: F.semi }}>{d > 0 ? '+' : '−'}</Text></Pressable>)}</Row></View>;
  return <Screen footer={<><Rest />{s ? <Btn onPress={log}>{`${s.ok ? 'Update' : 'Log'} set ${k + 1}`}</Btn> : L.i < L.ex.length - 1 ? <Btn onPress={() => editLive((l) => { l.i++; })}>{`Next: ${find(L.ex[L.i + 1].id).name}`}</Btn> : <Btn onPress={end}>Finish workout</Btn>}</>}>
    {top}
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10, marginHorizontal: -18, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}>{L.ex.map((z, j) => <Pill key={j} on={j === L.i} label={`Exercise ${j + 1}, ${find(z.id).name}`} onPress={() => editLive((l) => { l.i = j; })}>{`${j + 1}${z.sets.length && z.sets.every((q) => q.ok) ? ' done' : ''}`}</Pill>)}<IconBtn n="plus" label="Add exercise" onPress={add} /></ScrollView>
    <Stage x={x} size={176} />
    <Row style={{ marginVertical: 12 }}><View style={{ flex: 1 }}><H2>{x.name}</H2><Dim>{best[e.id] ? `Best: ${setLabel(x, best[e.id])}` : 'First time logging this'}</Dim></View><IconBtn n="x" label={`Remove ${x.name}`} onPress={() => { const i = L.i; editLive((l) => { l.ex.splice(i, 1); l.i = Math.max(0, Math.min(i, l.ex.length - 1)); }); toast('Exercise removed', () => editLive((l) => { l.ex.splice(i, 0, e); l.i = i; })); }} /></Row>
    {s ? <Row>{!hold ? step('w', x.type === 'body' ? 'added kg' : 'kg', 'Weight', 2.5) : null}{step('r', hold ? 'seconds held' : 'reps', hold ? 'Seconds' : 'Reps', hold ? 5 : 1)}</Row> : null}
    <Row style={{ marginTop: 16, paddingHorizontal: 10 }}><Dim style={{ width: 26 }}>Set</Dim><Dim style={{ flex: 1 }}>Last time</Dim><Dim style={{ flex: 1 }}>Today</Dim><View style={{ width: 66 }} /></Row>
    {e.sets.map((z, j) => <Row key={j} style={{ gap: 2 }}><Pressable accessibilityRole="button" accessibilityLabel={`Set ${j + 1}, ${setLabel(x, z)}${z.ok ? ', logged' : ''}`} onPress={() => editLive((l) => { l.ex[l.i].cur = j; })} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: 10, borderRadius: 12, backgroundColor: j === k ? C.up : 'transparent' }}><B style={{ width: 26, color: z.ok ? C.y : C.ink }}>{j + 1}</B><Dim style={{ flex: 1 }}>{prev?.sets[j] ? setLabel(x, prev.sets[j]) : 'None'}</Dim><P style={{ flex: 1, color: z.ok ? C.y : C.ink }}>{setLabel(x, z)}</P><View style={{ width: 24 }}>{z.ok ? <Icon n="ok" c={C.y} /> : null}</View></Pressable>
      <IconBtn plain n="x" label={`Delete set ${j + 1}`} onPress={() => { const i = L.i; editLive((l) => { l.ex[l.i].sets.splice(j, 1); l.ex[l.i].cur = undefined; }); toast('Set deleted', () => editLive((l) => { l.ex[i]?.sets.splice(j, 0, z); })); }} /></Row>)}
    <Btn kind="alt" style={{ marginTop: 10 }} onPress={() => editLive((l) => { const t = l.ex[l.i], q = t.sets[t.sets.length - 1] ?? { w: 0, r: 8 }; t.sets.push({ w: q.w, r: q.r }); t.cur = undefined; })}>Add set</Btn><Btn kind="red" style={{ marginTop: 10 }} onPress={drop}>Discard workout</Btn>
  </Screen>;
}
