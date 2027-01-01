import { router } from 'expo-router';
import { Picker } from '../../components/Picker';
export default function Exercises() { return <Picker title="Exercises" onPick={(x) => router.push(`/exercise/${x.id}`)} onCreate={(name) => router.push({ pathname: '/exercise/edit', params: { name } })} />; }
