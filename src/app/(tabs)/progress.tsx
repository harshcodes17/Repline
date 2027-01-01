import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { C, F } from '../../components/theme';
import { B, Card, Dim, ExRow, H1, H2, HBars, IconBtn, P, Pill, PRList, Row, Screen, Stats } from '../../components/ui';
import { addDays, between, byDate, byMuscle, compare, countSets, dayStart, facts, fmtDay, fmtFull, fmtKg, fmtMonth, monthStart, volume, weekday, weekStart } from '../../lib/logic';
import { useFind, useRecords, useStore } from '../../lib/store';
import { useNow } from '../../lib/useNow';
const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export default function Progress() {
  const sessions = useStore((s) => s.sessions), find = useFind(), { list } = useRecords(), now = useNow(60000), [view, setView] = useState<'week' | 'month'>('week'), [off, setOff] = useState(0), week = view === 'week';
  const a = week ? addDays(weekStart(now), -7 * off) : monthStart(now, off), b = week ? addDays(a, 7) : monthStart(now, off - 1), a0 = week ? addDays(a, -7) : monthStart(now, off + 1), l = between(sessions, a, b), pv = between(sessions, a0, a), w = week ? 'week before' : 'month before', [v, u] = fmtKg(volume(l, find));
  const prs = list.filter((p) => p.ts >= +a && p.ts < +b), days = WD.map((_, k) => countSets(between(sessions, addDays(a, k), addDays(a, k + 1)))), mx = Math.max(1, ...days), f = facts(sessions, find, now), n = Math.round((+b - +a) / 864e5), open = (id: string) => router.push(`/session/${id}`);
  const cells: (number | null)[] = [...Array<null>(weekday(a)).fill(null), ...Array.from({ length: n }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  return <Screen tab><H1>Progress</H1><Row style={{ marginTop: 14 }}>{(['week', 'month'] as const).map((k) => <Pill key={k} on={view === k} onPress={() => { setView(k); setOff(0); }}>{k === 'week' ? 'Week' : 'Month'}</Pill>)}</Row>
    <Row style={{ marginTop: 12 }}><IconBtn n="left" label={`Earlier ${view}`} onPress={() => setOff(off + 1)} /><B style={{ flex: 1, textAlign: 'center' }}>{week ? `${fmtDay(a)} to ${fmtDay(addDays(a, 6))}` : fmtMonth(a)}</B><IconBtn n="right" label={`Later ${view}`} disabled={!off} onPress={() => setOff(off - 1)} /></Row>
    <Stats items={[{ big: String(l.length), small: `workouts\n${compare(l.length, pv.length, w)}` }, { big: String(countSets(l)), small: `sets\n${compare(countSets(l), countSets(pv), w)}` }, { big: v, unit: u, small: 'weight lifted' }]} />
    {week ? <Card><H2>Sets per day</H2><Row style={{ height: 130, alignItems: 'flex-end', gap: 7, marginTop: 10 }}>{days.map((d, k) => <View key={k} accessible accessibilityLabel={`${WD[k]}, ${d} sets`} style={{ flex: 1, alignItems: 'center' }}><Dim style={{ fontSize: 13 }}>{d || ''}</Dim><View style={{ width: '100%', height: Math.max(3, (d / mx) * 86), borderRadius: 7, marginBottom: 5, backgroundColor: d ? C.y : C.line }} /><Dim style={{ fontSize: 13 }}>{WD[k]}</Dim></View>)}</Row></Card>
      : <Card><Row style={{ gap: 0 }}>{WD.map((d) => <Dim key={d} style={{ flex: 1, textAlign: 'center' }}>{d[0]}</Dim>)}</Row>{Array.from({ length: cells.length / 7 }, (_, r) => <Row key={r} style={{ gap: 5, marginTop: 5 }}>{cells.slice(r * 7, r * 7 + 7).map((d, k) => { const t = d ? +addDays(a, d - 1) : 0, s = d ? l.find((q) => +dayStart(q.ts) === t) : undefined, today = t === +dayStart(now); return <Pressable key={k} disabled={!s} accessibilityLabel={s ? `${d}, ${s.name}` : undefined} onPress={() => s && open(s.id)} style={{ flex: 1, minHeight: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: s ? C.y : 'transparent', borderWidth: today ? 2 : 0, borderColor: C.ink }}><Text style={{ fontFamily: F.semi, fontSize: 14, color: s ? C.on : C.ink }}>{d ?? ''}</Text></Pressable>; })}</Row>)}</Card>}
    {week && !off && f.length ? <Card><H2>What your log shows</H2>{f.map((t) => <P key={t} style={{ marginTop: 8 }}>{t}</P>)}</Card> : null}
    <Card><H2>Sets by muscle</H2>{l.length ? <HBars data={byMuscle(l, find)} /> : <Dim style={{ marginTop: 6 }}>No sets logged in this {view}.</Dim>}</Card>
    <Card><H2>Records: {prs.length}</H2><PRList list={prs} empty={`None in this ${view}.`} onPress={(id) => router.push(`/exercise/${id}`)} /></Card>
    <H2 style={{ marginTop: 24, marginBottom: 10 }}>Workouts</H2>{l.length ? byDate(l).reverse().map((s) => <ExRow key={s.id} x={{ ...find(s.ex[0].id), name: s.name }} sub={`${fmtFull(s.ts)}, ${countSets([s])} sets, ${s.minutes} min`} onPress={() => open(s.id)} />) : <Dim>Nothing logged in this {view}.</Dim>}
  </Screen>;
}
