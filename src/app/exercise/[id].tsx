import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import Svg, { Circle, Polyline, Text as T } from 'react-native-svg';
import { C, F } from '../../components/theme';
import { Btn, Dim, H1, H2, IconBtn, P, Pill, Row, Screen, Stage } from '../../components/ui';
import type { Exercise } from '../../lib/exercises';
import { fmtDay, history, setLabel } from '../../lib/logic';
import { useFind, useRecords, useStore } from '../../lib/store';
function Chart({ x, h }: { x: Exercise; h: ReturnType<typeof history> }) {
  if (h.length < 2) return <Dim style={{ marginTop: 6 }}>Log this twice to see a graph.</Dim>;
  const kg = x.type !== 'hold' && h.some((p) => p.top.w), v = h.map((p) => (kg ? p.top.w : p.top.r)), lo = Math.min(...v), sp = Math.max(...v) - lo || 1, u = kg ? ' kg' : x.type === 'hold' ? ' s' : ' reps', pt = v.map((n, i) => [10 + (i * 300) / (v.length - 1), 102 - ((n - lo) / sp) * 72]), z = pt[pt.length - 1], t = { fontFamily: F.body, fontSize: 14 };
  return <View accessible accessibilityLabel={`Top set went from ${v[0]}${u} to ${v[v.length - 1]}${u}`}><Svg width="100%" style={{ aspectRatio: 320 / 130 }} viewBox="0 0 320 130"><Polyline points={pt.map((p) => p.join(',')).join(' ')} fill="none" stroke={C.y} strokeWidth={3.5} strokeLinejoin="round" /><Circle cx={z[0]} cy={z[1]} r={6} fill={C.y} />
    <T x={6} y={pt[0][1] - 11} fill={C.ink} {...t}>{v[0] + u}</T><T x={314} y={z[1] - 12} fill={C.ink} textAnchor="end" {...t}>{v[v.length - 1] + u}</T><T x={6} y={126} fill={C.dim} {...t}>{fmtDay(h[0].ts)}</T><T x={314} y={126} fill={C.dim} textAnchor="end" {...t}>{fmtDay(h[h.length - 1].ts)}</T></Svg></View>;
}
export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>(), x = useFind()(id), h = history(useStore((s) => s.sessions), id), best = useRecords().best[id];
  return <Screen><Row><H1 style={{ flex: 1 }}>{x.name}</H1><IconBtn n="x" label="Close" onPress={() => router.back()} /></Row><Stage x={x} size={230} />
    <Row style={{ marginTop: 14, flexWrap: 'wrap' }}><Pill>{x.muscle}</Pill><Pill>{x.track === 'gym' ? 'Gym' : 'Calisthenics'}</Pill>{best ? <Pill on>Best {setLabel(x, best)}</Pill> : null}</Row>
    <H2 style={{ marginTop: 20 }}>Top set over time</H2><Chart x={x} h={h} /><H2 style={{ marginTop: 20 }}>History</H2>
    {h.length ? [...h].reverse().slice(0, 20).map((e) => <View key={e.ts} style={{ paddingVertical: 8, borderBottomWidth: 1, borderColor: C.up }}><Dim>{fmtDay(e.ts)}</Dim><P>{e.sets.map((s) => setLabel(x, s)).join(', ')}</P></View>) : <Dim style={{ marginTop: 6 }}>Not logged yet.</Dim>}
    {x.custom && !x.gone ? <Btn kind="alt" style={{ marginTop: 18 }} onPress={() => router.push({ pathname: '/exercise/edit', params: { id } })}>Edit name or photo</Btn> : null}</Screen>;
}
