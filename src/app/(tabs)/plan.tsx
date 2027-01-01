import { router } from 'expo-router';
import { View } from 'react-native';
import { Btn, H1, Screen } from '../../components/ui';
import { WeekList } from '../../components/WeekList';
import { useStore } from '../../lib/store';
export default function Plan() {
  const plan = useStore((s) => s.plan);
  return <Screen tab><H1>My week</H1><View style={{ height: 16 }} /><WeekList plan={plan} /><Btn kind="alt" onPress={() => router.push('/setup/choose')}>Change my routine</Btn></Screen>;
}
