import { router, useLocalSearchParams } from 'expo-router';
import { Picker } from '../components/Picker';
import { addTo } from '../lib/addTo';
export default function Pick() {
  const { target } = useLocalSearchParams<{ target: string }>();
  return <Picker title="Pick an exercise" onCancel={() => router.back()} onPick={(x) => { addTo(target, x.id); router.back(); }} onCreate={(name) => router.push({ pathname: '/exercise/edit', params: { name, target } })} />;
}
