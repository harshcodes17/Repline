import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Figure } from '../../components/Athlete';
import { C, F } from '../../components/theme';
import { Btn, Card, Dim, ExRow, H1, H2, Pill, PRList, Row, Screen } from '../../components/ui';
import { addDays, between, dayStart, fmtFull, lastLog, setLabel, topSet, weekday, weekStart } from '../../lib/logic';
import { useFind, useRecords, useStore } from '../../lib/store';
import { useNow } from '../../lib/useNow';

export default function Home() {
  const now = useNow(60000), { settings, plan, sessions, live, start } = useStore(), find = useFind(), { list } = useRecords();
  const i = weekday(now), day = plan[i], w0 = weekStart(now), week = between(sessions, w0, addDays(w0, 7)).length, goal = plan.filter((d) => d.items.length).length;
  const logged = new Set(sessions.map((s) => +dayStart(s.ts))), n = day.items.length, go = () => { start(n ? day : undefined); router.push('/workout'); };
  return <Screen tab>
    <Row><View style={{ flex: 1 }}><H1>Hi{settings.name ? ` ${settings.name}` : ''}</H1><Dim>{week <= goal ? `${week} of ${goal} workouts done this week` : `${week} workouts done this week`}</Dim></View><Pill on>{fmtFull(now)}</Pill></Row>
    <Row style={{ gap: 5, marginTop: 16 }}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, k) => { const t = addDays(w0, k), on = k === i, c = on ? C.on : C.ink; return <View key={d} accessible accessibilityLabel={`${d} ${t.getDate()}${logged.has(+t) ? ', trained' : ''}`} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 12, backgroundColor: on ? C.y : C.card }}><Text style={{ fontFamily: F.body, fontSize: 13, color: on ? C.on : C.dim }}>{d}</Text><Text style={{ fontFamily: F.head, fontSize: 19, color: c }}>{t.getDate()}</Text><View style={{ width: 7, height: 7, borderRadius: 7, marginTop: 4, backgroundColor: logged.has(+t) ? (on ? C.on : C.y) : on ? '#c9a31a' : '#48484c' }} /></View>; })}</Row>
    <View style={{ height: 280, borderRadius: 24, overflow: 'hidden', backgroundColor: '#29292a', marginTop: 16 }}>
      <View style={{ position: 'absolute', right: -6, top: 4 }}><Figure x={n ? find(day.items[0].id) : { pose: 'lsit' }} size={262} live radius={0} /></View>
      <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16, alignItems: 'flex-start', gap: 8 }}><H1 style={{ fontSize: 40, lineHeight: 42, textShadowColor: '#000', textShadowRadius: 8 }}>{day.name}</H1><Pill on>{n ? `${n} ${n === 1 ? 'exercise' : 'exercises'}, ${day.items.reduce((a, e) => a + e.sets, 0)} sets` : 'Nothing planned today'}</Pill></View>
    </View>
    {live ? <Btn style={{ marginTop: 12 }} onPress={() => router.push('/workout')}>Resume workout</Btn> : <Btn style={{ marginTop: 12 }} kind={n ? 'main' : 'alt'} onPress={go}>{n ? (logged.has(+dayStart(now)) ? 'Train again' : 'Start workout') : 'Log an extra workout'}</Btn>}
    {n ? <><Row style={{ justifyContent: 'space-between', marginTop: 24, marginBottom: 10 }}><H2>Today's exercises</H2><Pill onPress={() => router.push(`/day/${i}`)}>Edit</Pill></Row>
      {day.items.map((e, k) => { const x = find(e.id), l = lastLog(sessions, e.id), t = l && topSet(l.sets); return <ExRow key={k} x={x} sub={`${e.sets} × ${e.reps}${x.type === 'hold' ? ' s' : ''}${t ? `\nLast: ${setLabel(x, t)}` : ''}`} onPress={() => router.push(`/exercise/${e.id}`)} />; })}</> : null}
    <H2 style={{ marginTop: 24 }}>Latest records</H2><Card style={{ marginTop: 10 }}><PRList list={list.slice(0, 3)} empty="Beat an earlier set and your record shows here." onPress={(id) => router.push(`/exercise/${id}`)} /></Card>
  </Screen>;
}
