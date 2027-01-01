import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Figure } from '../../components/Athlete';
import { C } from '../../components/theme';
import { B, Btn, Dim, H1, Icon, IconBtn, Row, Screen } from '../../components/ui';
import { finishSetup } from '../../lib/finishSetup';
import { DAYS, TEMPLATES } from '../../lib/plans';
import { useFind, useStore } from '../../lib/store';
export default function Template() {
  const goal = useStore((s) => s.settings.goal), setPlan = useStore((s) => s.setPlan), list = TEMPLATES.filter((t) => t.goals.includes(goal)), [sel, setSel] = useState(list[0].name), find = useFind();
  const use = () => setPlan(list.find((t) => t.name === sel)!.week());
  return <Screen footer={<><Btn onPress={() => { use(); finishSetup(); }}>Use this week</Btn><Btn kind="alt" style={{ marginTop: 10 }} onPress={() => { use(); router.push('/setup/week'); }}>Customise it first</Btn></>}>
    <IconBtn n="left" label="Back" onPress={() => router.back()} /><H1 style={{ marginTop: 14 }}>Pick a template</H1>
    {list.map((t) => { const w = t.week(), on = t.name === sel; return <Pressable key={t.name} accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={() => setSel(t.name)} style={{ backgroundColor: C.card, borderRadius: 24, padding: 12, marginTop: 14, borderWidth: 2, borderColor: on ? C.y : C.card }}>
      <Row><Figure x={find(w[0].items[0].id)} size={64} /><View style={{ flex: 1 }}><B>{t.name}</B><Dim>{w.filter((d) => d.items.length).length} days a week</Dim></View>{on ? <Icon n="ok" c={C.y} /> : null}</Row>
      {on ? w.map((d, i) => <Row key={i} style={{ alignItems: 'flex-start', marginTop: 8 }}><B style={{ width: 84, fontSize: 14 }}>{DAYS[i]}</B><Dim style={{ flex: 1 }}>{d.items.length ? `${d.name}: ${d.items.map((e) => find(e.id).name).join(', ')}` : 'Rest'}</Dim></Row>) : null}</Pressable>; })}
  </Screen>;
}
