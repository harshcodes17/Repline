import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Figure } from '../../components/Athlete';
import { C } from '../../components/theme';
import { Dim, H1, H2, Icon, IconBtn, Screen } from '../../components/ui';
import { useStore } from '../../lib/store';
const Option = ({ pose, title, text, to }: { pose: string; title: string; text: string; to: Href }) => <Pressable accessibilityRole="button" onPress={() => router.push(to)} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 24, padding: 12, marginTop: 14, opacity: pressed ? 0.8 : 1 })}>
  <View style={{ borderRadius: 16, backgroundColor: '#333331', overflow: 'hidden' }}><Figure x={{ pose }} size={108} /></View><View style={{ flex: 1 }}><H2>{title}</H2><Dim>{text}</Dim></View><Icon n="right" c={C.dim} /></Pressable>;
export default function Choose() {
  const { name, goal, onboarded } = useStore((s) => s.settings);
  return <Screen><IconBtn n="left" label="Back" onPress={() => router.back()} /><H1 style={{ fontSize: 40, lineHeight: 42, marginTop: 14 }}>{onboarded ? 'Change your routine' : `How do you want to start${name ? `, ${name}` : ''}?`}</H1><Dim style={{ marginTop: 8 }}>{onboarded ? 'This replaces your week. Your logged workouts stay.' : 'You can change your week at any time.'}</Dim>
    <Option to="/setup/template" pose={goal === 'cali' ? 'pullup' : 'bench'} title="Use a template" text="Pick a ready-made week and start logging today." />
    <Option to="/setup/days" pose={goal === 'gym' ? 'squat' : 'lsit'} title="Build my own" text="Choose your days, then add your exercises, sets and reps." /></Screen>;
}
