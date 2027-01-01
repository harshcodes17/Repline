import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Stage, Btn, Chips, Dim, Field, H1, P, Screen } from '../../components/ui';
import type { Goal } from '../../lib/plans';
import { useStore } from '../../lib/store';
export default function Welcome() {
  const { settings, setSettings } = useStore(), [name, setName] = useState(settings.name), [goal, setGoal] = useState<Goal>(settings.goal);
  return <Screen footer={<Btn onPress={() => { setSettings({ name: name.trim(), goal }); router.push('/setup/choose'); }}>Continue</Btn>}>
    <Stage x={{ pose: goal === 'gym' ? 'deadlift' : goal === 'cali' ? 'muscle' : 'pullup' }} size={250} />
    <H1 style={{ fontSize: 42, lineHeight: 44, marginTop: 18 }}>Every rep, written down</H1><P style={{ marginTop: 6 }}>Plan your week, log sets in a tap and see your records move.</P>
    <Field label="Your name" value={name} onChangeText={setName} maxLength={20} autoComplete="given-name" returnKeyType="done" />
    <Dim style={{ marginTop: 14 }}>I train</Dim><Chips items={['both', 'gym', 'cali'] as const} value={goal} onChange={setGoal} labels={{ both: 'Both', gym: 'Gym', cali: 'Calisthenics' }} /><View style={{ height: 8 }} />
  </Screen>;
}
