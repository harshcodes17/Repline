import { router } from 'expo-router';
import { View } from 'react-native';
import { Btn, Dim, H1, IconBtn, Screen } from '../../components/ui';
import { WeekList } from '../../components/WeekList';
import { finishSetup } from '../../lib/finishSetup';
import { useStore } from '../../lib/store';
export default function Week() {
  const plan = useStore((s) => s.plan), need = plan.filter((d) => !d.rest && !d.items.length).length, any = plan.some((d) => d.items.length);
  return <Screen footer={<Btn disabled={!any} onPress={finishSetup}>{need && any ? 'Finish later and start' : 'Start training'}</Btn>}>
    <IconBtn n="left" label="Back" onPress={() => router.back()} /><H1 style={{ marginTop: 14 }}>Set up your week</H1><Dim style={{ marginTop: 6, marginBottom: 16 }}>{need ? `${need} ${need === 1 ? 'day needs' : 'days need'} exercises. Tap one to fill it in.` : 'Every training day is ready. Tap one to adjust it.'}</Dim><WeekList plan={plan} /><View />
  </Screen>;
}
