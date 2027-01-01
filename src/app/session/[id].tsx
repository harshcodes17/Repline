import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Figure } from '../../components/Athlete';
import { ask, B, Btn, Card, Dim, H1, H2, IconBtn, PRList, Row, Screen, Stage, Stats } from '../../components/ui';
import { countSets, fmtFull, fmtKg, setLabel, volume } from '../../lib/logic';
import { toast, useFind, useRecords, useStore } from '../../lib/store';
export default function SessionScreen() {
  const { id, done } = useLocalSearchParams<{ id: string; done?: string }>(), { sessions, removeSession, addSession } = useStore(), s = sessions.find((x) => x.id === id), find = useFind(), prs = useRecords().list.filter((p) => p.sessionId === id);
  if (!s) return <Redirect href="/" />;
  const close = () => (router.canGoBack() ? router.back() : router.replace('/')), [v, u] = fmtKg(volume([s], find));
  return <Screen footer={done ? <Btn onPress={close}>Done</Btn> : null}><Row><H1 style={{ flex: 1 }}>{done ? `${s.name} done` : s.name}</H1>{!done ? <IconBtn n="x" label="Close" onPress={close} /> : null}</Row><Dim>{fmtFull(s.ts)}</Dim>{done ? <Stage x={{ pose: 'pullup' }} /> : null}
    <Stats items={[{ big: String(s.minutes), small: 'min' }, { big: String(countSets([s])), small: 'sets' }, { big: v, unit: u, small: 'weight lifted' }]} /><Card><H2>Records: {prs.length}</H2><PRList list={prs} empty={done ? 'No new record this time. The workout still counts.' : 'None in this workout.'} /></Card>
    {s.ex.map((e, i) => <Row key={i} style={{ marginTop: 14 }}><Figure x={find(e.id)} size={58} /><View style={{ flex: 1 }}><B>{find(e.id).name}</B><Dim>{e.sets.map((z) => setLabel(find(e.id), z)).join(', ')}</Dim></View></Row>)}
    {!done ? <Btn kind="red" style={{ marginTop: 22 }} onPress={() => ask('Delete this workout?', 'Its sets leave your reports and records.', 'Delete', () => { close(); removeSession(s.id); toast('Workout deleted', () => addSession(s)); })}>Delete workout</Btn> : null}</Screen>;
}
