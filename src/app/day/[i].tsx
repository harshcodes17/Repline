import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Figure } from '../../components/Athlete';
import { B, Btn, Card, Chips, Dim, Field, H1, H2, IconBtn, NumField, Row, Screen, st } from '../../components/ui';
import { DAYS, restDay, type PlanItem } from '../../lib/plans';
import { toast, useFind, useStore } from '../../lib/store';
const NAMES = ['Push', 'Pull', 'Legs', 'Upper', 'Lower', 'Full body', 'Skills'];
export default function Day() {
  const i = Math.min(6, Math.max(0, Number(useLocalSearchParams<{ i: string }>().i) || 0)), d = useStore((s) => s.plan[i]), edit = useStore((s) => s.editDay), find = useFind();
  const items = (f: (a: PlanItem[]) => PlanItem[]) => edit(i, (x) => ({ ...x, items: f([...x.items]) })), put = (k: number, p: Partial<PlanItem>) => items((a) => a.map((e, j) => (j === k ? { ...e, ...p } : e)));
  const move = (k: number, by: number) => items((a) => { [a[k], a[k + by]] = [a[k + by], a[k]]; return a; }), undoable = (msg: string, run: () => void) => { const old = d; run(); toast(msg, () => edit(i, () => old)); };
  return <Screen footer={<Btn onPress={() => router.push({ pathname: '/pick', params: { target: String(i) } })}>Add exercise</Btn>}>
    <Row><IconBtn n="left" label="Back" onPress={() => router.back()} /><H1>{DAYS[i]}</H1></Row>
    <Field label="Day name" value={d.name} maxLength={24} onChangeText={(name) => edit(i, (x) => ({ ...x, name, rest: x.rest && !name.trim() }))} onBlur={() => { if (!d.name.trim()) edit(i, (x) => ({ ...x, name: x.items.length ? 'Training' : 'Rest', rest: !x.items.length })); }} />
    <View style={{ height: 8 }} /><Chips items={NAMES} value={d.name} onChange={(name) => edit(i, (x) => ({ ...x, name, rest: false }))} />
    <H2 style={{ marginVertical: 14 }}>Exercises</H2>
    {d.items.map((e, k) => { const x = find(e.id), hold = x.type === 'hold', num = [st.input, { flex: 1, textAlign: 'center' as const, minWidth: 0 }]; return <Card key={`${e.id}-${k}`} style={{ marginTop: 0, marginBottom: 10, padding: 12 }}>
      <Row><Figure x={x} size={56} /><B style={{ flex: 1 }}>{x.name}</B><IconBtn n="x" label={`Remove ${x.name}`} onPress={() => undoable('Exercise removed', () => items((a) => a.filter((_, j) => j !== k)))} /></Row>
      <Row style={{ marginTop: 8, gap: 8 }}><IconBtn n="up" label="Move up" disabled={!k} onPress={() => move(k, -1)} /><IconBtn n="down" label="Move down" disabled={k === d.items.length - 1} onPress={() => move(k, 1)} /><NumField label="Sets" value={e.sets} min={1} max={12} onChange={(sets) => put(k, { sets })} style={num} /><Dim>sets</Dim><NumField label={hold ? 'Seconds' : 'Reps'} value={e.reps} min={1} max={600} onChange={(reps) => put(k, { reps })} style={num} /><Dim>{hold ? 'sec' : 'reps'}</Dim></Row>
    </Card>; })}
    {!d.items.length ? <Dim>{d.rest ? 'Rest day. Add an exercise to make it a training day.' : 'No exercises yet. Add your first one below.'}</Dim> : null}
    {!d.rest ? <Btn kind="alt" style={{ marginTop: 10 }} onPress={() => undoable('Changed to rest day', () => edit(i, restDay))}>Make it a rest day</Btn> : null}
  </Screen>;
}
