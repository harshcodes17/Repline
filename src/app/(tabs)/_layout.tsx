import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '../../components/ui';
import { C, F } from '../../components/theme';
import { useStore } from '../../lib/store';
const TABS: [string, string, IconName][] = [['index', 'Home', 'home'], ['plan', 'Plan', 'plan'], ['exercises', 'Exercises', 'lib'], ['progress', 'Progress', 'prog'], ['profile', 'Profile', 'me']];
export default function TabLayout() {
  const on = useStore((s) => s.settings.onboarded);
  const { bottom } = useSafeAreaInsets();
  if (!on) return <Redirect href="/setup" />;
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.y, tabBarInactiveTintColor: C.dim, tabBarStyle: { height: 68 + bottom, paddingTop: 5, paddingBottom: bottom + 5, backgroundColor: '#18181a', borderTopColor: '#2c2c2f' }, tabBarLabelStyle: { fontFamily: F.body, fontSize: 12, lineHeight: 16 } }}>
    {TABS.map(([name, title, icon]) => <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <Icon n={icon} c={String(color)} /> }} />)}
  </Tabs>;
}
