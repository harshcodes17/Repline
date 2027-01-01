import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { C, F } from '../../components/theme';
import { Btn, Dim, H1, IconBtn, Row, Screen, Stage } from '../../components/ui';
import { DAYS, restDay } from '../../lib/plans';
import { useStore } from '../../lib/store';
export default function Days() {
  const [on, set] = useState([0, 1, 3, 4]), { goal } = useStore((s) => s.settings), setPlan = useStore((s) => s.setPlan);
  const next = () => { setPlan(DAYS.map((_, i) => (on.includes(i) ? { name: `Workout ${on.indexOf(i) + 1}`, rest: false, items: [] } : restDay()))); router.push('/setup/week'); };
  return <Screen footer={<Btn disabled={!on.length} onPress={next}>{on.length ? `Add exercises to ${on.length} ${on.length === 1 ? 'day' : 'days'}` : 'Pick at least one day'}</Btn>}>
    <IconBtn n="left" label="Back" onPress={() => router.back()} /><H1 style={{ marginTop: 14 }}>Which days do you train?</H1><Dim style={{ marginTop: 6, marginBottom: 16 }}>Tap your days. Next, you add exercises to each one.</Dim>
    <Row style={{ gap: 5 }}>{DAYS.map((d, i) => { const k = on.includes(i); return <Pressable key={d} accessibilityRole="checkbox" accessibilityLabel={d} accessibilityState={{ checked: k }} onPress={() => set(k ? on.filter((x) => x !== i) : [...on, i].sort())} style={{ flex: 1, minHeight: 60, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: k ? C.y : C.card }}><Text style={{ fontFamily: F.semi, fontSize: 14, color: k ? C.on : C.ink }}>{d.slice(0, 3)}</Text></Pressable>; })}</Row>
    <Stage x={{ pose: goal === 'gym' ? 'deadlift' : 'pullup' }} size={240} />
  </Screen>;
}
