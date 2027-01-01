import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { DAYS, type PlanDay } from '../lib/plans';
import { todayIndex, useFind } from '../lib/store';
import { Figure } from './Athlete';
import { C } from './theme';
import { B, Dim, Icon, st } from './ui';
export function WeekList({ plan }: { plan: PlanDay[] }) {
  const find = useFind();
  return <>{plan.map((p, i) => <Pressable key={i} accessibilityRole="button" onPress={() => router.push(`/day/${i}`)} style={({ pressed }) => [st.ex, { borderWidth: 2, borderColor: i === todayIndex() ? C.y : C.card }, pressed && { opacity: 0.8 }]}>
    <View style={st.thumb}>{p.items.length ? <Figure x={find(p.items[0].id)} size={64} /> : p.rest ? <Dim>Off</Dim> : <Icon n="plus" c={C.y} />}</View>
    <View style={{ flex: 1 }}><Dim>{DAYS[i]}</Dim><B>{p.name}</B><Dim lines={2}>{p.items.length ? p.items.map((e) => find(e.id).name).join(', ') : p.rest ? 'Recover' : 'Add exercises'}</Dim></View><Icon n="right" c={C.dim} />
  </Pressable>)}</>;
}
